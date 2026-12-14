
// web/src/features/cad/components/WorkspaceProperties.jsx

import {
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Alert,
  Box,
  Button,
  Chip,
  Divider,
  FormControlLabel,
  IconButton,
  InputAdornment,
  Stack,
  Switch,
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
 * Phase 4 — Step 4.2.10
 * Workspace Properties Panel
 *
 * Coordinate system:
 * - Right-handed
 * - Y-up
 * - Position: millimeters
 * - Internal rotation: radians
 * - Display rotation: degrees
 * - Scale: dimensionless
 *
 * Restrictions:
 * - Preview object transformations only.
 * - No direct Three.js mutations.
 * - No exact CAD geometry modifications.
 * - No independent object registry.
 * - No backend or project persistence.
 *
 * Store contracts must be verified locally.
 * All five unresolved Phase 3 steps remain deferred.
 */

// ============================================================
// 1. CONSTANTS
// ============================================================

export const WORKSPACE_PROPERTIES_VERSION =
  '1.0.0';

export const WORKSPACE_PROPERTY_AXES =
  Object.freeze([
    'x',
    'y',
    'z',
  ]);

export const WORKSPACE_PROPERTY_TRANSFORMS =
  Object.freeze({
    POSITION: 'position',
    ROTATION: 'rotation',
    SCALE: 'scale',
  });

export const WORKSPACE_PROPERTY_SECTIONS =
  Object.freeze({
    INFORMATION: 'information',
    TRANSFORM: 'transform',
    APPEARANCE: 'appearance',
    OBJECT_STATE: 'objectState',
    DIAGNOSTICS: 'diagnostics',
  });

export const WORKSPACE_PROPERTY_AXIS_COLORS =
  Object.freeze({
    x: '#EF5350',
    y: '#43A047',
    z: '#4285F4',
  });

export const WORKSPACE_PROPERTY_DEFAULT_TRANSFORM =
  Object.freeze({
    position:
      Object.freeze([0, 0, 0]),

    rotation:
      Object.freeze([0, 0, 0]),

    scale:
      Object.freeze([1, 1, 1]),
  });

export const WORKSPACE_PROPERTY_LIMITS =
  Object.freeze({
    position:
      Object.freeze({
        min: -100000,
        max: 100000,
        step: 0.1,
        precision: 3,
      }),

    rotation:
      Object.freeze({
        min: -36000,
        max: 36000,
        step: 1,
        precision: 3,
      }),

    scale:
      Object.freeze({
        min: 0.0001,
        max: 10000,
        step: 0.01,
        precision: 4,
      }),
  });

export const WORKSPACE_PROPERTIES_DEFAULTS =
  Object.freeze({
    enabled: true,

    showInformation: true,
    showTransform: true,
    showAppearance: true,
    showObjectState: true,
    showDiagnostics: false,

    enablePosition: true,
    enableRotation: true,
    enableScale: true,

    enableUniformScale: true,
    enableMultipleSelection: true,

    enableReset: true,
    enableVisibility: true,
    enableLocking: true,
    enableRename: true,

    defaultUniformScale: false,

    maximumNameLength: 120,

    mixedValuePlaceholder: 'Mixed',

    emptyMessage:
      'Select an object to view its properties.',

    expandedSections:
      Object.freeze([
        'information',
        'transform',
        'appearance',
        'objectState',
      ]),
  });

const EMPTY_OBJECT =
  Object.freeze({});

const EMPTY_ARRAY =
  Object.freeze([]);

const EPSILON =
  0.00000001;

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

const isValidId = (value) =>
  typeof value === 'string' &&
  value.trim().length > 0;

const isValidVector = (value) =>
  Array.isArray(value) &&
  value.length === 3 &&
  value.every(isFiniteNumber);

const uniqueIds = (values) =>
  [
    ...new Set(
      Array.isArray(values)
        ? values.filter(isValidId)
        : []
    ),
  ];

const almostEqual = (
  first,
  second,
  epsilon = EPSILON
) =>
  isFiniteNumber(first) &&
  isFiniteNumber(second) &&
  Math.abs(first - second) <=
    epsilon;

const cloneVector = (value) =>
  [...value];

const normalizeText = (
  value,
  fallback = ''
) =>
  typeof value === 'string'
    ? value.trim()
    : fallback;

const hasUnsupportedControlCharacters =
  (value) =>
    Array.from(value).some(
      (character) => {
        const codePoint =
          character.codePointAt(0);

        return (
          codePoint <= 0x1f ||
          codePoint === 0x7f
        );
      }
    );

const clamp = (
  value,
  minimum,
  maximum
) =>
  Math.min(
    maximum,
    Math.max(minimum, value)
  );

const roundNumber = (
  value,
  precision = 3
) => {
  if (!isFiniteNumber(value)) {
    return null;
  }

  const factor =
    10 ** precision;

  return (
    Math.round(
      value * factor
    ) / factor
  );
};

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
        '[JewelCAD] Properties callback:',
        error
      );
    }
  }
};

const createFailure = (
  message,
  code = 'PROPERTY_OPERATION_FAILED'
) => ({
  ok: false,
  changed: false,
  message,
  code,
});

const createSuccess = (
  changed = true
) => ({
  ok: true,
  changed,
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

  return {
    ok: null,
    changed: null,
    unverified: true,

    message:
      'Workspace action result requires verification.',
  };
};

const executeAction = (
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
        : 'Workspace operation failed.'
    );
  }
};

// ============================================================
// 3. ANGLE CONVERSION
// ============================================================

export const degreesToRadians = (
  degrees
) =>
  isFiniteNumber(degrees)
    ? degrees * Math.PI / 180
    : null;

export const radiansToDegrees = (
  radians
) =>
  isFiniteNumber(radians)
    ? radians * 180 / Math.PI
    : null;

export const resolvePropertyDisplayValue =
  (
    property,
    value
  ) => {
    if (
      !isFiniteNumber(value)
    ) {
      return null;
    }

    const displayValue =
      property === 'rotation'
        ? radiansToDegrees(value)
        : value;

    return roundNumber(
      displayValue,
      WORKSPACE_PROPERTY_LIMITS[
        property
      ]?.precision ?? 3
    );
  };

// ============================================================
// 4. CONFIGURATION
// ============================================================

export const resolveWorkspacePropertiesConfig =
  (
    options = EMPTY_OBJECT
  ) => {
    const source =
      options &&
      typeof options === 'object'
        ? options
        : EMPTY_OBJECT;

    const defaults =
      WORKSPACE_PROPERTIES_DEFAULTS;

    const supportedSections =
      Object.values(
        WORKSPACE_PROPERTY_SECTIONS
      );

    const expandedSections =
      Array.isArray(
        source.expandedSections
      )
        ? [
            ...new Set(
              source.expandedSections.filter(
                (section) =>
                  supportedSections.includes(
                    section
                  )
              )
            ),
          ]
        : [
            ...defaults.expandedSections,
          ];

    return Object.freeze({
      ...defaults,

      enabled:
        source.enabled !== false,

      showInformation:
        source.showInformation !== false,

      showTransform:
        source.showTransform !== false,

      showAppearance:
        source.showAppearance !== false,

      showObjectState:
        source.showObjectState !== false,

      showDiagnostics:
        source.showDiagnostics === true,

      enablePosition:
        source.enablePosition !== false,

      enableRotation:
        source.enableRotation !== false,

      enableScale:
        source.enableScale !== false,

      enableUniformScale:
        source.enableUniformScale !== false,

      enableMultipleSelection:
        source.enableMultipleSelection !== false,

      enableReset:
        source.enableReset !== false,

      enableVisibility:
        source.enableVisibility !== false,

      enableLocking:
        source.enableLocking !== false,

      enableRename:
        source.enableRename !== false,

      defaultUniformScale:
        source.defaultUniformScale === true,

      maximumNameLength:
        Math.round(
          clamp(
            isFiniteNumber(
              source.maximumNameLength
            )
              ? source.maximumNameLength
              : defaults.maximumNameLength,
            1,
            120
          )
        ),

      mixedValuePlaceholder:
        normalizeText(
          source.mixedValuePlaceholder
        ) ||
        defaults.mixedValuePlaceholder,

      emptyMessage:
        normalizeText(
          source.emptyMessage
        ) ||
        defaults.emptyMessage,

      expandedSections:
        Object.freeze(
          expandedSections
        ),
    });
  };

// ============================================================
// 5. ZUSTAND SELECTORS
// ============================================================

const selectInitialized = (state) =>
  state.initialized === true;

const selectObjectsById = (state) =>
  state.objectsById ??
  EMPTY_OBJECT;

const selectSelectedObjectIds =
  (state) =>
    state.selectedObjectIds ??
    EMPTY_ARRAY;

const selectPrimarySelectedObjectId =
  (state) =>
    state.primarySelectedObjectId ??
    null;

const selectCapabilities =
  (state) =>
    state.capabilities ??
    EMPTY_OBJECT;

// ============================================================
// 6. TRANSFORM NORMALIZATION
//
// Invalid source transforms are not silently replaced.
// Editing is blocked until valid transforms are available.
// ============================================================

export const normalizeWorkspacePropertyTransform =
  (transform) => {
    if (
      !transform ||
      typeof transform !== 'object'
    ) {
      return null;
    }

    if (
      !isValidVector(
        transform.position
      ) ||
      !isValidVector(
        transform.rotation
      ) ||
      !isValidVector(
        transform.scale
      )
    ) {
      return null;
    }

    if (
      transform.scale.some(
        (value) => value <= 0
      )
    ) {
      return null;
    }

    return {
      position:
        cloneVector(
          transform.position
        ),

      rotation:
        cloneVector(
          transform.rotation
        ),

      scale:
        cloneVector(
          transform.scale
        ),
    };
  };

export const normalizeWorkspacePropertyObject =
  (
    object,
    id
  ) => {
    if (
      !object ||
      typeof object !== 'object' ||
      !isValidId(id)
    ) {
      return null;
    }

    const transform =
      normalizeWorkspacePropertyTransform(
        object.transform
      );

    const material =
      typeof object.material === 'string'
        ? object.material
        : typeof object.material?.preset === 'string'
          ? object.material.preset
          : typeof object.materialPreset === 'string'
            ? object.materialPreset
            : 'Default preview';

    return {
      id,

      name:
        normalizeText(
          object.name
        ) || id,

      type:
        normalizeText(
          object.type ??
          object.geometryType ??
          object.kind
        ) || 'unknown',

      visible:
        object.visible !== false,

      locked:
        object.locked === true,

      material,

      transform,

      transformValid:
        transform !== null,

      preview:
        true,

      manufacturingReady:
        false,
    };
  };

// ============================================================
// 7. SELECTION RESOLUTION
// ============================================================

export const resolveWorkspacePropertySelection =
  (
    objectsById,
    selectedObjectIds,
    primarySelectedObjectId
  ) => {
    const ids =
      uniqueIds(
        selectedObjectIds
      );

    const objects = [];

    const staleIds = [];

    for (const id of ids) {
      const exists =
        Object.prototype.hasOwnProperty.call(
          objectsById,
          id
        );

      const object =
        exists
          ? normalizeWorkspacePropertyObject(
              objectsById[id],
              id
            )
          : null;

      if (!object) {
        staleIds.push(id);
        continue;
      }

      objects.push(object);
    }

    const primary =
      objects.find(
        (object) =>
          object.id ===
          primarySelectedObjectId
      ) ??
      objects[0] ??
      null;

    const editableObjects =
      objects.filter(
        (object) =>
          !object.locked &&
          object.transformValid
      );

    const lockedObjects =
      objects.filter(
        (object) =>
          object.locked
      );

    const invalidObjects =
      objects.filter(
        (object) =>
          !object.transformValid
      );

    return {
      ids:
        objects.map(
          (object) => object.id
        ),

      objects,

      primary,

      count:
        objects.length,

      hasSelection:
        objects.length > 0,

      isMultiple:
        objects.length > 1,

      editableObjects,

      lockedObjects,

      invalidObjects,

      staleIds,

      allLocked:
        objects.length > 0 &&
        lockedObjects.length ===
          objects.length,

      canTransform:
        objects.length > 0 &&
        staleIds.length === 0 &&
        editableObjects.length ===
          objects.length,
    };
  };

// ============================================================
// 8. MIXED VALUE RESOLUTION
// ============================================================

export const resolveWorkspaceMixedValue =
  (values) => {
    if (
      !Array.isArray(values) ||
      values.length === 0
    ) {
      return {
        value: null,
        mixed: false,
        available: false,
      };
    }

    const first =
      values[0];

    const mixed =
      values.some(
        (value) =>
          typeof first === 'number' &&
          typeof value === 'number'
            ? !almostEqual(
                first,
                value
              )
            : value !== first
      );

    return {
      value:
        mixed
          ? null
          : first,

      mixed,

      available: true,
    };
  };

export const resolveWorkspaceMixedTransform =
  (objects) => {
    const result = {};

    for (
      const property of
      Object.values(
        WORKSPACE_PROPERTY_TRANSFORMS
      )
    ) {
      result[property] =
        WORKSPACE_PROPERTY_AXES.map(
          (_, index) => {
            const values =
              objects.map(
                (object) =>
                  object.transform?.[
                    property
                  ]?.[index]
              );

            if (
              values.some(
                (value) =>
                  !isFiniteNumber(value)
              )
            ) {
              return {
                value: null,
                mixed: false,
                available: false,
              };
            }

            return resolveWorkspaceMixedValue(
              values
            );
          }
        );
    }

    return result;
  };

// ============================================================
// 9. NUMERIC INPUT VALIDATION
// ============================================================

export const validateWorkspacePropertyInput =
  (
    property,
    input
  ) => {
    const limits =
      WORKSPACE_PROPERTY_LIMITS[
        property
      ];

    if (!limits) {
      return {
        valid: false,

        message:
          'Unsupported transform property.',
      };
    }

    const text =
      String(
        input ?? ''
      ).trim();

    if (!text) {
      return {
        valid: false,

        message:
          'A numeric value is required.',
      };
    }

    // Reject hexadecimal, Infinity, NaN,
    // incomplete values and unsupported formats.

    if (
      !/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(
        text
      )
    ) {
      return {
        valid: false,

        message:
          'Enter a valid decimal number.',
      };
    }

    const numericValue =
      Number(text);

    if (
      !isFiniteNumber(
        numericValue
      )
    ) {
      return {
        valid: false,

        message:
          'The value must be finite.',
      };
    }

    if (
      numericValue < limits.min ||
      numericValue > limits.max
    ) {
      return {
        valid: false,

        message:
          `Allowed range: ${limits.min} to ${limits.max}.`,
      };
    }

    const value =
      property === 'rotation'
        ? degreesToRadians(
            numericValue
          )
        : numericValue;

    return {
      valid: true,

      displayValue:
        numericValue,

      value,

      message: '',
    };
  };

// ============================================================
// 10. TRANSFORM VALIDATION
// ============================================================

export const validateWorkspacePropertyTransform =
  (transform) => {
    const normalized =
      normalizeWorkspacePropertyTransform(
        transform
      );

    if (!normalized) {
      return {
        valid: false,

        message:
          'Invalid object transform.',
      };
    }

    for (
      const property of
      Object.values(
        WORKSPACE_PROPERTY_TRANSFORMS
      )
    ) {
      const limits =
        WORKSPACE_PROPERTY_LIMITS[
          property
        ];

      for (
        const value of
        normalized[property]
      ) {
        const displayValue =
          property === 'rotation'
            ? radiansToDegrees(value)
            : value;

        if (
          !isFiniteNumber(
            displayValue
          ) ||
          displayValue <
            limits.min - EPSILON ||
          displayValue >
            limits.max + EPSILON
        ) {
          return {
            valid: false,

            message:
              `${property} exceeds the supported limits.`,
          };
        }
      }
    }

    return {
      valid: true,
      value: normalized,
      message: '',
    };
  };

// ============================================================
// 11. TRANSFORM UPDATE PLANNING
//
// Uniform scaling preserves each object's proportions.
// Multiple objects are edited independently.
// Group pivot transformations are not implemented.
// ============================================================

export const createWorkspacePropertyTransformPlan =
  ({
    objects,
    property,
    axis,
    value,
    uniformScale = false,
  }) => {
    const axisIndex =
      WORKSPACE_PROPERTY_AXES.indexOf(
        axis
      );

    if (
      axisIndex < 0 ||
      !Object.values(
        WORKSPACE_PROPERTY_TRANSFORMS
      ).includes(property) ||
      !isFiniteNumber(value)
    ) {
      return createFailure(
        'Invalid transform request.'
      );
    }

    if (
      !Array.isArray(objects) ||
      objects.length === 0
    ) {
      return createFailure(
        'No objects are selected.'
      );
    }

    const updates = [];

    for (const object of objects) {
      if (
        object.locked ||
        !object.transformValid
      ) {
        return createFailure(
          'The selection contains locked or invalid objects.',
          'SELECTION_NOT_EDITABLE'
        );
      }

      const transform =
        normalizeWorkspacePropertyTransform(
          object.transform
        );

      if (
        property === 'scale' &&
        uniformScale
      ) {
        const original =
          transform.scale[
            axisIndex
          ];

        if (
          original <= 0 ||
          value <= 0
        ) {
          return createFailure(
            'Uniform scaling requires positive scale values.'
          );
        }

        const ratio =
          value / original;

        transform.scale =
          transform.scale.map(
            (current) =>
              current * ratio
          );
      } else {
        transform[property][
          axisIndex
        ] = value;
      }

      const validation =
        validateWorkspacePropertyTransform(
          transform
        );

      if (!validation.valid) {
        return createFailure(
          validation.message,
          'INVALID_TRANSFORM'
        );
      }

      const changed =
        Object.values(
          WORKSPACE_PROPERTY_TRANSFORMS
        ).some(
          (key) =>
            transform[key].some(
              (current, index) =>
                !almostEqual(
                  current,
                  object.transform[key][
                    index
                  ]
                )
            )
        );

      if (changed) {
        updates.push({
          id: object.id,
          transform,
        });
      }
    }

    return {
      ok: true,

      changed:
        updates.length > 0,

      updates,
    };
  };

// ============================================================
// 12. TRANSFORM RESET PLANNING
// ============================================================

export const createWorkspacePropertyResetPlan =
  (
    objects,
    property = 'all'
  ) => {
    const properties =
      property === 'all'
        ? Object.values(
            WORKSPACE_PROPERTY_TRANSFORMS
          )
        : [property];

    if (
      properties.some(
        (key) =>
          !Object.values(
            WORKSPACE_PROPERTY_TRANSFORMS
          ).includes(key)
      )
    ) {
      return createFailure(
        'Unsupported reset operation.'
      );
    }

    if (
      !Array.isArray(objects) ||
      objects.length === 0
    ) {
      return createFailure(
        'No objects are selected.'
      );
    }

    const updates = [];

    for (const object of objects) {
      if (
        object.locked ||
        !object.transformValid
      ) {
        return createFailure(
          'Locked or invalid objects cannot be reset.'
        );
      }

      const transform =
        normalizeWorkspacePropertyTransform(
          object.transform
        );

      let changed = false;

      for (const key of properties) {
        const defaultValue =
          WORKSPACE_PROPERTY_DEFAULT_TRANSFORM[
            key
          ];

        if (
          transform[key].some(
            (value, index) =>
              !almostEqual(
                value,
                defaultValue[index]
              )
          )
        ) {
          transform[key] =
            [...defaultValue];

          changed = true;
        }
      }

      const validation =
        validateWorkspacePropertyTransform(
          transform
        );

      if (!validation.valid) {
        return createFailure(
          validation.message
        );
      }

      if (changed) {
        updates.push({
          id: object.id,
          transform,
        });
      }
    }

    return {
      ok: true,

      changed:
        updates.length > 0,

      updates,
    };
  };

// ============================================================
// 13. CENTRALIZED TRANSFORM COMMIT
//
// Expected store contract:
// updateObjectTransform(id, transform)
// updateObjectTransforms([{ id, transform }])
//
// Verify these signatures before runtime integration.
// No direct Zustand setState calls are permitted.
// ============================================================

export const commitWorkspacePropertyTransformPlan =
  (
    plan,
    actions
  ) => {
    if (!plan?.ok) {
      return (
        plan ||
        createFailure(
          'Invalid transform plan.'
        )
      );
    }

    if (!plan.changed) {
      return createSuccess(false);
    }

    if (
      !Array.isArray(plan.updates) ||
      plan.updates.length === 0
    ) {
      return createFailure(
        'No valid transform updates.'
      );
    }

    const state =
      useWorkspaceStore.getState();

    const currentSelection =
      new Set(
        state.selectedObjectIds ??
        EMPTY_ARRAY
      );

    for (
      const update of plan.updates
    ) {
      const current =
        state.objectsById?.[
          update.id
        ];

      if (
        !current ||
        current.locked === true ||
        !currentSelection.has(
          update.id
        )
      ) {
        return createFailure(
          'The selection changed. Review the properties and try again.',
          'STALE_SELECTION'
        );
      }

      const validation =
        validateWorkspacePropertyTransform(
          update.transform
        );

      if (!validation.valid) {
        return createFailure(
          validation.message
        );
      }
    }

    let result;

    if (
      plan.updates.length === 1
    ) {
      const update =
        plan.updates[0];

      result =
        executeAction(
          actions.updateObjectTransform,
          update.id,
          update.transform
        );
    } else {
      // One centralized batch action.
      // Do not create a separate history
      // entry for every selected object.

      result =
        executeAction(
          actions.updateObjectTransforms,
          plan.updates
        );
    }

    if (
      result.ok === false
    ) {
      return result;
    }

    const updatedState =
      useWorkspaceStore.getState();

    const verified =
      plan.updates.every(
        (update) => {
          const actual =
            normalizeWorkspacePropertyTransform(
              updatedState.objectsById?.[
                update.id
              ]?.transform
            );

          if (!actual) {
            return false;
          }

          return Object.values(
            WORKSPACE_PROPERTY_TRANSFORMS
          ).every(
            (key) =>
              actual[key].every(
                (value, index) =>
                  almostEqual(
                    value,
                    update.transform[key][
                      index
                    ]
                  )
              )
          );
        }
      );

    if (!verified) {
      return createFailure(
        'The resulting transform could not be verified.',
        'TRANSFORM_VERIFICATION_FAILED'
      );
    }

    return {
      ok: true,
      changed: true,
      verified: true,

      updatedIds:
        plan.updates.map(
          (update) => update.id
        ),
    };
  };

// ============================================================
// 14. INLINE ICON COMPONENT
// ============================================================

const ICON_PATHS =
  Object.freeze({
    properties:
      'M3 5h18v2H3zm0 6h18v2H3zm0 6h18v2H3zM7 3h2v6H7zm8 6h2v6h-2zm-5 6h2v6h-2z',

    cube:
      'M12 2 3 7v10l9 5 9-5V7l-9-5zm0 2.3L18 7.6l-6 3.3-6-3.3L12 4.3zM5 9.3l6 3.3v6.8l-6-3.3V9.3zm8 10.1v-6.8l6-3.3v6.8l-6 3.3z',

    expand:
      'm5 9 7 7 7-7-1.4-1.4-5.6 5.6-5.6-5.6L5 9z',

    reset:
      'M12 5a7 7 0 11-6.7 9H3.2A9 9 0 1012 3H8l3-3-1.4-1.4L4 4l5.6 5.4L11 8 8 5h4z',

    lock:
      'M12 2a5 5 0 00-5 5v3H4v12h16V10h-3V7a5 5 0 00-5-5zm-3 5a3 3 0 016 0v3H9V7zm-3 5h12v8H6z',

    link:
      'M8 7H5a5 5 0 000 10h3v-2H5a3 3 0 010-6h3zm8 0v2h3a3 3 0 010 6h-3v2h3a5 5 0 000-10zM7 11h10v2H7z',

    material:
      'M12 2a10 10 0 100 20 10 10 0 000-20zm-2 3a2 2 0 110 4 2 2 0 010-4zm7 4a2 2 0 110 4 2 2 0 010-4zM6 12a2 2 0 110 4 2 2 0 010-4z',

    information:
      'M12 2a10 10 0 100 20 10 10 0 000-20zm-1 5h2v2h-2zm0 4h2v6h-2z',
  });

const PropertyIcon =
  memo(
    function PropertyIcon({
      name,
      size = 18,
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
        >
          <path
            d={
              ICON_PATHS[name] ??
              ICON_PATHS.properties
            }
          />
        </svg>
      );
    }
  );

// ============================================================
// 15. PROPERTY SECTION
// ============================================================

const PropertySection =
  memo(
    function PropertySection({
      title,
      expanded,
      onChange,
      children,
    }) {
      return (
        <Accordion
          expanded={expanded}
          onChange={onChange}
          disableGutters
          elevation={0}
          square
          sx={{
            bgcolor: 'transparent',

            borderBottom: '1px solid',

            borderColor: 'divider',

            '&::before': {
              display: 'none',
            },
          }}
        >
          <AccordionSummary
            expandIcon={
              <PropertyIcon
                name="expand"
                size={16}
              />
            }
            sx={{
              minHeight: 38,

              px: 1.5,

              '& .MuiAccordionSummary-content': {
                my: 0.75,
              },
            }}
          >
            <Typography
              variant="subtitle2"
              sx={{
                fontSize: 12,
                fontWeight: 700,
              }}
            >
              {title}
            </Typography>
          </AccordionSummary>

          <AccordionDetails
            sx={{
              px: 1.5,
              pt: 0.5,
              pb: 1.5,
            }}
          >
            {children}
          </AccordionDetails>
        </Accordion>
      );
    }
  );

// ============================================================
// 16. NUMERIC PROPERTY INPUT
//
// Commit only on Enter or blur.
// Escape cancels the local draft.
// No history entry is created on each keystroke.
// ============================================================

const PropertyNumericInput =
  memo(
    function PropertyNumericInput({
      property,
      axis,
      value,
      mixed,
      available,
      disabled,
      axisColor,
      mixedPlaceholder,
      selectionKey,
      onCommit,
    }) {
      const displayValue =
        resolvePropertyDisplayValue(
          property,
          value
        );

      const formattedValue =
        mixed ||
        !available ||
        displayValue === null
          ? ''
          : String(displayValue);

      const [
        draft,
        setDraft,
      ] = useState(
        formattedValue
      );

      const [
        error,
        setError,
      ] = useState('');

      const editingRef =
        useRef(false);

      const dirtyRef =
        useRef(false);

      const cancelBlurRef =
        useRef(false);

      const baselineRef =
        useRef(null);

      const selectionRef =
        useRef(selectionKey);

      const limits =
        WORKSPACE_PROPERTY_LIMITS[
          property
        ];

      const unit =
        property === 'position'
          ? 'mm'
          : property === 'rotation'
            ? '°'
            : '×';

      useEffect(() => {
        const selectionChanged =
          selectionRef.current !==
          selectionKey;

        selectionRef.current =
          selectionKey;

        if (
          selectionChanged ||
          !editingRef.current ||
          disabled
        ) {
          editingRef.current =
            false;

          dirtyRef.current =
            false;

          setDraft(
            formattedValue
          );

          setError('');
        }
      }, [
        formattedValue,
        selectionKey,
        disabled,
      ]);

      const cancelEditing =
        useCallback(() => {
          dirtyRef.current =
            false;

          editingRef.current =
            false;

          setDraft(
            formattedValue
          );

          setError('');
        }, [
          formattedValue,
        ]);

      const commit =
        useCallback(() => {
          if (
            disabled ||
            !available ||
            !dirtyRef.current
          ) {
            return true;
          }

          const baseline =
            baselineRef.current;

          if (
            baseline &&
            (
              baseline.selectionKey !==
                selectionKey ||
              baseline.mixed !== mixed ||
              (
                !mixed &&
                !almostEqual(
                  baseline.value,
                  value
                )
              )
            )
          ) {
            setError(
              'Property changed while editing.'
            );

            return false;
          }

          const validation =
            validateWorkspacePropertyInput(
              property,
              draft
            );

          if (!validation.valid) {
            setError(
              validation.message
            );

            return false;
          }

          const result =
            onCommit({
              property,
              axis,

              value:
                validation.value,

              expectedSelectionKey:
                selectionKey,
            });

          if (
            result?.ok !== true
          ) {
            setError(
              result?.message ||
              'Unable to update property.'
            );

            return false;
          }

          dirtyRef.current =
            false;

          editingRef.current =
            false;

          setError('');

          setDraft(
            String(
              roundNumber(
                validation.displayValue,
                limits.precision
              )
            )
          );

          return true;
        }, [
          disabled,
          available,
          selectionKey,
          mixed,
          value,
          property,
          draft,
          axis,
          onCommit,
          limits.precision,
        ]);

      const handleFocus =
        () => {
          editingRef.current =
            true;

          baselineRef.current = {
            selectionKey,
            mixed,
            value,
          };
        };

      const handleBlur =
        () => {
          if (
            cancelBlurRef.current
          ) {
            cancelBlurRef.current =
              false;

            return;
          }

          const success =
            commit();

          editingRef.current =
            false;

          if (!success) {
            // Invalid drafts never reach
            // the centralized store.

            dirtyRef.current =
              false;

            setDraft(
              formattedValue
            );
          }
        };

      const handleKeyDown =
        (event) => {
          if (
            event.key === 'Enter'
          ) {
            event.preventDefault();
            event.stopPropagation();

            if (commit()) {
              event.target.blur();
            }

            return;
          }

          if (
            event.key === 'Escape'
          ) {
            event.preventDefault();
            event.stopPropagation();

            cancelBlurRef.current =
              true;

            cancelEditing();

            event.target.blur();
          }
        };

      return (
        <TextField
          fullWidth
          size="small"
          type="text"
          value={draft}
          disabled={
            disabled ||
            !available
          }
          error={
            Boolean(error)
          }
          placeholder={
            mixed
              ? mixedPlaceholder
              : '—'
          }
          helperText={
            error || undefined
          }
          onFocus={handleFocus}
          onBlur={handleBlur}
          onKeyDown={handleKeyDown}
          onChange={(event) => {
            dirtyRef.current =
              true;

            setDraft(
              event.target.value.slice(
                0,
                32
              )
            );

            setError('');
          }}
          inputProps={{
            inputMode: 'decimal',

            autoComplete: 'off',

            'aria-label':
              `${property} ${axis.toUpperCase()} ${unit}`,
          }}
          InputProps={{
            startAdornment: (
              <InputAdornment
                position="start"
              >
                <Typography
                  sx={{
                    fontSize: 12,
                    fontWeight: 800,
                    color: axisColor,
                  }}
                >
                  {axis.toUpperCase()}
                </Typography>
              </InputAdornment>
            ),

            endAdornment: (
              <InputAdornment
                position="end"
              >
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{
                    fontSize: 10,
                  }}
                >
                  {unit}
                </Typography>
              </InputAdornment>
            ),
          }}
          sx={{
            '& .MuiOutlinedInput-root': {
              minHeight: 36,
            },

            '& .MuiInputBase-input': {
              fontSize: 12,
              fontVariantNumeric:
                'tabular-nums',
              py: 0.8,
              px: 0.25,
            },

            '& .MuiFormHelperText-root': {
              fontSize: 10,
              mx: 0,
            },
          }}
        />
      );
    }
  );

// ============================================================
// 17. TRANSFORM PROPERTY GROUP
// ============================================================

const PropertyTransformGroup =
  memo(
    function PropertyTransformGroup({
      title,
      property,
      values,
      disabled,
      enableReset,
      axisColors,
      selectionKey,
      mixedPlaceholder,
      onCommit,
      onReset,
    }) {
      return (
        <Stack spacing={0.75}>
          <Stack
            direction="row"
            alignItems="center"
            justifyContent="space-between"
          >
            <Typography
              variant="caption"
              sx={{
                fontWeight: 700,
                color: 'text.secondary',
              }}
            >
              {title}
            </Typography>

            {enableReset && (
              <Tooltip
                title={
                  `Reset ${property}`
                }
              >
                <span>
                  <IconButton
                    size="small"
                    disabled={disabled}
                    aria-label={
                      `Reset ${property}`
                    }
                    onClick={() =>
                      onReset(property)
                    }
                    sx={{
                      p: 0.5,
                    }}
                  >
                    <PropertyIcon
                      name="reset"
                      size={14}
                    />
                  </IconButton>
                </span>
              </Tooltip>
            )}
          </Stack>

          <Box
            sx={{
              display: 'grid',

              gridTemplateColumns:
                'repeat(3, minmax(0, 1fr))',

              gap: 0.5,

              '@container (max-width: 280px)': {
                gridTemplateColumns:
                  '1fr',
              },
            }}
          >
            {WORKSPACE_PROPERTY_AXES.map(
              (axis, index) => (
                <PropertyNumericInput
                  key={
                    `${property}-${axis}`
                  }
                  property={property}
                  axis={axis}
                  value={
                    values[index]?.value
                  }
                  mixed={
                    values[index]?.mixed
                  }
                  available={
                    values[index]?.available
                  }
                  disabled={disabled}
                  axisColor={
                    axisColors[axis]
                  }
                  mixedPlaceholder={
                    mixedPlaceholder
                  }
                  selectionKey={
                    selectionKey
                  }
                  onCommit={onCommit}
                />
              )
            )}
          </Box>
        </Stack>
      );
    }
  );

// ============================================================
// 18. OBJECT NAME INPUT
// ============================================================

const PropertyNameInput =
  memo(
    function PropertyNameInput({
      object,
      disabled,
      maximumLength,
      onRename,
    }) {
      const [
        name,
        setName,
      ] = useState(
        object.name
      );

      const [
        error,
        setError,
      ] = useState('');

      const dirtyRef =
        useRef(false);

      const cancelRef =
        useRef(false);

      useEffect(() => {
        dirtyRef.current =
          false;

        setName(
          object.name
        );

        setError('');
      }, [
        object.id,
        object.name,
      ]);

      const commit =
        () => {
          if (
            disabled ||
            !dirtyRef.current
          ) {
            return true;
          }

          const normalized =
            name.trim();

          if (
            !normalized ||
            normalized.length >
              maximumLength ||
            hasUnsupportedControlCharacters(
              normalized
            )
          ) {
            setError(
              'Enter a valid object name.'
            );

            return false;
          }

          const result =
            onRename(
              object.id,
              normalized
            );

          if (
            result?.ok !== true
          ) {
            setError(
              result?.message ||
              'Unable to rename object.'
            );

            return false;
          }

          dirtyRef.current =
            false;

          setError('');

          return true;
        };

      return (
        <TextField
          fullWidth
          size="small"
          label="Object name"
          value={name}
          disabled={disabled}
          error={
            Boolean(error)
          }
          helperText={
            error || undefined
          }
          inputProps={{
            maxLength:
              maximumLength,
          }}
          onChange={(event) => {
            dirtyRef.current =
              true;

            setName(
              event.target.value
            );

            setError('');
          }}
          onBlur={() => {
            if (
              cancelRef.current
            ) {
              cancelRef.current =
                false;

              return;
            }

            if (!commit()) {
              dirtyRef.current =
                false;

              setName(
                object.name
              );
            }
          }}
          onKeyDown={(event) => {
            if (
              event.key === 'Enter'
            ) {
              event.preventDefault();
              event.stopPropagation();

              if (commit()) {
                event.target.blur();
              }
            }

            if (
              event.key === 'Escape'
            ) {
              event.preventDefault();
              event.stopPropagation();

              cancelRef.current =
                true;

              dirtyRef.current =
                false;

              setName(
                object.name
              );

              setError('');

              event.target.blur();
            }
          }}
          sx={{
            '& .MuiInputBase-input': {
              fontSize: 12,
            },
          }}
        />
      );
    }
  );

// ============================================================
// 19. READ-ONLY PROPERTY ROW
// ============================================================

const PropertyInformationRow =
  memo(
    function PropertyInformationRow({
      label,
      value,
    }) {
      return (
        <Stack
          direction="row"
          alignItems="flex-start"
          justifyContent="space-between"
          spacing={1}
        >
          <Typography
            variant="caption"
            color="text.secondary"
            sx={{
              flexShrink: 0,
            }}
          >
            {label}
          </Typography>

          <Typography
            variant="caption"
            title={
              String(value)
            }
            sx={{
              minWidth: 0,

              textAlign: 'right',

              overflowWrap:
                'anywhere',

              fontWeight: 500,
            }}
          >
            {value}
          </Typography>
        </Stack>
      );
    }
  );

// ============================================================
// 20. EMPTY SELECTION STATE
// ============================================================

const WorkspacePropertiesEmptyState =
  memo(
    function WorkspacePropertiesEmptyState({
      message,
    }) {
      return (
        <Stack
          alignItems="center"
          justifyContent="center"
          spacing={1.5}
          sx={{
            minHeight: 220,
            flex: 1,
            p: 3,
            textAlign: 'center',
          }}
        >
          <Box
            sx={{
              width: 64,
              height: 64,

              display: 'grid',
              placeItems: 'center',

              bgcolor:
                'action.hover',

              color:
                'text.disabled',

              borderRadius: 3,
            }}
          >
            <PropertyIcon
              name="cube"
              size={34}
            />
          </Box>

          <Typography
            variant="subtitle2"
            color="text.secondary"
          >
            No object selected
          </Typography>

          <Typography
            variant="caption"
            color="text.disabled"
          >
            {message}
          </Typography>
        </Stack>
      );
    }
  );

// ============================================================
// 21. MAIN PROPERTIES COMPONENT
// ============================================================

export const WorkspaceProperties =
  memo(
    function WorkspaceProperties({
      options = EMPTY_OBJECT,

      disabled = false,

      className,

      sx,

      onPropertyChange,

      onTransformChange,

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
            resolveWorkspacePropertiesConfig(
              options
            ),
          [options]
        );

      const [
        uniformScale,
        setUniformScale,
      ] = useState(
        config.defaultUniformScale
      );

      const [
        expandedSections,
        setExpandedSections,
      ] = useState(
        () =>
          new Set(
            config.expandedSections
          )
      );

      const [
        feedback,
        setFeedback,
      ] = useState(null);

      const operationRef =
        useRef(false);

      const selection =
        useMemo(
          () =>
            resolveWorkspacePropertySelection(
              objectsById,
              selectedObjectIds,
              primarySelectedObjectId
            ),
          [
            objectsById,
            selectedObjectIds,
            primarySelectedObjectId,
          ]
        );

      const selectionKey =
        JSON.stringify(
          [...selection.ids].sort()
        );

      const mixedTransform =
        useMemo(
          () =>
            resolveWorkspaceMixedTransform(
              selection.objects
            ),
          [selection.objects]
        );

      const material =
        useMemo(
          () =>
            resolveWorkspaceMixedValue(
              selection.objects.map(
                (object) =>
                  object.material
              )
            ),
          [selection.objects]
        );

      const visibility =
        useMemo(
          () =>
            resolveWorkspaceMixedValue(
              selection.objects.map(
                (object) =>
                  object.visible
              )
            ),
          [selection.objects]
        );

      const locking =
        useMemo(
          () =>
            resolveWorkspaceMixedValue(
              selection.objects.map(
                (object) =>
                  object.locked
              )
            ),
          [selection.objects]
        );

      const axisColors =
        useMemo(
          () => ({
            x:
              getWorkspaceToken(
                tokens,
                'axes.x.color',
                WORKSPACE_PROPERTY_AXIS_COLORS.x
              ),

            y:
              getWorkspaceToken(
                tokens,
                'axes.y.color',
                WORKSPACE_PROPERTY_AXIS_COLORS.y
              ),

            z:
              getWorkspaceToken(
                tokens,
                'axes.z.color',
                WORKSPACE_PROPERTY_AXIS_COLORS.z
              ),
          }),
          [tokens]
        );

      const ready =
        workspace.enabled === true &&
        workspace.ready === true &&
        initialized &&
        config.enabled &&
        !disabled;

      const multipleSelectionAllowed =
        !selection.isMultiple ||
        config.enableMultipleSelection;

      const canTransform =
        ready &&
        selection.canTransform &&
        multipleSelectionAllowed &&
        capabilities.objectTransforms !== false;

      const canRename =
        ready &&
        config.enableRename &&
        selection.count === 1 &&
        !selection.primary?.locked;

      // ======================================================
      // FEEDBACK LIFECYCLE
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
      // ACTION FEEDBACK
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
            } else if (
              result.changed
            ) {
              safeInvoke(
                onPropertyChange,
                {
                  action,
                  result,
                  ...details,
                }
              );
            }

            return result;
          },
          [
            onActionError,
            onPropertyChange,
          ]
        );

      // ======================================================
      // LIVE SELECTION
      // ======================================================

      const getLiveSelection =
        useCallback(() => {
          const state =
            useWorkspaceStore.getState();

          return resolveWorkspacePropertySelection(
            state.objectsById ??
              EMPTY_OBJECT,

            state.selectedObjectIds ??
              EMPTY_ARRAY,

            state.primarySelectedObjectId
          );
        }, []);

      // ======================================================
      // SECTION EXPANSION
      // ======================================================

      const toggleSection =
        useCallback(
          (section) =>
            (_, expanded) => {
              setExpandedSections(
                (previous) => {
                  const next =
                    new Set(previous);

                  if (expanded) {
                    next.add(section);
                  } else {
                    next.delete(section);
                  }

                  return next;
                }
              );
            },
          []
        );

      // ======================================================
      // TRANSFORM COMMIT
      // ======================================================

      const handleTransformCommit =
        useCallback(
          ({
            property,
            axis,
            value,
            expectedSelectionKey,
          }) => {
            if (
              !canTransform ||
              operationRef.current
            ) {
              return createFailure(
                'The current selection cannot be transformed.'
              );
            }

            const enabled =
              property === 'position'
                ? config.enablePosition
                : property === 'rotation'
                  ? config.enableRotation
                  : property === 'scale'
                    ? config.enableScale
                    : false;

            if (!enabled) {
              return createFailure(
                'This transform property is disabled.'
              );
            }

            const liveSelection =
              getLiveSelection();

            const liveKey =
              JSON.stringify(
                [...liveSelection.ids].sort()
              );

            if (
              liveKey !==
                expectedSelectionKey ||
              !liveSelection.canTransform
            ) {
              return createFailure(
                'The selected objects changed.',
                'STALE_SELECTION'
              );
            }

            operationRef.current =
              true;

            try {
              const plan =
                createWorkspacePropertyTransformPlan({
                  objects:
                    liveSelection.objects,

                  property,
                  axis,
                  value,

                  uniformScale:
                    config.enableUniformScale &&
                    uniformScale,
                });

              const result =
                commitWorkspacePropertyTransformPlan(
                  plan,
                  actions
                );

              reportResult(
                'transform',
                result,
                {
                  property,
                  axis,
                  value,

                  ids:
                    liveSelection.ids,
                }
              );

              if (
                result.ok === true &&
                result.changed
              ) {
                safeInvoke(
                  onTransformChange,
                  {
                    property,
                    axis,
                    value,

                    objectIds:
                      result.updatedIds,
                  }
                );
              }

              return result;
            } finally {
              operationRef.current =
                false;
            }
          },
          [
            canTransform,
            config.enablePosition,
            config.enableRotation,
            config.enableScale,
            config.enableUniformScale,
            uniformScale,
            getLiveSelection,
            actions,
            reportResult,
            onTransformChange,
          ]
        );

      // ======================================================
      // TRANSFORM RESET
      // ======================================================

      const handleResetTransform =
        useCallback(
          (
            property = 'all'
          ) => {
            if (
              !canTransform ||
              !config.enableReset ||
              operationRef.current
            ) {
              return;
            }

            const allowed =
              property === 'all'
                ? (
                    config.enablePosition &&
                    config.enableRotation &&
                    config.enableScale
                  )
                : property === 'position'
                  ? config.enablePosition
                  : property === 'rotation'
                    ? config.enableRotation
                    : property === 'scale'
                      ? config.enableScale
                      : false;

            if (!allowed) {
              return;
            }

            const liveSelection =
              getLiveSelection();

            const liveKey =
              JSON.stringify(
                [...liveSelection.ids].sort()
              );

            if (
              liveKey !== selectionKey ||
              !liveSelection.canTransform
            ) {
              reportResult(
                'reset-transform',
                createFailure(
                  'The selection changed.'
                )
              );

              return;
            }

            operationRef.current =
              true;

            try {
              const plan =
                createWorkspacePropertyResetPlan(
                  liveSelection.objects,
                  property
                );

              const result =
                commitWorkspacePropertyTransformPlan(
                  plan,
                  actions
                );

              reportResult(
                'reset-transform',
                result,
                {
                  property,

                  ids:
                    liveSelection.ids,
                }
              );

              if (
                result.ok === true &&
                result.changed
              ) {
                safeInvoke(
                  onTransformChange,
                  {
                    property,

                    reset: true,

                    objectIds:
                      result.updatedIds,
                  }
                );
              }
            } finally {
              operationRef.current =
                false;
            }
          },
          [
            canTransform,
            config.enableReset,
            config.enablePosition,
            config.enableRotation,
            config.enableScale,
            selectionKey,
            getLiveSelection,
            actions,
            reportResult,
            onTransformChange,
          ]
        );

      // ======================================================
      // OBJECT RENAMING
      // ======================================================

      const handleRename =
        useCallback(
          (
            id,
            name
          ) => {
            if (!canRename) {
              return createFailure(
                'The object cannot be renamed.'
              );
            }

            const normalized =
              normalizeText(name);

            if (
              !normalized ||
              normalized.length >
                config.maximumNameLength ||
              hasUnsupportedControlCharacters(
                normalized
              )
            ) {
              return createFailure(
                'Invalid object name.'
              );
            }

            const liveSelection =
              getLiveSelection();

            const object =
              liveSelection.primary;

            if (
              liveSelection.count !== 1 ||
              object?.id !== id ||
              object.locked
            ) {
              return createFailure(
                'The object is no longer editable.'
              );
            }

            if (
              object.name ===
              normalized
            ) {
              return createSuccess(false);
            }

            const result =
              executeAction(
                actions.renamePreviewObject,
                id,
                normalized
              );

            if (
              result.ok === false
            ) {
              return reportResult(
                'rename',
                result,
                { id }
              );
            }

            const actual =
              useWorkspaceStore
                .getState()
                .objectsById?.[id];

            return reportResult(
              'rename',

              actual?.name ===
                normalized
                ? createSuccess(true)
                : createFailure(
                    'Object rename could not be verified.'
                  ),

              { id }
            );
          },
          [
            canRename,
            config.maximumNameLength,
            getLiveSelection,
            actions,
            reportResult,
          ]
        );

      // ======================================================
      // VISIBILITY CONTROL
      //
      // Single-object flag changes only.
      // Batch flag actions require a verified
      // atomic store contract.
      // ======================================================

      const handleVisibilityChange =
        useCallback(
          (_, visible) => {
            if (
              !ready ||
              !config.enableVisibility
            ) {
              return;
            }

            const liveSelection =
              getLiveSelection();

            const object =
              liveSelection.primary;

            if (
              liveSelection.count !== 1 ||
              object?.id !==
                selection.primary?.id
            ) {
              return;
            }

            if (
              object.visible === visible
            ) {
              return;
            }

            const result =
              executeAction(
                actions.setObjectVisibility,
                object.id,
                visible
              );

            const actual =
              useWorkspaceStore
                .getState()
                .objectsById?.[
                  object.id
                ];

            reportResult(
              'visibility',

              result.ok === false
                ? result
                : actual &&
                    (
                      actual.visible !== false
                    ) === visible
                  ? createSuccess(true)
                  : createFailure(
                      'Visibility change could not be verified.'
                    ),

              {
                id: object.id,
                visible,
              }
            );
          },
          [
            ready,
            config.enableVisibility,
            selection.primary?.id,
            getLiveSelection,
            actions,
            reportResult,
          ]
        );

      // ======================================================
      // LOCKING CONTROL
      // ======================================================

      const handleLockChange =
        useCallback(
          (_, locked) => {
            if (
              !ready ||
              !config.enableLocking
            ) {
              return;
            }

            const liveSelection =
              getLiveSelection();

            const object =
              liveSelection.primary;

            if (
              liveSelection.count !== 1 ||
              object?.id !==
                selection.primary?.id
            ) {
              return;
            }

            if (
              object.locked === locked
            ) {
              return;
            }

            const result =
              executeAction(
                actions.setObjectLocked,
                object.id,
                locked
              );

            const actual =
              useWorkspaceStore
                .getState()
                .objectsById?.[
                  object.id
                ];

            reportResult(
              'locking',

              result.ok === false
                ? result
                : actual &&
                    (
                      actual.locked === true
                    ) === locked
                  ? createSuccess(true)
                  : createFailure(
                      'Lock change could not be verified.'
                    ),

              {
                id: object.id,
                locked,
              }
            );
          },
          [
            ready,
            config.enableLocking,
            selection.primary?.id,
            getLiveSelection,
            actions,
            reportResult,
          ]
        );

      // ======================================================
      // COMPONENT RENDER
      // ======================================================

      return (
        <Box
          component="section"
          aria-label="CAD Workspace Properties"
          className={className}
          data-workspace-properties="true"
          sx={{
            display: 'flex',

            flexDirection: 'column',

            width: '100%',

            height: '100%',

            minHeight: 0,

            minWidth: 0,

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
          {/* Properties header */}

          <Stack
            direction="row"
            alignItems="center"
            spacing={1}
            sx={{
              px: 1.5,
              py: 1,
              minHeight: 42,
            }}
          >
            <PropertyIcon
              name="properties"
              color={
                theme.palette.primary.main
              }
            />

            <Typography
              variant="subtitle2"
              sx={{
                flex: 1,
                fontWeight: 700,
                fontSize: 13,
              }}
            >
              Properties
            </Typography>

            {selection.hasSelection && (
              <Chip
                size="small"
                label={
                  `${selection.count} selected`
                }
                color="primary"
                variant="outlined"
                sx={{
                  height: 22,
                  fontSize: 10,
                }}
              />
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
                m: 1,
                fontSize: 11,
              }}
            >
              {feedback.message}
            </Alert>
          )}

          {!initialized ? (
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
          ) : !selection.hasSelection ? (
            <WorkspacePropertiesEmptyState
              message={
                config.emptyMessage
              }
            />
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
              {/* Selected object summary */}

              <Stack
                direction="row"
                alignItems="center"
                spacing={1.25}
                sx={{
                  p: 1.5,

                  bgcolor:
                    alpha(
                      theme.palette.primary.main,
                      theme.palette.mode === 'dark'
                        ? 0.08
                        : 0.04
                    ),
                }}
              >
                <Box
                  sx={{
                    width: 40,
                    height: 40,

                    display: 'grid',
                    placeItems: 'center',

                    flexShrink: 0,

                    borderRadius: 1.5,

                    bgcolor:
                      'action.hover',

                    color:
                      'primary.main',
                  }}
                >
                  <PropertyIcon
                    name="cube"
                    size={24}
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
                    variant="subtitle2"
                    sx={{
                      fontSize: 13,
                      fontWeight: 700,
                    }}
                  >
                    {selection.isMultiple
                      ? `${selection.count} objects`
                      : selection.primary.name}
                  </Typography>

                  <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{
                      textTransform:
                        'capitalize',
                    }}
                  >
                    {selection.isMultiple
                      ? 'Multiple selection'
                      : selection.primary.type}
                  </Typography>
                </Box>

                {selection.lockedObjects.length > 0 && (
                  <PropertyIcon
                    name="lock"
                    color={
                      theme.palette.warning.main
                    }
                  />
                )}
              </Stack>

              {selection.lockedObjects.length > 0 && (
                <Alert
                  severity="warning"
                  sx={{
                    m: 1,
                    fontSize: 11,
                  }}
                >
                  {selection.lockedObjects.length}{' '}
                  selected object(s) are locked.
                  Transform editing is disabled
                  until all selected objects
                  are unlocked.
                </Alert>
              )}

              {selection.invalidObjects.length > 0 && (
                <Alert
                  severity="error"
                  sx={{
                    m: 1,
                    fontSize: 11,
                  }}
                >
                  Invalid transform data detected.
                  Editing is disabled.
                </Alert>
              )}

              {selection.staleIds.length > 0 && (
                <Alert
                  severity="warning"
                  sx={{
                    m: 1,
                    fontSize: 11,
                  }}
                >
                  Stale selection detected.
                  Select the objects again.
                </Alert>
              )}

              {!multipleSelectionAllowed && (
                <Alert
                  severity="info"
                  sx={{
                    m: 1,
                    fontSize: 11,
                  }}
                >
                  Multiple-object editing
                  is disabled.
                </Alert>
              )}

              {/* Object information */}

              {config.showInformation && (
                <PropertySection
                  title="Object Information"
                  expanded={
                    expandedSections.has(
                      'information'
                    )
                  }
                  onChange={
                    toggleSection(
                      'information'
                    )
                  }
                >
                  <Stack spacing={1.25}>
                    {selection.count === 1 ? (
                      <>
                        <PropertyNameInput
                          key={
                            selection.primary.id
                          }
                          object={
                            selection.primary
                          }
                          disabled={
                            !canRename
                          }
                          maximumLength={
                            config.maximumNameLength
                          }
                          onRename={
                            handleRename
                          }
                        />

                        <PropertyInformationRow
                          label="Object ID"
                          value={
                            selection.primary.id
                          }
                        />

                        <PropertyInformationRow
                          label="Object type"
                          value={
                            selection.primary.type
                          }
                        />
                      </>
                    ) : (
                      <PropertyInformationRow
                        label="Selected objects"
                        value={
                          selection.count
                        }
                      />
                    )}

                    <PropertyInformationRow
                      label="Geometry"
                      value="Preview only"
                    />

                    <PropertyInformationRow
                      label="Units"
                      value="Millimeters"
                    />

                    <PropertyInformationRow
                      label="Coordinate system"
                      value="Right-handed, Y-up"
                    />
                  </Stack>
                </PropertySection>
              )}

              {/* Transform properties */}

              {config.showTransform && (
                <PropertySection
                  title="Transform"
                  expanded={
                    expandedSections.has(
                      'transform'
                    )
                  }
                  onChange={
                    toggleSection(
                      'transform'
                    )
                  }
                >
                  <Stack spacing={2}>
                    <PropertyTransformGroup
                      title="Position"
                      property="position"
                      values={
                        mixedTransform.position
                      }
                      disabled={
                        !canTransform ||
                        !config.enablePosition
                      }
                      enableReset={
                        config.enableReset
                      }
                      axisColors={axisColors}
                      selectionKey={selectionKey}
                      mixedPlaceholder={
                        config.mixedValuePlaceholder
                      }
                      onCommit={
                        handleTransformCommit
                      }
                      onReset={
                        handleResetTransform
                      }
                    />

                    <Divider />

                    <PropertyTransformGroup
                      title="Rotation"
                      property="rotation"
                      values={
                        mixedTransform.rotation
                      }
                      disabled={
                        !canTransform ||
                        !config.enableRotation
                      }
                      enableReset={
                        config.enableReset
                      }
                      axisColors={axisColors}
                      selectionKey={selectionKey}
                      mixedPlaceholder={
                        config.mixedValuePlaceholder
                      }
                      onCommit={
                        handleTransformCommit
                      }
                      onReset={
                        handleResetTransform
                      }
                    />

                    <Divider />

                    <PropertyTransformGroup
                      title="Scale"
                      property="scale"
                      values={
                        mixedTransform.scale
                      }
                      disabled={
                        !canTransform ||
                        !config.enableScale
                      }
                      enableReset={
                        config.enableReset
                      }
                      axisColors={axisColors}
                      selectionKey={selectionKey}
                      mixedPlaceholder={
                        config.mixedValuePlaceholder
                      }
                      onCommit={
                        handleTransformCommit
                      }
                      onReset={
                        handleResetTransform
                      }
                    />

                    {config.enableUniformScale && (
                      <Stack
                        direction="row"
                        alignItems="center"
                        spacing={0.75}
                      >
                        <PropertyIcon
                          name="link"
                          size={16}
                          color={
                            uniformScale
                              ? theme.palette.primary.main
                              : theme.palette.text.secondary
                          }
                        />

                        <Typography
                          variant="caption"
                          sx={{
                            flex: 1,
                          }}
                        >
                          Uniform scaling
                        </Typography>

                        <Switch
                          size="small"
                          checked={
                            uniformScale
                          }
                          disabled={
                            !canTransform ||
                            !config.enableScale
                          }
                          inputProps={{
                            'aria-label':
                              'Enable uniform scaling',
                          }}
                          onChange={(_, checked) =>
                            setUniformScale(
                              checked
                            )
                          }
                        />
                      </Stack>
                    )}

                    {selection.isMultiple && (
                      <Typography
                        variant="caption"
                        color="text.secondary"
                      >
                        Mixed values indicate
                        different object transforms.
                        Editing applies the entered
                        value to each selected object
                        independently.
                      </Typography>
                    )}

                    {config.enableReset && (
                      <Button
                        fullWidth
                        size="small"
                        variant="outlined"
                        disabled={
                          !canTransform ||
                          !config.enablePosition ||
                          !config.enableRotation ||
                          !config.enableScale
                        }
                        startIcon={
                          <PropertyIcon
                            name="reset"
                            size={15}
                          />
                        }
                        onClick={() =>
                          handleResetTransform(
                            'all'
                          )
                        }
                        sx={{
                          fontSize: 11,
                        }}
                      >
                        Reset All Transforms
                      </Button>
                    )}
                  </Stack>
                </PropertySection>
              )}

              {/* Appearance */}

              {config.showAppearance && (
                <PropertySection
                  title="Appearance"
                  expanded={
                    expandedSections.has(
                      'appearance'
                    )
                  }
                  onChange={
                    toggleSection(
                      'appearance'
                    )
                  }
                >
                  <Stack spacing={1.25}>
                    <Stack
                      direction="row"
                      alignItems="center"
                      spacing={1}
                      sx={{
                        p: 1,

                        bgcolor:
                          'action.hover',

                        borderRadius: 1,
                      }}
                    >
                      <PropertyIcon
                        name="material"
                        size={22}
                        color={
                          theme.palette.text.secondary
                        }
                      />

                      <Box
                        sx={{
                          flex: 1,
                          minWidth: 0,
                        }}
                      >
                        <Typography
                          variant="caption"
                          color="text.secondary"
                        >
                          Preview material
                        </Typography>

                        <Typography
                          variant="body2"
                          noWrap
                          sx={{
                            fontSize: 12,
                            textTransform:
                              'capitalize',
                          }}
                        >
                          {material.mixed
                            ? 'Mixed materials'
                            : material.value ??
                              'Default preview'}
                        </Typography>
                      </Box>
                    </Stack>

                    <PropertyInformationRow
                      label="Material editing"
                      value="Read only"
                    />

                    <PropertyInformationRow
                      label="Manufacturing"
                      value="Not validated"
                    />

                    <Typography
                      variant="caption"
                      color="text.secondary"
                    >
                      Preview materials are
                      visual representations,
                      not certified manufacturing
                      specifications.
                    </Typography>
                  </Stack>
                </PropertySection>
              )}

              {/* Object state */}

              {config.showObjectState && (
                <PropertySection
                  title="Object State"
                  expanded={
                    expandedSections.has(
                      'objectState'
                    )
                  }
                  onChange={
                    toggleSection(
                      'objectState'
                    )
                  }
                >
                  <Stack spacing={0.5}>
                    <FormControlLabel
                      label={
                        visibility.mixed
                          ? 'Visible — Mixed'
                          : 'Visible'
                      }
                      labelPlacement="start"
                      control={
                        <Switch
                          size="small"
                          checked={
                            visibility.value === true
                          }
                          disabled={
                            !ready ||
                            !config.enableVisibility ||
                            selection.isMultiple
                          }
                          onChange={
                            handleVisibilityChange
                          }
                        />
                      }
                      sx={{
                        mx: 0,

                        justifyContent:
                          'space-between',

                        '& .MuiFormControlLabel-label': {
                          fontSize: 12,
                        },
                      }}
                    />

                    <FormControlLabel
                      label={
                        locking.mixed
                          ? 'Locked — Mixed'
                          : 'Locked'
                      }
                      labelPlacement="start"
                      control={
                        <Switch
                          size="small"
                          color="warning"
                          checked={
                            locking.value === true
                          }
                          disabled={
                            !ready ||
                            !config.enableLocking ||
                            selection.isMultiple
                          }
                          onChange={
                            handleLockChange
                          }
                        />
                      }
                      sx={{
                        mx: 0,

                        justifyContent:
                          'space-between',

                        '& .MuiFormControlLabel-label': {
                          fontSize: 12,
                        },
                      }}
                    />

                    {selection.isMultiple && (
                      <Typography
                        variant="caption"
                        color="text.secondary"
                      >
                        Select one object to
                        modify visibility or
                        locking.
                      </Typography>
                    )}
                  </Stack>
                </PropertySection>
              )}

              {/* Optional diagnostics */}

              {config.showDiagnostics && (
                <PropertySection
                  title="Diagnostics"
                  expanded={
                    expandedSections.has(
                      'diagnostics'
                    )
                  }
                  onChange={
                    toggleSection(
                      'diagnostics'
                    )
                  }
                >
                  <Stack spacing={0.75}>
                    <PropertyInformationRow
                      label="Workspace ready"
                      value={
                        ready ? 'Yes' : 'No'
                      }
                    />

                    <PropertyInformationRow
                      label="Valid transforms"
                      value={
                        selection.invalidObjects.length === 0
                          ? 'Yes'
                          : 'No'
                      }
                    />

                    <PropertyInformationRow
                      label="Editable objects"
                      value={
                        selection.editableObjects.length
                      }
                    />

                    <PropertyInformationRow
                      label="Stale selections"
                      value={
                        selection.staleIds.length
                      }
                    />

                    <PropertyInformationRow
                      label="Exact CAD"
                      value="Disabled"
                    />

                    <PropertyInformationRow
                      label="Version"
                      value={
                        WORKSPACE_PROPERTIES_VERSION
                      }
                    />
                  </Stack>
                </PropertySection>
              )}
            </Box>
          )}

          {/* Properties footer */}

          <Divider />

          <Stack
            direction="row"
            alignItems="center"
            spacing={0.75}
            sx={{
              px: 1.5,
              py: 0.75,
            }}
          >
            <PropertyIcon
              name="information"
              size={14}
              color={
                theme.palette.text.secondary
              }
            />

            <Typography
              variant="caption"
              color="text.secondary"
              sx={{
                fontSize: 10,
              }}
            >
              mm · degrees · scale factor
            </Typography>
          </Stack>
        </Box>
      );
    }
  );

WorkspaceProperties.displayName =
  'WorkspaceProperties';

// ============================================================
// 22. CONFIGURATION VALIDATION
// ============================================================

export const validateWorkspacePropertiesConfig =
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
          'Invalid Properties configuration.',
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
      config.enableUniformScale &&
      !config.enableScale
    ) {
      warnings.push(
        'Uniform scaling requires scale editing.'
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
// 23. INTEGRATION DIAGNOSTICS
// ============================================================

export const getWorkspacePropertiesDiagnostics =
  (
    options = EMPTY_OBJECT
  ) => {
    const state =
      useWorkspaceStore.getState();

    const config =
      resolveWorkspacePropertiesConfig(
        options
      );

    const validation =
      validateWorkspacePropertiesConfig(
        config
      );

    const selection =
      resolveWorkspacePropertySelection(
        state.objectsById ??
          EMPTY_OBJECT,

        state.selectedObjectIds ??
          EMPTY_ARRAY,

        state.primarySelectedObjectId
      );

    const requiredActions = [
      'updateObjectTransform',
      'updateObjectTransforms',
      'renamePreviewObject',
      'setObjectVisibility',
      'setObjectLocked',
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
      const name of requiredActions
    ) {
      if (
        !actionAvailability[name]
      ) {
        errors.push(
          `Missing workspace action: ${name}`
        );
      }
    }

    if (
      selection.invalidObjects.length > 0
    ) {
      errors.push(
        'Invalid selected object transforms.'
      );
    }

    if (
      selection.staleIds.length > 0
    ) {
      warnings.push(
        'Stale selection identifiers detected.'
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
      'Transform batch action signatures require local verification.'
    );

    warnings.push(
      'Atomic undo/redo history behavior requires local verification.'
    );

    warnings.push(
      'Batch visibility and locking remain disabled.'
    );

    warnings.push(
      'WorkspacePage mounting and runtime verification remain pending.'
    );

    return {
      version:
        WORKSPACE_PROPERTIES_VERSION,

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
        positionUnit: 'mm',
        internalRotationUnit: 'rad',
        displayRotationUnit: 'deg',
        scaleUnit: 'dimensionless',
      },

      selection: {
        count:
          selection.count,

        primaryObjectId:
          selection.primary?.id ??
          null,

        editableCount:
          selection.editableObjects.length,

        lockedCount:
          selection.lockedObjects.length,

        invalidCount:
          selection.invalidObjects.length,

        staleIds:
          selection.staleIds,

        canTransform:
          selection.canTransform,
      },

      limits:
        WORKSPACE_PROPERTY_LIMITS,

      actions:
        actionAvailability,

      features: {
        objectInformation: true,
        positionEditing: true,
        rotationEditing: true,
        scaleEditing: true,
        uniformScaling: true,
        mixedValues: true,
        multipleObjectTransforms: true,
        resetTransforms: true,
        objectRenaming: true,
        objectVisibility: true,
        objectLocking: true,
        lockedObjectProtection: true,
        centralizedTheme: true,
        controlledNumericInputs: true,
        commitOnBlur: true,
        commitOnEnter: true,
        cancelOnEscape: true,

        groupPivotTransforms: false,
        batchVisibility: false,
        batchLocking: false,
        materialEditing: false,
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
// 24. DEFAULT EXPORT
// ============================================================

export default WorkspaceProperties;

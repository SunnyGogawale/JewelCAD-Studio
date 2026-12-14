
// web/src/features/cad/components/WorkspaceGrid.jsx

import {
  memo,
  useEffect,
  useMemo,
  useRef,
} from 'react';

import {
  useFrame,
  useThree,
} from '@react-three/fiber';

import * as THREE from 'three';

import {
  useWorkspaceStore,
} from '../store/workspaceStore.js';

import {
  useWorkspaceTokens,
} from '../providers/WorkspaceProvider.jsx';

/**
 * JewelCAD Studio
 * Phase 4 — Step 4.2.7
 * CAD Workspace Grid & Construction Planes
 *
 * Coordinate system:
 * - Right-handed
 * - Y-up
 * - Millimeters
 * - Radians
 *
 * Construction planes:
 * - XZ: Horizontal ground plane
 * - XY: Vertical front plane
 * - YZ: Vertical side plane
 *
 * Architecture:
 * - Zustand stores serializable grid and plane settings.
 * - React Three Fiber owns declarative geometry and materials.
 * - WorkspaceProvider supplies centralized theme tokens.
 * - WorkspaceViewport owns camera and renderer instances.
 *
 * Integration assumptions:
 * - state.grid contains visible, size and divisions.
 * - state.constructionPlane contains plane, visible and offset.
 * - state.snapping contains enabled and translation settings.
 * - Grid size represents total width in millimeters.
 *
 * Existing repository files were unavailable for inspection.
 * Source contracts and local runtime remain unverified.
 *
 * This component provides reference visualization only.
 * Actual geometry snapping and exact CAD operations are disabled.
 *
 * All five unresolved Phase 3 steps remain deferred.
 */

// ============================================================
// 1. CONSTANTS
// ============================================================

export const WORKSPACE_GRID_VERSION = '1.0.0';

export const WORKSPACE_GRID_PLANES =
  Object.freeze({
    XY: 'XY',
    XZ: 'XZ',
    YZ: 'YZ',
  });

export const WORKSPACE_GRID_COORDINATE_SYSTEM =
  Object.freeze({
    handedness: 'right',
    upAxis: 'Y',
    lengthUnit: 'mm',
    rotationUnit: 'rad',
    defaultGroundPlane: 'XZ',
  });

export const WORKSPACE_GRID_PLANE_DEFINITIONS =
  Object.freeze({
    XY: Object.freeze({
      id: 'XY',

      label: 'XY Plane',

      horizontalAxis: 'X',

      verticalAxis: 'Y',

      normalAxis: 'Z',

      normal: Object.freeze([
        0,
        0,
        1,
      ]),

      rotation: Object.freeze([
        0,
        0,
        0,
      ]),
    }),

    XZ: Object.freeze({
      id: 'XZ',

      label: 'XZ Plane',

      horizontalAxis: 'X',

      verticalAxis: 'Z',

      normalAxis: 'Y',

      normal: Object.freeze([
        0,
        1,
        0,
      ]),

      rotation: Object.freeze([
        -Math.PI / 2,
        0,
        0,
      ]),
    }),

    YZ: Object.freeze({
      id: 'YZ',

      label: 'YZ Plane',

      horizontalAxis: 'Z',

      verticalAxis: 'Y',

      normalAxis: 'X',

      normal: Object.freeze([
        1,
        0,
        0,
      ]),

      rotation: Object.freeze([
        0,
        Math.PI / 2,
        0,
      ]),
    }),
  });

export const WORKSPACE_GRID_DEFAULTS =
  Object.freeze({
    enabled: true,

    visible: true,

    size: 200,

    divisions: 40,

    majorEvery: 5,

    adaptive: true,

    minimumSpacing: 0.01,

    maximumSpacing: 10000,

    minimumPixelSpacing: 12,

    maximumPixelSpacing: 60,

    preferredPixelSpacing: 24,

    maximumLines: 1200,

    minimumSize: 0.1,

    maximumSize: 1000000,

    minimumDivisions: 2,

    maximumDivisions: 2000,

    minorOpacity: 0.3,

    majorOpacity: 0.65,

    boundaryOpacity: 0.65,

    planeOpacity: 0.055,

    snappingOpacity: 0.8,

    showMinorLines: true,

    showMajorLines: true,

    showBoundary: true,

    showConstructionPlane: true,

    showSnappingIndicator: true,

    constructionPlane: 'XZ',

    constructionPlaneOffset: 0,

    maximumPlaneOffset: 1000000,

    planeSurfaceOffset: 0.0001,

    minorColor: '#78909C',

    majorColor: '#607D8B',

    boundaryColor: '#0F969C',

    planeColor: '#0C7075',

    snappingColor: '#0F969C',

    adaptiveHysteresis: 0.2,
  });

const EMPTY_OBJECT =
  Object.freeze({});

const SUPPORTED_PLANES =
  Object.freeze(
    Object.values(
      WORKSPACE_GRID_PLANES
    )
  );

const RESTRICTED_CAPABILITIES =
  Object.freeze({
    exactCadModelling: false,

    geometryWorkerExecution: false,

    geometryExport: false,

    manufacturingValidation: false,

    projectPersistence: false,

    projectIntegration: false,

    backendIntegration: false,

    actualGeometrySnapping: false,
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
  clamp(
    isFiniteNumber(value)
      ? value
      : fallback,
    minimum,
    maximum
  );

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

const normalizeColor = (
  value,
  fallback
) => {
  if (
    typeof value !== 'string'
  ) {
    return fallback;
  }

  const color =
    value.trim();

  return /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(
    color
  )
    ? color
    : fallback;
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

const roundPrecision = (
  value,
  precision = 10
) =>
  Number(
    value.toPrecision(
      precision
    )
  );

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
        '[JewelCAD] Grid callback failed:',
        error
      );
    }

    return undefined;
  }
};

const disableRaycast =
  () => null;

// ============================================================
// 3. GRID CONFIGURATION
// ============================================================

export const resolveWorkspaceGridConfig = (
  options = EMPTY_OBJECT
) => {
  const source =
    isPlainObject(options)
      ? options
      : EMPTY_OBJECT;

  const defaults =
    WORKSPACE_GRID_DEFAULTS;

  const minimumSize =
    normalizeNumber(
      source.minimumSize,
      defaults.minimumSize,
      0.001,
      1000
    );

  const maximumSize =
    normalizeNumber(
      source.maximumSize,
      defaults.maximumSize,
      minimumSize,
      10000000
    );

  const minimumSpacing =
    normalizeNumber(
      source.minimumSpacing,
      defaults.minimumSpacing,
      0.000001,
      100
    );

  const maximumSpacing =
    normalizeNumber(
      source.maximumSpacing,
      defaults.maximumSpacing,
      minimumSpacing,
      1000000
    );

  const minimumDivisions =
    normalizeInteger(
      source.minimumDivisions,
      defaults.minimumDivisions,
      2,
      100
    );

  const maximumDivisions =
    normalizeInteger(
      source.maximumDivisions,
      defaults.maximumDivisions,
      minimumDivisions,
      10000
    );

  const minimumPixelSpacing =
    normalizeNumber(
      source.minimumPixelSpacing,
      defaults.minimumPixelSpacing,
      4,
      100
    );

  const maximumPixelSpacing =
    normalizeNumber(
      source.maximumPixelSpacing,
      defaults.maximumPixelSpacing,
      minimumPixelSpacing,
      300
    );

  return Object.freeze({
    enabled:
      source.enabled !== false,

    visible:
      source.visible !== false,

    adaptive:
      source.adaptive !== false,

    size:
      normalizeNumber(
        source.size,
        defaults.size,
        minimumSize,
        maximumSize
      ),

    divisions:
      normalizeInteger(
        source.divisions,
        defaults.divisions,
        minimumDivisions,
        maximumDivisions
      ),

    majorEvery:
      normalizeInteger(
        source.majorEvery,
        defaults.majorEvery,
        2,
        20
      ),

    minimumSize,

    maximumSize,

    minimumSpacing,

    maximumSpacing,

    minimumDivisions,

    maximumDivisions,

    minimumPixelSpacing,

    maximumPixelSpacing,

    preferredPixelSpacing:
      normalizeNumber(
        source.preferredPixelSpacing,
        defaults.preferredPixelSpacing,
        minimumPixelSpacing,
        maximumPixelSpacing
      ),

    maximumLines:
      normalizeInteger(
        source.maximumLines,
        defaults.maximumLines,
        20,
        10000
      ),

    minorOpacity:
      normalizeNumber(
        source.minorOpacity,
        defaults.minorOpacity,
        0,
        1
      ),

    majorOpacity:
      normalizeNumber(
        source.majorOpacity,
        defaults.majorOpacity,
        0,
        1
      ),

    boundaryOpacity:
      normalizeNumber(
        source.boundaryOpacity,
        defaults.boundaryOpacity,
        0,
        1
      ),

    planeOpacity:
      normalizeNumber(
        source.planeOpacity,
        defaults.planeOpacity,
        0,
        0.5
      ),

    snappingOpacity:
      normalizeNumber(
        source.snappingOpacity,
        defaults.snappingOpacity,
        0,
        1
      ),

    showMinorLines:
      source.showMinorLines !== false,

    showMajorLines:
      source.showMajorLines !== false,

    showBoundary:
      source.showBoundary !== false,

    showConstructionPlane:
      source.showConstructionPlane !== false,

    showSnappingIndicator:
      source.showSnappingIndicator !== false,

    constructionPlane:
      normalizeWorkspaceGridPlane(
        source.constructionPlane
      ),

    constructionPlaneOffset:
      normalizeNumber(
        source.constructionPlaneOffset,
        defaults.constructionPlaneOffset,
        -defaults.maximumPlaneOffset,
        defaults.maximumPlaneOffset
      ),

    maximumPlaneOffset:
      defaults.maximumPlaneOffset,

    planeSurfaceOffset:
      normalizeNumber(
        source.planeSurfaceOffset,
        defaults.planeSurfaceOffset,
        0.000001,
        0.1
      ),

    minorColor:
      normalizeColor(
        source.minorColor,
        defaults.minorColor
      ),

    majorColor:
      normalizeColor(
        source.majorColor,
        defaults.majorColor
      ),

    boundaryColor:
      normalizeColor(
        source.boundaryColor,
        defaults.boundaryColor
      ),

    planeColor:
      normalizeColor(
        source.planeColor,
        defaults.planeColor
      ),

    snappingColor:
      normalizeColor(
        source.snappingColor,
        defaults.snappingColor
      ),

    adaptiveHysteresis:
      normalizeNumber(
        source.adaptiveHysteresis,
        defaults.adaptiveHysteresis,
        0,
        0.5
      ),
  });
};

// ============================================================
// 4. STORE SELECTORS
// ============================================================

const selectInitialized = (state) =>
  state.initialized === true;

const selectGrid = (state) =>
  state.grid ??
  EMPTY_OBJECT;

const selectConstructionPlane = (state) =>
  state.constructionPlane ??
  EMPTY_OBJECT;

const selectSnapping = (state) =>
  state.snapping ??
  EMPTY_OBJECT;

const selectCameraType = (state) =>
  state.viewport?.cameraType ===
  'orthographic'
    ? 'orthographic'
    : 'perspective';

const selectViewportView = (state) =>
  state.viewport?.view ??
  'perspective';

// ============================================================
// 5. CONSTRUCTION PLANE NORMALIZATION
// ============================================================

export function normalizeWorkspaceGridPlane(
  value,
  fallback = 'XZ'
) {
  if (
    typeof value !== 'string'
  ) {
    return SUPPORTED_PLANES.includes(
      fallback
    )
      ? fallback
      : 'XZ';
  }

  const normalized =
    value
      .trim()
      .toUpperCase();

  return SUPPORTED_PLANES.includes(
    normalized
  )
    ? normalized
    : SUPPORTED_PLANES.includes(
        fallback
      )
      ? fallback
      : 'XZ';
}

export const resolveWorkspaceGridPlaneDefinition = (
  plane
) =>
  WORKSPACE_GRID_PLANE_DEFINITIONS[
    normalizeWorkspaceGridPlane(
      plane
    )
  ];

// ============================================================
// 6. GRID STATE NORMALIZATION
// ============================================================

export const normalizeWorkspaceGridState = (
  source,
  config = WORKSPACE_GRID_DEFAULTS
) => {
  const grid =
    isPlainObject(source)
      ? source
      : EMPTY_OBJECT;

  const size =
    normalizeNumber(
      grid.size,
      config.size,
      config.minimumSize,
      config.maximumSize
    );

  const divisions =
    normalizeInteger(
      grid.divisions,
      config.divisions,
      config.minimumDivisions,
      config.maximumDivisions
    );

  const spacing =
    clamp(
      size / divisions,
      config.minimumSpacing,
      config.maximumSpacing
    );

  return {
    visible:
      grid.visible !== false &&
      config.visible !== false,

    size,

    divisions,

    spacing:
      roundPrecision(spacing),

    majorEvery:
      normalizeInteger(
        grid.majorEvery,
        config.majorEvery,
        2,
        20
      ),

    adaptive:
      grid.adaptive !== false &&
      config.adaptive !== false,

    showMinorLines:
      grid.showMinorLines !== false &&
      config.showMinorLines,

    showMajorLines:
      grid.showMajorLines !== false &&
      config.showMajorLines,

    showBoundary:
      grid.showBoundary !== false &&
      config.showBoundary,
  };
};

// ============================================================
// 7. CONSTRUCTION PLANE STATE NORMALIZATION
// ============================================================

export const normalizeWorkspaceConstructionPlaneState = (
  source,
  config = WORKSPACE_GRID_DEFAULTS
) => {
  const state =
    isPlainObject(source)
      ? source
      : EMPTY_OBJECT;

  const plane =
    normalizeWorkspaceGridPlane(
      state.plane ??
      state.activePlane ??
      state.type ??
      state.id,

      config.constructionPlane
    );

  const offset =
    normalizeNumber(
      state.offset,
      config.constructionPlaneOffset,
      -config.maximumPlaneOffset,
      config.maximumPlaneOffset
    );

  return {
    plane,

    offset,

    visible:
      state.visible !== false &&
      config.showConstructionPlane,

    definition:
      resolveWorkspaceGridPlaneDefinition(
        plane
      ),
  };
};

// ============================================================
// 8. SNAPPING STATE NORMALIZATION
//
// Visualization only.
// No snapping calculation is applied to preview objects.
// ============================================================

export const normalizeWorkspaceGridSnappingState = (
  source,
  config = WORKSPACE_GRID_DEFAULTS
) => {
  const snapping =
    isPlainObject(source)
      ? source
      : EMPTY_OBJECT;

  const translationSource =
    snapping.translation;

  const translationValue =
    isFiniteNumber(
      translationSource
    )
      ? translationSource
      : translationSource?.value ??
        translationSource?.step ??
        snapping.translationSnap ??
        snapping.translationStep;

  const translationStep =
    normalizeNumber(
      translationValue,
      1,
      config.minimumSpacing,
      config.maximumSpacing
    );

  const translationEnabled =
    snapping.translationEnabled !== false &&
    translationSource?.enabled !== false;

  return {
    enabled:
      snapping.enabled === true,

    translationEnabled,

    translationStep:
      roundPrecision(
        translationStep
      ),

    visualizationEnabled:
      snapping.enabled === true &&
      translationEnabled &&
      config.showSnappingIndicator,

    actualGeometrySnapping:
      false,
  };
};

// ============================================================
// 9. CENTRALIZED THEME RESOLUTION
// ============================================================

export const resolveWorkspaceGridColors = (
  tokens,
  config = WORKSPACE_GRID_DEFAULTS
) => {
  const darkMode =
    tokens?.mode === 'dark';

  return Object.freeze({
    minor:
      normalizeColor(
        getToken(
          tokens,
          'grid.minorColor',
          getToken(
            tokens,
            'grid.minor.color',
            darkMode
              ? '#455A64'
              : config.minorColor
          )
        ),
        config.minorColor
      ),

    major:
      normalizeColor(
        getToken(
          tokens,
          'grid.majorColor',
          getToken(
            tokens,
            'grid.major.color',
            darkMode
              ? '#78909C'
              : config.majorColor
          )
        ),
        config.majorColor
      ),

    boundary:
      normalizeColor(
        getToken(
          tokens,
          'constructionPlane.borderColor',
          config.boundaryColor
        ),
        config.boundaryColor
      ),

    plane:
      normalizeColor(
        getToken(
          tokens,
          'constructionPlane.fillColor',
          config.planeColor
        ),
        config.planeColor
      ),

    snapping:
      normalizeColor(
        getToken(
          tokens,
          'snapping.indicatorColor',
          config.snappingColor
        ),
        config.snappingColor
      ),
  });
};

// ============================================================
// 10. PLANE WORLD TRANSFORM
// ============================================================

export const resolveWorkspaceGridPlaneTransform = (
  plane,
  offset = 0
) => {
  const definition =
    resolveWorkspaceGridPlaneDefinition(
      plane
    );

  const safeOffset =
    isFiniteNumber(offset)
      ? offset
      : 0;

  const position =
    definition.normal.map(
      (component) =>
        component * safeOffset
    );

  return {
    position,

    rotation: [
      ...definition.rotation,
    ],

    normal: [
      ...definition.normal,
    ],
  };
};

// ============================================================
// 11. WORLD UNITS PER SCREEN PIXEL
//
// Uses CSS viewport height rather than physical GPU pixels.
// This keeps grid density consistent across device pixel ratios.
// ============================================================

export const calculateWorkspaceGridWorldUnitsPerPixel = ({
  camera,

  viewportHeight,

  plane = 'XZ',

  offset = 0,
}) => {
  if (
    !camera?.isCamera ||
    !isFiniteNumber(
      viewportHeight
    ) ||
    viewportHeight <= 0
  ) {
    return null;
  }

  if (
    camera.isOrthographicCamera
  ) {
    const height =
      Math.abs(
        camera.top -
        camera.bottom
      );

    const zoom =
      Math.max(
        camera.zoom,
        0.000001
      );

    return (
      height /
      zoom /
      viewportHeight
    );
  }

  if (
    camera.isPerspectiveCamera
  ) {
    const definition =
      resolveWorkspaceGridPlaneDefinition(
        plane
      );

    const normal =
      new THREE.Vector3()
        .fromArray(
          definition.normal
        );

    const planePoint =
      normal
        .clone()
        .multiplyScalar(
          isFiniteNumber(offset)
            ? offset
            : 0
        );

    const cameraPosition =
      camera.getWorldPosition(
        new THREE.Vector3()
      );

    const cameraDirection =
      camera.getWorldDirection(
        new THREE.Vector3()
      );

    const denominator =
      normal.dot(
        cameraDirection
      );

    const planeDistance =
      normal.dot(
        planePoint
          .clone()
          .sub(cameraPosition)
      );

    let distance;

    if (
      Math.abs(denominator) >
      0.000001
    ) {
      const intersectionDistance =
        planeDistance /
        denominator;

      distance =
        intersectionDistance > 0
          ? intersectionDistance
          : cameraPosition.distanceTo(
              planePoint
            );
    } else {
      distance =
        cameraPosition.distanceTo(
          planePoint
        );
    }

    distance =
      Math.max(
        distance,
        camera.near,
        0.001
      );

    const verticalFov =
      THREE.MathUtils.degToRad(
        camera.getEffectiveFOV()
      );

    const visibleHeight =
      2 *
      distance *
      Math.tan(
        verticalFov / 2
      );

    const result =
      visibleHeight /
      viewportHeight;

    return (
      isFiniteNumber(result) &&
      result > 0
    )
      ? result
      : null;
  }

  return null;
};

// ============================================================
// 12. NICE GRID SPACING
//
// Uses engineering-friendly 1, 2, 5, 10 intervals.
// ============================================================

export const calculateWorkspaceGridNiceSpacing = (
  requestedSpacing
) => {
  if (
    !isFiniteNumber(
      requestedSpacing
    ) ||
    requestedSpacing <= 0
  ) {
    return 1;
  }

  const exponent =
    Math.floor(
      Math.log10(
        requestedSpacing
      )
    );

  const magnitude =
    10 ** exponent;

  const normalized =
    requestedSpacing /
    magnitude;

  let multiplier;

  if (
    normalized <= 1
  ) {
    multiplier = 1;
  } else if (
    normalized <= 2
  ) {
    multiplier = 2;
  } else if (
    normalized <= 5
  ) {
    multiplier = 5;
  } else {
    multiplier = 10;
  }

  return roundPrecision(
    multiplier *
    magnitude
  );
};

// ============================================================
// 13. GRID LINE COUNT
// ============================================================

export const calculateWorkspaceGridLineCount = (
  size,
  spacing
) => {
  if (
    !isFiniteNumber(size) ||
    !isFiniteNumber(spacing) ||
    size <= 0 ||
    spacing <= 0
  ) {
    return 0;
  }

  const half =
    size / 2;

  const steps =
    Math.floor(
      half / spacing +
      0.000000001
    );

  return (
    steps * 2 + 1
  ) * 2;
};

// ============================================================
// 14. GRID SPACING PERFORMANCE LIMIT
// ============================================================

export const limitWorkspaceGridSpacing = ({
  size,

  spacing,

  maximumLines =
    WORKSPACE_GRID_DEFAULTS.maximumLines,
}) => {
  if (
    !isFiniteNumber(size) ||
    size <= 0 ||
    !isFiniteNumber(spacing) ||
    spacing <= 0
  ) {
    return null;
  }

  const lineLimit =
    Math.max(
      2,
      Math.floor(
        maximumLines
      )
    );

  const maximumSteps =
    Math.floor(
      (lineLimit - 2) / 4
    );

  if (
    maximumSteps <= 0
  ) {
    return size;
  }

  let result =
    spacing;

  const minimumSafeSpacing =
    size /
    (maximumSteps * 2);

  if (
    calculateWorkspaceGridLineCount(
      size,
      result
    ) > lineLimit
  ) {
    result =
      calculateWorkspaceGridNiceSpacing(
        Math.max(
          result,
          minimumSafeSpacing
        )
      );
  }

  return roundPrecision(
    result
  );
};

// ============================================================
// 15. ADAPTIVE GRID SPACING
// ============================================================

export const calculateWorkspaceAdaptiveGridSpacing = ({
  grid,

  config,

  worldUnitsPerPixel,

  previousSpacing,
}) => {
  if (
    !grid ||
    !config
  ) {
    return null;
  }

  const baseSpacing =
    grid.spacing;

  if (
    !grid.adaptive ||
    !isFiniteNumber(
      worldUnitsPerPixel
    ) ||
    worldUnitsPerPixel <= 0
  ) {
    return limitWorkspaceGridSpacing({
      size: grid.size,

      spacing: baseSpacing,

      maximumLines:
        config.maximumLines,
    });
  }

  if (
    isFiniteNumber(
      previousSpacing
    ) &&
    previousSpacing > 0
  ) {
    const pixelSpacing =
      previousSpacing /
      worldUnitsPerPixel;

    const lowerLimit =
      config.minimumPixelSpacing *
      (
        1 -
        config.adaptiveHysteresis
      );

    const upperLimit =
      config.maximumPixelSpacing *
      (
        1 +
        config.adaptiveHysteresis
      );

    const previousLineCount =
      calculateWorkspaceGridLineCount(
        grid.size,
        previousSpacing
      );

    if (
      pixelSpacing >= lowerLimit &&
      pixelSpacing <= upperLimit &&
      previousSpacing >=
        config.minimumSpacing &&
      previousSpacing <=
        config.maximumSpacing &&
      previousLineCount <=
        config.maximumLines
    ) {
      return previousSpacing;
    }
  }

  const requestedSpacing =
    worldUnitsPerPixel *
    config.preferredPixelSpacing;

  const niceSpacing =
    calculateWorkspaceGridNiceSpacing(
      requestedSpacing
    );

  const normalizedSpacing =
    clamp(
      niceSpacing,
      config.minimumSpacing,
      config.maximumSpacing
    );

  return limitWorkspaceGridSpacing({
    size:
      grid.size,

    spacing:
      normalizedSpacing,

    maximumLines:
      config.maximumLines,
  });
};

// ============================================================
// 16. GRID GEOMETRY DATA GENERATION
//
// Geometry is generated in local XY coordinates.
// The parent group rotates it into the active plane.
//
// Axis lines are intentionally excluded from the center.
// WorkspaceAxes.jsx will own the colored coordinate axes.
// ============================================================

export const createWorkspaceGridGeometryData = ({
  size,

  spacing,

  majorEvery = 5,

  maximumLines =
    WORKSPACE_GRID_DEFAULTS.maximumLines,

  includeCenterLines = false,
}) => {
  if (
    !isFiniteNumber(size) ||
    !isFiniteNumber(spacing) ||
    size <= 0 ||
    spacing <= 0
  ) {
    return null;
  }

  const safeSpacing =
    limitWorkspaceGridSpacing({
      size,
      spacing,
      maximumLines,
    });

  if (
    !safeSpacing
  ) {
    return null;
  }

  const safeMajorEvery =
    normalizeInteger(
      majorEvery,
      5,
      2,
      20
    );

  const half =
    size / 2;

  const steps =
    Math.floor(
      half /
      safeSpacing +
      0.000000001
    );

  const minor = [];

  const major = [];

  const boundary = [];

  const appendLine = (
    target,
    x1,
    y1,
    x2,
    y2
  ) => {
    target.push(
      x1,
      y1,
      0,

      x2,
      y2,
      0
    );
  };

  const epsilon =
    Math.max(
      safeSpacing * 0.000001,
      0.000000001
    );

  for (
    let index = -steps;
    index <= steps;
    index += 1
  ) {
    if (
      index === 0 &&
      !includeCenterLines
    ) {
      continue;
    }

    const coordinate =
      roundPrecision(
        index *
        safeSpacing
      );

    // Boundary lines are generated separately.
    // Prevent overlapping duplicate line geometry.
    if (
      Math.abs(
        Math.abs(coordinate) -
        half
      ) <= epsilon
    ) {
      continue;
    }

    const isMajor =
      index %
      safeMajorEvery === 0;

    const target =
      isMajor
        ? major
        : minor;

    appendLine(
      target,
      coordinate,
      -half,
      coordinate,
      half
    );

    appendLine(
      target,
      -half,
      coordinate,
      half,
      coordinate
    );
  }

  // Bottom boundary.
  appendLine(
    boundary,
    -half,
    -half,
    half,
    -half
  );

  // Right boundary.
  appendLine(
    boundary,
    half,
    -half,
    half,
    half
  );

  // Top boundary.
  appendLine(
    boundary,
    half,
    half,
    -half,
    half
  );

  // Left boundary.
  appendLine(
    boundary,
    -half,
    half,
    -half,
    -half
  );

  return {
    size,

    spacing:
      safeSpacing,

    majorSpacing:
      roundPrecision(
        safeSpacing *
        safeMajorEvery
      ),

    minor:
      new Float32Array(
        minor
      ),

    major:
      new Float32Array(
        major
      ),

    boundary:
      new Float32Array(
        boundary
      ),

    statistics: {
      minorLines:
        minor.length / 6,

      majorLines:
        major.length / 6,

      boundaryLines:
        boundary.length / 6,

      totalLines:
        (
          minor.length +
          major.length +
          boundary.length
        ) / 6,

      vertexCount:
        (
          minor.length +
          major.length +
          boundary.length
        ) / 3,

      approximatePositionBytes:
        (
          minor.length +
          major.length +
          boundary.length
        ) * 4,
    },
  };
};

// ============================================================
// 17. OPTIONAL THREE.JS GEOMETRY FACTORY
//
// Intended for future integrations and diagnostics.
// Caller owns and must dispose the returned geometry.
// The React components below use declarative geometry.
// ============================================================

export const createWorkspaceGridBufferGeometry = (
  positions
) => {
  if (
    !(positions instanceof Float32Array) ||
    positions.length % 6 !== 0
  ) {
    return null;
  }

  const geometry =
    new THREE.BufferGeometry();

  geometry.setAttribute(
    'position',

    new THREE.BufferAttribute(
      positions,
      3
    )
  );

  geometry.computeBoundingSphere();

  return geometry;
};

// ============================================================
// 18. SNAP VISUALIZATION GEOMETRY
//
// Displays a reference marker at the construction plane origin.
// It does not modify or snap any object coordinates.
// ============================================================

export const createWorkspaceGridSnapIndicatorData = (
  spacing,
  gridSize
) => {
  if (
    !isFiniteNumber(spacing) ||
    spacing <= 0 ||
    !isFiniteNumber(gridSize) ||
    gridSize <= 0
  ) {
    return null;
  }

  const half =
    Math.min(
      spacing / 2,
      gridSize / 2
    );

  const crossSize =
    half * 0.35;

  const positions =
    new Float32Array([
      // Square boundary.
      -half, -half, 0,
       half, -half, 0,

       half, -half, 0,
       half,  half, 0,

       half,  half, 0,
      -half,  half, 0,

      -half,  half, 0,
      -half, -half, 0,

      // Horizontal center marker.
      -crossSize, 0, 0,
       crossSize, 0, 0,

      // Vertical center marker.
      0, -crossSize, 0,
      0,  crossSize, 0,
    ]);

  return {
    spacing,

    positions,

    lineCount:
      positions.length / 6,

    visualizationOnly:
      true,
  };
};

// ============================================================
// 19. DECLARATIVE GRID LINE COMPONENT
//
// React Three Fiber owns geometry and material disposal.
// ============================================================

const WorkspaceGridLines = memo(
  function WorkspaceGridLines({
    name,

    positions,

    color,

    opacity = 1,

    renderOrder = -1,

    visible = true,
  }) {
    const attributeArgs =
      useMemo(
        () => [
          positions,
          3,
        ],
        [positions]
      );

    if (
      !visible ||
      !positions ||
      positions.length === 0 ||
      opacity <= 0
    ) {
      return null;
    }

    return (
      <lineSegments
        name={name}
        renderOrder={renderOrder}
        frustumCulled={false}
        raycast={disableRaycast}
        userData={{
          workspaceHelper: true,

          workspaceGrid: true,

          selectable: false,

          manufacturingReady: false,
        }}
      >
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={attributeArgs}
          />
        </bufferGeometry>

        <lineBasicMaterial
          color={color}
          opacity={opacity}
          transparent={opacity < 1}
          depthTest
          depthWrite={false}
          toneMapped={false}
        />
      </lineSegments>
    );
  }
);

// ============================================================
// 20. CONSTRUCTION PLANE SURFACE
// ============================================================

export const WorkspaceConstructionPlaneSurface =
  memo(
    function WorkspaceConstructionPlaneSurface({
      size,

      color,

      opacity,

      surfaceOffset,

      visible = true,
    }) {
      const geometryArgs =
        useMemo(
          () => [
            size,
            size,
            1,
            1,
          ],
          [size]
        );

      if (
        !visible ||
        opacity <= 0
      ) {
        return null;
      }

      return (
        <mesh
          name="JewelCAD-Construction-Plane-Surface"
          position={[
            0,
            0,
            -surfaceOffset,
          ]}
          renderOrder={-3}
          raycast={disableRaycast}
          userData={{
            workspaceHelper: true,

            workspaceConstructionPlane: true,

            selectable: false,

            manufacturingReady: false,
          }}
        >
          <planeGeometry
            args={geometryArgs}
          />

          <meshBasicMaterial
            color={color}
            opacity={opacity}
            transparent
            side={THREE.DoubleSide}
            depthTest
            depthWrite={false}
            toneMapped={false}
            polygonOffset
            polygonOffsetFactor={1}
            polygonOffsetUnits={1}
          />
        </mesh>
      );
    }
  );

// ============================================================
// 21. SNAP REFERENCE INDICATOR
// ============================================================

export const WorkspaceGridSnapIndicator =
  memo(
    function WorkspaceGridSnapIndicator({
      snapping,

      gridSize,

      config,

      colors,
    }) {
      const data =
        useMemo(
          () =>
            createWorkspaceGridSnapIndicatorData(
              snapping.translationStep,
              gridSize
            ),
          [
            snapping.translationStep,
            gridSize,
          ]
        );

      if (
        !snapping.visualizationEnabled ||
        !data
      ) {
        return null;
      }

      return (
        <group
          name="JewelCAD-Grid-Snap-Reference"
          position={[
            0,
            0,
            config.planeSurfaceOffset,
          ]}
          userData={{
            workspaceHelper: true,

            snappingVisualization: true,

            actualGeometrySnapping: false,
          }}
        >
          <WorkspaceGridLines
            name="JewelCAD-Snap-Indicator-Lines"
            positions={data.positions}
            color={colors.snapping}
            opacity={
              config.snappingOpacity
            }
            renderOrder={0}
          />
        </group>
      );
    }
  );

// ============================================================
// 22. GRID DETAIL CONTROLLER
//
// Preallocates a bounded vertex buffer.
// Geometry updates occur only when the adaptive spacing changes.
//
// No React state updates are performed inside useFrame.
// ============================================================

const WorkspaceAdaptiveGridLines =
  memo(
    function WorkspaceAdaptiveGridLines({
      grid,

      constructionPlane,

      config,

      colors,

      onGridDetailChange,
    }) {
      const camera =
        useThree(
          (state) =>
            state.camera
        );

      const viewportHeight =
        useThree(
          (state) =>
            state.size.height
        );

      const invalidate =
        useThree(
          (state) =>
            state.invalidate
        );

      const minorGeometryRef =
        useRef(null);

      const majorGeometryRef =
        useRef(null);

      const boundaryGeometryRef =
        useRef(null);

      const currentSpacingRef =
        useRef(null);

      const callbackRef =
        useRef(
          onGridDetailChange
        );

      useEffect(() => {
        callbackRef.current =
          onGridDetailChange;
      }, [
        onGridDetailChange,
      ]);

      // Reserve enough space for all grid lines.
      // Each line contains two vertices of three components.
      const buffers =
        useMemo(
          () => ({
            minor:
              new Float32Array(
                config.maximumLines * 6
              ),

            major:
              new Float32Array(
                config.maximumLines * 6
              ),

            boundary:
              new Float32Array(
                4 * 6
              ),
          }),
          [
            config.maximumLines,
          ]
        );

      const minorArgs =
        useMemo(
          () => [
            buffers.minor,
            3,
          ],
          [buffers]
        );

      const majorArgs =
        useMemo(
          () => [
            buffers.major,
            3,
          ],
          [buffers]
        );

      const boundaryArgs =
        useMemo(
          () => [
            buffers.boundary,
            3,
          ],
          [buffers]
        );

      const runtimeRef =
        useRef({
          grid,
          constructionPlane,
          config,
          viewportHeight,
        });

      const updateGeometry =
        (
          geometry,
          positions
        ) => {
          if (
            !geometry ||
            !positions
          ) {
            return false;
          }

          const attribute =
            geometry.getAttribute(
              'position'
            );

          if (
            !attribute ||
            positions.length >
              attribute.array.length
          ) {
            geometry.setDrawRange(
              0,
              0
            );

            return false;
          }

          attribute.array.set(
            positions,
            0
          );

          attribute.needsUpdate =
            true;

          geometry.setDrawRange(
            0,
            positions.length / 3
          );

          return true;
        };

      const updateGridDetail = (
        activeCamera,
        force = false
      ) => {
        const runtime =
          runtimeRef.current;

        const activeGrid =
          runtime.grid;

        const plane =
          runtime.constructionPlane;

        const activeConfig =
          runtime.config;

        if (
          !minorGeometryRef.current ||
          !majorGeometryRef.current ||
          !boundaryGeometryRef.current
        ) {
          return;
        }

        const worldUnitsPerPixel =
          calculateWorkspaceGridWorldUnitsPerPixel({
            camera:
              activeCamera,

            viewportHeight:
              runtime.viewportHeight,

            plane:
              plane.plane,

            offset:
              plane.offset,
          });

        const spacing =
          calculateWorkspaceAdaptiveGridSpacing({
            grid:
              activeGrid,

            config:
              activeConfig,

            worldUnitsPerPixel,

            previousSpacing:
              force
                ? null
                : currentSpacingRef.current,
          });

        if (
          !spacing ||
          (
            !force &&
            spacing ===
              currentSpacingRef.current
          )
        ) {
          return;
        }

        const data =
          createWorkspaceGridGeometryData({
            size:
              activeGrid.size,

            spacing,

            majorEvery:
              activeGrid.majorEvery,

            maximumLines:
              activeConfig.maximumLines,

            includeCenterLines:
              false,
          });

        if (!data) {
          return;
        }

        const minorUpdated =
          updateGeometry(
            minorGeometryRef.current,
            data.minor
          );

        const majorUpdated =
          updateGeometry(
            majorGeometryRef.current,
            data.major
          );

        const boundaryUpdated =
          updateGeometry(
            boundaryGeometryRef.current,
            data.boundary
          );

        if (
          !minorUpdated ||
          !majorUpdated ||
          !boundaryUpdated
        ) {
          return;
        }

        currentSpacingRef.current =
          data.spacing;

        safeInvoke(
          callbackRef.current,
          {
            plane:
              plane.plane,

            offset:
              plane.offset,

            size:
              data.size,

            spacing:
              data.spacing,

            majorSpacing:
              data.majorSpacing,

            unit:
              'mm',

            adaptive:
              activeGrid.adaptive,

            statistics:
              data.statistics,
          }
        );
      };

      // Synchronize settings and force geometry regeneration.
      useEffect(() => {
        runtimeRef.current = {
          grid,

          constructionPlane,

          config,

          viewportHeight,
        };

        currentSpacingRef.current =
          null;

        const geometries = [
          minorGeometryRef.current,
          majorGeometryRef.current,
          boundaryGeometryRef.current,
        ];

        for (
          const geometry of geometries
        ) {
          const attribute =
            geometry?.getAttribute(
              'position'
            );

          if (attribute) {
            attribute.setUsage(
              THREE.DynamicDrawUsage
            );
          }

          geometry?.setDrawRange(
            0,
            0
          );
        }

        updateGridDetail(
          camera,
          true
        );

        invalidate();

        // Geometry references and settings are synchronized
        // explicitly through runtimeRef.
        // eslint-disable-next-line react-hooks/exhaustive-deps
      }, [
        grid,
        constructionPlane,
        config,
        viewportHeight,
        camera,
        buffers,
        invalidate,
      ]);

      useFrame((state) => {
        if (
          runtimeRef.current.grid.adaptive
        ) {
          updateGridDetail(
            state.camera
          );
        }
      });

      return (
        <group
          name="JewelCAD-Adaptive-Grid-Lines"
          userData={{
            workspaceHelper: true,

            workspaceGrid: true,

            selectable: false,
          }}
        >
          {/* Minor grid lines */}

          <lineSegments
            name="JewelCAD-Minor-Grid-Lines"
            visible={
              grid.showMinorLines
            }
            renderOrder={-2}
            frustumCulled={false}
            raycast={disableRaycast}
          >
            <bufferGeometry
              ref={
                minorGeometryRef
              }
            >
              <bufferAttribute
                attach="attributes-position"
                args={minorArgs}
              />
            </bufferGeometry>

            <lineBasicMaterial
              color={colors.minor}
              opacity={
                config.minorOpacity
              }
              transparent
              depthTest
              depthWrite={false}
              toneMapped={false}
            />
          </lineSegments>

          {/* Major grid lines */}

          <lineSegments
            name="JewelCAD-Major-Grid-Lines"
            visible={
              grid.showMajorLines
            }
            renderOrder={-1}
            frustumCulled={false}
            raycast={disableRaycast}
          >
            <bufferGeometry
              ref={
                majorGeometryRef
              }
            >
              <bufferAttribute
                attach="attributes-position"
                args={majorArgs}
              />
            </bufferGeometry>

            <lineBasicMaterial
              color={colors.major}
              opacity={
                config.majorOpacity
              }
              transparent
              depthTest
              depthWrite={false}
              toneMapped={false}
            />
          </lineSegments>

          {/* Grid boundary */}

          <lineSegments
            name="JewelCAD-Grid-Boundary"
            visible={
              grid.showBoundary
            }
            renderOrder={-1}
            frustumCulled={false}
            raycast={disableRaycast}
          >
            <bufferGeometry
              ref={
                boundaryGeometryRef
              }
            >
              <bufferAttribute
                attach="attributes-position"
                args={boundaryArgs}
              />
            </bufferGeometry>

            <lineBasicMaterial
              color={colors.boundary}
              opacity={
                config.boundaryOpacity
              }
              transparent
              depthTest
              depthWrite={false}
              toneMapped={false}
            />
          </lineSegments>
        </group>
      );
    }
  );

// ============================================================
// 23. GRID INVALIDATION BRIDGE
// ============================================================

const WorkspaceGridInvalidationBridge =
  memo(
    function WorkspaceGridInvalidationBridge() {
      const invalidate =
        useThree(
          (state) =>
            state.invalidate
        );

      useEffect(() => {
        const unsubscribe =
          useWorkspaceStore.subscribe(
            (
              state,
              previousState
            ) => {
              const changed =
                state.grid !==
                  previousState.grid ||
                state.constructionPlane !==
                  previousState.constructionPlane ||
                state.snapping !==
                  previousState.snapping ||
                state.viewport !==
                  previousState.viewport;

              if (changed) {
                invalidate();
              }
            }
          );

        invalidate();

        return () => {
          unsubscribe();
        };
      }, [
        invalidate,
      ]);

      return null;
    }
  );

// ============================================================
// 24. GRID MEASUREMENT FORMATTING
// ============================================================

export const formatWorkspaceGridMeasurement = (
  value,
  maximumFractionDigits = 6
) => {
  if (
    !isFiniteNumber(value)
  ) {
    return '—';
  }

  const digits =
    normalizeInteger(
      maximumFractionDigits,
      6,
      0,
      10
    );

  const formatted =
    new Intl.NumberFormat(
      'en-US',
      {
        maximumFractionDigits:
          digits,

        useGrouping:
          false,
      }
    ).format(value);

  return `${formatted} mm`;
};

// ============================================================
// 25. GRID DETAIL SUMMARY
// ============================================================

export const getWorkspaceGridDetailSummary = ({
  size,

  spacing,

  majorEvery = 5,

  plane = 'XZ',

  offset = 0,

  adaptive = true,
}) => {
  const validSpacing =
    isFiniteNumber(spacing) &&
    spacing > 0;

  const majorSpacing =
    validSpacing
      ? spacing *
        majorEvery
      : null;

  return {
    plane:
      normalizeWorkspaceGridPlane(
        plane
      ),

    offset,

    offsetLabel:
      formatWorkspaceGridMeasurement(
        offset
      ),

    size,

    sizeLabel:
      formatWorkspaceGridMeasurement(
        size
      ),

    minorSpacing:
      validSpacing
        ? spacing
        : null,

    minorSpacingLabel:
      formatWorkspaceGridMeasurement(
        spacing
      ),

    majorSpacing,

    majorSpacingLabel:
      formatWorkspaceGridMeasurement(
        majorSpacing
      ),

    adaptive,

    unit:
      'mm',
  };
};

// ============================================================
// 26. GRID CONFIGURATION VALIDATION
// ============================================================

export const validateWorkspaceGridConfig = (
  config
) => {
  const errors = [];

  const warnings = [];

  if (
    !isPlainObject(config)
  ) {
    return {
      valid: false,

      status: 'invalid',

      errors: [
        'Invalid grid configuration.',
      ],

      warnings,
    };
  }

  if (
    !isFiniteNumber(
      config.minimumSize
    ) ||
    config.minimumSize <= 0
  ) {
    errors.push(
      'Minimum grid size must be positive.'
    );
  }

  if (
    !isFiniteNumber(
      config.maximumSize
    ) ||
    config.maximumSize <
      config.minimumSize
  ) {
    errors.push(
      'Invalid maximum grid size.'
    );
  }

  if (
    !isFiniteNumber(
      config.minimumSpacing
    ) ||
    config.minimumSpacing <= 0
  ) {
    errors.push(
      'Minimum grid spacing must be positive.'
    );
  }

  if (
    !isFiniteNumber(
      config.maximumSpacing
    ) ||
    config.maximumSpacing <
      config.minimumSpacing
  ) {
    errors.push(
      'Invalid maximum grid spacing.'
    );
  }

  if (
    !Number.isInteger(
      config.maximumLines
    ) ||
    config.maximumLines < 20
  ) {
    errors.push(
      'Invalid maximum grid line count.'
    );
  }

  if (
    !SUPPORTED_PLANES.includes(
      config.constructionPlane
    )
  ) {
    errors.push(
      'Unsupported construction plane.'
    );
  }

  if (
    !Number.isInteger(
      config.majorEvery
    ) ||
    config.majorEvery < 2
  ) {
    errors.push(
      'Invalid major grid interval.'
    );
  }

  if (
    config.maximumLines > 2000
  ) {
    warnings.push(
      'Large grid line limits may increase GPU memory usage.'
    );
  }

  if (
    config.maximumDivisions > 2000
  ) {
    warnings.push(
      'High grid division counts may require spacing adjustment.'
    );
  }

  if (
    config.planeOpacity > 0.2
  ) {
    warnings.push(
      'High construction plane opacity may reduce preview visibility.'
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
// 27. WORKSPACE GRID DIAGNOSTICS
// ============================================================

export const getWorkspaceGridDiagnostics = (
  options = EMPTY_OBJECT
) => {
  const config =
    resolveWorkspaceGridConfig(
      options
    );

  const validation =
    validateWorkspaceGridConfig(
      config
    );

  const state =
    useWorkspaceStore.getState();

  const grid =
    normalizeWorkspaceGridState(
      state.grid,
      config
    );

  const constructionPlane =
    normalizeWorkspaceConstructionPlaneState(
      state.constructionPlane,
      config
    );

  const snapping =
    normalizeWorkspaceGridSnappingState(
      state.snapping,
      config
    );

  const errors = [
    ...validation.errors,
  ];

  const warnings = [
    ...validation.warnings,
  ];

  const requiredActions = [
    'setGridVisibility',
    'setGridSize',
    'setGridDivisions',
    'setConstructionPlane',
    'setConstructionPlaneVisibility',
    'setConstructionPlaneOffset',
    'setSnappingEnabled',
    'setTranslationSnap',
  ];

  const actionAvailability = {};

  for (
    const action of requiredActions
  ) {
    const available =
      typeof state[action] ===
      'function';

    actionAvailability[action] =
      available;

    if (!available) {
      errors.push(
        `Required workspace action unavailable: ${action}`
      );
    }
  }

  const rawPlane =
    state.constructionPlane?.plane ??
    state.constructionPlane?.activePlane ??
    state.constructionPlane?.type ??
    state.constructionPlane?.id;

  if (
    rawPlane !== undefined &&
    (
      typeof rawPlane !== 'string' ||
      !SUPPORTED_PLANES.includes(
        rawPlane.toUpperCase()
      )
    )
  ) {
    errors.push(
      'Unsupported construction plane in workspace state.'
    );
  }

  if (
    state.grid?.size !== undefined &&
    (
      !isFiniteNumber(
        state.grid.size
      ) ||
      state.grid.size <= 0
    )
  ) {
    errors.push(
      'Invalid grid size in workspace state.'
    );
  }

  if (
    state.grid?.divisions !== undefined &&
    (
      !Number.isInteger(
        state.grid.divisions
      ) ||
      state.grid.divisions < 2
    )
  ) {
    errors.push(
      'Invalid grid divisions in workspace state.'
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

  const geometryData =
    createWorkspaceGridGeometryData({
      size:
        grid.size,

      spacing:
        grid.spacing,

      majorEvery:
        grid.majorEvery,

      maximumLines:
        config.maximumLines,
    });

  if (!geometryData) {
    errors.push(
      'Unable to generate grid geometry data.'
    );
  }

  if (
    geometryData &&
    geometryData.spacing !==
      grid.spacing
  ) {
    warnings.push(
      'Grid spacing was adjusted to respect the rendering line limit.'
    );
  }

  warnings.push(
    'Adaptive grid spacing is a display reference and does not modify the configured snapping step.'
  );

  warnings.push(
    'Construction plane state field names require repository verification.'
  );

  warnings.push(
    'Grid theme token paths require repository verification.'
  );

  warnings.push(
    'Adaptive spacing uses camera depth estimation rather than exact projected spacing at every grid position.'
  );

  warnings.push(
    'Coordinate axis rendering remains assigned to WorkspaceAxes.jsx.'
  );

  warnings.push(
    'Actual geometry snapping is not implemented.'
  );

  warnings.push(
    'Local compilation and runtime integration remain unverified.'
  );

  warnings.push(
    'All five unresolved Phase 3 steps remain deferred.'
  );

  return {
    version:
      WORKSPACE_GRID_VERSION,

    status:
      errors.length > 0
        ? 'invalid'
        : 'warning',

    initialized:
      state.initialized === true,

    coordinateSystem:
      WORKSPACE_GRID_COORDINATE_SYSTEM,

    configuration:
      config,

    validation,

    grid: {
      ...grid,

      effectiveSpacing:
        geometryData?.spacing ??
        null,

      majorSpacing:
        geometryData?.majorSpacing ??
        null,

      geometryStatistics:
        geometryData?.statistics ??
        null,

      adaptiveSpacing:
        grid.adaptive,
    },

    constructionPlane: {
      ...constructionPlane,

      supportedPlanes:
        SUPPORTED_PLANES,

      transform:
        resolveWorkspaceGridPlaneTransform(
          constructionPlane.plane,
          constructionPlane.offset
        ),
    },

    snapping,

    camera: {
      type:
        selectCameraType(state),

      view:
        selectViewportView(state),
    },

    performance: {
      maximumGridLines:
        config.maximumLines,

      dynamicBuffers:
        true,

      estimatedPositionBufferBytes:
        (
          config.maximumLines * 2 * 6 +
          4 * 6
        ) * 4,

      geometryRebuildOnSpacingChange:
        true,

      reactStateUpdatesInsideFrame:
        false,

      helperRaycasting:
        false,
    },

    actions:
      actionAvailability,

    features: {
      minorGridLines: true,

      majorGridLines: true,

      gridBoundary: true,

      adaptiveSpacing: true,

      millimeterMeasurements: true,

      xyConstructionPlane: true,

      xzConstructionPlane: true,

      yzConstructionPlane: true,

      constructionPlaneOffset: true,

      constructionPlaneVisibility: true,

      gridVisibility: true,

      perspectiveCameraSupport: true,

      orthographicCameraSupport: true,

      snappingVisualization: true,

      centralizedTheme: true,

      demandRendering: true,

      boundedGeometryBuffers: true,

      declarativeResourceDisposal: true,

      coordinateAxes: false,

      actualGeometrySnapping: false,

      exactCadModelling: false,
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
// 28. GRID LIFECYCLE BRIDGE
// ============================================================

const WorkspaceGridLifecycleBridge =
  memo(
    function WorkspaceGridLifecycleBridge({
      config,

      onReady,

      onDispose,
    }) {
      const callbacksRef =
        useRef({
          onReady,
          onDispose,
        });

      const configRef =
        useRef(config);

      useEffect(() => {
        callbacksRef.current = {
          onReady,
          onDispose,
        };

        configRef.current =
          config;
      }, [
        config,
        onReady,
        onDispose,
      ]);

      useEffect(() => {
        safeInvoke(
          callbacksRef.current.onReady,
          {
            version:
              WORKSPACE_GRID_VERSION,

            coordinateSystem:
              WORKSPACE_GRID_COORDINATE_SYSTEM,

            diagnostics:
              getWorkspaceGridDiagnostics(
                configRef.current
              ),
          }
        );

        return () => {
          safeInvoke(
            callbacksRef.current.onDispose,
            {
              version:
                WORKSPACE_GRID_VERSION,
            }
          );
        };
      }, []);

      return null;
    }
  );

// ============================================================
// 29. MAIN WORKSPACE GRID COMPONENT
// ============================================================

export const WorkspaceGrid =
  memo(
    function WorkspaceGrid({
      options = EMPTY_OBJECT,

      enabled = true,

      onReady,

      onDispose,

      onGridDetailChange,
    }) {
      const initialized =
        useWorkspaceStore(
          selectInitialized
        );

      const gridState =
        useWorkspaceStore(
          selectGrid
        );

      const constructionPlaneState =
        useWorkspaceStore(
          selectConstructionPlane
        );

      const snappingState =
        useWorkspaceStore(
          selectSnapping
        );

      const tokens =
        useWorkspaceTokens();

      const config =
        useMemo(
          () =>
            resolveWorkspaceGridConfig(
              options
            ),
          [options]
        );

      const grid =
        useMemo(
          () =>
            normalizeWorkspaceGridState(
              gridState,
              config
            ),
          [
            gridState,
            config,
          ]
        );

      const constructionPlane =
        useMemo(
          () =>
            normalizeWorkspaceConstructionPlaneState(
              constructionPlaneState,
              config
            ),
          [
            constructionPlaneState,
            config,
          ]
        );

      const snapping =
        useMemo(
          () =>
            normalizeWorkspaceGridSnappingState(
              snappingState,
              config
            ),
          [
            snappingState,
            config,
          ]
        );

      const colors =
        useMemo(
          () =>
            resolveWorkspaceGridColors(
              tokens,
              config
            ),
          [
            tokens,
            config,
          ]
        );

      const transform =
        useMemo(
          () =>
            resolveWorkspaceGridPlaneTransform(
              constructionPlane.plane,
              constructionPlane.offset
            ),
          [
            constructionPlane.plane,
            constructionPlane.offset,
          ]
        );

      const invalidate =
        useThree(
          (state) =>
            state.invalidate
        );

      const gridEnabled =
        enabled &&
        initialized &&
        config.enabled;

      useEffect(() => {
        invalidate();
      }, [
        gridEnabled,
        grid,
        constructionPlane,
        snapping,
        colors,
        transform,
        invalidate,
      ]);

      if (
        !gridEnabled
      ) {
        return null;
      }

      const showGrid =
        grid.visible;

      const showPlane =
        constructionPlane.visible;

      const showSnapReference =
        showGrid &&
        snapping.visualizationEnabled;

      return (
        <group
          name="JewelCAD-Workspace-Grid"
          position={
            transform.position
          }
          rotation={
            transform.rotation
          }
          userData={{
            workspaceHelper: true,

            workspaceGrid: true,

            workspaceConstructionPlane:
              constructionPlane.plane,

            constructionPlaneOffset:
              constructionPlane.offset,

            coordinateSystem:
              WORKSPACE_GRID_COORDINATE_SYSTEM,

            selectable: false,

            manufacturingReady: false,

            actualGeometrySnapping: false,
          }}
        >
          {/* Grid lifecycle */}

          <WorkspaceGridLifecycleBridge
            config={config}
            onReady={onReady}
            onDispose={onDispose}
          />

          {/* Zustand demand rendering synchronization */}

          <WorkspaceGridInvalidationBridge />

          {/* Active construction plane surface */}

          <WorkspaceConstructionPlaneSurface
            size={grid.size}
            color={colors.plane}
            opacity={
              config.planeOpacity
            }
            surfaceOffset={
              config.planeSurfaceOffset
            }
            visible={showPlane}
          />

          {/* Major and minor adaptive grid lines */}

          {showGrid && (
            <WorkspaceAdaptiveGridLines
              grid={grid}
              constructionPlane={
                constructionPlane
              }
              config={config}
              colors={colors}
              onGridDetailChange={
                onGridDetailChange
              }
            />
          )}

          {/* Reference-only snapping indicator */}

          {showSnapReference && (
            <WorkspaceGridSnapIndicator
              snapping={snapping}
              gridSize={grid.size}
              config={config}
              colors={colors}
            />
          )}
        </group>
      );
    }
  );

WorkspaceGrid.displayName =
  'WorkspaceGrid';

// ============================================================
// 30. DEFAULT EXPORT
// ============================================================

export default WorkspaceGrid;

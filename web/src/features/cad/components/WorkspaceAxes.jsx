
// web/src/features/cad/components/WorkspaceAxes.jsx

import {
  memo,
  useEffect,
  useMemo,
  useRef,
} from 'react';

import {
  Box,
  Typography,
} from '@mui/material';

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

import {
  normalizeWorkspaceGridPlane,
  resolveWorkspaceGridPlaneTransform,
  calculateWorkspaceGridWorldUnitsPerPixel,
} from './WorkspaceGrid.jsx';

/**
 * JewelCAD Studio
 * Phase 4 — Step 4.2.8
 * CAD Workspace Coordinate Axes & Orientation Indicator
 *
 * Coordinate system:
 * - Right-handed
 * - Y-up
 * - Millimeters
 * - Radians
 *
 * Axis colors:
 * - X: Red
 * - Y: Green
 * - Z: Blue
 *
 * Architecture:
 * - Zustand owns serializable workspace settings.
 * - React Three Fiber owns Three.js resources.
 * - WorkspaceProvider supplies centralized theme tokens.
 * - WorkspaceCamera owns camera controls.
 * - WorkspaceGrid owns grid and construction plane rendering.
 *
 * Integration assumptions:
 * - state.grid.showAxes controls axis visibility.
 * - state.grid.size represents total grid width.
 * - state.constructionPlane contains plane and offset.
 * - WorkspaceProvider wraps the Canvas and orientation overlay.
 *
 * The orientation indicator is display-only.
 * It does not control or replace the workspace camera.
 *
 * Repository contracts and local execution are unverified.
 * All five unresolved Phase 3 steps remain deferred.
 */

// ============================================================
// 1. CONSTANTS
// ============================================================

export const WORKSPACE_AXES_VERSION = '1.0.0';

export const WORKSPACE_AXIS_IDS = Object.freeze({
  X: 'X',
  Y: 'Y',
  Z: 'Z',
});

export const WORKSPACE_AXES_COORDINATE_SYSTEM =
  Object.freeze({
    handedness: 'right',
    upAxis: 'Y',
    lengthUnit: 'mm',
    rotationUnit: 'rad',
  });

export const WORKSPACE_AXIS_DEFINITIONS =
  Object.freeze({
    X: Object.freeze({
      id: 'X',
      label: 'X',
      positiveLabel: '+X',
      negativeLabel: '-X',
      direction: Object.freeze([1, 0, 0]),
      color: '#E05252',
    }),

    Y: Object.freeze({
      id: 'Y',
      label: 'Y',
      positiveLabel: '+Y',
      negativeLabel: '-Y',
      direction: Object.freeze([0, 1, 0]),
      color: '#32B875',
    }),

    Z: Object.freeze({
      id: 'Z',
      label: 'Z',
      positiveLabel: '+Z',
      negativeLabel: '-Z',
      direction: Object.freeze([0, 0, 1]),
      color: '#4388E8',
    }),
  });

export const WORKSPACE_AXES_DEFAULTS =
  Object.freeze({
    enabled: true,
    visible: true,

    length: 100,
    minimumLength: 0.1,
    maximumLength: 1000000,

    followGridSize: true,
    gridLengthRatio: 0.5,

    showX: true,
    showY: true,
    showZ: true,

    showPositive: true,
    showNegative: true,

    showLabels: true,
    showNegativeLabels: true,
    showArrowheads: true,
    showOrigin: true,

    adaptiveSizing: true,

    labelPixelSize: 24,
    arrowPixelSize: 10,
    originPixelSize: 5,

    minimumHelperSize: 0.001,
    maximumHelperSize: 10000,

    positiveOpacity: 0.95,
    negativeOpacity: 0.35,
    inactiveOpacity: 0.25,

    alignToConstructionPlane: false,
    emphasizeConstructionPlane: true,

    originColor: '#B0BEC5',

    indicatorSize: 112,
    indicatorAxisLength: 36,

    labelTextureSize: 128,
    arrowSegments: 12,
  });

const EMPTY_OBJECT = Object.freeze({});

const AXIS_IDS = Object.freeze([
  'X',
  'Y',
  'Z',
]);

const RESTRICTED_CAPABILITIES =
  Object.freeze({
    exactCadModelling: false,
    geometryWorkerExecution: false,
    actualGeometrySnapping: false,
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
    isFiniteNumber(value)
      ? value
      : fallback,
    minimum,
    maximum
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

  const normalized =
    value.trim();

  return /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(
    normalized
  )
    ? normalized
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

const disableRaycast = () => null;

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
        '[JewelCAD] Axes callback failed:',
        error
      );
    }
  }
};

// ============================================================
// 3. AXIS CONFIGURATION
// ============================================================

export const resolveWorkspaceAxesConfig = (
  options = EMPTY_OBJECT
) => {
  const source =
    options &&
    typeof options === 'object'
      ? options
      : EMPTY_OBJECT;

  const defaults =
    WORKSPACE_AXES_DEFAULTS;

  const minimumLength =
    normalizeNumber(
      source.minimumLength,
      defaults.minimumLength,
      0.001,
      1000
    );

  const maximumLength =
    normalizeNumber(
      source.maximumLength,
      defaults.maximumLength,
      minimumLength,
      10000000
    );

  const minimumHelperSize =
    normalizeNumber(
      source.minimumHelperSize,
      defaults.minimumHelperSize,
      0.000001,
      10
    );

  const maximumHelperSize =
    normalizeNumber(
      source.maximumHelperSize,
      defaults.maximumHelperSize,
      minimumHelperSize,
      1000000
    );

  const indicatorSize =
    normalizeNumber(
      source.indicatorSize,
      defaults.indicatorSize,
      72,
      240
    );

  return Object.freeze({
    enabled:
      source.enabled !== false,

    visible:
      source.visible !== false,

    length:
      normalizeNumber(
        source.length,
        defaults.length,
        minimumLength,
        maximumLength
      ),

    minimumLength,
    maximumLength,

    followGridSize:
      source.followGridSize !== false,

    gridLengthRatio:
      normalizeNumber(
        source.gridLengthRatio,
        defaults.gridLengthRatio,
        0.05,
        5
      ),

    showX:
      source.showX !== false,

    showY:
      source.showY !== false,

    showZ:
      source.showZ !== false,

    showPositive:
      source.showPositive !== false,

    showNegative:
      source.showNegative !== false,

    showLabels:
      source.showLabels !== false,

    showNegativeLabels:
      source.showNegativeLabels !== false,

    showArrowheads:
      source.showArrowheads !== false,

    showOrigin:
      source.showOrigin !== false,

    adaptiveSizing:
      source.adaptiveSizing !== false,

    labelPixelSize:
      normalizeNumber(
        source.labelPixelSize,
        defaults.labelPixelSize,
        12,
        64
      ),

    arrowPixelSize:
      normalizeNumber(
        source.arrowPixelSize,
        defaults.arrowPixelSize,
        4,
        32
      ),

    originPixelSize:
      normalizeNumber(
        source.originPixelSize,
        defaults.originPixelSize,
        2,
        20
      ),

    minimumHelperSize,
    maximumHelperSize,

    positiveOpacity:
      normalizeNumber(
        source.positiveOpacity,
        defaults.positiveOpacity,
        0,
        1
      ),

    negativeOpacity:
      normalizeNumber(
        source.negativeOpacity,
        defaults.negativeOpacity,
        0,
        1
      ),

    inactiveOpacity:
      normalizeNumber(
        source.inactiveOpacity,
        defaults.inactiveOpacity,
        0,
        1
      ),

    alignToConstructionPlane:
      source.alignToConstructionPlane === true,

    emphasizeConstructionPlane:
      source.emphasizeConstructionPlane !== false,

    originColor:
      normalizeColor(
        source.originColor,
        defaults.originColor
      ),

    indicatorSize,

    indicatorAxisLength:
      normalizeNumber(
        source.indicatorAxisLength,
        defaults.indicatorAxisLength,
        12,
        indicatorSize * 0.35
      ),

    labelTextureSize:
      Math.round(
        normalizeNumber(
          source.labelTextureSize,
          defaults.labelTextureSize,
          64,
          256
        )
      ),

    arrowSegments:
      Math.round(
        normalizeNumber(
          source.arrowSegments,
          defaults.arrowSegments,
          6,
          24
        )
      ),
  });
};

// ============================================================
// 4. ZUSTAND SELECTORS
// ============================================================

const selectInitialized = (state) =>
  state.initialized === true;

const selectGrid = (state) =>
  state.grid ?? EMPTY_OBJECT;

const selectConstructionPlane = (state) =>
  state.constructionPlane ?? EMPTY_OBJECT;

const selectAxesVisible = (state) =>
  state.grid?.showAxes ??
  state.grid?.axesVisible ??
  true;

const selectCameraType = (state) =>
  state.viewport?.cameraType ??
  'perspective';

const selectViewportView = (state) =>
  state.viewport?.view ??
  'perspective';

// ============================================================
// 5. THEME TOKEN RESOLUTION
// ============================================================

export const resolveWorkspaceAxisColors = (
  tokens,
  config = WORKSPACE_AXES_DEFAULTS
) => {
  const resolveAxisColor = (axis) => {
    const lower =
      axis.toLowerCase();

    const fallback =
      WORKSPACE_AXIS_DEFINITIONS[
        axis
      ].color;

    const value =
      getToken(
        tokens,
        `axes.${lower}.color`,
        getToken(
          tokens,
          `axes.${lower}Color`,
          getToken(
            tokens,
            `axes.colors.${lower}`,
            getToken(
              tokens,
              `axes.colors.${axis}`,
              fallback
            )
          )
        )
      );

    return normalizeColor(
      value,
      fallback
    );
  };

  return Object.freeze({
    X: resolveAxisColor('X'),
    Y: resolveAxisColor('Y'),
    Z: resolveAxisColor('Z'),

    origin:
      normalizeColor(
        getToken(
          tokens,
          'axes.originColor',
          config.originColor
        ),
        config.originColor
      ),

    labelBackground:
      tokens?.mode === 'dark'
        ? '#101B22'
        : '#F1F7F7',

    indicatorBackground:
      getToken(
        tokens,
        'viewport.overlayBackground',
        tokens?.mode === 'dark'
          ? 'rgba(16, 27, 34, 0.88)'
          : 'rgba(241, 247, 247, 0.92)'
      ),

    indicatorBorder:
      getToken(
        tokens,
        'palette.divider',
        tokens?.mode === 'dark'
          ? '#294D61'
          : '#BDD7D8'
      ),
  });
};

// ============================================================
// 6. CONSTRUCTION PLANE AXIS ALIGNMENT
// ============================================================

export const getWorkspacePlaneAxisIds = (
  plane
) => {
  switch (
    normalizeWorkspaceGridPlane(plane)
  ) {
    case 'XY':
      return ['X', 'Y'];

    case 'YZ':
      return ['Y', 'Z'];

    case 'XZ':
    default:
      return ['X', 'Z'];
  }
};

export const resolveWorkspaceAxesOrigin = (
  constructionPlane,
  config = WORKSPACE_AXES_DEFAULTS
) => {
  if (
    !config.alignToConstructionPlane
  ) {
    return [0, 0, 0];
  }

  const plane =
    normalizeWorkspaceGridPlane(
      constructionPlane?.plane ??
      constructionPlane?.activePlane ??
      constructionPlane?.type ??
      constructionPlane?.id
    );

  const offset =
    normalizeNumber(
      constructionPlane?.offset,
      0,
      -1000000,
      1000000
    );

  return resolveWorkspaceGridPlaneTransform(
    plane,
    offset
  ).position;
};

// ============================================================
// 7. AXIS LENGTH RESOLUTION
// ============================================================

export const resolveWorkspaceAxisLength = (
  grid,
  config = WORKSPACE_AXES_DEFAULTS
) => {
  if (
    config.followGridSize &&
    isFiniteNumber(grid?.size) &&
    grid.size > 0
  ) {
    return clamp(
      grid.size *
        config.gridLengthRatio,
      config.minimumLength,
      config.maximumLength
    );
  }

  return clamp(
    config.length,
    config.minimumLength,
    config.maximumLength
  );
};

// ============================================================
// 8. AXIS STATE NORMALIZATION
// ============================================================

export const normalizeWorkspaceAxesState = ({
  grid,

  constructionPlane,

  config =
    WORKSPACE_AXES_DEFAULTS,
}) => {
  const plane =
    normalizeWorkspaceGridPlane(
      constructionPlane?.plane ??
      constructionPlane?.activePlane ??
      constructionPlane?.type ??
      constructionPlane?.id
    );

  const activePlaneAxes =
    getWorkspacePlaneAxisIds(
      plane
    );

  return {
    visible:
      config.visible &&
      grid?.showAxes !== false &&
      grid?.axesVisible !== false,

    length:
      resolveWorkspaceAxisLength(
        grid,
        config
      ),

    plane,

    origin:
      resolveWorkspaceAxesOrigin(
        constructionPlane,
        config
      ),

    activePlaneAxes,

    axes: {
      X: {
        visible:
          config.showX,

        active:
          activePlaneAxes.includes('X'),
      },

      Y: {
        visible:
          config.showY,

        active:
          activePlaneAxes.includes('Y'),
      },

      Z: {
        visible:
          config.showZ,

        active:
          activePlaneAxes.includes('Z'),
      },
    },
  };
};

// ============================================================
// 9. AXIS GEOMETRY DATA
// ============================================================

export const createWorkspaceAxisGeometryData = ({
  axis,

  length,

  negative = false,
}) => {
  const definition =
    WORKSPACE_AXIS_DEFINITIONS[
      axis
    ];

  if (
    !definition ||
    !isFiniteNumber(length) ||
    length <= 0
  ) {
    return null;
  }

  const sign =
    negative ? -1 : 1;

  const endpoint =
    definition.direction.map(
      (component) =>
        component *
        length *
        sign
    );

  return {
    axis,

    negative,

    length,

    endpoint,

    positions:
      new Float32Array([
        0,
        0,
        0,

        ...endpoint,
      ]),

    lineCount: 1,

    vertexCount: 2,
  };
};

// ============================================================
// 10. ARROWHEAD ROTATION
//
// Three.js cone geometry points along positive Y.
// ============================================================

export const resolveWorkspaceAxisArrowQuaternion = (
  axis,
  negative = false
) => {
  const definition =
    WORKSPACE_AXIS_DEFINITIONS[
      axis
    ];

  if (!definition) {
    return [0, 0, 0, 1];
  }

  const direction =
    new THREE.Vector3()
      .fromArray(
        definition.direction
      )
      .multiplyScalar(
        negative ? -1 : 1
      );

  const quaternion =
    new THREE.Quaternion()
      .setFromUnitVectors(
        new THREE.Vector3(0, 1, 0),
        direction
      );

  return quaternion.toArray();
};

// ============================================================
// 11. CAMERA-ADAPTIVE HELPER SIZING
// ============================================================

export const calculateWorkspaceAxisHelperSize = ({
  camera,

  viewportHeight,

  pixelSize,

  referenceLength,

  config =
    WORKSPACE_AXES_DEFAULTS,

  plane = 'XZ',

  offset = 0,
}) => {
  const fallback =
    Math.max(
      referenceLength * 0.025,
      config.minimumHelperSize
    );

  if (
    !config.adaptiveSizing
  ) {
    return clamp(
      fallback,
      config.minimumHelperSize,
      config.maximumHelperSize
    );
  }

  const unitsPerPixel =
    calculateWorkspaceGridWorldUnitsPerPixel({
      camera,
      viewportHeight,
      plane,
      offset,
    });

  if (
    !isFiniteNumber(unitsPerPixel) ||
    unitsPerPixel <= 0
  ) {
    return clamp(
      fallback,
      config.minimumHelperSize,
      config.maximumHelperSize
    );
  }

  return clamp(
    unitsPerPixel * pixelSize,
    config.minimumHelperSize,
    config.maximumHelperSize
  );
};

// ============================================================
// 12. AXIS LABEL TEXTURE FACTORY
//
// Uses native CanvasTexture.
// No additional npm dependency is required.
//
// Caller owns texture disposal.
// ============================================================

export const createWorkspaceAxisLabelTexture = ({
  label,

  color,

  backgroundColor = '#101B22',

  size = 128,
}) => {
  if (
    typeof document === 'undefined'
  ) {
    return null;
  }

  const canvas =
    document.createElement('canvas');

  const textureSize =
    Math.round(
      normalizeNumber(
        size,
        128,
        64,
        256
      )
    );

  canvas.width =
    textureSize;

  canvas.height =
    textureSize;

  const context =
    canvas.getContext('2d');

  if (!context) {
    return null;
  }

  context.clearRect(
    0,
    0,
    textureSize,
    textureSize
  );

  context.font =
    `700 ${textureSize * 0.42}px Arial, sans-serif`;

  context.textAlign =
    'center';

  context.textBaseline =
    'middle';

  context.lineJoin =
    'round';

  context.lineWidth =
    textureSize * 0.055;

  context.strokeStyle =
    backgroundColor;

  context.strokeText(
    label,
    textureSize / 2,
    textureSize / 2
  );

  context.fillStyle =
    color;

  context.fillText(
    label,
    textureSize / 2,
    textureSize / 2
  );

  const texture =
    new THREE.CanvasTexture(
      canvas
    );

  texture.colorSpace =
    THREE.SRGBColorSpace;

  texture.minFilter =
    THREE.LinearFilter;

  texture.magFilter =
    THREE.LinearFilter;

  texture.generateMipmaps =
    false;

  texture.needsUpdate =
    true;

  return texture;
};

// ============================================================
// 13. AXIS LABEL COMPONENT
//
// Texture creation and disposal occur in an effect.
// This avoids retaining resources from abandoned renders.
// ============================================================

const WorkspaceAxisLabel = memo(
  function WorkspaceAxisLabel({
    label,

    color,

    backgroundColor,

    textureSize,

    opacity = 1,

    visible = true,
  }) {
    const materialRef =
      useRef(null);

    const invalidate =
      useThree(
        (state) =>
          state.invalidate
      );

    useEffect(() => {
      const material =
        materialRef.current;

      if (!material) {
        return undefined;
      }

      const texture =
        createWorkspaceAxisLabelTexture({
          label,
          color,
          backgroundColor,
          size: textureSize,
        });

      material.map =
        texture;

      material.visible =
        Boolean(texture);

      material.needsUpdate =
        true;

      invalidate();

      return () => {
        if (
          material.map === texture
        ) {
          material.map =
            null;

          material.visible =
            false;

          material.needsUpdate =
            true;
        }

        texture?.dispose();
      };
    }, [
      label,
      color,
      backgroundColor,
      textureSize,
      invalidate,
    ]);

    return (
      <sprite
        name={`JewelCAD-Axis-Label-${label}`}
        visible={visible}
        raycast={disableRaycast}
        renderOrder={3}
        userData={{
          workspaceHelper: true,
          workspaceAxisLabel: true,
          selectable: false,
        }}
      >
        <spriteMaterial
          ref={materialRef}
          color="#FFFFFF"
          opacity={opacity}
          transparent
          depthTest
          depthWrite={false}
          toneMapped={false}
        />
      </sprite>
    );
  }
);

// ============================================================
// 14. AXIS LINE COMPONENT
// ============================================================

const WorkspaceAxisLine = memo(
  function WorkspaceAxisLine({
    axis,

    length,

    color,

    opacity,

    negative = false,
  }) {
    const data =
      useMemo(
        () =>
          createWorkspaceAxisGeometryData({
            axis,
            length,
            negative,
          }),
        [
          axis,
          length,
          negative,
        ]
      );

    const attributeArgs =
      useMemo(
        () =>
          data
            ? [data.positions, 3]
            : null,
        [data]
      );

    if (
      !data ||
      opacity <= 0
    ) {
      return null;
    }

    return (
      <lineSegments
        name={`JewelCAD-Axis-${negative ? 'Negative' : 'Positive'}-${axis}`}
        raycast={disableRaycast}
        frustumCulled={false}
        renderOrder={1}
        userData={{
          workspaceHelper: true,
          workspaceAxis: axis,
          selectable: false,
          negative,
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
// 15. AXIS ARROWHEAD COMPONENT
// ============================================================

const WorkspaceAxisArrowhead = memo(
  function WorkspaceAxisArrowhead({
    axis,

    color,

    opacity,

    negative = false,

    segments = 12,
  }) {
    const quaternion =
      useMemo(
        () =>
          resolveWorkspaceAxisArrowQuaternion(
            axis,
            negative
          ),
        [
          axis,
          negative,
        ]
      );

    const geometryArgs =
      useMemo(
        () => [
          0.25,
          1,
          segments,
          1,
        ],
        [segments]
      );

    return (
      <mesh
        name={`JewelCAD-Arrowhead-${axis}`}
        quaternion={quaternion}
        raycast={disableRaycast}
        renderOrder={2}
        userData={{
          workspaceHelper: true,
          workspaceAxisArrowhead: true,
          selectable: false,
        }}
      >
        <coneGeometry
          args={geometryArgs}
        />

        <meshBasicMaterial
          color={color}
          opacity={opacity}
          transparent={opacity < 1}
          depthTest
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
    );
  }
);

// ============================================================
// 16. ADAPTIVE AXIS ENDPOINT
//
// Updates helper transforms without React state changes.
// ============================================================

const WorkspaceAxisEndpoint = memo(
  function WorkspaceAxisEndpoint({
    axis,

    length,

    color,

    opacity,

    config,

    colors,

    plane,

    offset,

    negative = false,
  }) {
    const arrowRef =
      useRef(null);

    const labelRef =
      useRef(null);

    const definition =
      WORKSPACE_AXIS_DEFINITIONS[
        axis
      ];

    const direction =
      useMemo(
        () =>
          new THREE.Vector3()
            .fromArray(
              definition.direction
            )
            .multiplyScalar(
              negative ? -1 : 1
            ),
        [
          definition,
          negative,
        ]
      );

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

    const showLabel =
      config.showLabels &&
      (
        !negative ||
        config.showNegativeLabels
      );

    const updateHelpers = (
      activeCamera,
      height
    ) => {
      const arrowSize =
        Math.min(
          calculateWorkspaceAxisHelperSize({
            camera: activeCamera,
            viewportHeight: height,
            pixelSize:
              config.arrowPixelSize,
            referenceLength: length,
            config,
            plane,
            offset,
          }),
          length * 0.3
        );

      const labelSize =
        calculateWorkspaceAxisHelperSize({
          camera: activeCamera,
          viewportHeight: height,
          pixelSize:
            config.labelPixelSize,
          referenceLength: length,
          config,
          plane,
          offset,
        });

      if (arrowRef.current) {
        arrowRef.current.position
          .copy(direction)
          .multiplyScalar(
            length -
            arrowSize / 2
          );

        arrowRef.current.scale
          .setScalar(
            arrowSize
          );
      }

      if (labelRef.current) {
        labelRef.current.position
          .copy(direction)
          .multiplyScalar(
            length +
            labelSize * 0.55
          );

        labelRef.current.scale
          .setScalar(
            labelSize
          );
      }
    };

    useEffect(() => {
      updateHelpers(
        camera,
        viewportHeight
      );

      invalidate();

      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [
      camera,
      viewportHeight,
      length,
      direction,
      config,
      plane,
      offset,
      invalidate,
    ]);

    useFrame((state) => {
      if (
        config.adaptiveSizing
      ) {
        updateHelpers(
          state.camera,
          state.size.height
        );
      }
    });

    return (
      <group
        name={`JewelCAD-Axis-Endpoint-${negative ? '-' : '+'}${axis}`}
      >
        {config.showArrowheads && (
          <group ref={arrowRef}>
            <WorkspaceAxisArrowhead
              axis={axis}
              color={color}
              opacity={opacity}
              negative={negative}
              segments={
                config.arrowSegments
              }
            />
          </group>
        )}

        {showLabel && (
          <group ref={labelRef}>
            <WorkspaceAxisLabel
              label={
                negative
                  ? definition.negativeLabel
                  : definition.positiveLabel
              }
              color={color}
              backgroundColor={
                colors.labelBackground
              }
              textureSize={
                config.labelTextureSize
              }
              opacity={opacity}
            />
          </group>
        )}
      </group>
    );
  }
);

// ============================================================
// 17. INDIVIDUAL WORKSPACE AXIS
// ============================================================

export const WorkspaceCoordinateAxis =
  memo(
    function WorkspaceCoordinateAxis({
      axis,

      length,

      config,

      colors,

      active = true,

      plane = 'XZ',

      offset = 0,
    }) {
      const color =
        colors[axis];

      const positiveOpacity =
        config.emphasizeConstructionPlane &&
        !active
          ? config.inactiveOpacity
          : config.positiveOpacity;

      const negativeOpacity =
        config.emphasizeConstructionPlane &&
        !active
          ? Math.min(
              config.inactiveOpacity,
              config.negativeOpacity
            )
          : config.negativeOpacity;

      return (
        <group
          name={`JewelCAD-Coordinate-Axis-${axis}`}
          userData={{
            workspaceHelper: true,
            workspaceAxis: axis,
            selectable: false,
          }}
        >
          {config.showPositive && (
            <>
              <WorkspaceAxisLine
                axis={axis}
                length={length}
                color={color}
                opacity={
                  positiveOpacity
                }
              />

              <WorkspaceAxisEndpoint
                axis={axis}
                length={length}
                color={color}
                opacity={
                  positiveOpacity
                }
                config={config}
                colors={colors}
                plane={plane}
                offset={offset}
              />
            </>
          )}

          {config.showNegative && (
            <>
              <WorkspaceAxisLine
                axis={axis}
                length={length}
                color={color}
                opacity={
                  negativeOpacity
                }
                negative
              />

              <WorkspaceAxisEndpoint
                axis={axis}
                length={length}
                color={color}
                opacity={
                  negativeOpacity
                }
                config={config}
                colors={colors}
                plane={plane}
                offset={offset}
                negative
              />
            </>
          )}
        </group>
      );
    }
  );

// ============================================================
// 18. WORKSPACE ORIGIN INDICATOR
// ============================================================

export const WorkspaceOriginIndicator =
  memo(
    function WorkspaceOriginIndicator({
      color,

      length,

      config,

      plane,

      offset,
    }) {
      const meshRef =
        useRef(null);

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

      const updateSize = (
        activeCamera,
        height
      ) => {
        if (!meshRef.current) {
          return;
        }

        const size =
          calculateWorkspaceAxisHelperSize({
            camera: activeCamera,
            viewportHeight: height,
            pixelSize:
              config.originPixelSize,
            referenceLength: length,
            config,
            plane,
            offset,
          });

        meshRef.current.scale
          .setScalar(size);
      };

      useEffect(() => {
        updateSize(
          camera,
          viewportHeight
        );

        invalidate();

        // eslint-disable-next-line react-hooks/exhaustive-deps
      }, [
        camera,
        viewportHeight,
        config,
        length,
        plane,
        offset,
        invalidate,
      ]);

      useFrame((state) => {
        if (
          config.adaptiveSizing
        ) {
          updateSize(
            state.camera,
            state.size.height
          );
        }
      });

      return (
        <mesh
          ref={meshRef}
          name="JewelCAD-Workspace-Origin"
          raycast={disableRaycast}
          renderOrder={2}
          userData={{
            workspaceHelper: true,
            workspaceOrigin: true,
            selectable: false,
          }}
        >
          <sphereGeometry
            args={[
              0.5,
              12,
              8,
            ]}
          />

          <meshBasicMaterial
            color={color}
            depthTest
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
      );
    }
  );

// ============================================================
// 19. ORIENTATION PROJECTION
//
// Converts world axis directions into camera-relative
// screen directions.
//
// No camera mutation is performed.
// ============================================================

export const calculateWorkspaceOrientationProjection = (
  cameraQuaternion,

  axisLength = 36
) => {
  const quaternion =
    cameraQuaternion?.isQuaternion
      ? cameraQuaternion.clone()
      : Array.isArray(cameraQuaternion) &&
        cameraQuaternion.length === 4 &&
        cameraQuaternion.every(isFiniteNumber)
        ? new THREE.Quaternion(
            ...cameraQuaternion
          )
        : new THREE.Quaternion();

  if (
    quaternion.lengthSq() <
    0.000000001
  ) {
    quaternion.identity();
  }

  quaternion.normalize().invert();

  const length =
    normalizeNumber(
      axisLength,
      36,
      1,
      1000
    );

  return AXIS_IDS.map(
    (axis) => {
      const direction =
        new THREE.Vector3()
          .fromArray(
            WORKSPACE_AXIS_DEFINITIONS[
              axis
            ].direction
          )
          .applyQuaternion(
            quaternion
          );

      return {
        axis,

        x:
          direction.x *
          length,

        y:
          -direction.y *
          length,

        depth:
          direction.z,

        projectedLength:
          Math.hypot(
            direction.x,
            direction.y
          ) * length,
      };
    }
  );
};

// ============================================================
// 20. ORIENTATION CHANNEL
//
// Keeps the HTML orientation overlay synchronized with
// the Three.js camera.
//
// No Three.js camera instance is stored in Zustand.
//
// Create one channel per viewport.
// ============================================================

export const createWorkspaceOrientationChannel =
  () => {
    const listeners =
      new Set();

    let snapshot =
      Object.freeze([
        0,
        0,
        0,
        1,
      ]);

    let disposed =
      false;

    return Object.freeze({
      getSnapshot() {
        return snapshot;
      },

      subscribe(listener) {
        if (
          disposed ||
          typeof listener !== 'function'
        ) {
          return () => {};
        }

        listeners.add(listener);

        return () => {
          listeners.delete(listener);
        };
      },

      publish(quaternion) {
        if (
          disposed ||
          !Array.isArray(quaternion) ||
          quaternion.length !== 4 ||
          !quaternion.every(
            isFiniteNumber
          )
        ) {
          return false;
        }

        const normalized =
          new THREE.Quaternion(
            ...quaternion
          );

        if (
          normalized.lengthSq() <
          0.000000001
        ) {
          return false;
        }

        normalized.normalize();

        const next =
          normalized.toArray();

        const dot =
          Math.abs(
            snapshot.reduce(
              (sum, value, index) =>
                sum +
                value * next[index],
              0
            )
          );

        if (
          1 - Math.min(dot, 1) <
          0.00000001
        ) {
          return false;
        }

        snapshot =
          Object.freeze(next);

        for (
          const listener of
          [...listeners]
        ) {
          safeInvoke(
            listener,
            snapshot
          );
        }

        return true;
      },

      dispose() {
        disposed =
          true;

        listeners.clear();
      },

      getDiagnostics() {
        return {
          disposed,

          subscriberCount:
            listeners.size,

          quaternion:
            [...snapshot],

          cameraOwnership:
            false,
        };
      },
    });
  };

// ============================================================
// 21. ORIENTATION CHANNEL HOOK
//
// The channel is scoped to the owning viewport.
// Child subscriptions perform their own cleanup.
// ============================================================

export const useWorkspaceOrientationChannel =
  () => {
    const channelRef =
      useRef(null);

    if (
      channelRef.current === null
    ) {
      channelRef.current =
        createWorkspaceOrientationChannel();
    }

    return channelRef.current;
  };

// ============================================================
// 22. CAMERA ORIENTATION BRIDGE
//
// Must be mounted inside the existing R3F Canvas.
// ============================================================

export const WorkspaceOrientationBridge =
  memo(
    function WorkspaceOrientationBridge({
      channel,

      enabled = true,
    }) {
      const quaternion =
        useMemo(
          () =>
            new THREE.Quaternion(),
          []
        );

      const camera =
        useThree(
          (state) =>
            state.camera
        );

      const invalidate =
        useThree(
          (state) =>
            state.invalidate
        );

      useEffect(() => {
        if (
          !enabled ||
          !channel
        ) {
          return;
        }

        camera.getWorldQuaternion(
          quaternion
        );

        channel.publish(
          quaternion.toArray()
        );

        invalidate();
      }, [
        camera,
        channel,
        enabled,
        quaternion,
        invalidate,
      ]);

      useFrame((state) => {
        if (
          !enabled ||
          !channel
        ) {
          return;
        }

        state.camera.getWorldQuaternion(
          quaternion
        );

        channel.publish(
          quaternion.toArray()
        );
      });

      return null;
    }
  );

// ============================================================
// 23. ORIENTATION INDICATOR SVG AXIS
// ============================================================

const OrientationSvgAxis = memo(
  function OrientationSvgAxis({
    axis,

    color,

    groupRef,
  }) {
    return (
      <g
        ref={groupRef}
        data-axis={axis}
      >
        <line
          data-role="negative"
          x1="0"
          y1="0"
          x2="0"
          y2="0"
          stroke={color}
          strokeWidth="1.5"
          strokeOpacity="0.3"
          strokeDasharray="3 3"
          strokeLinecap="round"
        />

        <line
          data-role="positive"
          x1="0"
          y1="0"
          x2="0"
          y2="0"
          stroke={color}
          strokeWidth="2.5"
          strokeLinecap="round"
        />

        <circle
          data-role="endpoint"
          cx="0"
          cy="0"
          r="3.5"
          fill={color}
        />

        <text
          data-role="label"
          x="0"
          y="0"
          fill={color}
          fontSize="12"
          fontWeight="700"
          fontFamily="Arial, sans-serif"
          textAnchor="middle"
          dominantBaseline="central"
        >
          {axis}
        </text>
      </g>
    );
  }
);

// ============================================================
// 24. HTML ORIENTATION INDICATOR
//
// Mount outside Canvas as an overlay inside the viewport.
//
// SVG attributes are updated directly to avoid React
// re-rendering on every camera movement.
//
// This is a display-only orientation indicator.
// ============================================================

export const WorkspaceOrientationIndicator =
  memo(
    function WorkspaceOrientationIndicator({
      channel,

      options = EMPTY_OBJECT,

      enabled = true,

      sx,
    }) {
      const tokens =
        useWorkspaceTokens();

      const initialized =
        useWorkspaceStore(
          selectInitialized
        );

      const cameraType =
        useWorkspaceStore(
          selectCameraType
        );

      const viewportView =
        useWorkspaceStore(
          selectViewportView
        );

      const config =
        useMemo(
          () =>
            resolveWorkspaceAxesConfig(
              options
            ),
          [options]
        );

      const colors =
        useMemo(
          () =>
            resolveWorkspaceAxisColors(
              tokens,
              config
            ),
          [
            tokens,
            config,
          ]
        );

      const xRef =
        useRef(null);

      const yRef =
        useRef(null);

      const zRef =
        useRef(null);

      const svgGroupRef =
        useRef(null);

      const indicatorVisible =
        enabled &&
        initialized &&
        config.enabled;

      useEffect(() => {
        if (
          !indicatorVisible ||
          !channel
        ) {
          return undefined;
        }

        const groups = {
          X: xRef.current,
          Y: yRef.current,
          Z: zRef.current,
        };

        const elements =
          Object.fromEntries(
            AXIS_IDS.map(
              (axis) => {
                const group =
                  groups[axis];

                return [
                  axis,
                  {
                    group,

                    positive:
                      group?.querySelector(
                        '[data-role="positive"]'
                      ),

                    negative:
                      group?.querySelector(
                        '[data-role="negative"]'
                      ),

                    endpoint:
                      group?.querySelector(
                        '[data-role="endpoint"]'
                      ),

                    label:
                      group?.querySelector(
                        '[data-role="label"]'
                      ),
                  },
                ];
              }
            )
          );

        const update = (
          quaternion
        ) => {
          const projections =
            calculateWorkspaceOrientationProjection(
              quaternion,
              config.indicatorAxisLength
            );

          projections.sort(
            (first, second) =>
              first.depth -
              second.depth
          );

          for (
            const projection of
            projections
          ) {
            const item =
              elements[
                projection.axis
              ];

            if (
              !item?.group
            ) {
              continue;
            }

            const {
              x,
              y,
              depth,
              projectedLength,
            } = projection;

            const opacity =
              depth < 0
                ? 0.55
                : 1;

            item.group.setAttribute(
              'opacity',
              String(opacity)
            );

            item.positive?.setAttribute(
              'x2',
              String(x)
            );

            item.positive?.setAttribute(
              'y2',
              String(y)
            );

            item.negative?.setAttribute(
              'x2',
              String(-x * 0.65)
            );

            item.negative?.setAttribute(
              'y2',
              String(-y * 0.65)
            );

            item.endpoint?.setAttribute(
              'cx',
              String(x)
            );

            item.endpoint?.setAttribute(
              'cy',
              String(y)
            );

            const labelDistance =
              10;

            const labelX =
              projectedLength > 0.1
                ? x +
                  x /
                    projectedLength *
                    labelDistance
                : 0;

            const labelY =
              projectedLength > 0.1
                ? y +
                  y /
                    projectedLength *
                    labelDistance
                : -12;

            item.label?.setAttribute(
              'x',
              String(labelX)
            );

            item.label?.setAttribute(
              'y',
              String(labelY)
            );

            // Reorder axes by camera-relative depth.
            svgGroupRef.current?.appendChild(
              item.group
            );
          }
        };

        update(
          channel.getSnapshot()
        );

        return channel.subscribe(
          update
        );
      }, [
        channel,
        indicatorVisible,
        config.indicatorAxisLength,
      ]);

      if (
        !indicatorVisible ||
        !channel
      ) {
        return null;
      }

      const size =
        config.indicatorSize;

      const center =
        size / 2;

      const viewLabel =
        String(viewportView)
          .replaceAll('_', ' ')
          .replaceAll('-', ' ');

      return (
        <Box
          role="img"
          aria-label={`CAD orientation indicator. X axis red, Y axis green, Z axis blue. ${cameraType} camera, ${viewLabel} view.`}
          sx={{
            position: 'absolute',

            top: 12,

            right: 12,

            width: size,

            borderRadius: 2,

            border: '1px solid',

            borderColor:
              colors.indicatorBorder,

            bgcolor:
              colors.indicatorBackground,

            overflow: 'hidden',

            pointerEvents: 'none',

            userSelect: 'none',

            zIndex: 2,

            ...sx,
          }}
        >
          <Box
            component="svg"
            viewBox={`0 0 ${size} ${size}`}
            aria-hidden="true"
            sx={{
              display: 'block',
              width: '100%',
              height: 'auto',
            }}
          >
            <g
              ref={svgGroupRef}
              transform={`translate(${center} ${center})`}
            >
              <OrientationSvgAxis
                axis="X"
                color={colors.X}
                groupRef={xRef}
              />

              <OrientationSvgAxis
                axis="Y"
                color={colors.Y}
                groupRef={yRef}
              />

              <OrientationSvgAxis
                axis="Z"
                color={colors.Z}
                groupRef={zRef}
              />
            </g>

            <circle
              cx={center}
              cy={center}
              r="2.5"
              fill={colors.origin}
            />
          </Box>

          <Typography
            component="div"
            variant="caption"
            sx={{
              px: 0.5,

              pb: 0.75,

              textAlign: 'center',

              textTransform:
                'capitalize',

              fontSize: '10px',

              fontWeight: 600,

              color: 'text.secondary',
            }}
          >
            {viewLabel}
          </Typography>
        </Box>
      );
    }
  );

// ============================================================
// 25. AXES INVALIDATION BRIDGE
// ============================================================

const WorkspaceAxesInvalidationBridge =
  memo(
    function WorkspaceAxesInvalidationBridge() {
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
              if (
                state.grid !==
                  previousState.grid ||
                state.constructionPlane !==
                  previousState.constructionPlane ||
                state.viewport !==
                  previousState.viewport
              ) {
                invalidate();
              }
            }
          );

        invalidate();

        return unsubscribe;
      }, [invalidate]);

      return null;
    }
  );

// ============================================================
// 26. AXES CONFIGURATION VALIDATION
// ============================================================

export const validateWorkspaceAxesConfig = (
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
        'Invalid workspace axes configuration.',
      ],

      warnings,
    };
  }

  if (
    !isFiniteNumber(config.length) ||
    config.length <= 0
  ) {
    errors.push(
      'Axis length must be positive.'
    );
  }

  if (
    !isFiniteNumber(
      config.minimumLength
    ) ||
    config.minimumLength <= 0
  ) {
    errors.push(
      'Invalid minimum axis length.'
    );
  }

  if (
    !isFiniteNumber(
      config.maximumLength
    ) ||
    config.maximumLength <
      config.minimumLength
  ) {
    errors.push(
      'Invalid maximum axis length.'
    );
  }

  if (
    !config.showX &&
    !config.showY &&
    !config.showZ
  ) {
    warnings.push(
      'All coordinate axes are hidden.'
    );
  }

  if (
    !config.showPositive &&
    !config.showNegative
  ) {
    warnings.push(
      'Both positive and negative axis directions are hidden.'
    );
  }

  if (
    config.labelTextureSize > 256
  ) {
    errors.push(
      'Axis label texture size exceeds the supported limit.'
    );
  }

  if (
    config.indicatorAxisLength >=
    config.indicatorSize / 2
  ) {
    errors.push(
      'Orientation indicator axis length exceeds its viewport.'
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
// 27. AXES DIAGNOSTICS
// ============================================================

export const getWorkspaceAxesDiagnostics = (
  options = EMPTY_OBJECT
) => {
  const state =
    useWorkspaceStore.getState();

  const config =
    resolveWorkspaceAxesConfig(
      options
    );

  const validation =
    validateWorkspaceAxesConfig(
      config
    );

  const axes =
    normalizeWorkspaceAxesState({
      grid:
        state.grid,

      constructionPlane:
        state.constructionPlane,

      config,
    });

  const errors = [
    ...validation.errors,
  ];

  const warnings = [
    ...validation.warnings,
  ];

  const visibleAxes =
    AXIS_IDS.filter(
      (axis) =>
        axes.axes[axis].visible
    );

  const directionCount =
    Number(config.showPositive) +
    Number(config.showNegative);

  const lineCount =
    visibleAxes.length *
    directionCount;

  const labelCount =
    config.showLabels
      ? visibleAxes.length *
        (
          Number(
            config.showPositive
          ) +
          Number(
            config.showNegative &&
            config.showNegativeLabels
          )
        )
      : 0;

  const arrowheadCount =
    config.showArrowheads
      ? lineCount
      : 0;

  const actionAvailability = {
    setAxesVisibility:
      typeof state.setAxesVisibility ===
      'function',

    updateGrid:
      typeof state.updateGrid ===
      'function',

    setConstructionPlane:
      typeof state.setConstructionPlane ===
      'function',
  };

  if (
    !actionAvailability.setAxesVisibility
  ) {
    warnings.push(
      'Workspace axes visibility action requires verification.'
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
    'Axis visibility state and centralized theme token paths require repository verification.'
  );

  warnings.push(
    'Orientation indicator is display-only and requires a viewport-owned orientation channel.'
  );

  warnings.push(
    'Adaptive helper sizes are approximate because they use construction plane depth estimation.'
  );

  warnings.push(
    'WorkspaceGrid must exclude duplicate center lines.'
  );

  warnings.push(
    'Final scene and viewport integration remains pending.'
  );

  warnings.push(
    'Local compilation and runtime execution remain unverified.'
  );

  warnings.push(
    'All five unresolved Phase 3 steps remain deferred.'
  );

  return {
    version:
      WORKSPACE_AXES_VERSION,

    status:
      errors.length > 0
        ? 'invalid'
        : 'warning',

    initialized:
      state.initialized === true,

    coordinateSystem:
      WORKSPACE_AXES_COORDINATE_SYSTEM,

    configuration:
      config,

    validation,

    axes: {
      ...axes,

      visibleAxes,

      positiveDirections:
        config.showPositive,

      negativeDirections:
        config.showNegative,

      originIndicator:
        config.showOrigin,
    },

    camera: {
      type:
        selectCameraType(state),

      view:
        selectViewportView(state),

      cameraOwnership:
        false,
    },

    geometry: {
      lineCount,

      vertexCount:
        lineCount * 2,

      arrowheadCount,

      labelCount,

      originMeshCount:
        config.showOrigin
          ? 1
          : 0,

      estimatedLabelTextureBytes:
        labelCount *
        config.labelTextureSize *
        config.labelTextureSize *
        4,
    },

    actions:
      actionAvailability,

    performance: {
      boundedAxisCount:
        true,

      boundedTextureSize:
        true,

      reactStateUpdatesInsideFrame:
        false,

      selectableHelpers:
        false,

      declarativeGeometryDisposal:
        true,

      explicitTextureDisposal:
        true,

      orientationDomUpdates:
        true,
    },

    features: {
      positiveAxes: true,

      negativeAxes: true,

      rgbAxisColors: true,

      axisLabels: true,

      arrowheads: true,

      originIndicator: true,

      constructionPlaneAlignment: true,

      constructionPlaneEmphasis: true,

      adaptiveHelperSizing: true,

      perspectiveCameraSupport: true,

      orthographicCameraSupport: true,

      centralizedTheme: true,

      orientationIndicator: true,

      orientationCameraNavigation: false,

      demandRendering: true,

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
// 28. AXES LIFECYCLE BRIDGE
// ============================================================

const WorkspaceAxesLifecycleBridge =
  memo(
    function WorkspaceAxesLifecycleBridge({
      config,

      onReady,

      onDispose,
    }) {
      const callbacksRef =
        useRef({
          config,
          onReady,
          onDispose,
        });

      useEffect(() => {
        callbacksRef.current = {
          config,
          onReady,
          onDispose,
        };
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
              WORKSPACE_AXES_VERSION,

            coordinateSystem:
              WORKSPACE_AXES_COORDINATE_SYSTEM,

            diagnostics:
              getWorkspaceAxesDiagnostics(
                callbacksRef.current.config
              ),
          }
        );

        return () => {
          safeInvoke(
            callbacksRef.current.onDispose,
            {
              version:
                WORKSPACE_AXES_VERSION,
            }
          );
        };
      }, []);

      return null;
    }
  );

// ============================================================
// 29. MAIN WORKSPACE AXES COMPONENT
//
// Mount once inside WorkspaceScene or WorkspaceViewport.
//
// Do not mount a second Three.js AxesHelper.
// ============================================================

export const WorkspaceAxes = memo(
  function WorkspaceAxes({
    options = EMPTY_OBJECT,

    enabled = true,

    orientationChannel,

    onReady,

    onDispose,
  }) {
    const initialized =
      useWorkspaceStore(
        selectInitialized
      );

    const grid =
      useWorkspaceStore(
        selectGrid
      );

    const axesVisible =
      useWorkspaceStore(
        selectAxesVisible
      );

    const constructionPlane =
      useWorkspaceStore(
        selectConstructionPlane
      );

    const tokens =
      useWorkspaceTokens();

    const config =
      useMemo(
        () =>
          resolveWorkspaceAxesConfig(
            options
          ),
        [options]
      );

    const colors =
      useMemo(
        () =>
          resolveWorkspaceAxisColors(
            tokens,
            config
          ),
        [
          tokens,
          config,
        ]
      );

    const axes =
      useMemo(
        () =>
          normalizeWorkspaceAxesState({
            grid,
            constructionPlane,
            config,
          }),
        [
          grid,
          constructionPlane,
          config,
        ]
      );

    const invalidate =
      useThree(
        (state) =>
          state.invalidate
      );

    const componentEnabled =
      enabled &&
      initialized &&
      config.enabled;

    const showAxes =
      componentEnabled &&
      axesVisible &&
      axes.visible;

    const planeOffset =
      config.alignToConstructionPlane
        ? normalizeNumber(
            constructionPlane.offset,
            0,
            -1000000,
            1000000
          )
        : 0;

    useEffect(() => {
      invalidate();
    }, [
      componentEnabled,
      showAxes,
      axes,
      colors,
      config,
      invalidate,
    ]);

    if (
      !componentEnabled
    ) {
      return null;
    }

    return (
      <>
        <WorkspaceAxesLifecycleBridge
          config={config}
          onReady={onReady}
          onDispose={onDispose}
        />

        <WorkspaceAxesInvalidationBridge />

        {/* Orientation remains available when
            world coordinate axes are hidden. */}

        {orientationChannel && (
          <WorkspaceOrientationBridge
            channel={
              orientationChannel
            }
          />
        )}

        {showAxes && (
          <group
            name="JewelCAD-Workspace-Coordinate-Axes"
            position={axes.origin}
            userData={{
              workspaceHelper: true,

              workspaceAxes: true,

              selectable: false,

              manufacturingReady: false,

              coordinateSystem:
                WORKSPACE_AXES_COORDINATE_SYSTEM,

              constructionPlane:
                axes.plane,
            }}
          >
            {AXIS_IDS.map(
              (axis) =>
                axes.axes[axis].visible && (
                  <WorkspaceCoordinateAxis
                    key={axis}
                    axis={axis}
                    length={axes.length}
                    config={config}
                    colors={colors}
                    active={
                      axes.axes[axis].active
                    }
                    plane={axes.plane}
                    offset={planeOffset}
                  />
                )
            )}

            {config.showOrigin && (
              <WorkspaceOriginIndicator
                color={colors.origin}
                length={axes.length}
                config={config}
                plane={axes.plane}
                offset={planeOffset}
              />
            )}
          </group>
        )}
      </>
    );
  }
);

WorkspaceAxes.displayName =
  'WorkspaceAxes';

// ============================================================
// 30. DEFAULT EXPORT
// ============================================================

export default WorkspaceAxes;

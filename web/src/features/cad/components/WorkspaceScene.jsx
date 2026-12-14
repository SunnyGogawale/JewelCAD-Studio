
// web/src/features/cad/components/WorkspaceScene.jsx

import {
  memo,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';

import {
  useThree,
} from '@react-three/fiber';

import * as THREE from 'three';

import {
  useWorkspaceStore,
} from '../store/workspaceStore.js';

import {
  useWorkspaceActions,
} from '../hooks/useWorkspace.js';

import {
  useWorkspaceTokens,
} from '../providers/WorkspaceProvider.jsx';

/**
 * JewelCAD Studio
 * Phase 4 — Step 4.2.5
 * CAD Workspace Scene
 *
 * Coordinate system:
 * - Right-handed
 * - Y-up
 * - Millimeters
 * - Radians
 *
 * Architecture:
 * - Zustand stores serializable preview object data.
 * - React Three Fiber manages scene resources.
 * - Geometry and materials remain outside Zustand.
 * - WorkspaceViewport owns the renderer and cameras.
 *
 * Integration assumptions:
 * - Preview objects use objectsById and objectIds.
 * - Transforms contain position, rotation and scale.
 * - Object selection uses selectObject(id, additive).
 * - Object geometry uses type and parameters.
 *
 * Existing repository contracts were unavailable.
 * Local compilation and runtime integration remain unverified.
 *
 * Preview geometry is not manufacturing-ready CAD geometry.
 * All five unresolved Phase 3 steps remain deferred.
 */

// ============================================================
// 1. CONSTANTS
// ============================================================

export const WORKSPACE_SCENE_VERSION = '1.0.0';

export const WORKSPACE_SCENE_COORDINATE_SYSTEM =
  Object.freeze({
    handedness: 'right',
    upAxis: 'Y',
    lengthUnit: 'mm',
    rotationUnit: 'rad',
  });

export const WORKSPACE_SCENE_OBJECT_TYPES =
  Object.freeze({
    BOX: 'box',
    SPHERE: 'sphere',
    CYLINDER: 'cylinder',
    CONE: 'cone',
    TORUS: 'torus',
    PLANE: 'plane',
    RING: 'ring',
    GEMSTONE: 'gemstone',
    CAPSULE: 'capsule',
  });

export const WORKSPACE_SCENE_LIGHTING_PRESETS =
  Object.freeze({
    studio: Object.freeze({
      ambientIntensity: 0.65,
      hemisphereIntensity: 0.8,
      keyIntensity: 2.2,
      fillIntensity: 1.1,
      rimIntensity: 1.5,
      keyPosition: Object.freeze([80, 120, 100]),
      fillPosition: Object.freeze([-100, 60, 40]),
      rimPosition: Object.freeze([20, 80, -120]),
    }),

    soft: Object.freeze({
      ambientIntensity: 0.9,
      hemisphereIntensity: 0.9,
      keyIntensity: 1.4,
      fillIntensity: 0.8,
      rimIntensity: 0.6,
      keyPosition: Object.freeze([80, 100, 80]),
      fillPosition: Object.freeze([-80, 60, 60]),
      rimPosition: Object.freeze([0, 60, -80]),
    }),

    jewellery: Object.freeze({
      ambientIntensity: 0.5,
      hemisphereIntensity: 0.7,
      keyIntensity: 3,
      fillIntensity: 1.5,
      rimIntensity: 2.5,
      keyPosition: Object.freeze([60, 120, 80]),
      fillPosition: Object.freeze([-80, 50, 70]),
      rimPosition: Object.freeze([40, 100, -100]),
    }),

    technical: Object.freeze({
      ambientIntensity: 1,
      hemisphereIntensity: 0.5,
      keyIntensity: 1.2,
      fillIntensity: 0.6,
      rimIntensity: 0.4,
      keyPosition: Object.freeze([100, 100, 100]),
      fillPosition: Object.freeze([-100, 50, 100]),
      rimPosition: Object.freeze([0, 100, -100]),
    }),
  });

export const WORKSPACE_SCENE_MATERIAL_PRESETS =
  Object.freeze({
    default: Object.freeze({
      color: '#9BAEB5',
      metalness: 0.25,
      roughness: 0.45,
      opacity: 1,
    }),

    gold: Object.freeze({
      color: '#D4AF37',
      metalness: 0.85,
      roughness: 0.25,
      opacity: 1,
    }),

    roseGold: Object.freeze({
      color: '#B76E79',
      metalness: 0.8,
      roughness: 0.28,
      opacity: 1,
    }),

    silver: Object.freeze({
      color: '#C0C0C0',
      metalness: 0.85,
      roughness: 0.22,
      opacity: 1,
    }),

    platinum: Object.freeze({
      color: '#D9E1E5',
      metalness: 0.9,
      roughness: 0.2,
      opacity: 1,
    }),

    gemstonePreview: Object.freeze({
      color: '#B8E4F5',
      metalness: 0.1,
      roughness: 0.12,
      opacity: 1,
    }),
  });

export const WORKSPACE_SCENE_DEFAULTS =
  Object.freeze({
    enabled: true,
    lightingEnabled: true,
    lightingPreset: 'studio',
    showPreviewObjects: true,
    selectionEnabled: true,
    hoverEnabled: true,
    showSelectionOutline: true,
    showHoverOutline: true,
    showLockedOutline: false,
    shadows: false,
    wireframe: false,
    maxPreviewObjects: 1000,
    radialSegments: 32,
    tubularSegments: 64,
    minimumDimension: 0.001,
    maximumDimension: 100000,
    selectionColor: '#0F969C',
    hoverColor: '#6DA5C0',
    lockedColor: '#D69E2E',
  });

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

const EMPTY_OBJECT = Object.freeze({});
const EMPTY_ARRAY = Object.freeze([]);

const DEFAULT_POSITION =
  Object.freeze([0, 0, 0]);

const DEFAULT_ROTATION =
  Object.freeze([0, 0, 0]);

const DEFAULT_SCALE =
  Object.freeze([1, 1, 1]);

const SUPPORTED_OBJECT_TYPES =
  Object.freeze(
    Object.values(
      WORKSPACE_SCENE_OBJECT_TYPES
    )
  );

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

const normalizeVector3 = (
  value,
  fallback,
  minimum,
  maximum
) => {
  let vector = fallback;

  if (
    Array.isArray(value) &&
    value.length === 3 &&
    value.every(isFiniteNumber)
  ) {
    vector = value;
  } else if (
    isPlainObject(value) &&
    isFiniteNumber(value.x) &&
    isFiniteNumber(value.y) &&
    isFiniteNumber(value.z)
  ) {
    vector = [
      value.x,
      value.y,
      value.z,
    ];
  }

  return vector.map(
    (component) =>
      clamp(
        component,
        minimum,
        maximum
      )
  );
};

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
        '[JewelCAD] Scene callback failed:',
        error
      );
    }

    return undefined;
  }
};

// ============================================================
// 3. SCENE CONFIGURATION
// ============================================================

export const resolveWorkspaceSceneConfig = (
  options = EMPTY_OBJECT
) => {
  const source =
    isPlainObject(options)
      ? options
      : EMPTY_OBJECT;

  const defaults =
    WORKSPACE_SCENE_DEFAULTS;

  const minimumDimension =
    normalizeNumber(
      source.minimumDimension,
      defaults.minimumDimension,
      0.000001,
      1
    );

  const maximumDimension =
    normalizeNumber(
      source.maximumDimension,
      defaults.maximumDimension,
      minimumDimension,
      1000000
    );

  const lightingPreset =
    Object.hasOwn(
      WORKSPACE_SCENE_LIGHTING_PRESETS,
      source.lightingPreset
    )
      ? source.lightingPreset
      : defaults.lightingPreset;

  return Object.freeze({
    enabled:
      source.enabled !== false,

    lightingEnabled:
      source.lightingEnabled !== false,

    lightingPreset,

    showPreviewObjects:
      source.showPreviewObjects !== false,

    selectionEnabled:
      source.selectionEnabled !== false,

    hoverEnabled:
      source.hoverEnabled !== false,

    showSelectionOutline:
      source.showSelectionOutline !== false,

    showHoverOutline:
      source.showHoverOutline !== false,

    showLockedOutline:
      source.showLockedOutline === true,

    shadows:
      source.shadows === true,

    wireframe:
      source.wireframe === true,

    maxPreviewObjects:
      normalizeInteger(
        source.maxPreviewObjects,
        defaults.maxPreviewObjects,
        1,
        10000
      ),

    radialSegments:
      normalizeInteger(
        source.radialSegments,
        defaults.radialSegments,
        8,
        128
      ),

    tubularSegments:
      normalizeInteger(
        source.tubularSegments,
        defaults.tubularSegments,
        8,
        256
      ),

    minimumDimension,

    maximumDimension,

    selectionColor:
      normalizeColor(
        source.selectionColor,
        defaults.selectionColor
      ),

    hoverColor:
      normalizeColor(
        source.hoverColor,
        defaults.hoverColor
      ),

    lockedColor:
      normalizeColor(
        source.lockedColor,
        defaults.lockedColor
      ),
  });
};

// ============================================================
// 4. STORE SELECTORS
// ============================================================

const selectInitialized = (state) =>
  state.initialized === true;

const selectActiveTool = (state) =>
  state.activeTool ?? 'select';

const selectObjectIds = (state) =>
  Array.isArray(state.objectIds)
    ? state.objectIds
    : EMPTY_ARRAY;

const selectObjectsById = (state) =>
  state.objectsById ??
  EMPTY_OBJECT;

const selectSelectedObjectIds = (state) =>
  Array.isArray(state.selectedObjectIds)
    ? state.selectedObjectIds
    : EMPTY_ARRAY;

const createSceneObjectSelector = (
  objectId
) =>
  (state) =>
    state.objectsById?.[
      objectId
    ] ?? null;

const createSceneSelectionSelector = (
  objectId
) =>
  (state) =>
    state.selectedObjectIds?.includes(
      objectId
    ) === true;

// ============================================================
// 5. PREVIEW OBJECT TYPE NORMALIZATION
// ============================================================

export const normalizeWorkspaceSceneObjectType = (
  value
) => {
  if (
    typeof value !== 'string'
  ) {
    return null;
  }

  const type =
    value
      .trim()
      .toLowerCase();

  const aliases = {
    cube: 'box',
    cuboid: 'box',
    ball: 'sphere',
    tube: 'cylinder',
    donut: 'torus',
    diamond: 'gemstone',
    octahedron: 'gemstone',
  };

  const normalized =
    Object.hasOwn(aliases, type)
      ? aliases[type]
      : type;

  return SUPPORTED_OBJECT_TYPES.includes(
    normalized
  )
    ? normalized
    : null;
};

// ============================================================
// 6. TRANSFORM NORMALIZATION
// ============================================================

export const normalizeWorkspaceSceneTransform = (
  source
) => {
  const transform =
    isPlainObject(source)
      ? source
      : EMPTY_OBJECT;

  return {
    position:
      normalizeVector3(
        transform.position,
        DEFAULT_POSITION,
        -1000000,
        1000000
      ),

    rotation:
      normalizeVector3(
        transform.rotation,
        DEFAULT_ROTATION,
        -1000000,
        1000000
      ),

    scale:
      normalizeVector3(
        transform.scale,
        DEFAULT_SCALE,
        0.000001,
        10000
      ),

    rotationOrder: 'XYZ',
  };
};

// ============================================================
// 7. GEOMETRY PARAMETER NORMALIZATION
// ============================================================

export const normalizeWorkspaceSceneGeometry = (
  object,
  config = WORKSPACE_SCENE_DEFAULTS
) => {
  if (!isPlainObject(object)) {
    return null;
  }

  const type =
    normalizeWorkspaceSceneObjectType(
      object.geometry?.type ??
      object.primitiveType ??
      object.type
    );

  if (!type) {
    return null;
  }

  const source =
    object.geometry?.parameters ??
    object.parameters ??
    EMPTY_OBJECT;

  const parameters =
    isPlainObject(source)
      ? source
      : EMPTY_OBJECT;

  const dimension = (
    value,
    fallback
  ) =>
    normalizeNumber(
      value,
      fallback,
      config.minimumDimension,
      config.maximumDimension
    );

  const radialSegments =
    normalizeInteger(
      parameters.radialSegments,
      config.radialSegments,
      8,
      128
    );

  const tubularSegments =
    normalizeInteger(
      parameters.tubularSegments,
      config.tubularSegments,
      8,
      256
    );

  switch (type) {
    case 'box':
      return {
        type,
        args: [
          dimension(parameters.width, 10),
          dimension(parameters.height, 10),
          dimension(parameters.depth, 10),
          1,
          1,
          1,
        ],
      };

    case 'sphere':
      return {
        type,
        args: [
          dimension(parameters.radius, 5),
          radialSegments,
          radialSegments,
        ],
      };

    case 'cylinder':
      return {
        type,
        args: [
          dimension(
            parameters.radiusTop ??
            parameters.radius,
            5
          ),

          dimension(
            parameters.radiusBottom ??
            parameters.radius,
            5
          ),

          dimension(
            parameters.height,
            10
          ),

          radialSegments,
          1,
          false,
        ],
      };

    case 'cone':
      return {
        type,
        args: [
          dimension(parameters.radius, 5),
          dimension(parameters.height, 10),
          radialSegments,
          1,
          false,
        ],
      };

    case 'torus': {
      const radius =
        dimension(
          parameters.radius,
          10
        );

      const tube =
        Math.min(
          dimension(
            parameters.tube,
            2
          ),
          radius * 0.99
        );

      return {
        type,
        args: [
          radius,
          tube,
          radialSegments,
          tubularSegments,
          Math.PI * 2,
        ],
      };
    }

    case 'plane':
      return {
        type,
        args: [
          dimension(parameters.width, 20),
          dimension(parameters.height, 20),
          1,
          1,
        ],
      };

    case 'ring': {
      const outerRadius =
        dimension(
          parameters.outerRadius,
          10
        );

      const innerRadius =
        Math.min(
          dimension(
            parameters.innerRadius,
            8
          ),
          outerRadius * 0.99
        );

      return {
        type,
        args: [
          innerRadius,
          outerRadius,
          radialSegments,
          1,
          0,
          Math.PI * 2,
        ],
      };
    }

    case 'gemstone':
      return {
        type,
        args: [
          dimension(
            parameters.radius,
            4
          ),

          0,
        ],
      };

    case 'capsule':
      return {
        type,
        args: [
          dimension(parameters.radius, 3),
          dimension(parameters.length, 8),
          8,
          radialSegments,
        ],
      };

    default:
      return null;
  }
};

// ============================================================
// 8. GEOMETRY FACTORY
//
// Caller owns and must dispose the returned geometry.
// ============================================================

export const createWorkspaceSceneGeometry = (
  descriptor
) => {
  if (
    !descriptor ||
    !Array.isArray(descriptor.args) ||
    !descriptor.args.every(isFiniteNumber)
  ) {
    return null;
  }

  const { type, args } =
    descriptor;

  switch (type) {
    case 'box':
      return new THREE.BoxGeometry(
        ...args
      );

    case 'sphere':
      return new THREE.SphereGeometry(
        ...args
      );

    case 'cylinder':
      return new THREE.CylinderGeometry(
        ...args
      );

    case 'cone':
      return new THREE.ConeGeometry(
        ...args
      );

    case 'torus':
      return new THREE.TorusGeometry(
        ...args
      );

    case 'plane':
      return new THREE.PlaneGeometry(
        ...args
      );

    case 'ring':
      return new THREE.RingGeometry(
        ...args
      );

    case 'gemstone':
      return new THREE.OctahedronGeometry(
        ...args
      );

    case 'capsule':
      return new THREE.CapsuleGeometry(
        ...args
      );

    default:
      return null;
  }
};

// ============================================================
// 9. MATERIAL PRESET RESOLUTION
// ============================================================

export const resolveWorkspaceSceneMaterial = (
  object,
  tokens,
  config = WORKSPACE_SCENE_DEFAULTS
) => {
  const source =
    isPlainObject(object?.material)
      ? object.material
      : EMPTY_OBJECT;

  const requestedPreset =
    typeof object?.material === 'string'
      ? object.material
      : source.preset ??
        object?.materialPreset ??
        'default';

  const presetName =
    Object.hasOwn(
      WORKSPACE_SCENE_MATERIAL_PRESETS,
      requestedPreset
    )
      ? requestedPreset
      : 'default';

  const fallback =
    WORKSPACE_SCENE_MATERIAL_PRESETS[
      presetName
    ];

  const themePreset =
    getToken(
      tokens,
      `objects.materials.${presetName}`,
      EMPTY_OBJECT
    );

  const color =
    normalizeColor(
      source.color ??
      object?.color ??
      themePreset?.color,
      fallback.color
    );

  const opacity =
    normalizeNumber(
      source.opacity ??
      themePreset?.opacity,
      fallback.opacity,
      0.05,
      1
    );

  return {
    preset: presetName,

    color,

    metalness:
      normalizeNumber(
        source.metalness ??
        themePreset?.metalness,
        fallback.metalness,
        0,
        1
      ),

    roughness:
      normalizeNumber(
        source.roughness ??
        themePreset?.roughness,
        fallback.roughness,
        0.02,
        1
      ),

    opacity,

    transparent:
      opacity < 1,

    depthWrite:
      opacity >= 1,

    wireframe:
      config.wireframe ||
      source.wireframe === true,

    flatShading:
      normalizeWorkspaceSceneObjectType(
        object?.geometry?.type ??
        object?.primitiveType ??
        object?.type
      ) === 'gemstone',
  };
};

// ============================================================
// 10. OBJECT STATE NORMALIZATION
// ============================================================

export const normalizeWorkspaceSceneObject = (
  object,
  config = WORKSPACE_SCENE_DEFAULTS
) => {
  if (!isPlainObject(object)) {
    return null;
  }

  const geometry =
    normalizeWorkspaceSceneGeometry(
      object,
      config
    );

  if (!geometry) {
    return null;
  }

  return {
    id: object.id,

    name:
      typeof object.name === 'string'
        ? object.name
        : geometry.type,

    visible:
      object.visible !== false &&
      object.hidden !== true,

    locked:
      object.locked === true,

    geometry,

    transform:
      normalizeWorkspaceSceneTransform(
        object.transform ??
        object
      ),
  };
};

// ============================================================
// 11. THEME COLOR RESOLUTION
// ============================================================

export const resolveWorkspaceSceneColors = (
  tokens,
  config
) => {
  const darkMode =
    tokens?.mode === 'dark';

  return Object.freeze({
    ambient:
      darkMode
        ? '#DCE8F2'
        : '#FFFFFF',

    hemisphereSky:
      darkMode
        ? '#B6D3EA'
        : '#EAF5FF',

    hemisphereGround:
      darkMode
        ? '#303C46'
        : '#B8C5CC',

    key: '#FFFFFF',

    fill: '#DCEEFF',

    rim: '#FFF1DC',

    selection:
      normalizeColor(
        getToken(
          tokens,
          'objects.selected.outlineColor',
          config.selectionColor
        ),
        config.selectionColor
      ),

    hover:
      normalizeColor(
        getToken(
          tokens,
          'objects.hovered.outlineColor',
          config.hoverColor
        ),
        config.hoverColor
      ),

    locked:
      normalizeColor(
        getToken(
          tokens,
          'objects.locked.outlineColor',
          config.lockedColor
        ),
        config.lockedColor
      ),
  });
};

// ============================================================
// 12. LIGHTING PRESET RESOLUTION
// ============================================================

export const resolveWorkspaceSceneLighting = (
  presetName
) =>
  Object.hasOwn(
    WORKSPACE_SCENE_LIGHTING_PRESETS,
    presetName
  )
    ? WORKSPACE_SCENE_LIGHTING_PRESETS[
        presetName
      ]
    : WORKSPACE_SCENE_LIGHTING_PRESETS.studio;

// ============================================================
// 13. SCENE LIGHTING
// ============================================================

export const WorkspaceSceneLighting = memo(
  function WorkspaceSceneLighting({
    config,
    colors,
  }) {
    const invalidate =
      useThree(
        (state) =>
          state.invalidate
      );

    const preset =
      resolveWorkspaceSceneLighting(
        config.lightingPreset
      );

    useEffect(() => {
      invalidate();
    }, [
      config,
      colors,
      preset,
      invalidate,
    ]);

    if (
      !config.lightingEnabled
    ) {
      return null;
    }

    return (
      <group
        name="JewelCAD-Scene-Lighting"
      >
        <ambientLight
          name="JewelCAD-Ambient-Light"
          color={colors.ambient}
          intensity={
            preset.ambientIntensity
          }
        />

        <hemisphereLight
          name="JewelCAD-Hemisphere-Light"
          color={
            colors.hemisphereSky
          }
          groundColor={
            colors.hemisphereGround
          }
          intensity={
            preset.hemisphereIntensity
          }
        />

        <directionalLight
          name="JewelCAD-Key-Light"
          color={colors.key}
          position={
            preset.keyPosition
          }
          intensity={
            preset.keyIntensity
          }
          castShadow={
            config.shadows
          }
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
          shadow-camera-near={0.1}
          shadow-camera-far={500}
          shadow-camera-left={-100}
          shadow-camera-right={100}
          shadow-camera-top={100}
          shadow-camera-bottom={-100}
          shadow-normalBias={0.02}
        />

        <directionalLight
          name="JewelCAD-Fill-Light"
          color={colors.fill}
          position={
            preset.fillPosition
          }
          intensity={
            preset.fillIntensity
          }
        />

        <directionalLight
          name="JewelCAD-Rim-Light"
          color={colors.rim}
          position={
            preset.rimPosition
          }
          intensity={
            preset.rimIntensity
          }
        />
      </group>
    );
  }
);

// ============================================================
// 14. DECLARATIVE PREVIEW GEOMETRY
//
// React Three Fiber owns geometry creation and disposal.
// ============================================================

const WorkspacePrimitiveGeometry = memo(
  function WorkspacePrimitiveGeometry({
    descriptor,
  }) {
    if (!descriptor) {
      return null;
    }

    const { type, args } =
      descriptor;

    switch (type) {
      case 'box':
        return (
          <boxGeometry
            args={args}
          />
        );

      case 'sphere':
        return (
          <sphereGeometry
            args={args}
          />
        );

      case 'cylinder':
        return (
          <cylinderGeometry
            args={args}
          />
        );

      case 'cone':
        return (
          <coneGeometry
            args={args}
          />
        );

      case 'torus':
        return (
          <torusGeometry
            args={args}
          />
        );

      case 'plane':
        return (
          <planeGeometry
            args={args}
          />
        );

      case 'ring':
        return (
          <ringGeometry
            args={args}
          />
        );

      case 'gemstone':
        return (
          <octahedronGeometry
            args={args}
          />
        );

      case 'capsule':
        return (
          <capsuleGeometry
            args={args}
          />
        );

      default:
        return null;
    }
  }
);

// ============================================================
// 15. PREVIEW OBJECT OUTLINE
//
// Uses geometry edges as a preview selection indicator.
// It is not a screen-space silhouette or exact CAD edge view.
// ============================================================

const WorkspaceSceneObjectOutline = memo(
  function WorkspaceSceneObjectOutline({
    descriptor,
    color,
    opacity = 1,
  }) {
    const invalidate =
      useThree(
        (state) =>
          state.invalidate
      );

    const [
      edgeGeometry,
      setEdgeGeometry,
    ] = useState(null);

    useEffect(() => {
      const geometry =
        createWorkspaceSceneGeometry(
          descriptor
        );

      if (!geometry) {
        setEdgeGeometry(null);

        return undefined;
      }

      let edges;

      try {
        edges =
          new THREE.EdgesGeometry(
            geometry,
            15
          );
      } finally {
        geometry.dispose();
      }

      setEdgeGeometry(edges);

      invalidate();

      return () => {
        edges.dispose();
      };
    }, [
      descriptor,
      invalidate,
    ]);

    if (!edgeGeometry) {
      return null;
    }

    return (
      <lineSegments
        name="JewelCAD-Preview-Outline"
        renderOrder={2}
        raycast={() => null}
      >
        <primitive
          object={edgeGeometry}
          attach="geometry"
        />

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
// 16. PREVIEW OBJECT MATERIAL
// ============================================================

const WorkspaceSceneObjectMaterial = memo(
  function WorkspaceSceneObjectMaterial({
    material,
    selected,
    hovered,
    locked,
    colors,
    geometryType,
  }) {
    const emissive =
      selected
        ? colors.selection
        : hovered
          ? colors.hover
          : '#000000';

    const emissiveIntensity =
      selected
        ? 0.16
        : hovered
          ? 0.08
          : 0;

    const side =
      geometryType === 'plane' ||
      geometryType === 'ring'
        ? THREE.DoubleSide
        : THREE.FrontSide;

    return (
      <meshStandardMaterial
        color={material.color}
        metalness={
          material.metalness
        }
        roughness={
          material.roughness
        }
        opacity={
          material.opacity
        }
        transparent={
          material.transparent
        }
        depthWrite={
          material.depthWrite
        }
        wireframe={
          material.wireframe
        }
        flatShading={
          material.flatShading
        }
        emissive={emissive}
        emissiveIntensity={
          locked
            ? emissiveIntensity * 0.5
            : emissiveIntensity
        }
        side={side}
      />
    );
  }
);

// ============================================================
// 17. OBJECT INTERACTION VALIDATION
// ============================================================

export const canInteractWithWorkspaceSceneObject = ({
  initialized,
  enabled,
  activeTool,
  object,
  config,
}) =>
  initialized === true &&
  enabled === true &&
  config?.selectionEnabled === true &&
  activeTool === 'select' &&
  Boolean(object) &&
  object.visible !== false &&
  object.hidden !== true &&
  object.locked !== true;

// ============================================================
// 18. INDIVIDUAL PREVIEW OBJECT
// ============================================================

export const WorkspaceScenePreviewObject = memo(
  function WorkspaceScenePreviewObject({
    objectId,
    config,
    colors,
    tokens,
    onObjectSelect,
    onObjectHover,
  }) {
    const objectSelector =
      useMemo(
        () =>
          createSceneObjectSelector(
            objectId
          ),
        [objectId]
      );

    const selectionSelector =
      useMemo(
        () =>
          createSceneSelectionSelector(
            objectId
          ),
        [objectId]
      );

    const object =
      useWorkspaceStore(
        objectSelector
      );

    const selected =
      useWorkspaceStore(
        selectionSelector
      );

    const activeTool =
      useWorkspaceStore(
        selectActiveTool
      );

    const initialized =
      useWorkspaceStore(
        selectInitialized
      );

    const actions =
      useWorkspaceActions();

    const invalidate =
      useThree(
        (state) =>
          state.invalidate
      );

    const [
      hovered,
      setHovered,
    ] = useState(false);

    const normalized =
      useMemo(
        () =>
          normalizeWorkspaceSceneObject(
            object,
            config
          ),
        [
          object,
          config,
        ]
      );

    const geometryKey =
      normalized?.geometry
        ? JSON.stringify(
            normalized.geometry
          )
        : '';

    // Stable descriptor prevents geometry reconstruction
    // when only the object transform changes.
    const geometry =
      useMemo(
        () =>
          geometryKey
            ? JSON.parse(
                geometryKey
              )
            : null,
        [geometryKey]
      );

    const material =
      useMemo(
        () =>
          resolveWorkspaceSceneMaterial(
            object,
            tokens,
            config
          ),
        [
          object,
          tokens,
          config,
        ]
      );

    const interactive =
      canInteractWithWorkspaceSceneObject({
        initialized,

        enabled:
          config.enabled,

        activeTool,

        object,

        config,
      });

    const effectiveHovered =
      hovered &&
      interactive &&
      config.hoverEnabled;

    useEffect(() => {
      invalidate();
    }, [
      normalized,
      material,
      selected,
      effectiveHovered,
      invalidate,
    ]);

    const handlePointerOver =
      useCallback(
        (event) => {
          if (
            !interactive ||
            !config.hoverEnabled
          ) {
            return;
          }

          event.stopPropagation();

          setHovered(true);

          safeInvoke(
            onObjectHover,
            {
              objectId,
              hovered: true,
            }
          );
        },
        [
          interactive,
          config.hoverEnabled,
          objectId,
          onObjectHover,
        ]
      );

    const handlePointerOut =
      useCallback(() => {
        setHovered(false);

        safeInvoke(
          onObjectHover,
          {
            objectId,
            hovered: false,
          }
        );
      }, [
        objectId,
        onObjectHover,
      ]);

    const handleClick =
      useCallback(
        (event) => {
          // Prevent a locked or non-selectable object
          // from being treated as an empty viewport click.
          event.stopPropagation();

          const state =
            useWorkspaceStore.getState();

          const currentObject =
            state.objectsById?.[
              objectId
            ];

          const allowed =
            canInteractWithWorkspaceSceneObject({
              initialized:
                state.initialized,

              enabled:
                config.enabled,

              activeTool:
                state.activeTool,

              object:
                currentObject,

              config,
            });

          if (!allowed) {
            return;
          }

          if (
            event.button !== undefined &&
            event.button !== 0
          ) {
            return;
          }

          if (
            isFiniteNumber(event.delta) &&
            event.delta > 4
          ) {
            return;
          }

          const nativeEvent =
            event.nativeEvent ??
            event;

          if (
            nativeEvent.altKey
          ) {
            return;
          }

          const additive =
            Boolean(
              nativeEvent.shiftKey ||
              nativeEvent.ctrlKey ||
              nativeEvent.metaKey
            );

          const action =
            additive &&
            typeof actions.toggleObjectSelection ===
              'function'
              ? actions.toggleObjectSelection
              : actions.selectObject;

          if (
            typeof action !==
            'function'
          ) {
            return;
          }

          try {
            const result =
              additive &&
              action ===
                actions.toggleObjectSelection
                ? action(objectId)
                : action(
                    objectId,
                    additive
                  );

            if (
              result === false ||
              result?.ok === false
            ) {
              return;
            }

            const nextState =
              useWorkspaceStore.getState();

            safeInvoke(
              onObjectSelect,
              {
                objectId,

                additive,

                selected:
                  nextState.selectedObjectIds?.includes(
                    objectId
                  ) === true,
              }
            );

            invalidate();
          } catch (error) {
            if (import.meta.env?.DEV) {
              console.error(
                '[JewelCAD] Object selection failed:',
                error
              );
            }
          }
        },
        [
          objectId,
          config,
          actions,
          onObjectSelect,
          invalidate,
        ]
      );

    if (
      !normalized ||
      !normalized.visible ||
      !geometry
    ) {
      return null;
    }

    const {
      position,
      rotation,
      scale,
      rotationOrder,
    } = normalized.transform;

    const showSelection =
      selected &&
      config.showSelectionOutline;

    const showHover =
      effectiveHovered &&
      config.showHoverOutline;

    const showLocked =
      normalized.locked &&
      config.showLockedOutline;

    const showOutline =
      showSelection ||
      showHover ||
      showLocked;

    const outlineColor =
      showSelection
        ? colors.selection
        : showHover
          ? colors.hover
          : colors.locked;

    const userData = {
      workspaceObjectId:
        objectId,

      workspacePreviewObject:
        true,

      locked:
        normalized.locked,

      geometryType:
        geometry.type,

      manufacturingReady:
        false,
    };

    return (
      <group
        name={
          `JewelCAD-Object-${objectId}`
        }
        position={position}
        rotation={[
          ...rotation,
          rotationOrder,
        ]}
        scale={scale}
        userData={userData}
      >
        <mesh
          name={
            normalized.name
          }
          castShadow={
            config.shadows
          }
          receiveShadow={
            config.shadows
          }
          userData={userData}
          onPointerOver={
            handlePointerOver
          }
          onPointerOut={
            handlePointerOut
          }
          onClick={
            handleClick
          }
        >
          <WorkspacePrimitiveGeometry
            descriptor={
              geometry
            }
          />

          <WorkspaceSceneObjectMaterial
            material={
              material
            }
            selected={
              selected
            }
            hovered={
              effectiveHovered
            }
            locked={
              normalized.locked
            }
            colors={
              colors
            }
            geometryType={
              geometry.type
            }
          />
        </mesh>

        {showOutline && (
          <WorkspaceSceneObjectOutline
            descriptor={
              geometry
            }
            color={
              outlineColor
            }
            opacity={
              showSelection
                ? 1
                : 0.8
            }
          />
        )}
      </group>
    );
  }
);

// ============================================================
// 19. PREVIEW OBJECT REGISTRY
// ============================================================

export const WorkspaceSceneObjectRegistry = memo(
  function WorkspaceSceneObjectRegistry({
    config,
    colors,
    tokens,
    onObjectSelect,
    onObjectHover,
  }) {
    const objectIds =
      useWorkspaceStore(
        selectObjectIds
      );

    const renderableIds =
      useMemo(() => {
        const uniqueIds =
          new Set();

        const result = [];

        for (
          const objectId of objectIds
        ) {
          if (
            typeof objectId !== 'string' ||
            objectId.trim() === '' ||
            uniqueIds.has(objectId)
          ) {
            continue;
          }

          uniqueIds.add(
            objectId
          );

          result.push(
            objectId
          );

          if (
            result.length >=
            config.maxPreviewObjects
          ) {
            break;
          }
        }

        return result;
      }, [
        objectIds,
        config.maxPreviewObjects,
      ]);

    if (
      !config.showPreviewObjects
    ) {
      return null;
    }

    return (
      <group
        name="JewelCAD-Preview-Object-Registry"
      >
        {renderableIds.map(
          (objectId) => (
            <WorkspaceScenePreviewObject
              key={objectId}
              objectId={
                objectId
              }
              config={
                config
              }
              colors={
                colors
              }
              tokens={
                tokens
              }
              onObjectSelect={
                onObjectSelect
              }
              onObjectHover={
                onObjectHover
              }
            />
          )
        )}
      </group>
    );
  }
);

// ============================================================
// 20. SCENE INVALIDATION BRIDGE
// ============================================================

const WorkspaceSceneInvalidationBridge = memo(
  function WorkspaceSceneInvalidationBridge() {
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
              state.objectsById !==
                previousState.objectsById ||
              state.objectIds !==
                previousState.objectIds ||
              state.selectedObjectIds !==
                previousState.selectedObjectIds ||
              state.activeTool !==
                previousState.activeTool ||
              state.initialized !==
                previousState.initialized;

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
// 21. SCENE DIAGNOSTICS
// ============================================================

export const getWorkspaceSceneDiagnostics = (
  options = EMPTY_OBJECT
) => {
  const config =
    resolveWorkspaceSceneConfig(
      options
    );

  const state =
    useWorkspaceStore.getState();

  const objectIds =
    selectObjectIds(
      state
    );

  const objectsById =
    selectObjectsById(
      state
    );

  const selectedIds =
    selectSelectedObjectIds(
      state
    );

  const errors = [];
  const warnings = [];

  const counts = {
    total: objectIds.length,
    renderable: 0,
    visible: 0,
    hidden: 0,
    locked: 0,
    selected: selectedIds.length,
    unsupported: 0,
    missing: 0,
    duplicate: 0,
    invalidId: 0,
  };

  const objectTypes = {};

  const seenIds =
    new Set();

  for (
    const objectId of objectIds
  ) {
    if (
      typeof objectId !== 'string' ||
      objectId.trim() === ''
    ) {
      counts.invalidId += 1;

      continue;
    }

    if (
      seenIds.has(objectId)
    ) {
      counts.duplicate += 1;

      continue;
    }

    seenIds.add(
      objectId
    );

    const object =
      objectsById[
        objectId
      ];

    if (!object) {
      counts.missing += 1;

      continue;
    }

    const normalized =
      normalizeWorkspaceSceneObject(
        object,
        config
      );

    if (!normalized) {
      counts.unsupported += 1;

      continue;
    }

    counts.renderable += 1;

    if (
      normalized.visible
    ) {
      counts.visible += 1;
    } else {
      counts.hidden += 1;
    }

    if (
      normalized.locked
    ) {
      counts.locked += 1;
    }

    const type =
      normalized.geometry.type;

    objectTypes[type] =
      (objectTypes[type] ?? 0) + 1;
  }

  const staleSelectionIds =
    selectedIds.filter(
      (objectId) =>
        !seenIds.has(objectId) ||
        !objectsById[objectId]
    );

  if (
    counts.duplicate > 0
  ) {
    errors.push(
      'Duplicate preview object identifiers detected.'
    );
  }

  if (
    counts.invalidId > 0
  ) {
    errors.push(
      'Invalid preview object identifiers detected.'
    );
  }

  if (
    counts.missing > 0
  ) {
    errors.push(
      'Missing preview object registry entries detected.'
    );
  }

  if (
    staleSelectionIds.length > 0
  ) {
    errors.push(
      'Stale preview object selections detected.'
    );
  }

  if (
    counts.unsupported > 0
  ) {
    warnings.push(
      `${counts.unsupported} unsupported preview objects will not be rendered.`
    );
  }

  if (
    seenIds.size >
    config.maxPreviewObjects
  ) {
    warnings.push(
      'The preview object rendering limit has been exceeded.'
    );
  }

  const requiredActions = [
    'selectObject',
    'toggleObjectSelection',
    'clearSelection',
  ];

  for (
    const action of requiredActions
  ) {
    if (
      typeof state[action] !==
      'function'
    ) {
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
    'Preview primitives are not exact CAD solids.'
  );

  warnings.push(
    'Ring geometry is a flat annulus, not a jewellery band.'
  );

  warnings.push(
    'Gemstone geometry is an octahedral preview, not a calibrated gemstone cut.'
  );

  warnings.push(
    'Metal materials are approximate previews without environment reflections.'
  );

  warnings.push(
    'Repository source contracts and runtime integration remain unverified.'
  );

  warnings.push(
    'All five unresolved Phase 3 steps remain deferred.'
  );

  return {
    version:
      WORKSPACE_SCENE_VERSION,

    status:
      errors.length > 0
        ? 'invalid'
        : 'warning',

    initialized:
      state.initialized === true,

    coordinateSystem:
      WORKSPACE_SCENE_COORDINATE_SYSTEM,

    configuration:
      config,

    lighting: {
      enabled:
        config.lightingEnabled,

      preset:
        config.lightingPreset,

      availablePresets:
        Object.keys(
          WORKSPACE_SCENE_LIGHTING_PRESETS
        ),
    },

    objects: {
      ...counts,

      types:
        objectTypes,

      staleSelectionIds,
    },

    supportedObjectTypes:
      SUPPORTED_OBJECT_TYPES,

    materialPresets:
      Object.keys(
        WORKSPACE_SCENE_MATERIAL_PRESETS
      ),

    features: {
      sceneHierarchy: true,
      ambientLighting: true,
      hemisphereLighting: true,
      directionalLighting: true,
      lightingPresets: true,
      themeSynchronization: true,
      previewObjectRendering: true,
      objectTransformSynchronization: true,
      objectVisibility: true,
      objectLocking: true,
      singleSelection: true,
      multipleSelection: true,
      hoverHighlighting: true,
      selectionHighlighting: true,
      demandRendering: true,
      resourceDisposal: true,
      interactiveCameraControls: false,
      gridRendering: false,
      axesRendering: false,
      transformGizmos: false,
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
// 22. RENDERER STATISTICS
// ============================================================

export const getWorkspaceSceneRendererStatistics = (
  renderer
) => {
  if (
    !renderer?.isWebGLRenderer
  ) {
    return null;
  }

  const info =
    renderer.info;

  return {
    geometries:
      info.memory.geometries,

    textures:
      info.memory.textures,

    renderCalls:
      info.render.calls,

    triangles:
      info.render.triangles,

    lines:
      info.render.lines,

    points:
      info.render.points,

    frame:
      info.render.frame,

    programs:
      Array.isArray(info.programs)
        ? info.programs.length
        : null,
  };
};

// ============================================================
// 23. SCENE LIFECYCLE BRIDGE
// ============================================================

const WorkspaceSceneLifecycleBridge = memo(
  function WorkspaceSceneLifecycleBridge({
    config,
    onReady,
    onDispose,
  }) {
    const gl =
      useThree(
        (state) =>
          state.gl
      );

    const invalidate =
      useThree(
        (state) =>
          state.invalidate
      );

    useEffect(() => {
      safeInvoke(
        onReady,
        {
          sceneVersion:
            WORKSPACE_SCENE_VERSION,

          coordinateSystem:
            WORKSPACE_SCENE_COORDINATE_SYSTEM,

          diagnostics:
            getWorkspaceSceneDiagnostics(
              config
            ),

          getRendererStatistics:
            () =>
              getWorkspaceSceneRendererStatistics(
                gl
              ),
        }
      );

      invalidate();

      return () => {
        safeInvoke(
          onDispose,
          {
            sceneVersion:
              WORKSPACE_SCENE_VERSION,
          }
        );
      };
    }, [
      config,
      gl,
      invalidate,
      onReady,
      onDispose,
    ]);

    return null;
  }
);

// ============================================================
// 24. MAIN WORKSPACE SCENE
// ============================================================

export const WorkspaceScene = memo(
  function WorkspaceScene({
    children,

    options = EMPTY_OBJECT,

    enabled = true,

    onReady,

    onDispose,

    onObjectSelect,

    onObjectHover,
  }) {
    const tokens =
      useWorkspaceTokens();

    const initialized =
      useWorkspaceStore(
        selectInitialized
      );

    const config =
      useMemo(
        () =>
          resolveWorkspaceSceneConfig(
            options
          ),
        [options]
      );

    const colors =
      useMemo(
        () =>
          resolveWorkspaceSceneColors(
            tokens,
            config
          ),
        [
          tokens,
          config,
        ]
      );

    const sceneEnabled =
      enabled &&
      initialized &&
      config.enabled;

    if (
      !sceneEnabled
    ) {
      return null;
    }

    return (
      <group
        name="JewelCAD-Workspace-Scene"
        userData={{
          workspaceScene: true,

          version:
            WORKSPACE_SCENE_VERSION,

          coordinateSystem:
            WORKSPACE_SCENE_COORDINATE_SYSTEM,

          exactCadGeometry:
            false,
        }}
      >
        {/* Scene lifecycle */}

        <WorkspaceSceneLifecycleBridge
          config={
            config
          }
          onReady={
            onReady
          }
          onDispose={
            onDispose
          }
        />

        {/* Demand rendering synchronization */}

        <WorkspaceSceneInvalidationBridge />

        {/* Centralized preview lighting */}

        <WorkspaceSceneLighting
          config={
            config
          }
          colors={
            colors
          }
        />

        {/* Workspace preview object hierarchy */}

        <WorkspaceSceneObjectRegistry
          config={
            config
          }
          colors={
            colors
          }
          tokens={
            tokens
          }
          onObjectSelect={
            onObjectSelect
          }
          onObjectHover={
            onObjectHover
          }
        />

        {/* Future grid, axes, construction planes,
            camera controls and transform gizmos. */}

        <group
          name="JewelCAD-Scene-Extensions"
        >
          {children}
        </group>
      </group>
    );
  }
);

WorkspaceScene.displayName =
  'WorkspaceScene';

// ============================================================
// 25. SCENE CONFIGURATION VALIDATION
// ============================================================

export const validateWorkspaceSceneConfig = (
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
        'Invalid scene configuration.',
      ],

      warnings,
    };
  }

  if (
    !Object.hasOwn(
      WORKSPACE_SCENE_LIGHTING_PRESETS,
      config.lightingPreset
    )
  ) {
    errors.push(
      'Unsupported lighting preset.'
    );
  }

  if (
    !Number.isInteger(
      config.maxPreviewObjects
    ) ||
    config.maxPreviewObjects < 1
  ) {
    errors.push(
      'Invalid preview object limit.'
    );
  }

  if (
    !isFiniteNumber(
      config.minimumDimension
    ) ||
    config.minimumDimension <= 0
  ) {
    errors.push(
      'Minimum geometry dimension must be positive.'
    );
  }

  if (
    !isFiniteNumber(
      config.maximumDimension
    ) ||
    config.maximumDimension <
      config.minimumDimension
  ) {
    errors.push(
      'Invalid maximum geometry dimension.'
    );
  }

  if (
    config.radialSegments > 64
  ) {
    warnings.push(
      'High radial segment count may affect performance.'
    );
  }

  if (
    config.tubularSegments > 128
  ) {
    warnings.push(
      'High tubular segment count may affect performance.'
    );
  }

  if (
    config.maxPreviewObjects > 1000
  ) {
    warnings.push(
      'Large preview scenes may require instancing or geometry caching.'
    );
  }

  if (
    config.shadows
  ) {
    warnings.push(
      'Shadow rendering must also be enabled in WorkspaceViewport.'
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
// 26. DEFAULT EXPORT
// ============================================================

export default WorkspaceScene;

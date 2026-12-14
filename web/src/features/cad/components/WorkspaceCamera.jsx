
// web/src/features/cad/components/WorkspaceCamera.jsx

import {
  forwardRef,
  memo,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
} from 'react';

import {
  useThree,
} from '@react-three/fiber';

import * as THREE from 'three';

import {
  OrbitControls,
} from 'three/addons/controls/OrbitControls.js';

import {
  useWorkspaceStore,
} from '../store/workspaceStore.js';

import {
  useWorkspaceActions,
} from '../hooks/useWorkspace.js';

import {
  useWorkspaceReducedMotion,
} from '../providers/WorkspaceProvider.jsx';

/**
 * JewelCAD Studio
 * Phase 4 — Step 4.2.6
 * CAD Workspace Camera Controls
 *
 * Coordinate system:
 * - Right-handed
 * - Y-up
 * - Millimeters
 * - Radians
 * - Perspective FOV in degrees
 *
 * Architecture:
 * - WorkspaceViewport owns camera instances.
 * - WorkspaceCamera controls existing camera instances.
 * - Zustand stores serializable camera state.
 * - OrbitControls is supplied by the existing Three.js package.
 *
 * Integration assumptions:
 * - updateCamera(cameraType, patch) is available.
 * - viewport.cameras contains both camera states.
 * - Preview meshes expose userData.workspaceObjectId.
 * - Camera updates do not create object history entries.
 *
 * Existing repository files were unavailable for inspection.
 * Source contracts and runtime behavior remain unverified.
 *
 * All five unresolved Phase 3 steps remain deferred.
 */

// ============================================================
// 1. CONSTANTS
// ============================================================

export const WORKSPACE_CAMERA_VERSION = '1.0.0';

export const WORKSPACE_CAMERA_TYPES =
  Object.freeze({
    PERSPECTIVE: 'perspective',

    ORTHOGRAPHIC: 'orthographic',
  });

export const WORKSPACE_CAMERA_VIEWS =
  Object.freeze({
    PERSPECTIVE: 'perspective',

    TOP: 'top',

    BOTTOM: 'bottom',

    FRONT: 'front',

    BACK: 'back',

    LEFT: 'left',

    RIGHT: 'right',
  });

export const WORKSPACE_CAMERA_VIEW_DIRECTIONS =
  Object.freeze({
    perspective: Object.freeze([
      1,
      0.8,
      1,
    ]),

    top: Object.freeze([
      0,
      1,
      0.0001,
    ]),

    bottom: Object.freeze([
      0,
      -1,
      0.0001,
    ]),

    front: Object.freeze([
      0,
      0,
      1,
    ]),

    back: Object.freeze([
      0,
      0,
      -1,
    ]),

    left: Object.freeze([
      -1,
      0,
      0,
    ]),

    right: Object.freeze([
      1,
      0,
      0,
    ]),
  });

export const WORKSPACE_CAMERA_DEFAULTS =
  Object.freeze({
    enabled: true,

    enableOrbit: true,

    enablePan: true,

    enableZoom: true,

    enableDamping: true,

    dampingFactor: 0.08,

    rotateSpeed: 0.8,

    panSpeed: 1,

    zoomSpeed: 1,

    minimumDistance: 0.1,

    maximumDistance: 100000,

    minimumZoom: 0.01,

    maximumZoom: 1000,

    minimumPolarAngle: 0.0001,

    maximumPolarAngle:
      Math.PI - 0.0001,

    screenSpacePanning: true,

    lockOrthographicRotation: true,

    zoomToCursor: true,

    fitPadding: 1.25,

    minimumFitSize: 1,

    synchronizationTolerance:
      0.000001,

    synchronizeOnEnd: true,

    synchronizeDuringInteraction:
      false,

    synchronizationInterval: 100,

    enableContextMenuProtection:
      true,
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

const EMPTY_OBJECT =
  Object.freeze({});

const EMPTY_ARRAY =
  Object.freeze([]);

const DEFAULT_TARGET =
  Object.freeze([
    0,
    0,
    0,
  ]);

const DEFAULT_UP =
  Object.freeze([
    0,
    1,
    0,
  ]);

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

const normalizeVector3 = (
  value,
  fallback = DEFAULT_TARGET
) => {
  if (
    Array.isArray(value) &&
    value.length === 3 &&
    value.every(isFiniteNumber)
  ) {
    return [...value];
  }

  if (
    value?.isVector3 &&
    isFiniteNumber(value.x) &&
    isFiniteNumber(value.y) &&
    isFiniteNumber(value.z)
  ) {
    return value.toArray();
  }

  if (
    isPlainObject(value) &&
    isFiniteNumber(value.x) &&
    isFiniteNumber(value.y) &&
    isFiniteNumber(value.z)
  ) {
    return [
      value.x,
      value.y,
      value.z,
    ];
  }

  return [...fallback];
};

const vectorsEqual = (
  first,
  second,
  tolerance = 0.000001
) => {
  if (
    !Array.isArray(first) ||
    !Array.isArray(second) ||
    first.length !== second.length
  ) {
    return false;
  }

  return first.every(
    (value, index) =>
      isFiniteNumber(value) &&
      isFiniteNumber(second[index]) &&
      Math.abs(
        value - second[index]
      ) <= tolerance
  );
};

const numbersEqual = (
  first,
  second,
  tolerance = 0.000001
) =>
  isFiniteNumber(first) &&
  isFiniteNumber(second) &&
  Math.abs(
    first - second
  ) <= tolerance;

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
        '[JewelCAD] Camera callback failed:',
        error
      );
    }

    return undefined;
  }
};

const getCameraType = (camera) =>
  camera?.isOrthographicCamera
    ? 'orthographic'
    : 'perspective';

const createResult = (
  ok,
  code,
  details = EMPTY_OBJECT
) => ({
  ok,

  code,

  ...details,
});

const isValidBox = (box) =>
  Boolean(
    box?.isBox3 &&
    !box.isEmpty() &&
    [
      box.min.x,
      box.min.y,
      box.min.z,
      box.max.x,
      box.max.y,
      box.max.z,
    ].every(isFiniteNumber)
  );

// ============================================================
// 3. CAMERA CONFIGURATION
// ============================================================

export const resolveWorkspaceCameraConfig = (
  options = EMPTY_OBJECT
) => {
  const source =
    isPlainObject(options)
      ? options
      : EMPTY_OBJECT;

  const defaults =
    WORKSPACE_CAMERA_DEFAULTS;

  const minimumDistance =
    normalizeNumber(
      source.minimumDistance,
      defaults.minimumDistance,
      0.001,
      10000
    );

  const maximumDistance =
    normalizeNumber(
      source.maximumDistance,
      defaults.maximumDistance,
      minimumDistance,
      10000000
    );

  const minimumZoom =
    normalizeNumber(
      source.minimumZoom,
      defaults.minimumZoom,
      0.0001,
      100
    );

  const maximumZoom =
    normalizeNumber(
      source.maximumZoom,
      defaults.maximumZoom,
      minimumZoom,
      10000
    );

  const minimumPolarAngle =
    normalizeNumber(
      source.minimumPolarAngle,
      defaults.minimumPolarAngle,
      0.000001,
      Math.PI - 0.000001
    );

  const maximumPolarAngle =
    normalizeNumber(
      source.maximumPolarAngle,
      defaults.maximumPolarAngle,
      minimumPolarAngle,
      Math.PI - 0.000001
    );

  return Object.freeze({
    enabled:
      source.enabled !== false,

    enableOrbit:
      source.enableOrbit !== false,

    enablePan:
      source.enablePan !== false,

    enableZoom:
      source.enableZoom !== false,

    enableDamping:
      source.enableDamping !== false,

    dampingFactor:
      normalizeNumber(
        source.dampingFactor,
        defaults.dampingFactor,
        0.01,
        0.5
      ),

    rotateSpeed:
      normalizeNumber(
        source.rotateSpeed,
        defaults.rotateSpeed,
        0.1,
        5
      ),

    panSpeed:
      normalizeNumber(
        source.panSpeed,
        defaults.panSpeed,
        0.1,
        5
      ),

    zoomSpeed:
      normalizeNumber(
        source.zoomSpeed,
        defaults.zoomSpeed,
        0.1,
        5
      ),

    minimumDistance,

    maximumDistance,

    minimumZoom,

    maximumZoom,

    minimumPolarAngle,

    maximumPolarAngle,

    screenSpacePanning:
      source.screenSpacePanning !== false,

    lockOrthographicRotation:
      source.lockOrthographicRotation !== false,

    zoomToCursor:
      source.zoomToCursor !== false,

    fitPadding:
      normalizeNumber(
        source.fitPadding,
        defaults.fitPadding,
        1,
        5
      ),

    minimumFitSize:
      normalizeNumber(
        source.minimumFitSize,
        defaults.minimumFitSize,
        0.001,
        10000
      ),

    synchronizationTolerance:
      normalizeNumber(
        source.synchronizationTolerance,
        defaults.synchronizationTolerance,
        0.000000001,
        0.01
      ),

    synchronizeOnEnd:
      source.synchronizeOnEnd !== false,

    synchronizeDuringInteraction:
      source.synchronizeDuringInteraction === true,

    synchronizationInterval:
      Math.round(
        normalizeNumber(
          source.synchronizationInterval,
          defaults.synchronizationInterval,
          16,
          1000
        )
      ),

    enableContextMenuProtection:
      source.enableContextMenuProtection !== false,
  });
};

// ============================================================
// 4. STORE SELECTORS
// ============================================================

const selectInitialized = (state) =>
  state.initialized === true;

const selectActiveTool = (state) =>
  state.activeTool ?? 'select';

const selectViewportView = (state) =>
  state.viewport?.view ??
  'perspective';

const selectCameraType = (state) =>
  state.viewport?.cameraType ===
  'orthographic'
    ? 'orthographic'
    : 'perspective';

const selectPerspectiveCamera = (state) =>
  state.viewport?.cameras?.perspective ??
  EMPTY_OBJECT;

const selectOrthographicCamera = (state) =>
  state.viewport?.cameras?.orthographic ??
  EMPTY_OBJECT;

const selectSelectedObjectIds = (state) =>
  Array.isArray(
    state.selectedObjectIds
  )
    ? state.selectedObjectIds
    : EMPTY_ARRAY;

// ============================================================
// 5. CAMERA STATE SERIALIZATION
// ============================================================

export const serializeWorkspaceCamera = (
  camera,
  target = DEFAULT_TARGET
) => {
  if (
    !camera?.isCamera
  ) {
    return null;
  }

  const type =
    getCameraType(camera);

  const state = {
    position:
      camera.position.toArray(),

    target:
      normalizeVector3(target),

    up:
      camera.up.toArray(),

    zoom:
      camera.zoom,

    near:
      camera.near,

    far:
      camera.far,
  };

  if (
    type === 'perspective'
  ) {
    state.fov =
      camera.fov;
  }

  if (
    type === 'orthographic'
  ) {
    state.frustumSize =
      Math.abs(
        camera.top -
        camera.bottom
      );
  }

  return state;
};

// ============================================================
// 6. CAMERA STATE COMPARISON
// ============================================================

export const areWorkspaceCameraStatesEqual = (
  first,
  second,
  tolerance = 0.000001
) => {
  if (
    !first ||
    !second
  ) {
    return false;
  }

  const vectorKeys = [
    'position',
    'target',
    'up',
  ];

  for (
    const key of vectorKeys
  ) {
    if (
      !vectorsEqual(
        first[key],
        second[key],
        tolerance
      )
    ) {
      return false;
    }
  }

  const numericKeys = [
    'zoom',
    'near',
    'far',
    'fov',
    'frustumSize',
  ];

  for (
    const key of numericKeys
  ) {
    if (
      first[key] === undefined &&
      second[key] === undefined
    ) {
      continue;
    }

    if (
      !numbersEqual(
        first[key],
        second[key],
        tolerance
      )
    ) {
      return false;
    }
  }

  return true;
};

// ============================================================
// 7. CAMERA TARGET RESOLUTION
// ============================================================

export const resolveWorkspaceCameraTarget = (
  state,
  cameraType
) =>
  normalizeVector3(
    state?.viewport?.cameras?.[
      cameraType
    ]?.target,
    DEFAULT_TARGET
  );

// ============================================================
// 8. CAMERA VIEW DIRECTION
// ============================================================

export const resolveWorkspaceCameraViewDirection = (
  view
) => {
  const direction =
    Object.hasOwn(
      WORKSPACE_CAMERA_VIEW_DIRECTIONS,
      view
    )
      ? WORKSPACE_CAMERA_VIEW_DIRECTIONS[
          view
        ]
      : WORKSPACE_CAMERA_VIEW_DIRECTIONS.perspective;

  return new THREE.Vector3()
    .fromArray(direction)
    .normalize();
};

// ============================================================
// 9. PREVIEW MESH VALIDATION
// ============================================================

const isVisibleInHierarchy = (
  object
) => {
  let current =
    object;

  while (current) {
    if (
      current.visible === false
    ) {
      return false;
    }

    current =
      current.parent;
  }

  return true;
};

const resolveWorkspaceObjectId = (
  object
) => {
  let current =
    object;

  while (current) {
    const objectId =
      current.userData
        ?.workspaceObjectId;

    if (
      typeof objectId === 'string' &&
      objectId.length > 0
    ) {
      return objectId;
    }

    current =
      current.parent;
  }

  return null;
};

const isWorkspacePreviewMesh = (
  object
) =>
  Boolean(
    object?.isMesh &&
    object.geometry?.isBufferGeometry &&
    object.userData
      ?.workspacePreviewObject === true &&
    resolveWorkspaceObjectId(object)
  );

// ============================================================
// 10. PREVIEW SCENE BOUNDING BOX
//
// Grid, axes, lights and helper objects are excluded.
// ============================================================

export const getWorkspacePreviewBounds = (
  scene,
  objectIds = null
) => {
  if (
    !scene?.isObject3D
  ) {
    return null;
  }

  const filter =
    Array.isArray(objectIds)
      ? new Set(objectIds)
      : null;

  if (
    filter &&
    filter.size === 0
  ) {
    return null;
  }

  const bounds =
    new THREE.Box3();

  const meshBounds =
    new THREE.Box3();

  let meshCount = 0;

  scene.updateMatrixWorld(true);

  scene.traverse((object) => {
    if (
      !isWorkspacePreviewMesh(
        object
      ) ||
      !isVisibleInHierarchy(
        object
      )
    ) {
      return;
    }

    const objectId =
      resolveWorkspaceObjectId(
        object
      );

    if (
      filter &&
      !filter.has(objectId)
    ) {
      return;
    }

    const geometry =
      object.geometry;

    if (
      !geometry.boundingBox
    ) {
      geometry.computeBoundingBox();
    }

    if (
      !isValidBox(
        geometry.boundingBox
      )
    ) {
      return;
    }

    meshBounds
      .copy(
        geometry.boundingBox
      )
      .applyMatrix4(
        object.matrixWorld
      );

    if (
      !isValidBox(meshBounds)
    ) {
      return;
    }

    bounds.union(
      meshBounds
    );

    meshCount += 1;
  });

  if (
    meshCount === 0 ||
    !isValidBox(bounds)
  ) {
    return null;
  }

  return {
    bounds,

    meshCount,

    center:
      bounds.getCenter(
        new THREE.Vector3()
      ),

    size:
      bounds.getSize(
        new THREE.Vector3()
      ),
  };
};

// ============================================================
// 11. CAMERA FIT CALCULATION
// ============================================================

export const calculateWorkspaceCameraFit = ({
  camera,

  bounds,

  target = DEFAULT_TARGET,

  config = WORKSPACE_CAMERA_DEFAULTS,
}) => {
  if (
    !camera?.isCamera ||
    !isValidBox(bounds)
  ) {
    return null;
  }

  const center =
    bounds.getCenter(
      new THREE.Vector3()
    );

  const sphere =
    bounds.getBoundingSphere(
      new THREE.Sphere()
    );

  const radius =
    Math.max(
      sphere.radius,
      config.minimumFitSize / 2
    ) * config.fitPadding;

  const direction =
    camera.position
      .clone()
      .sub(
        new THREE.Vector3()
          .fromArray(
            normalizeVector3(
              target
            )
          )
      );

  if (
    direction.lengthSq() <
    0.00000001
  ) {
    direction.set(
      1,
      0.8,
      1
    );
  }

  direction.normalize();

  if (
    camera.isPerspectiveCamera
  ) {
    const verticalFov =
      THREE.MathUtils.degToRad(
        camera.getEffectiveFOV()
      );

    const aspect =
      Math.max(
        camera.aspect,
        0.0001
      );

    const horizontalFov =
      2 *
      Math.atan(
        Math.tan(
          verticalFov / 2
        ) * aspect
      );

    const limitingFov =
      Math.min(
        verticalFov,
        horizontalFov
      );

    const requiredDistance =
      radius /
      Math.sin(
        limitingFov / 2
      );

    const distance =
      clamp(
        requiredDistance,
        config.minimumDistance,
        config.maximumDistance
      );

    const position =
      center
        .clone()
        .addScaledVector(
          direction,
          distance
        );

    return {
      type:
        'perspective',

      position:
        position.toArray(),

      target:
        center.toArray(),

      zoom:
        camera.zoom,

      distance,

      fullyFits:
        distance >= requiredDistance,

      near:
        Math.max(
          0.001,
          Math.min(
            camera.near,
            Math.max(
              0.001,
              distance - radius
            )
          )
        ),

      far:
        Math.max(
          camera.far,
          distance + radius * 2
        ),
    };
  }

  if (
    camera.isOrthographicCamera
  ) {
    const width =
      Math.abs(
        camera.right -
        camera.left
      );

    const height =
      Math.abs(
        camera.top -
        camera.bottom
      );

    const requiredZoom =
      Math.min(
        width / (radius * 2),
        height / (radius * 2)
      );

    const zoom =
      clamp(
        requiredZoom,
        config.minimumZoom,
        config.maximumZoom
      );

    const currentDistance =
      camera.position.distanceTo(
        new THREE.Vector3()
          .fromArray(
            normalizeVector3(
              target
            )
          )
      );

    const distance =
      clamp(
        Math.max(
          currentDistance,
          radius * 2
        ),
        config.minimumDistance,
        config.maximumDistance
      );

    return {
      type:
        'orthographic',

      position:
        center
          .clone()
          .addScaledVector(
            direction,
            distance
          )
          .toArray(),

      target:
        center.toArray(),

      zoom,

      distance,

      fullyFits:
        zoom <= requiredZoom &&
        distance > radius,

      near:
        Math.max(
          0.001,
          Math.min(
            camera.near,
            Math.max(
              0.001,
              distance - radius
            )
          )
        ),

      far:
        Math.max(
          camera.far,
          distance + radius * 2
        ),
    };
  }

  return null;
};

// ============================================================
// 12. CAMERA CONTROL CONFIGURATION
// ============================================================

export const configureWorkspaceOrbitControls = (
  controls,
  config,
  {
    enabled = true,

    reducedMotion = false,

    activeTool = 'select',

    cameraType = 'perspective',

    viewportView = 'perspective',
  } = EMPTY_OBJECT
) => {
  if (!controls) {
    return false;
  }

  controls.enabled =
    enabled &&
    config.enabled;

  controls.enableDamping =
    config.enableDamping &&
    !reducedMotion;

  controls.dampingFactor =
    config.dampingFactor;

  controls.rotateSpeed =
    config.rotateSpeed;

  controls.panSpeed =
    config.panSpeed;

  controls.zoomSpeed =
    config.zoomSpeed;

  controls.minDistance =
    config.minimumDistance;

  controls.maxDistance =
    config.maximumDistance;

  controls.minZoom =
    config.minimumZoom;

  controls.maxZoom =
    config.maximumZoom;

  controls.minPolarAngle =
    config.minimumPolarAngle;

  controls.maxPolarAngle =
    config.maximumPolarAngle;

  controls.screenSpacePanning =
    config.screenSpacePanning;

  controls.enablePan =
    config.enablePan;

  controls.enableZoom =
    config.enableZoom;

  const fixedOrthographicView =
    cameraType === 'orthographic' &&
    viewportView !== 'perspective' &&
    config.lockOrthographicRotation;

  controls.enableRotate =
    config.enableOrbit &&
    !fixedOrthographicView;

  controls.autoRotate =
    false;

  if (
    'zoomToCursor' in controls
  ) {
    controls.zoomToCursor =
      config.zoomToCursor;
  }

  // Default selection and transform tools:
  // Left click remains available for object interactions.
  controls.mouseButtons = {
    LEFT: null,

    MIDDLE:
      THREE.MOUSE.PAN,

    RIGHT:
      THREE.MOUSE.ROTATE,
  };

  if (
    activeTool === 'orbit'
  ) {
    controls.mouseButtons.LEFT =
      THREE.MOUSE.ROTATE;
  }

  if (
    activeTool === 'pan'
  ) {
    controls.mouseButtons.LEFT =
      THREE.MOUSE.PAN;
  }

  if (
    activeTool === 'zoom'
  ) {
    controls.mouseButtons.LEFT =
      THREE.MOUSE.DOLLY;
  }

  controls.touches = {
    ONE:
      activeTool === 'orbit'
        ? THREE.TOUCH.ROTATE
        : activeTool === 'pan'
          ? THREE.TOUCH.PAN
          : null,

    TWO:
      THREE.TOUCH.DOLLY_PAN,
  };

  if (
    fixedOrthographicView
  ) {
    controls.mouseButtons.RIGHT =
      THREE.MOUSE.PAN;

    if (
      activeTool === 'orbit'
    ) {
      controls.mouseButtons.LEFT =
        null;

      controls.touches.ONE =
        null;
    }
  }

  return true;
};

// ============================================================
// 13. APPLY CAMERA FIT
// ============================================================

export const applyWorkspaceCameraFit = (
  camera,
  controls,
  fit
) => {
  if (
    !camera?.isCamera ||
    !controls ||
    !fit
  ) {
    return false;
  }

  camera.position.fromArray(
    fit.position
  );

  camera.up.fromArray(
    DEFAULT_UP
  );

  camera.zoom =
    fit.zoom;

  camera.near =
    fit.near;

  camera.far =
    fit.far;

  controls.target.fromArray(
    fit.target
  );

  camera.lookAt(
    controls.target
  );

  camera.updateProjectionMatrix();

  camera.updateMatrixWorld(true);

  controls.update();

  return true;
};

// ============================================================
// 14. CAMERA CONTROLLER OWNERSHIP
//
// Prevent multiple OrbitControls instances from controlling
// the same canvas simultaneously.
// ============================================================

const controllerOwners =
  new WeakMap();

const acquireControllerOwnership = (
  element,
  owner
) => {
  const existing =
    controllerOwners.get(
      element
    );

  if (
    existing &&
    existing !== owner
  ) {
    return false;
  }

  controllerOwners.set(
    element,
    owner
  );

  return true;
};

const releaseControllerOwnership = (
  element,
  owner
) => {
  if (
    controllerOwners.get(
      element
    ) === owner
  ) {
    controllerOwners.delete(
      element
    );
  }
};

// ============================================================
// 15. MAIN CAMERA CONTROLLER
// ============================================================

export const WorkspaceCamera = memo(
  forwardRef(
    function WorkspaceCamera(
      {
        options = EMPTY_OBJECT,

        enabled = true,

        onReady,

        onChange,

        onInteractionStart,

        onInteractionEnd,

        onError,

        onFit,
      },

      forwardedRef
    ) {
      // ------------------------------------------------------
      // React Three Fiber state
      // ------------------------------------------------------

      const camera =
        useThree(
          (state) =>
            state.camera
        );

      const gl =
        useThree(
          (state) =>
            state.gl
        );

      const scene =
        useThree(
          (state) =>
            state.scene
        );

      const invalidate =
        useThree(
          (state) =>
            state.invalidate
        );

      // ------------------------------------------------------
      // Workspace state
      // ------------------------------------------------------

      const initialized =
        useWorkspaceStore(
          selectInitialized
        );

      const activeTool =
        useWorkspaceStore(
          selectActiveTool
        );

      const cameraType =
        useWorkspaceStore(
          selectCameraType
        );

      const viewportView =
        useWorkspaceStore(
          selectViewportView
        );

      const perspectiveState =
        useWorkspaceStore(
          selectPerspectiveCamera
        );

      const orthographicState =
        useWorkspaceStore(
          selectOrthographicCamera
        );

      const actions =
        useWorkspaceActions();

      const reducedMotion =
        useWorkspaceReducedMotion();

      const config =
        useMemo(
          () =>
            resolveWorkspaceCameraConfig(
              options
            ),
          [options]
        );

      const controllerEnabled =
        enabled &&
        initialized &&
        config.enabled;

      // ------------------------------------------------------
      // Local controller references
      // ------------------------------------------------------

      const controlsRef =
        useRef(null);

      const ownerRef =
        useRef({});

      const mountedRef =
        useRef(false);

      const interactionRef =
        useRef(false);

      const applyingStateRef =
        useRef(false);

      const lastSyncTimeRef =
        useRef(0);

      const lastCameraStateRef =
        useRef(null);

      const dampingFrameRef =
        useRef(null);

      const callbacksRef =
        useRef({
          onReady,
          onChange,
          onInteractionStart,
          onInteractionEnd,
          onError,
          onFit,
        });

      const runtimeRef =
        useRef({
          config,
          enabled:
            controllerEnabled,
          activeTool,
          cameraType,
          viewportView,
          reducedMotion,
        });

      useEffect(() => {
        callbacksRef.current = {
          onReady,
          onChange,
          onInteractionStart,
          onInteractionEnd,
          onError,
          onFit,
        };
      }, [
        onReady,
        onChange,
        onInteractionStart,
        onInteractionEnd,
        onError,
        onFit,
      ]);

      useEffect(() => {
        runtimeRef.current = {
          config,

          enabled:
            controllerEnabled,

          activeTool,

          cameraType,

          viewportView,

          reducedMotion,
        };
      }, [
        config,
        controllerEnabled,
        activeTool,
        cameraType,
        viewportView,
        reducedMotion,
      ]);

      // ------------------------------------------------------
      // Component lifecycle
      // ------------------------------------------------------

      useEffect(() => {
        mountedRef.current =
          true;

        return () => {
          mountedRef.current =
            false;
        };
      }, []);

      // ------------------------------------------------------
      // Camera state synchronization
      // ------------------------------------------------------

      const synchronizeCamera =
        useCallback(
          ({
            force = false,

            reason = 'interaction',
          } = EMPTY_OBJECT) => {
            const controls =
              controlsRef.current;

            const runtime =
              runtimeRef.current;

            if (
              !mountedRef.current ||
              !runtime.enabled ||
              !controls ||
              applyingStateRef.current
            ) {
              return createResult(
                false,
                'CAMERA_UNAVAILABLE'
              );
            }

            const currentCamera =
              controls.object;

            const type =
              getCameraType(
                currentCamera
              );

            const state =
              useWorkspaceStore.getState();

            if (
              !state.initialized ||
              selectCameraType(state) !== type
            ) {
              return createResult(
                false,
                'CAMERA_TYPE_MISMATCH'
              );
            }

            const now =
              performance.now();

            if (
              !force &&
              now -
                lastSyncTimeRef.current <
                runtime.config
                  .synchronizationInterval
            ) {
              return createResult(
                true,
                'CAMERA_SYNC_THROTTLED'
              );
            }

            const snapshot =
              serializeWorkspaceCamera(
                currentCamera,
                controls.target
              );

            if (!snapshot) {
              return createResult(
                false,
                'CAMERA_SERIALIZATION_FAILED'
              );
            }

            const previous =
              state.viewport
                ?.cameras?.[type];

            if (
              areWorkspaceCameraStatesEqual(
                snapshot,
                previous,
                runtime.config
                  .synchronizationTolerance
              )
            ) {
              return createResult(
                true,
                'CAMERA_UNCHANGED'
              );
            }

            if (
              typeof actions.updateCamera !==
              'function'
            ) {
              return createResult(
                false,
                'CAMERA_UPDATE_ACTION_UNAVAILABLE'
              );
            }

            try {
              lastSyncTimeRef.current =
                now;

              const result =
                actions.updateCamera(
                  type,
                  snapshot
                );

              if (
                result === false ||
                result?.ok === false
              ) {
                return createResult(
                  false,
                  'CAMERA_UPDATE_REJECTED'
                );
              }

              lastCameraStateRef.current =
                snapshot;

              safeInvoke(
                callbacksRef.current.onChange,
                {
                  cameraType: type,

                  reason,

                  camera:
                    snapshot,
                }
              );

              return createResult(
                true,
                'CAMERA_SYNCHRONIZED',
                {
                  cameraType:
                    type,

                  camera:
                    snapshot,
                }
              );
            } catch (error) {
              safeInvoke(
                callbacksRef.current.onError,
                {
                  code:
                    'CAMERA_SYNCHRONIZATION_FAILED',

                  message:
                    'Unable to synchronize camera state.',
                }
              );

              if (import.meta.env?.DEV) {
                console.error(
                  error
                );
              }

              return createResult(
                false,
                'CAMERA_SYNCHRONIZATION_FAILED'
              );
            }
          },
          [actions]
        );

      // ------------------------------------------------------
      // Damping animation lifecycle
      //
      // Uses a temporary requestAnimationFrame loop rather
      // than permanently enabling continuous rendering.
      // ------------------------------------------------------

      const stopDamping =
        useCallback(() => {
          if (
            dampingFrameRef.current !== null
          ) {
            window.cancelAnimationFrame(
              dampingFrameRef.current
            );

            dampingFrameRef.current =
              null;
          }
        }, []);

      const startDamping =
        useCallback(() => {
          stopDamping();

          const controls =
            controlsRef.current;

          if (
            !controls ||
            !controls.enabled ||
            !controls.enableDamping
          ) {
            return;
          }

          let stableFrames = 0;

          let totalFrames = 0;

          const animate =
            () => {
              dampingFrameRef.current =
                null;

              const current =
                controlsRef.current;

              if (
                !mountedRef.current ||
                current !== controls ||
                !current.enabled ||
                !current.enableDamping ||
                interactionRef.current
              ) {
                return;
              }

              const changed =
                current.update();

              totalFrames += 1;

              if (changed) {
                stableFrames = 0;

                invalidate();
              } else {
                stableFrames += 1;
              }

              if (
                stableFrames >= 3 ||
                totalFrames >= 180
              ) {
                if (
                  runtimeRef.current
                    .config
                    .synchronizeOnEnd
                ) {
                  synchronizeCamera({
                    force: true,

                    reason:
                      'damping-complete',
                  });
                }

                return;
              }

              dampingFrameRef.current =
                window.requestAnimationFrame(
                  animate
                );
            };

          dampingFrameRef.current =
            window.requestAnimationFrame(
              animate
            );
        }, [
          stopDamping,
          synchronizeCamera,
          invalidate,
        ]);

      // ------------------------------------------------------
      // OrbitControls creation and disposal
      // ------------------------------------------------------

      useEffect(() => {
        if (
          !camera?.isCamera ||
          !gl?.domElement
        ) {
          return undefined;
        }

        const element =
          gl.domElement;

        const owner =
          ownerRef.current;

        if (
          !acquireControllerOwnership(
            element,
            owner
          )
        ) {
          safeInvoke(
            callbacksRef.current.onError,
            {
              code:
                'DUPLICATE_CAMERA_CONTROLLER',

              message:
                'Another camera controller already owns this viewport.',
            }
          );

          return undefined;
        }

        let controls;

        try {
          controls =
            new OrbitControls(
              camera,
              element
            );
        } catch (error) {
          releaseControllerOwnership(
            element,
            owner
          );

          safeInvoke(
            callbacksRef.current.onError,
            {
              code:
                'CAMERA_CONTROLLER_INITIALIZATION_FAILED',

              message:
                'Unable to initialize camera controls.',
            }
          );

          if (import.meta.env?.DEV) {
            console.error(error);
          }

          return undefined;
        }

        controlsRef.current =
          controls;

        interactionRef.current =
          false;

        lastCameraStateRef.current =
          null;

        const runtime =
          runtimeRef.current;

        configureWorkspaceOrbitControls(
          controls,
          runtime.config,
          runtime
        );

        const state =
          useWorkspaceStore.getState();

        controls.target.fromArray(
          resolveWorkspaceCameraTarget(
            state,
            getCameraType(camera)
          )
        );

        camera.up.fromArray(
          DEFAULT_UP
        );

        applyingStateRef.current =
          true;

        try {
          controls.update();
        } finally {
          applyingStateRef.current =
            false;
        }

        const handleStart =
          () => {
            if (
              !runtimeRef.current.enabled
            ) {
              return;
            }

            stopDamping();

            interactionRef.current =
              true;

            safeInvoke(
              callbacksRef.current
                .onInteractionStart,
              {
                cameraType:
                  getCameraType(
                    controls.object
                  ),
              }
            );
          };

        const handleChange =
          () => {
            invalidate();

            if (
              applyingStateRef.current ||
              !runtimeRef.current.enabled
            ) {
              return;
            }

            if (
              interactionRef.current &&
              runtimeRef.current
                .config
                .synchronizeDuringInteraction
            ) {
              synchronizeCamera({
                reason:
                  'interaction',
              });
            }
          };

        const handleEnd =
          () => {
            const wasInteracting =
              interactionRef.current;

            interactionRef.current =
              false;

            if (
              !runtimeRef.current.enabled
            ) {
              return;
            }

            if (
              controls.enableDamping
            ) {
              startDamping();
            } else if (
              runtimeRef.current
                .config
                .synchronizeOnEnd
            ) {
              synchronizeCamera({
                force: true,

                reason:
                  'interaction-end',
              });
            }

            if (
              wasInteracting
            ) {
              safeInvoke(
                callbacksRef.current
                  .onInteractionEnd,
                {
                  cameraType:
                    getCameraType(
                      controls.object
                    ),
                }
              );
            }
          };

        const handleContextMenu =
          (event) => {
            if (
              runtimeRef.current.enabled &&
              runtimeRef.current
                .config
                .enableContextMenuProtection
            ) {
              event.preventDefault();
            }
          };

        const handleWindowBlur =
          () => {
            if (
              interactionRef.current
            ) {
              handleEnd();
            }
          };

        controls.addEventListener(
          'start',
          handleStart
        );

        controls.addEventListener(
          'change',
          handleChange
        );

        controls.addEventListener(
          'end',
          handleEnd
        );

        element.addEventListener(
          'contextmenu',
          handleContextMenu
        );

        window.addEventListener(
          'blur',
          handleWindowBlur
        );

        invalidate();

        safeInvoke(
          callbacksRef.current.onReady,
          {
            cameraType:
              getCameraType(camera),

            version:
              WORKSPACE_CAMERA_VERSION,
          }
        );

        return () => {
          stopDamping();

          controls.removeEventListener(
            'start',
            handleStart
          );

          controls.removeEventListener(
            'change',
            handleChange
          );

          controls.removeEventListener(
            'end',
            handleEnd
          );

          element.removeEventListener(
            'contextmenu',
            handleContextMenu
          );

          window.removeEventListener(
            'blur',
            handleWindowBlur
          );

          controls.dispose();

          if (
            controlsRef.current === controls
          ) {
            controlsRef.current =
              null;
          }

          interactionRef.current =
            false;

          releaseControllerOwnership(
            element,
            owner
          );
        };
      }, [
        camera,
        gl,
        invalidate,
        synchronizeCamera,
        startDamping,
        stopDamping,
      ]);

      // ------------------------------------------------------
      // Active tool and configuration synchronization
      // ------------------------------------------------------

      useEffect(() => {
        const controls =
          controlsRef.current;

        if (!controls) {
          return;
        }

        configureWorkspaceOrbitControls(
          controls,
          config,
          {
            enabled:
              controllerEnabled,

            reducedMotion,

            activeTool,

            cameraType,

            viewportView,
          }
        );

        if (
          !controllerEnabled
        ) {
          stopDamping();

          interactionRef.current =
            false;
        }

        if (
          reducedMotion
        ) {
          stopDamping();
        }

        invalidate();
      }, [
        config,
        controllerEnabled,
        reducedMotion,
        activeTool,
        cameraType,
        viewportView,
        stopDamping,
        invalidate,
      ]);

      // ------------------------------------------------------
      // External Zustand camera state synchronization
      //
      // WorkspaceViewport applies camera position and
      // projection. This controller synchronizes its target.
      // ------------------------------------------------------

      useEffect(() => {
        const controls =
          controlsRef.current;

        if (
          !controls ||
          !controllerEnabled ||
          getCameraType(
            controls.object
          ) !== cameraType
        ) {
          return;
        }

        const source =
          cameraType === 'orthographic'
            ? orthographicState
            : perspectiveState;

        if (
          !source ||
          !Array.isArray(
            source.target
          )
        ) {
          return;
        }

        const nextTarget =
          normalizeVector3(
            source.target
          );

        if (
          vectorsEqual(
            controls.target.toArray(),
            nextTarget,
            config
              .synchronizationTolerance
          )
        ) {
          return;
        }

        stopDamping();

        applyingStateRef.current =
          true;

        try {
          controls.target.fromArray(
            nextTarget
          );

          controls.update();

          invalidate();
        } finally {
          applyingStateRef.current =
            false;
        }
      }, [
        camera,
        cameraType,
        perspectiveState,
        orthographicState,
        controllerEnabled,
        config.synchronizationTolerance,
        stopDamping,
        invalidate,
      ]);

      // ------------------------------------------------------
      // Camera reset
      // ------------------------------------------------------

      const resetCamera =
        useCallback(() => {
          if (
            !runtimeRef.current.enabled
          ) {
            return createResult(
              false,
              'CAMERA_DISABLED'
            );
          }

          if (
            typeof actions.resetCamera !==
            'function'
          ) {
            return createResult(
              false,
              'CAMERA_RESET_UNAVAILABLE'
            );
          }

          stopDamping();

          const type =
            selectCameraType(
              useWorkspaceStore.getState()
            );

          try {
            const result =
              actions.resetCamera(
                type
              );

            invalidate();

            return createResult(
              result !== false &&
              result?.ok !== false,

              'CAMERA_RESET_REQUESTED'
            );
          } catch {
            return createResult(
              false,
              'CAMERA_RESET_FAILED'
            );
          }
        }, [
          actions,
          stopDamping,
          invalidate,
        ]);

      // ------------------------------------------------------
      // Set camera view
      // ------------------------------------------------------

      const setView =
        useCallback(
          (view) => {
            if (
              !runtimeRef.current.enabled
            ) {
              return createResult(
                false,
                'CAMERA_DISABLED'
              );
            }

            if (
              !Object.hasOwn(
                WORKSPACE_CAMERA_VIEW_DIRECTIONS,
                view
              )
            ) {
              return createResult(
                false,
                'UNSUPPORTED_CAMERA_VIEW'
              );
            }

            if (
              typeof actions.setViewportView !==
              'function'
            ) {
              return createResult(
                false,
                'VIEW_ACTION_UNAVAILABLE'
              );
            }

            stopDamping();

            try {
              const result =
                actions.setViewportView(
                  view
                );

              invalidate();

              return createResult(
                result !== false &&
                result?.ok !== false,

                'CAMERA_VIEW_REQUESTED',

                {
                  view,
                }
              );
            } catch {
              return createResult(
                false,
                'CAMERA_VIEW_FAILED'
              );
            }
          },
          [
            actions,
            stopDamping,
            invalidate,
          ]
        );

      // ------------------------------------------------------
      // Change camera projection
      // ------------------------------------------------------

      const setProjection =
        useCallback(
          (type) => {
            if (
              !runtimeRef.current.enabled
            ) {
              return createResult(
                false,
                'CAMERA_DISABLED'
              );
            }

            if (
              ![
                'perspective',
                'orthographic',
              ].includes(type)
            ) {
              return createResult(
                false,
                'UNSUPPORTED_CAMERA_TYPE'
              );
            }

            if (
              typeof actions.setCameraType !==
              'function'
            ) {
              return createResult(
                false,
                'CAMERA_TYPE_ACTION_UNAVAILABLE'
              );
            }

            stopDamping();

            try {
              const result =
                actions.setCameraType(
                  type
                );

              invalidate();

              return createResult(
                result !== false &&
                result?.ok !== false,

                'CAMERA_TYPE_REQUESTED',

                {
                  cameraType:
                    type,
                }
              );
            } catch {
              return createResult(
                false,
                'CAMERA_TYPE_CHANGE_FAILED'
              );
            }
          },
          [
            actions,
            stopDamping,
            invalidate,
          ]
        );

      // ------------------------------------------------------
      // Set camera target
      // ------------------------------------------------------

      const setTarget =
        useCallback(
          (target) => {
            const controls =
              controlsRef.current;

            if (
              !controls ||
              !runtimeRef.current.enabled
            ) {
              return createResult(
                false,
                'CAMERA_UNAVAILABLE'
              );
            }

            if (
              !Array.isArray(target) ||
              target.length !== 3 ||
              !target.every(
                isFiniteNumber
              )
            ) {
              return createResult(
                false,
                'INVALID_CAMERA_TARGET'
              );
            }

            stopDamping();

            const previousTarget =
              controls.target.clone();

            const offset =
              new THREE.Vector3()
                .fromArray(target)
                .sub(
                  previousTarget
                );

            applyingStateRef.current =
              true;

            try {
              controls.object.position.add(
                offset
              );

              controls.target.fromArray(
                target
              );

              controls.update();

              invalidate();
            } finally {
              applyingStateRef.current =
                false;
            }

            return synchronizeCamera({
              force: true,

              reason:
                'target-change',
            });
          },
          [
            stopDamping,
            synchronizeCamera,
            invalidate,
          ]
        );

      // ------------------------------------------------------
      // Fit camera to bounding box
      // ------------------------------------------------------

      const fitBounds =
        useCallback(
          (
            bounds,

            reason = 'fit-bounds'
          ) => {
            const controls =
              controlsRef.current;

            const runtime =
              runtimeRef.current;

            if (
              !controls ||
              !runtime.enabled
            ) {
              return createResult(
                false,
                'CAMERA_UNAVAILABLE'
              );
            }

            if (
              !isValidBox(bounds)
            ) {
              return createResult(
                false,
                'INVALID_FIT_BOUNDS'
              );
            }

            stopDamping();

            const fit =
              calculateWorkspaceCameraFit({
                camera:
                  controls.object,

                bounds,

                target:
                  controls.target,

                config:
                  runtime.config,
              });

            if (!fit) {
              return createResult(
                false,
                'CAMERA_FIT_FAILED'
              );
            }

            applyingStateRef.current =
              true;

            try {
              applyWorkspaceCameraFit(
                controls.object,
                controls,
                fit
              );

              invalidate();
            } finally {
              applyingStateRef.current =
                false;
            }

            const result =
              synchronizeCamera({
                force: true,

                reason,
              });

            safeInvoke(
              callbacksRef.current.onFit,
              {
                reason,

                fullyFits:
                  fit.fullyFits,

                cameraType:
                  fit.type,

                target:
                  fit.target,

                distance:
                  fit.distance,

                zoom:
                  fit.zoom,
              }
            );

            return {
              ...result,

              fullyFits:
                fit.fullyFits,
            };
          },
          [
            stopDamping,
            synchronizeCamera,
            invalidate,
          ]
        );

      // ------------------------------------------------------
      // Fit camera to complete preview scene
      // ------------------------------------------------------

      const fitToScene =
        useCallback(() => {
          const result =
            getWorkspacePreviewBounds(
              scene
            );

          if (!result) {
            return createResult(
              false,
              'NO_VISIBLE_PREVIEW_OBJECTS'
            );
          }

          return fitBounds(
            result.bounds,
            'fit-scene'
          );
        }, [
          scene,
          fitBounds,
        ]);

      // ------------------------------------------------------
      // Fit camera to one preview object
      // ------------------------------------------------------

      const fitToObject =
        useCallback(
          (objectId) => {
            if (
              typeof objectId !== 'string' ||
              objectId.trim() === ''
            ) {
              return createResult(
                false,
                'INVALID_OBJECT_ID'
              );
            }

            const result =
              getWorkspacePreviewBounds(
                scene,
                [objectId]
              );

            if (!result) {
              return createResult(
                false,
                'OBJECT_NOT_VISIBLE_OR_MISSING'
              );
            }

            return fitBounds(
              result.bounds,
              'fit-object'
            );
          },
          [
            scene,
            fitBounds,
          ]
        );

      // ------------------------------------------------------
      // Fit camera to selected objects
      // ------------------------------------------------------

      const fitToSelection =
        useCallback(() => {
          const state =
            useWorkspaceStore.getState();

          const selectedIds =
            selectSelectedObjectIds(
              state
            );

          if (
            selectedIds.length === 0
          ) {
            return createResult(
              false,
              'NO_SELECTED_OBJECTS'
            );
          }

          const result =
            getWorkspacePreviewBounds(
              scene,
              selectedIds
            );

          if (!result) {
            return createResult(
              false,
              'NO_VISIBLE_SELECTED_OBJECTS'
            );
          }

          return fitBounds(
            result.bounds,
            'fit-selection'
          );
        }, [
          scene,
          fitBounds,
        ]);

      // ------------------------------------------------------
      // Get serializable camera snapshot
      // ------------------------------------------------------

      const getCameraState =
        useCallback(() => {
          const controls =
            controlsRef.current;

          if (!controls) {
            return null;
          }

          return serializeWorkspaceCamera(
            controls.object,
            controls.target
          );
        }, []);

      // ------------------------------------------------------
      // Local controller diagnostics
      // ------------------------------------------------------

      const getDiagnostics =
        useCallback(() => {
          const controls =
            controlsRef.current;

          return {
            version:
              WORKSPACE_CAMERA_VERSION,

            initialized:
              Boolean(controls),

            enabled:
              controls?.enabled ??
              false,

            interacting:
              interactionRef.current,

            dampingActive:
              dampingFrameRef.current !== null,

            cameraType:
              controls
                ? getCameraType(
                    controls.object
                  )
                : null,

            camera:
              getCameraState(),

            configuration:
              runtimeRef.current.config,

            lastSynchronizedCamera:
              lastCameraStateRef.current,

            ownsCanvas:
              controllerOwners.get(
                gl.domElement
              ) === ownerRef.current,

            reducedMotion:
              runtimeRef.current.reducedMotion,

            capabilities: {
              ...RESTRICTED_CAPABILITIES,
            },

            sourceContractsVerified:
              false,

            localBuildVerified:
              false,

            deferredPhase3Steps:
              5,
          };
        }, [
          gl,
          getCameraState,
        ]);

      // ------------------------------------------------------
      // Imperative API
      //
      // WorkspacePage can connect toolbar and shortcut actions
      // without storing controller instances in Zustand.
      // ------------------------------------------------------

      useImperativeHandle(
        forwardedRef,

        () => ({
          resetCamera,

          setView,

          setProjection,

          setTarget,

          fitBounds,

          fitToScene,

          fitToObject,

          fitToSelection,

          getCameraState,

          getDiagnostics,

          synchronizeCamera,
        }),

        [
          resetCamera,
          setView,
          setProjection,
          setTarget,
          fitBounds,
          fitToScene,
          fitToObject,
          fitToSelection,
          getCameraState,
          getDiagnostics,
          synchronizeCamera,
        ]
      );

      return null;
    }
  )
);

WorkspaceCamera.displayName =
  'WorkspaceCamera';

// ============================================================
// 16. CAMERA CONFIGURATION VALIDATION
// ============================================================

export const validateWorkspaceCameraConfig = (
  config
) => {
  const errors = [];

  const warnings = [];

  if (
    !isPlainObject(config)
  ) {
    return {
      valid: false,

      status:
        'invalid',

      errors: [
        'Invalid camera configuration.',
      ],

      warnings,
    };
  }

  if (
    !isFiniteNumber(
      config.minimumDistance
    ) ||
    config.minimumDistance <= 0
  ) {
    errors.push(
      'Minimum camera distance must be positive.'
    );
  }

  if (
    !isFiniteNumber(
      config.maximumDistance
    ) ||
    config.maximumDistance <
      config.minimumDistance
  ) {
    errors.push(
      'Invalid maximum camera distance.'
    );
  }

  if (
    !isFiniteNumber(
      config.minimumZoom
    ) ||
    config.minimumZoom <= 0
  ) {
    errors.push(
      'Minimum zoom must be positive.'
    );
  }

  if (
    !isFiniteNumber(
      config.maximumZoom
    ) ||
    config.maximumZoom <
      config.minimumZoom
  ) {
    errors.push(
      'Invalid maximum camera zoom.'
    );
  }

  if (
    !isFiniteNumber(
      config.minimumPolarAngle
    ) ||
    !isFiniteNumber(
      config.maximumPolarAngle
    ) ||
    config.minimumPolarAngle < 0 ||
    config.maximumPolarAngle > Math.PI ||
    config.maximumPolarAngle <
      config.minimumPolarAngle
  ) {
    errors.push(
      'Invalid polar angle limits.'
    );
  }

  if (
    config.synchronizeDuringInteraction
  ) {
    warnings.push(
      'Live camera synchronization may conflict with the viewport camera bridge. Verify before enabling.'
    );
  }

  if (
    !config.synchronizeOnEnd &&
    !config.synchronizeDuringInteraction
  ) {
    warnings.push(
      'Automatic camera synchronization is disabled.'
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
// 17. WORKSPACE CAMERA DIAGNOSTICS
// ============================================================

export const getWorkspaceCameraDiagnostics = (
  options = EMPTY_OBJECT
) => {
  const config =
    resolveWorkspaceCameraConfig(
      options
    );

  const validation =
    validateWorkspaceCameraConfig(
      config
    );

  const state =
    useWorkspaceStore.getState();

  const errors = [
    ...validation.errors,
  ];

  const warnings = [
    ...validation.warnings,
  ];

  const requiredActions = [
    'updateCamera',
    'resetCamera',
    'setCameraType',
    'setViewportView',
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
        `Required camera action unavailable: ${action}`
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

  const type =
    selectCameraType(
      state
    );

  const cameraState =
    state.viewport
      ?.cameras?.[type] ??
    null;

  if (!cameraState) {
    errors.push(
      'Active camera state unavailable.'
    );
  }

  warnings.push(
    'Camera store action signatures require repository verification.'
  );

  warnings.push(
    'Canonical view positioning depends on setViewportView implementation.'
  );

  warnings.push(
    'Camera history behavior requires verification.'
  );

  warnings.push(
    'Fit commands require WorkspaceScene preview mesh metadata.'
  );

  warnings.push(
    'Toolbar fit command integration remains pending until WorkspacePage.'
  );

  warnings.push(
    'Mouse and touch behavior must be verified in the running application.'
  );

  warnings.push(
    'All five unresolved Phase 3 steps remain deferred.'
  );

  return {
    version:
      WORKSPACE_CAMERA_VERSION,

    status:
      errors.length > 0
        ? 'invalid'
        : 'warning',

    initialized:
      state.initialized === true,

    configuration:
      config,

    validation,

    camera: {
      type,

      view:
        selectViewportView(
          state
        ),

      activeTool:
        selectActiveTool(
          state
        ),

      state:
        cameraState,

      supportedTypes:
        Object.values(
          WORKSPACE_CAMERA_TYPES
        ),

      supportedViews:
        Object.values(
          WORKSPACE_CAMERA_VIEWS
        ),
    },

    controls: {
      implementation:
        'Three.js OrbitControls',

      threeRevision:
        THREE.REVISION,

      additionalDependency:
        false,

      actions:
        actionAvailability,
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

      perspectiveFovUnit:
        'deg',
    },

    features: {
      perspectiveCamera: true,

      orthographicCamera: true,

      orbitControls: true,

      panControls: true,

      zoomControls: true,

      cameraReset: true,

      canonicalViewRequests: true,

      cameraProjectionRequests: true,

      fitToScene: true,

      fitToObject: true,

      fitToSelection: true,

      cameraTargetManagement: true,

      mouseControls: true,

      touchControls: true,

      reducedMotionSupport: true,

      demandRendering: true,

      controllerOwnershipProtection: true,

      serializableCameraState: true,

      resourceCleanup: true,

      exactCadModelling: false,

      geometryWorkerExecution: false,

      backendIntegration: false,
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

export default WorkspaceCamera;

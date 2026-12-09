// web/src/cad/viewport/ViewportProbe.jsx

import { Component, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';

import {
  Alert,
  AlertTitle,
  Box,
  Button,
  Chip,
  CircularProgress,
  Divider,
  IconButton,
  Paper,
  Stack,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  Typography,
  useMediaQuery,
} from '@mui/material';

import { alpha, useTheme } from '@mui/material/styles';

import ThreeDRotationIcon from '@mui/icons-material/ThreeDRotation';
import GridOnIcon from '@mui/icons-material/GridOn';
import GridOffIcon from '@mui/icons-material/GridOff';
import CenterFocusStrongIcon from '@mui/icons-material/CenterFocusStrong';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import MemoryIcon from '@mui/icons-material/Memory';
import SpeedIcon from '@mui/icons-material/Speed';
import ViewInArIcon from '@mui/icons-material/ViewInAr';
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import RefreshIcon from '@mui/icons-material/Refresh';

import { Canvas, useFrame, useThree } from '@react-three/fiber';

import {
  OrbitControls,
  PerspectiveCamera,
  OrthographicCamera,
  GizmoHelper,
  GizmoViewport,
  Line,
} from '@react-three/drei';

import * as THREE from 'three';

import appConfig from '../../config/appConfig.js';

import * as cadConstants from '../../constants/cadConstants.js';
import * as units from '../../constants/units.js';

import { createKernelClient } from '../kernel/kernelClient.js';

/**
 * JewelCAD Studio — CAD Viewport Feasibility Probe
 *
 * Phase 1 constraints:
 *
 * - The ring is an analytical visualization mesh.
 * - It is not native OpenCascade B-rep geometry.
 * - Mesh selection does not select a native CAD entity.
 * - Analytical volume is not a manufacturing certification.
 * - WebGL support must be checked on the running browser.
 * - Native kernel readiness comes only from kernelClient.
 * - Native CAD operations are never simulated.
 * - FPS measurements represent rendered viewport frames.
 * - GPU memory statistics are resource counts, not byte usage.
 * - Kernel client and worker integration require local testing.
 * - Phase 4 must verify actual native geometry and exchange.
 */

export const VIEWPORT_PROBE_VERSION = '1.0.0';

/* =========================================================
 * Viewport constants
 * ======================================================= */

export const VIEWPORT_STATUS = Object.freeze({
  CHECKING: 'checking',
  AVAILABLE: 'available',
  UNAVAILABLE: 'unavailable',
  CONTEXT_LOST: 'context_lost',
  ERROR: 'error',
});

export const CAMERA_TYPES = Object.freeze({
  PERSPECTIVE: 'perspective',
  ORTHOGRAPHIC: 'orthographic',
});

export const CAMERA_VIEWS = Object.freeze({
  FRONT: 'front',
  BACK: 'back',
  TOP: 'top',
  BOTTOM: 'bottom',
  LEFT: 'left',
  RIGHT: 'right',
  ISOMETRIC: 'isometric',
});

export const DISPLAY_MODES = Object.freeze({
  SHADED: 'shaded',
  WIREFRAME: 'wireframe',
});

export const KERNEL_PROBE_STATUS = Object.freeze({
  IDLE: 'idle',
  DISABLED: 'disabled',
  INITIALIZING: 'initializing',
  TRANSPORT_READY: 'transport_ready',
  NATIVE_READY: 'native_ready',
  RESTORE_REQUIRED: 'restore_required',
  FAILED: 'failed',
});

const cameraConfig = appConfig.camera ?? {};
const gridConfig = appConfig.grid ?? {};
const webglConfig = appConfig.webgl ?? {};
const ringConfig = appConfig.jewellery?.ring?.defaults ?? {};

const AXIS_COLORS = Object.freeze({
  x: gridConfig.axisColors?.x ?? '#EF4444',
  y: gridConfig.axisColors?.y ?? '#22C55E',
  z: gridConfig.axisColors?.z ?? '#3B82F6',
});

const CANONICAL_UP = Object.freeze([0, 0, 1]);

const ORIGIN = Object.freeze([0, 0, 0]);

const STANDARD_VIEW_DIRECTIONS = Object.freeze({
  front: Object.freeze([0, -1, 0]),
  back: Object.freeze([0, 1, 0]),
  top: Object.freeze([0, 0, 1]),
  bottom: Object.freeze([0, 0, -1]),
  left: Object.freeze([-1, 0, 0]),
  right: Object.freeze([1, 0, 0]),
  isometric: Object.freeze([1, -1, 1]),
});

const STANDARD_VIEW_LABELS = Object.freeze({
  front: 'Front',
  back: 'Back',
  top: 'Top',
  bottom: 'Bottom',
  left: 'Left',
  right: 'Right',
  isometric: 'ISO',
});

export const VIEWPORT_PROBE_CONFIG = Object.freeze({
  minimumHeight: 360,

  defaultHeight: 620,

  defaultCamera:
    cameraConfig.type === CAMERA_TYPES.ORTHOGRAPHIC
      ? CAMERA_TYPES.ORTHOGRAPHIC
      : CAMERA_TYPES.PERSPECTIVE,

  defaultView: CAMERA_VIEWS.ISOMETRIC,

  cameraDistance: 45,

  cameraFov: cameraConfig.perspective?.fov ?? 45,

  cameraNear: cameraConfig.perspective?.near ?? 0.1,

  cameraFar: cameraConfig.perspective?.far ?? 10_000,

  orthographicViewHeightMm: cameraConfig.orthographic?.initialViewHeightMm ?? 50,

  minimumCameraDistance: cameraConfig.controls?.minimumDistance ?? 1,

  maximumCameraDistance: cameraConfig.controls?.maximumDistance ?? 1_000,

  dampingFactor: cameraConfig.controls?.dampingFactor ?? 0.08,

  gridSizeMm: gridConfig.sizeMm ?? 100,

  gridDivisions: gridConfig.divisions ?? 100,

  gridMajorIntervalMm: gridConfig.majorIntervalMm ?? 10,

  gridVisible: gridConfig.visible ?? true,

  axesVisible: gridConfig.showAxes ?? true,

  minimumDpr: webglConfig.pixelRatio?.minimum ?? 1,

  maximumDpr: webglConfig.pixelRatio?.maximum ?? 2,

  antialias: webglConfig.renderer?.antialias ?? true,

  targetFps: webglConfig.targetFps ?? 60,

  diagnosticsIntervalMs: 1_000,

  kernelPollingIntervalMs: 750,

  previewRadialSegments: 128,

  canonicalLengthUnit: units.CANONICAL_UNITS?.LENGTH ?? 'mm',

  canonicalAngleUnit: units.CANONICAL_UNITS?.ANGLE ?? 'rad',

  coordinateSystem: 'right-handed',

  upAxis: 'Z',

  sketchPlane: 'XY',

  nativeGeometryAuthority: 'brep',

  previewGeometryType: 'triangle-mesh',
});

const DEFAULT_RING_DIMENSIONS = Object.freeze({
  innerDiameterMm: ringConfig.innerDiameterMm ?? 18,

  radialThicknessMm: ringConfig.radialThicknessMm ?? 1.8,

  bandWidthMm: ringConfig.bandWidthMm ?? 3,
});

const DEFAULT_PROBE_SCOPE = Object.freeze({
  projectId: null,
  revisionId: null,
  workspaceId: 'viewport-probe',
  workspaceGeneration: 0,
  modelVersion: 0,
});

const EMPTY_DIAGNOSTICS = Object.freeze({
  fps: null,
  frameTimeMs: null,
  frameCount: 0,
  drawCalls: 0,
  triangles: 0,
  points: 0,
  lines: 0,
  geometries: 0,
  textures: 0,
  programs: 0,
  width: 0,
  height: 0,
  pixelRatio: 1,
  cameraType: null,
  contextLost: false,
});

const EMPTY_KERNEL_STATE = Object.freeze({
  status: KERNEL_PROBE_STATUS.IDLE,
  transportReady: false,
  nativeReady: false,
  restoreRequired: false,
  recovering: false,
  engine: 'opencascade',
  engineVersion: 'unselected',
  workerGeneration: null,
  supportedCommands: [],
  error: null,
});

/* =========================================================
 * General utilities
 * ======================================================= */

function isFiniteNumber(value) {
  return typeof value === 'number' && Number.isFinite(value);
}

function formatNumber(value, precision = 2) {
  if (!isFiniteNumber(value)) {
    return '—';
  }

  return new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: 0,
    maximumFractionDigits: precision,
  }).format(value);
}

function formatInteger(value) {
  return formatNumber(value, 0);
}

function normalizeCameraType(value) {
  return value === CAMERA_TYPES.ORTHOGRAPHIC ? CAMERA_TYPES.ORTHOGRAPHIC : CAMERA_TYPES.PERSPECTIVE;
}

function normalizeCameraView(value) {
  return Object.hasOwn(STANDARD_VIEW_DIRECTIONS, value) ? value : CAMERA_VIEWS.ISOMETRIC;
}

function normalizeDimension(value, field) {
  const minimum = appConfig.tolerances?.minimumFeatureSizeMm ?? 0.01;

  const maximum = appConfig.tolerances?.maximumModelDimensionMm ?? 1_000;

  if (!isFiniteNumber(value) || value < minimum || value > maximum) {
    throw new RangeError(`${field} must be between ${minimum} and ${maximum} mm.`);
  }

  return value;
}

function normalizeErrorMessage(error) {
  if (error && typeof error.code === 'string' && /^[A-Z0-9_-]{1,80}$/.test(error.code)) {
    return `Operation unavailable (${error.code}).`;
  }

  return 'The requested viewport operation could not be completed.';
}

/* =========================================================
 * WebGL2 feasibility detection
 * ======================================================= */

export function detectWebGL2Support({ documentRef = globalThis.document } = {}) {
  const result = {
    supported: false,
    webgl2: false,
    reason: null,
    version: null,
    shadingLanguageVersion: null,
    vendor: null,
    renderer: null,
    maximumTextureSize: null,
    maximumRenderbufferSize: null,
    maximumSamples: null,
    maximumVertexAttributes: null,
    maximumTextureUnits: null,
    contextLossExtension: false,
  };

  if (!documentRef?.createElement) {
    return {
      ...result,
      reason: 'A browser document is unavailable.',
    };
  }

  const canvas = documentRef.createElement('canvas');

  let context = null;
  let lossExtension = null;

  try {
    context = canvas.getContext('webgl2', {
      alpha: false,
      antialias: false,
      depth: true,
      stencil: false,
      preserveDrawingBuffer: false,
      failIfMajorPerformanceCaveat: false,
    });

    if (!context) {
      return {
        ...result,
        reason: 'WebGL2 context creation failed.',
      };
    }

    if (context.isContextLost()) {
      return {
        ...result,
        reason: 'The WebGL2 context is unavailable.',
      };
    }

    lossExtension = context.getExtension('WEBGL_lose_context');

    return {
      ...result,

      supported: true,
      webgl2: true,

      version: context.getParameter(context.VERSION),

      shadingLanguageVersion: context.getParameter(context.SHADING_LANGUAGE_VERSION),

      // Do not request unmasked GPU fingerprinting data.
      vendor: context.getParameter(context.VENDOR),

      renderer: context.getParameter(context.RENDERER),

      maximumTextureSize: context.getParameter(context.MAX_TEXTURE_SIZE),

      maximumRenderbufferSize: context.getParameter(context.MAX_RENDERBUFFER_SIZE),

      maximumSamples: context.getParameter(context.MAX_SAMPLES),

      maximumVertexAttributes: context.getParameter(context.MAX_VERTEX_ATTRIBS),

      maximumTextureUnits: context.getParameter(context.MAX_COMBINED_TEXTURE_IMAGE_UNITS),

      contextLossExtension: lossExtension !== null,
    };
  } catch {
    return {
      ...result,
      reason: 'WebGL2 capability detection failed.',
    };
  } finally {
    // Release only the temporary feasibility context.
    // Never force context loss on the active R3F renderer.
    try {
      lossExtension?.loseContext();
    } catch {
      // Browser-controlled resource reclamation.
    }

    canvas.width = 0;
    canvas.height = 0;

    context = null;
  }
}

export function useWebGL2Support() {
  const [result, setResult] = useState({
    status: VIEWPORT_STATUS.CHECKING,
    capabilities: null,
  });

  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const capabilities = detectWebGL2Support();

    setResult({
      status: capabilities.supported ? VIEWPORT_STATUS.AVAILABLE : VIEWPORT_STATUS.UNAVAILABLE,

      capabilities,
    });
  }, [attempt]);

  const retry = useCallback(() => {
    setResult({
      status: VIEWPORT_STATUS.CHECKING,
      capabilities: null,
    });

    setAttempt((previous) => previous + 1);
  }, []);

  return {
    ...result,
    retry,
  };
}

/* =========================================================
 * Analytical ring fixture
 * ======================================================= */

export function createAnalyticalRingFixture(dimensions = DEFAULT_RING_DIMENSIONS) {
  const innerDiameterMm = normalizeDimension(dimensions.innerDiameterMm, 'Inner diameter');

  const radialThicknessMm = normalizeDimension(dimensions.radialThicknessMm, 'Radial thickness');

  const bandWidthMm = normalizeDimension(dimensions.bandWidthMm, 'Band width');

  const innerRadiusMm = innerDiameterMm / 2;

  const outerRadiusMm = innerRadiusMm + radialThicknessMm;

  const outerDiameterMm = outerRadiusMm * 2;

  normalizeDimension(outerDiameterMm, 'Outer diameter');

  const innerCircumferenceMm = 2 * Math.PI * innerRadiusMm;

  const crossSectionAreaMm2 = Math.PI * (outerRadiusMm ** 2 - innerRadiusMm ** 2);

  const analyticalVolumeMm3 = crossSectionAreaMm2 * bandWidthMm;

  const analyticalSurfaceAreaMm2 =
    2 * crossSectionAreaMm2 + 2 * Math.PI * (innerRadiusMm + outerRadiusMm) * bandWidthMm;

  return Object.freeze({
    id: 'preview-ring-001',

    name: 'Analytical Ring Fixture',

    category: 'ring',

    innerDiameterMm,
    innerRadiusMm,
    radialThicknessMm,
    bandWidthMm,
    outerRadiusMm,
    outerDiameterMm,
    innerCircumferenceMm,
    crossSectionAreaMm2,
    analyticalVolumeMm3,
    analyticalSurfaceAreaMm2,

    geometryType: 'triangle-mesh',

    geometrySource: 'analytical-preview',

    exactGeometry: false,

    nativeGeometry: false,

    authoritative: false,

    manufacturingCertified: false,

    units: Object.freeze({
      length: 'mm',
      angle: 'rad',
      area: 'mm2',
      volume: 'mm3',
    }),

    bounds: Object.freeze({
      widthMm: outerDiameterMm,
      depthMm: outerDiameterMm,
      heightMm: bandWidthMm,
    }),

    center: Object.freeze([0, 0, 0]),
  });
}

/* =========================================================
 * Preview mesh construction
 *
 * The annular ring is generated directly as triangles.
 * No Boolean subtraction or native CAD operation is used.
 *
 * Each surface has separate vertices for hard-edge normals.
 * ======================================================= */

export function createAnalyticalRingGeometry(
  fixture,
  radialSegments = VIEWPORT_PROBE_CONFIG.previewRadialSegments,
) {
  if (!Number.isInteger(radialSegments) || radialSegments < 16 || radialSegments > 1_024) {
    throw new RangeError('Radial segments must be an integer between 16 and 1024.');
  }

  const validated = createAnalyticalRingFixture(fixture);

  const { innerRadiusMm, outerRadiusMm, bandWidthMm } = validated;

  const positions = [];
  const normals = [];
  const indices = [];

  const halfWidth = bandWidthMm / 2;

  function addVertex(x, y, z, nx, ny, nz) {
    const index = positions.length / 3;

    positions.push(x, y, z);
    normals.push(nx, ny, nz);

    return index;
  }

  function addQuad(a, b, c, d, reverse = false) {
    if (reverse) {
      indices.push(a, c, b, a, d, c);
      return;
    }

    indices.push(a, b, c, a, c, d);
  }

  for (let segment = 0; segment < radialSegments; segment += 1) {
    const angleA = (segment / radialSegments) * Math.PI * 2;

    const angleB = ((segment + 1) / radialSegments) * Math.PI * 2;

    const cosA = Math.cos(angleA);
    const sinA = Math.sin(angleA);

    const cosB = Math.cos(angleB);
    const sinB = Math.sin(angleB);

    // Outer cylindrical surface.
    const outerA = addVertex(outerRadiusMm * cosA, outerRadiusMm * sinA, -halfWidth, cosA, sinA, 0);

    const outerB = addVertex(outerRadiusMm * cosB, outerRadiusMm * sinB, -halfWidth, cosB, sinB, 0);

    const outerC = addVertex(outerRadiusMm * cosB, outerRadiusMm * sinB, halfWidth, cosB, sinB, 0);

    const outerD = addVertex(outerRadiusMm * cosA, outerRadiusMm * sinA, halfWidth, cosA, sinA, 0);

    addQuad(outerA, outerB, outerC, outerD);

    // Inner cylindrical surface.
    const innerA = addVertex(
      innerRadiusMm * cosA,
      innerRadiusMm * sinA,
      -halfWidth,
      -cosA,
      -sinA,
      0,
    );

    const innerB = addVertex(
      innerRadiusMm * cosB,
      innerRadiusMm * sinB,
      -halfWidth,
      -cosB,
      -sinB,
      0,
    );

    const innerC = addVertex(
      innerRadiusMm * cosB,
      innerRadiusMm * sinB,
      halfWidth,
      -cosB,
      -sinB,
      0,
    );

    const innerD = addVertex(
      innerRadiusMm * cosA,
      innerRadiusMm * sinA,
      halfWidth,
      -cosA,
      -sinA,
      0,
    );

    addQuad(innerA, innerB, innerC, innerD, true);

    // Top annular surface.
    const topA = addVertex(innerRadiusMm * cosA, innerRadiusMm * sinA, halfWidth, 0, 0, 1);

    const topB = addVertex(outerRadiusMm * cosA, outerRadiusMm * sinA, halfWidth, 0, 0, 1);

    const topC = addVertex(outerRadiusMm * cosB, outerRadiusMm * sinB, halfWidth, 0, 0, 1);

    const topD = addVertex(innerRadiusMm * cosB, innerRadiusMm * sinB, halfWidth, 0, 0, 1);

    addQuad(topA, topB, topC, topD);

    // Bottom annular surface.
    const bottomA = addVertex(innerRadiusMm * cosA, innerRadiusMm * sinA, -halfWidth, 0, 0, -1);

    const bottomB = addVertex(outerRadiusMm * cosA, outerRadiusMm * sinA, -halfWidth, 0, 0, -1);

    const bottomC = addVertex(outerRadiusMm * cosB, outerRadiusMm * sinB, -halfWidth, 0, 0, -1);

    const bottomD = addVertex(innerRadiusMm * cosB, innerRadiusMm * sinB, -halfWidth, 0, 0, -1);

    addQuad(bottomA, bottomB, bottomC, bottomD, true);
  }

  const geometry = new THREE.BufferGeometry();

  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));

  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));

  geometry.setIndex(indices);

  geometry.computeBoundingBox();
  geometry.computeBoundingSphere();

  geometry.name = 'AnalyticalRingPreview';

  geometry.userData = {
    geometryType: 'triangle-mesh',
    nativeGeometry: false,
    authoritative: false,
    radialSegments,
    canonicalLengthUnit: 'mm',
  };

  return geometry;
}

/* =========================================================
 * Kernel client integration
 * ======================================================= */

export function normalizeKernelProbeSnapshot(snapshot = {}, initializationResult = {}) {
  const capabilityReport = snapshot.capabilities ?? initializationResult.capabilities ?? {};

  const supportedCommands =
    capabilityReport.supportedCommands ?? capabilityReport.capabilities?.supportedCommands ?? [];

  const restoreRequired = snapshot.restoreRequired === true;

  const recovering = snapshot.recovering === true;

  const nativeReady = snapshot.nativeReady === true && !restoreRequired && !recovering;

  const transportReady =
    snapshot.ready === true ||
    snapshot.transportReady === true ||
    initializationResult.transportReady === true;

  let status = KERNEL_PROBE_STATUS.IDLE;

  if (restoreRequired) {
    status = KERNEL_PROBE_STATUS.RESTORE_REQUIRED;
  } else if (snapshot.status === 'failed' || snapshot.status === 'error') {
    status = KERNEL_PROBE_STATUS.FAILED;
  } else if (recovering) {
    status = KERNEL_PROBE_STATUS.INITIALIZING;
  } else if (nativeReady) {
    status = KERNEL_PROBE_STATUS.NATIVE_READY;
  } else if (transportReady) {
    status = KERNEL_PROBE_STATUS.TRANSPORT_READY;
  } else if (snapshot.status === 'initializing') {
    status = KERNEL_PROBE_STATUS.INITIALIZING;
  }

  return {
    status,
    transportReady,
    nativeReady,
    restoreRequired,
    recovering,

    engine:
      typeof snapshot.engine === 'string'
        ? snapshot.engine
        : (initializationResult.engine ?? 'opencascade'),

    engineVersion:
      capabilityReport.engineVersion ??
      initializationResult.engineVersion ??
      appConfig.kernel?.version ??
      'unselected',

    workerGeneration: snapshot.workerGeneration ?? null,

    supportedCommands: Array.isArray(supportedCommands)
      ? supportedCommands.filter((command) => typeof command === 'string')
      : [],

    error: status === KERNEL_PROBE_STATUS.FAILED ? 'The kernel client reported a failure.' : null,
  };
}

export function useViewportKernel({
  enabled = true,
  clientFactory = createKernelClient,
  scope = DEFAULT_PROBE_SCOPE,
} = {}) {
  const clientRef = useRef(null);

  const [state, setState] = useState(EMPTY_KERNEL_STATE);

  const [attempt, setAttempt] = useState(0);

  const { projectId, revisionId, workspaceId, workspaceGeneration, modelVersion } = scope;

  useEffect(() => {
    let active = true;
    let client = null;
    let pollingTimer = null;

    if (!enabled || appConfig.worker?.enabled === false) {
      setState({
        ...EMPTY_KERNEL_STATE,
        status: KERNEL_PROBE_STATUS.DISABLED,
      });

      return undefined;
    }

    setState({
      ...EMPTY_KERNEL_STATE,
      status: KERNEL_PROBE_STATUS.INITIALIZING,
    });

    async function initialize() {
      try {
        // This probe owns an isolated client.
        // It must not dispose the application's shared client.
        client = clientFactory({
          workspaceScope: {
            projectId,
            revisionId,
            workspaceId,
            workspaceGeneration,
            modelVersion,
          },
        });

        if (
          typeof client?.initialize !== 'function' ||
          typeof client?.getSnapshot !== 'function' ||
          typeof client?.dispose !== 'function'
        ) {
          throw new Error('Incompatible kernel client contract.');
        }

        clientRef.current = client;

        const result = await client.initialize();

        if (!active) {
          return;
        }

        const updateSnapshot = () => {
          if (!active) {
            return;
          }

          try {
            setState(normalizeKernelProbeSnapshot(client.getSnapshot(), result));
          } catch (error) {
            setState({
              ...EMPTY_KERNEL_STATE,

              status: KERNEL_PROBE_STATUS.FAILED,

              error: normalizeErrorMessage(error),
            });
          }
        };

        updateSnapshot();

        pollingTimer = globalThis.setInterval(
          updateSnapshot,
          VIEWPORT_PROBE_CONFIG.kernelPollingIntervalMs,
        );
      } catch (error) {
        if (!active) {
          return;
        }

        setState({
          ...EMPTY_KERNEL_STATE,

          status: KERNEL_PROBE_STATUS.FAILED,

          error: normalizeErrorMessage(error),
        });
      }
    }

    initialize();

    return () => {
      active = false;

      if (pollingTimer !== null) {
        globalThis.clearInterval(pollingTimer);
      }

      if (clientRef.current === client) {
        clientRef.current = null;
      }

      if (client) {
        try {
          Promise.resolve(client.dispose()).catch(() => {
            // Disposed probe must not update React state.
          });
        } catch {
          // Worker disposal remains client-owned.
        }
      }
    };
  }, [
    enabled,
    clientFactory,
    projectId,
    revisionId,
    workspaceId,
    workspaceGeneration,
    modelVersion,
    attempt,
  ]);

  const retry = useCallback(() => {
    setAttempt((previous) => previous + 1);
  }, []);

  return {
    ...state,
    retry,
  };
}

/* =========================================================
 * Theme integration
 * ======================================================= */

function useViewportColors() {
  const theme = useTheme();

  return useMemo(() => {
    const dark = theme.palette.mode === 'dark';

    const workspaceColors = theme.jewelcad?.colors?.workspace ?? {};

    return {
      background: workspaceColors.viewportBackground ?? (dark ? '#111827' : '#F1F5F9'),

      panel: theme.palette.background.paper,

      gridMinor: dark ? '#334155' : '#CBD5E1',

      gridMajor: dark ? '#64748B' : '#94A3B8',

      text: theme.palette.text.primary,

      secondaryText: theme.palette.text.secondary,

      border: theme.palette.divider,

      accent: theme.palette.primary.main,

      selection: dark ? '#5EEAD4' : '#0F766E',

      ring: dark ? '#D9B56C' : '#C69C45',

      ringSelected: dark ? '#F6D88C' : '#D4AF37',

      ambientLight: dark ? '#E2E8F0' : '#FFFFFF',

      keyLight: '#FFFFFF',

      fillLight: dark ? '#93C5FD' : '#E2E8F0',

      axes: AXIS_COLORS,
    };
  }, [theme]);
}

function useViewportReducedMotion() {
  const theme = useTheme();

  const systemReducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');

  return (
    systemReducedMotion ||
    theme.jewelcad?.accessibility?.reducedMotion === true ||
    appConfig.theme?.animations?.enabled === false
  );
}

/* =========================================================
 * Camera calculations
 * ======================================================= */

export function getStandardCameraPosition(
  view,
  distance = VIEWPORT_PROBE_CONFIG.cameraDistance,
  target = ORIGIN,
) {
  if (!isFiniteNumber(distance) || distance <= 0) {
    throw new RangeError('Camera distance must be positive.');
  }

  const direction = STANDARD_VIEW_DIRECTIONS[normalizeCameraView(view)];

  return new THREE.Vector3(...direction)
    .normalize()
    .multiplyScalar(distance)
    .add(new THREE.Vector3(...target));
}

export function calculateFitDistance({
  radius,
  fovDegrees = VIEWPORT_PROBE_CONFIG.cameraFov,
  aspect = 1,
  padding = 1.35,
}) {
  if (
    !isFiniteNumber(radius) ||
    radius <= 0 ||
    !isFiniteNumber(aspect) ||
    aspect <= 0 ||
    !isFiniteNumber(fovDegrees) ||
    fovDegrees <= 0 ||
    fovDegrees >= 180 ||
    !isFiniteNumber(padding) ||
    padding < 1
  ) {
    throw new RangeError('Invalid camera fitting parameters.');
  }

  const verticalFov = THREE.MathUtils.degToRad(fovDegrees);

  const horizontalFov = 2 * Math.atan(Math.tan(verticalFov / 2) * aspect);

  const limitingFov = Math.min(verticalFov, horizontalFov);

  return (radius * padding) / Math.sin(limitingFov / 2);
}

/* =========================================================
 * Camera controller
 * ======================================================= */

function ViewportCamera({
  cameraType,
  cameraView,
  cameraRevision,
  fitRevision,
  fixture,
  reducedMotion,
}) {
  const controlsRef = useRef(null);

  const camera = useThree((state) => state.camera);

  const size = useThree((state) => state.size);

  const invalidate = useThree((state) => state.invalidate);

  const target = useMemo(() => new THREE.Vector3(0, 0, 0), []);

  const aspect = size.width / Math.max(size.height, 1);

  const radius = Math.hypot(fixture.outerRadiusMm, fixture.bandWidthMm / 2);

  const fitDistance = calculateFitDistance({
    radius,
    aspect,
  });

  const initialPosition = useMemo(
    () =>
      getStandardCameraPosition(
        CAMERA_VIEWS.ISOMETRIC,
        VIEWPORT_PROBE_CONFIG.cameraDistance,
      ).toArray(),
    [],
  );

  const orthographicHeight = VIEWPORT_PROBE_CONFIG.orthographicViewHeightMm;

  useEffect(() => {
    camera.up.set(...CANONICAL_UP);

    const position = getStandardCameraPosition(
      cameraView,
      Math.max(fitDistance, VIEWPORT_PROBE_CONFIG.cameraDistance),
    );

    // Top and bottom views are aligned with Z.
    // A tiny offset prevents OrbitControls singularities.
    if (cameraView === CAMERA_VIEWS.TOP || cameraView === CAMERA_VIEWS.BOTTOM) {
      position.y = -0.0001;
    }

    camera.position.copy(position);

    camera.lookAt(target);

    if (camera.isOrthographicCamera) {
      const availableHeight = camera.top - camera.bottom;

      const availableWidth = camera.right - camera.left;

      const requiredSize = radius * 2 * 1.35;

      camera.zoom = Math.min(availableHeight, availableWidth) / requiredSize;
    } else {
      camera.zoom = 1;
    }

    camera.updateProjectionMatrix();

    if (controlsRef.current) {
      controlsRef.current.target.copy(target);

      controlsRef.current.update();
    }

    invalidate();
  }, [
    camera,
    cameraType,
    cameraView,
    cameraRevision,
    fitRevision,
    fitDistance,
    radius,
    target,
    invalidate,
  ]);

  return (
    <>
      {cameraType === CAMERA_TYPES.PERSPECTIVE ? (
        <PerspectiveCamera
          makeDefault
          position={initialPosition}
          up={CANONICAL_UP}
          fov={VIEWPORT_PROBE_CONFIG.cameraFov}
          near={VIEWPORT_PROBE_CONFIG.cameraNear}
          far={VIEWPORT_PROBE_CONFIG.cameraFar}
        />
      ) : (
        <OrthographicCamera
          makeDefault
          manual
          position={initialPosition}
          up={CANONICAL_UP}
          left={(-orthographicHeight * aspect) / 2}
          right={(orthographicHeight * aspect) / 2}
          top={orthographicHeight / 2}
          bottom={-orthographicHeight / 2}
          near={VIEWPORT_PROBE_CONFIG.cameraNear}
          far={VIEWPORT_PROBE_CONFIG.cameraFar}
        />
      )}

      <OrbitControls
        ref={controlsRef}
        makeDefault
        target={target}
        enableDamping={!reducedMotion}
        dampingFactor={VIEWPORT_PROBE_CONFIG.dampingFactor}
        enablePan={cameraConfig.controls?.enablePan ?? true}
        enableRotate={cameraConfig.controls?.enableRotate ?? true}
        enableZoom={cameraConfig.controls?.enableZoom ?? true}
        minDistance={VIEWPORT_PROBE_CONFIG.minimumCameraDistance}
        maxDistance={VIEWPORT_PROBE_CONFIG.maximumCameraDistance}
        minZoom={0.05}
        maxZoom={100}
        screenSpacePanning
        autoRotate={false}
        onChange={invalidate}
        mouseButtons={{
          LEFT: THREE.MOUSE.ROTATE,
          MIDDLE: THREE.MOUSE.DOLLY,
          RIGHT: THREE.MOUSE.PAN,
        }}
        touches={{
          ONE: THREE.TOUCH.ROTATE,
          TWO: THREE.TOUCH.DOLLY_PAN,
        }}
      />
    </>
  );
}

/* =========================================================
 * XY modelling grid
 * ======================================================= */

function ViewportGrid({
  visible,
  colors,
  size = VIEWPORT_PROBE_CONFIG.gridSizeMm,
  divisions = VIEWPORT_PROBE_CONFIG.gridDivisions,
}) {
  const majorDivisions = Math.max(1, Math.round(size / VIEWPORT_PROBE_CONFIG.gridMajorIntervalMm));

  if (!visible) {
    return null;
  }

  return (
    <group name="XYModellingGrid">
      <gridHelper
        args={[size, divisions, colors.gridMajor, colors.gridMinor]}
        rotation={[Math.PI / 2, 0, 0]}
        position={[0, 0, -0.002]}
      />

      <gridHelper
        args={[size, majorDivisions, colors.gridMajor, colors.gridMajor]}
        rotation={[Math.PI / 2, 0, 0]}
        position={[0, 0, -0.001]}
      />
    </group>
  );
}

/* =========================================================
 * XYZ coordinate axes
 * ======================================================= */

function CoordinateAxes({ visible, colors, length = 25 }) {
  if (!visible) {
    return null;
  }

  return (
    <group name="CanonicalCoordinateAxes">
      <Line
        points={[
          [-length, 0, 0],
          [length, 0, 0],
        ]}
        color={colors.axes.x}
        lineWidth={1.5}
      />

      <Line
        points={[
          [0, -length, 0],
          [0, length, 0],
        ]}
        color={colors.axes.y}
        lineWidth={1.5}
      />

      <Line
        points={[
          [0, 0, -length],
          [0, 0, length],
        ]}
        color={colors.axes.z}
        lineWidth={1.5}
      />

      <mesh position={[0, 0, 0]}>
        <sphereGeometry args={[0.16, 12, 12]} />

        <meshBasicMaterial color={colors.text} />
      </mesh>
    </group>
  );
}

/* =========================================================
 * Analytical preview object
 * ======================================================= */

function AnalyticalRing({ fixture, colors, selected, visible, displayMode, onSelect }) {
  const geometryRef = useRef(null);

  const [geometry, setGeometry] = useState(null);

  const invalidate = useThree((state) => state.invalidate);

  useEffect(() => {
    const resource = createAnalyticalRingGeometry(fixture);

    geometryRef.current = resource;

    setGeometry(resource);

    invalidate();

    return () => {
      if (geometryRef.current === resource) {
        geometryRef.current = null;
      }

      resource.dispose();
    };
  }, [fixture, invalidate]);

  const handleSelection = useCallback(
    (event) => {
      event.stopPropagation();

      onSelect?.({
        objectId: fixture.id,
        name: fixture.name,
        geometryType: 'triangle-mesh',
        authoritative: false,
        nativeGeometry: false,
      });
    },
    [fixture, onSelect],
  );

  if (!geometry || !visible) {
    return null;
  }

  return (
    <group name="AnalyticalPreviewObjects">
      <mesh
        name={fixture.name}
        onClick={handleSelection}
        userData={{
          objectId: fixture.id,
          nativeGeometry: false,
          authoritative: false,
        }}
      >
        <primitive object={geometry} attach="geometry" dispose={null} />

        <meshStandardMaterial
          color={selected ? colors.ringSelected : colors.ring}
          metalness={0.65}
          roughness={0.28}
          wireframe={displayMode === DISPLAY_MODES.WIREFRAME}
          emissive={selected ? colors.selection : '#000000'}
          emissiveIntensity={selected ? 0.12 : 0}
          side={THREE.FrontSide}
        />
      </mesh>

      {selected && <SelectionBounds fixture={fixture} color={colors.selection} />}
    </group>
  );
}

/* =========================================================
 * Selection bounding box
 * ======================================================= */

function SelectionBounds({ fixture, color }) {
  const radius = fixture.outerRadiusMm;
  const halfWidth = fixture.bandWidthMm / 2;

  const padding = 0.3;

  const minimum = [-radius - padding, -radius - padding, -halfWidth - padding];

  const maximum = [radius + padding, radius + padding, halfWidth + padding];

  const [minX, minY, minZ] = minimum;
  const [maxX, maxY, maxZ] = maximum;

  const corners = [
    [minX, minY, minZ],
    [maxX, minY, minZ],
    [maxX, maxY, minZ],
    [minX, maxY, minZ],
    [minX, minY, maxZ],
    [maxX, minY, maxZ],
    [maxX, maxY, maxZ],
    [minX, maxY, maxZ],
  ];

  const edges = [
    [0, 1],
    [1, 2],
    [2, 3],
    [3, 0],
    [4, 5],
    [5, 6],
    [6, 7],
    [7, 4],
    [0, 4],
    [1, 5],
    [2, 6],
    [3, 7],
  ];

  return (
    <group name="PreviewSelectionBounds">
      {edges.map(([start, end]) => (
        <Line
          key={`${start}-${end}`}
          points={[corners[start], corners[end]]}
          color={color}
          lineWidth={1}
          raycast={() => null}
        />
      ))}
    </group>
  );
}

/* =========================================================
 * Scene lighting
 * ======================================================= */

function ViewportLighting({ colors }) {
  return (
    <>
      <ambientLight color={colors.ambientLight} intensity={1.3} />

      <hemisphereLight color="#FFFFFF" groundColor="#64748B" intensity={1.2} />

      <directionalLight position={[20, -15, 30]} color={colors.keyLight} intensity={3} />

      <directionalLight position={[-20, 10, 15]} color={colors.fillLight} intensity={1.8} />

      <directionalLight position={[0, 15, -10]} color="#FFFFFF" intensity={0.7} />
    </>
  );
}

/* =========================================================
 * Renderer configuration
 * ======================================================= */

function RendererConfiguration({ background }) {
  const gl = useThree((state) => state.gl);

  const scene = useThree((state) => state.scene);

  const invalidate = useThree((state) => state.invalidate);

  useEffect(() => {
    const previousBackground = scene.background;

    scene.background = new THREE.Color(background);

    invalidate();

    return () => {
      scene.background = previousBackground;
    };
  }, [scene, background, invalidate]);

  useEffect(() => {
    const previousSettings = {
      outputColorSpace: gl.outputColorSpace,

      toneMapping: gl.toneMapping,

      toneMappingExposure: gl.toneMappingExposure,
    };

    gl.outputColorSpace = THREE.SRGBColorSpace;

    gl.toneMapping = THREE.ACESFilmicToneMapping;

    gl.toneMappingExposure = appConfig.rendering?.colorManagement?.exposure ?? 1;

    invalidate();

    return () => {
      gl.outputColorSpace = previousSettings.outputColorSpace;

      gl.toneMapping = previousSettings.toneMapping;

      gl.toneMappingExposure = previousSettings.toneMappingExposure;
    };
  }, [gl, invalidate]);

  return null;
}

/* =========================================================
 * WebGL context lifecycle
 * ======================================================= */

function WebGLContextLifecycle({ onContextLost, onContextRestored }) {
  const gl = useThree((state) => state.gl);

  const invalidate = useThree((state) => state.invalidate);

  useEffect(() => {
    const canvas = gl.domElement;

    function handleContextLost(event) {
      // Allow the browser to attempt context restoration.
      event.preventDefault();

      onContextLost?.();
    }

    function handleContextRestored() {
      onContextRestored?.();

      invalidate();
    }

    canvas.addEventListener('webglcontextlost', handleContextLost, false);

    canvas.addEventListener('webglcontextrestored', handleContextRestored, false);

    return () => {
      canvas.removeEventListener('webglcontextlost', handleContextLost, false);

      canvas.removeEventListener('webglcontextrestored', handleContextRestored, false);
    };
  }, [gl, invalidate, onContextLost, onContextRestored]);

  return null;
}

/* =========================================================
 * Viewport performance diagnostics
 *
 * In demand-render mode, FPS represents rendered frames
 * per sampling interval, not continuous GPU capacity.
 *
 * Continuous rendering is enabled only by an explicit
 * benchmark action.
 * ======================================================= */

function ViewportPerformanceMonitor({ enabled, onDiagnostics }) {
  const gl = useThree((state) => state.gl);

  const size = useThree((state) => state.size);

  const camera = useThree((state) => state.camera);

  const sampleRef = useRef({
    intervalFrames: 0,
    totalFrames: 0,
    startedAt: 0,
  });

  useFrame(() => {
    if (!enabled) {
      return;
    }

    sampleRef.current.intervalFrames += 1;
    sampleRef.current.totalFrames += 1;
  });

  useEffect(() => {
    if (!enabled) {
      return undefined;
    }

    sampleRef.current = {
      intervalFrames: 0,
      totalFrames: 0,
      startedAt: performance.now(),
    };

    function publishDiagnostics() {
      const currentTime = performance.now();

      const sample = sampleRef.current;

      const elapsedMs = Math.max(currentTime - sample.startedAt, 1);

      const frames = sample.intervalFrames;

      const fps = frames > 0 ? (frames * 1_000) / elapsedMs : 0;

      const frameTimeMs = frames > 0 ? elapsedMs / frames : null;

      const render = gl.info.render;
      const memory = gl.info.memory;

      onDiagnostics?.({
        fps,
        frameTimeMs,

        frameCount: sample.totalFrames,

        drawCalls: render.calls,

        triangles: render.triangles,

        points: render.points,

        lines: render.lines,

        geometries: memory.geometries,

        textures: memory.textures,

        programs: gl.info.programs?.length ?? 0,

        width: Math.round(size.width),

        height: Math.round(size.height),

        pixelRatio: gl.getPixelRatio(),

        cameraType: camera.isOrthographicCamera
          ? CAMERA_TYPES.ORTHOGRAPHIC
          : CAMERA_TYPES.PERSPECTIVE,

        contextLost: gl.getContext().isContextLost(),
      });

      sample.intervalFrames = 0;
      sample.startedAt = currentTime;
    }

    const interval = globalThis.setInterval(
      publishDiagnostics,
      VIEWPORT_PROBE_CONFIG.diagnosticsIntervalMs,
    );

    return () => {
      globalThis.clearInterval(interval);
    };
  }, [enabled, gl, camera, size.width, size.height, onDiagnostics]);

  return null;
}

/* =========================================================
 * Document visibility
 * ======================================================= */

function useDocumentVisibility() {
  const [visible, setVisible] = useState(
    () => typeof document === 'undefined' || document.visibilityState !== 'hidden',
  );

  useEffect(() => {
    if (typeof document === 'undefined') {
      return undefined;
    }

    function handleVisibilityChange() {
      setVisible(document.visibilityState !== 'hidden');
    }

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  return visible;
}

/* =========================================================
 * Viewport scene
 * ======================================================= */

function ViewportScene({
  fixture,
  colors,
  cameraType,
  cameraView,
  cameraRevision,
  fitRevision,
  gridVisible,
  axesVisible,
  ringVisible,
  gizmoVisible,
  displayMode,
  selectedObject,
  reducedMotion,
  diagnosticsEnabled,
  onSelect,
  onDiagnostics,
  onContextLost,
  onContextRestored,
}) {
  return (
    <>
      <RendererConfiguration background={colors.background} />

      <ViewportCamera
        cameraType={cameraType}
        cameraView={cameraView}
        cameraRevision={cameraRevision}
        fitRevision={fitRevision}
        fixture={fixture}
        reducedMotion={reducedMotion}
      />

      <ViewportLighting colors={colors} />

      <ViewportGrid visible={gridVisible} colors={colors} />

      <CoordinateAxes visible={axesVisible} colors={colors} />

      <AnalyticalRing
        fixture={fixture}
        colors={colors}
        visible={ringVisible}
        selected={selectedObject?.objectId === fixture.id}
        displayMode={displayMode}
        onSelect={onSelect}
      />

      {gizmoVisible && (
        <GizmoHelper
          alignment="bottom-right"
          margin={[70, 70]}
          renderPriority={2}
          turnRate={reducedMotion ? 1_000 : Math.PI * 2}
        >
          <GizmoViewport
            axisColors={[colors.axes.x, colors.axes.y, colors.axes.z]}
            labelColor="#FFFFFF"
            axisHeadScale={0.9}
            hideNegativeAxes={false}
          />
        </GizmoHelper>
      )}

      <WebGLContextLifecycle onContextLost={onContextLost} onContextRestored={onContextRestored} />

      <ViewportPerformanceMonitor enabled={diagnosticsEnabled} onDiagnostics={onDiagnostics} />
    </>
  );
}

/* =========================================================
 * Viewport error boundary
 * ======================================================= */

export class ViewportErrorBoundary extends Component {
  constructor(props) {
    super(props);

    this.state = {
      hasError: false,
    };
  }

  static getDerivedStateFromError() {
    return {
      hasError: true,
    };
  }

  componentDidCatch(error) {
    this.props.onError?.(error);
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback ?? null;
    }

    return this.props.children;
  }
}

/* =========================================================
 * Loading and error components
 * ======================================================= */

function ViewportLoading({ message = 'Initializing 3D viewport...' }) {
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
        minHeight: 240,
        p: 3,
      }}
    >
      <CircularProgress size={34} />

      <Typography variant="body2" color="text.secondary">
        {message}
      </Typography>
    </Stack>
  );
}

function ViewportUnavailable({ title = '3D viewport unavailable', message, onRetry }) {
  return (
    <Stack
      role="alert"
      alignItems="center"
      justifyContent="center"
      spacing={2}
      sx={{
        height: '100%',
        minHeight: 260,
        p: 3,
        textAlign: 'center',
      }}
    >
      <ErrorOutlineIcon
        color="warning"
        sx={{
          fontSize: 42,
        }}
      />

      <Typography variant="h6" fontWeight={600}>
        {title}
      </Typography>

      <Typography
        variant="body2"
        color="text.secondary"
        sx={{
          maxWidth: 420,
        }}
      >
        {message}
      </Typography>

      {onRetry && (
        <Button variant="outlined" startIcon={<RefreshIcon />} onClick={onRetry}>
          Retry viewport
        </Button>
      )}
    </Stack>
  );
}

/* =========================================================
 * Status chips
 * ======================================================= */

function KernelStatusChip({ status }) {
  const definitions = {
    [KERNEL_PROBE_STATUS.IDLE]: {
      label: 'Kernel idle',
      color: 'default',
    },

    [KERNEL_PROBE_STATUS.DISABLED]: {
      label: 'Kernel disabled',
      color: 'default',
    },

    [KERNEL_PROBE_STATUS.INITIALIZING]: {
      label: 'Worker initializing',
      color: 'info',
    },

    [KERNEL_PROBE_STATUS.TRANSPORT_READY]: {
      label: 'Worker ready · Preview only',
      color: 'warning',
    },

    [KERNEL_PROBE_STATUS.NATIVE_READY]: {
      label: 'Native capability reported',
      color: 'success',
    },

    [KERNEL_PROBE_STATUS.RESTORE_REQUIRED]: {
      label: 'Model restoration required',
      color: 'warning',
    },

    [KERNEL_PROBE_STATUS.FAILED]: {
      label: 'Kernel unavailable',
      color: 'error',
    },
  };

  const definition = definitions[status] ?? definitions[KERNEL_PROBE_STATUS.IDLE];

  return (
    <Chip
      size="small"
      variant="outlined"
      color={definition.color}
      label={definition.label}
      icon={<MemoryIcon />}
    />
  );
}

/* =========================================================
 * Toolbar button
 * ======================================================= */

function ViewportToolButton({ title, active = false, disabled = false, onClick, children }) {
  const theme = useTheme();

  return (
    <Tooltip title={title} arrow>
      <span>
        <IconButton
          size="small"
          aria-label={title}
          aria-pressed={active}
          disabled={disabled}
          onClick={onClick}
          sx={{
            width: 34,
            height: 34,
            borderRadius: 1,

            color: active ? 'primary.main' : 'text.secondary',

            backgroundColor: active ? alpha(theme.palette.primary.main, 0.12) : 'transparent',

            '&:hover': {
              backgroundColor: alpha(theme.palette.primary.main, 0.16),
            },
          }}
        >
          {children}
        </IconButton>
      </span>
    </Tooltip>
  );
}

/* =========================================================
 * Viewport toolbar
 * ======================================================= */

function ViewportToolbar({
  cameraType,
  cameraView,
  displayMode,
  gridVisible,
  axesVisible,
  ringVisible,
  benchmarkEnabled,
  diagnosticsVisible,
  disabled,
  reducedMotion,
  onCameraTypeChange,
  onCameraViewChange,
  onDisplayModeChange,
  onToggleGrid,
  onToggleAxes,
  onToggleRing,
  onToggleBenchmark,
  onToggleDiagnostics,
  onFit,
  onReset,
}) {
  return (
    <Stack
      spacing={1}
      sx={{
        p: 1,
        borderBottom: 1,
        borderColor: 'divider',
        backgroundColor: 'background.paper',
      }}
    >
      <Stack direction="row" alignItems="center" flexWrap="wrap" gap={0.75}>
        <ToggleButtonGroup
          exclusive
          size="small"
          value={cameraType}
          disabled={disabled}
          aria-label="Camera projection"
          onChange={(_, value) => {
            if (value) {
              onCameraTypeChange(value);
            }
          }}
        >
          <ToggleButton value={CAMERA_TYPES.PERSPECTIVE} aria-label="Perspective camera">
            Perspective
          </ToggleButton>

          <ToggleButton value={CAMERA_TYPES.ORTHOGRAPHIC} aria-label="Orthographic camera">
            Orthographic
          </ToggleButton>
        </ToggleButtonGroup>

        <Divider
          orientation="vertical"
          flexItem
          sx={{
            mx: 0.25,
            display: {
              xs: 'none',
              sm: 'block',
            },
          }}
        />

        <ToggleButtonGroup
          exclusive
          size="small"
          value={displayMode}
          disabled={disabled}
          aria-label="Geometry display mode"
          onChange={(_, value) => {
            if (value) {
              onDisplayModeChange(value);
            }
          }}
        >
          <ToggleButton value={DISPLAY_MODES.SHADED}>Shaded</ToggleButton>

          <ToggleButton value={DISPLAY_MODES.WIREFRAME}>Wireframe</ToggleButton>
        </ToggleButtonGroup>

        <Box sx={{ flexGrow: 1 }} />

        <ViewportToolButton
          title={gridVisible ? 'Hide XY grid' : 'Show XY grid'}
          active={gridVisible}
          disabled={disabled}
          onClick={onToggleGrid}
        >
          {gridVisible ? <GridOnIcon fontSize="small" /> : <GridOffIcon fontSize="small" />}
        </ViewportToolButton>

        <ViewportToolButton
          title="Toggle XYZ axes"
          active={axesVisible}
          disabled={disabled}
          onClick={onToggleAxes}
        >
          <ThreeDRotationIcon fontSize="small" />
        </ViewportToolButton>

        <ViewportToolButton
          title={ringVisible ? 'Hide preview ring' : 'Show preview ring'}
          active={ringVisible}
          disabled={disabled}
          onClick={onToggleRing}
        >
          {ringVisible ? (
            <VisibilityIcon fontSize="small" />
          ) : (
            <VisibilityOffIcon fontSize="small" />
          )}
        </ViewportToolButton>

        <ViewportToolButton title="Fit geometry (F)" disabled={disabled} onClick={onFit}>
          <CenterFocusStrongIcon fontSize="small" />
        </ViewportToolButton>

        <ViewportToolButton title="Reset viewport (R)" disabled={disabled} onClick={onReset}>
          <RestartAltIcon fontSize="small" />
        </ViewportToolButton>

        <ViewportToolButton
          title="Toggle performance benchmark"
          active={benchmarkEnabled}
          disabled={disabled || reducedMotion}
          onClick={onToggleBenchmark}
        >
          <SpeedIcon fontSize="small" />
        </ViewportToolButton>

        <ViewportToolButton
          title="Toggle diagnostics"
          active={diagnosticsVisible}
          onClick={onToggleDiagnostics}
        >
          <InfoOutlinedIcon fontSize="small" />
        </ViewportToolButton>
      </Stack>

      <Stack direction="row" alignItems="center" flexWrap="wrap" gap={0.5}>
        <Typography
          variant="caption"
          color="text.secondary"
          sx={{
            mr: 0.5,
          }}
        >
          Standard views
        </Typography>

        {Object.entries(STANDARD_VIEW_LABELS).map(([view, label]) => (
          <Button
            key={view}
            size="small"
            disabled={disabled}
            aria-pressed={cameraView === view}
            variant={cameraView === view ? 'contained' : 'text'}
            onClick={() => onCameraViewChange(view)}
            sx={{
              minWidth: 48,
              px: 1,
              textTransform: 'none',
            }}
          >
            {label}
          </Button>
        ))}
      </Stack>
    </Stack>
  );
}

/* =========================================================
 * Diagnostic metric
 * ======================================================= */

function DiagnosticMetric({ label, value, unit, color = 'text.primary' }) {
  return (
    <Box
      sx={{
        minWidth: 0,
        p: 1.25,
        border: 1,
        borderColor: 'divider',
        borderRadius: 1.5,
      }}
    >
      <Typography variant="caption" color="text.secondary" display="block">
        {label}
      </Typography>

      <Stack
        direction="row"
        alignItems="baseline"
        spacing={0.5}
        sx={{
          mt: 0.5,
        }}
      >
        <Typography
          variant="h6"
          fontWeight={600}
          color={color}
          sx={{
            fontVariantNumeric: 'tabular-nums',
            overflowWrap: 'anywhere',
          }}
        >
          {value}
        </Typography>

        {unit && (
          <Typography variant="caption" color="text.secondary">
            {unit}
          </Typography>
        )}
      </Stack>
    </Box>
  );
}

/* =========================================================
 * Diagnostics panel
 * ======================================================= */

function ViewportDiagnostics({
  diagnostics,
  capabilities,
  benchmarkEnabled,
  kernel,
  visible,
  onToggle,
}) {
  return (
    <Box
      sx={{
        borderTop: 1,
        borderColor: 'divider',
        backgroundColor: 'background.paper',
      }}
    >
      <Button
        fullWidth
        color="inherit"
        aria-expanded={visible}
        onClick={onToggle}
        sx={{
          justifyContent: 'space-between',
          px: 2,
          py: 1.25,
          textTransform: 'none',
        }}
      >
        <Stack direction="row" alignItems="center" spacing={1}>
          <SpeedIcon fontSize="small" color="action" />

          <Typography variant="subtitle2" fontWeight={600}>
            Viewport Diagnostics
          </Typography>
        </Stack>

        {visible ? <ExpandLessIcon /> : <ExpandMoreIcon />}
      </Button>

      {visible && (
        <Stack
          spacing={2}
          sx={{
            px: 2,
            pb: 2,
          }}
        >
          <Alert severity="info" variant="outlined">
            {benchmarkEnabled
              ? 'Continuous rendering benchmark is active. Measurements are browser frame throughput, not isolated GPU execution timings.'
              : 'Demand rendering is active. Low or zero idle FPS is expected. Enable the benchmark to measure continuous rendering throughput.'}
          </Alert>

          <Box
            sx={{
              display: 'grid',

              gridTemplateColumns: {
                xs: 'repeat(2, minmax(0, 1fr))',
                sm: 'repeat(3, minmax(0, 1fr))',
                lg: 'repeat(6, minmax(0, 1fr))',
              },

              gap: 1,
            }}
          >
            <DiagnosticMetric
              label="Rendered FPS"
              value={formatNumber(diagnostics.fps, 1)}
              unit="fps"
            />

            <DiagnosticMetric
              label="Frame interval"
              value={formatNumber(diagnostics.frameTimeMs, 2)}
              unit="ms"
            />

            <DiagnosticMetric label="Draw calls" value={formatInteger(diagnostics.drawCalls)} />

            <DiagnosticMetric label="Triangles" value={formatInteger(diagnostics.triangles)} />

            <DiagnosticMetric label="Geometries" value={formatInteger(diagnostics.geometries)} />

            <DiagnosticMetric label="Textures" value={formatInteger(diagnostics.textures)} />

            <DiagnosticMetric label="Shader programs" value={formatInteger(diagnostics.programs)} />

            <DiagnosticMetric
              label="Rendered frames"
              value={formatInteger(diagnostics.frameCount)}
            />

            <DiagnosticMetric label="Pixel ratio" value={formatNumber(diagnostics.pixelRatio)} />

            <DiagnosticMetric
              label="Viewport width"
              value={formatInteger(diagnostics.width)}
              unit="px"
            />

            <DiagnosticMetric
              label="Viewport height"
              value={formatInteger(diagnostics.height)}
              unit="px"
            />

            <DiagnosticMetric
              label="Max texture size"
              value={formatInteger(capabilities?.maximumTextureSize)}
              unit="px"
            />
          </Box>

          <Divider />

          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: {
                xs: '1fr',
                md: 'repeat(2, minmax(0, 1fr))',
              },
              gap: 2,
            }}
          >
            <Stack spacing={0.75}>
              <Typography variant="subtitle2" fontWeight={600}>
                Graphics Environment
              </Typography>

              <Typography variant="body2" color="text.secondary">
                WebGL2: {capabilities?.supported ? 'Available' : 'Unavailable'}
              </Typography>

              <Typography
                variant="body2"
                color="text.secondary"
                sx={{
                  overflowWrap: 'anywhere',
                }}
              >
                Version: {capabilities?.version ?? '—'}
              </Typography>

              <Typography
                variant="body2"
                color="text.secondary"
                sx={{
                  overflowWrap: 'anywhere',
                }}
              >
                GLSL: {capabilities?.shadingLanguageVersion ?? '—'}
              </Typography>

              <Typography variant="body2" color="text.secondary">
                Context: {diagnostics.contextLost ? 'Lost' : 'Not reported lost'}
              </Typography>

              <Typography variant="caption" color="text.secondary">
                Resource counts are not GPU memory byte measurements.
              </Typography>
            </Stack>

            <Stack spacing={0.75}>
              <Typography variant="subtitle2" fontWeight={600}>
                CAD Kernel Environment
              </Typography>

              <Typography variant="body2" color="text.secondary">
                Engine: {kernel.engine}
              </Typography>

              <Typography variant="body2" color="text.secondary">
                Version: {kernel.engineVersion}
              </Typography>

              <Typography variant="body2" color="text.secondary">
                Worker generation: {kernel.workerGeneration ?? '—'}
              </Typography>

              <Typography variant="body2" color="text.secondary">
                Transport ready: {kernel.transportReady ? 'Yes' : 'No'}
              </Typography>

              <Typography variant="body2" color="text.secondary">
                Native readiness reported: {kernel.nativeReady ? 'Yes' : 'No'}
              </Typography>

              <Typography variant="body2" color="text.secondary">
                Supported commands: {kernel.supportedCommands.length}
              </Typography>
            </Stack>
          </Box>
        </Stack>
      )}
    </Box>
  );
}

/* =========================================================
 * Property row
 * ======================================================= */

function PropertyRow({ label, value }) {
  return (
    <Stack
      direction="row"
      justifyContent="space-between"
      alignItems="baseline"
      spacing={2}
      sx={{
        py: 0.65,
      }}
    >
      <Typography variant="body2" color="text.secondary">
        {label}
      </Typography>

      <Typography
        variant="body2"
        fontWeight={500}
        textAlign="right"
        sx={{
          fontVariantNumeric: 'tabular-nums',
          overflowWrap: 'anywhere',
        }}
      >
        {value}
      </Typography>
    </Stack>
  );
}

/* =========================================================
 * Analytical fixture properties
 * ======================================================= */

function RingPropertiesPanel({ fixture, selected, visible, onSelect }) {
  return (
    <Stack
      spacing={1.5}
      sx={{
        p: 2,
        minWidth: 0,
      }}
    >
      <Typography variant="subtitle2" fontWeight={600}>
        Preview Object
      </Typography>

      <Button
        fullWidth
        variant={selected ? 'contained' : 'outlined'}
        disabled={!visible}
        aria-pressed={selected}
        startIcon={<ViewInArIcon />}
        onClick={onSelect}
        sx={{
          justifyContent: 'flex-start',
          textTransform: 'none',
          textAlign: 'left',
        }}
      >
        {fixture.name}
      </Button>

      <Chip
        size="small"
        label="Analytical preview mesh"
        variant="outlined"
        color="warning"
        sx={{
          alignSelf: 'flex-start',
        }}
      />

      <Divider />

      <Typography variant="subtitle2" fontWeight={600}>
        Ring Dimensions
      </Typography>

      <Box>
        <PropertyRow
          label="Inner diameter"
          value={`${formatNumber(fixture.innerDiameterMm, 3)} mm`}
        />

        <PropertyRow
          label="Outer diameter"
          value={`${formatNumber(fixture.outerDiameterMm, 3)} mm`}
        />

        <PropertyRow label="Inner radius" value={`${formatNumber(fixture.innerRadiusMm, 3)} mm`} />

        <PropertyRow
          label="Radial thickness"
          value={`${formatNumber(fixture.radialThicknessMm, 3)} mm`}
        />

        <PropertyRow label="Band width" value={`${formatNumber(fixture.bandWidthMm, 3)} mm`} />

        <PropertyRow
          label="Inner circumference"
          value={`${formatNumber(fixture.innerCircumferenceMm, 3)} mm`}
        />
      </Box>

      <Divider />

      <Typography variant="subtitle2" fontWeight={600}>
        Analytical Reference
      </Typography>

      <Box>
        <PropertyRow
          label="Annular area"
          value={`${formatNumber(fixture.crossSectionAreaMm2, 3)} mm²`}
        />

        <PropertyRow
          label="Reference volume"
          value={`${formatNumber(fixture.analyticalVolumeMm3, 3)} mm³`}
        />

        <PropertyRow
          label="Surface area"
          value={`${formatNumber(fixture.analyticalSurfaceAreaMm2, 3)} mm²`}
        />
      </Box>

      <Alert
        severity="warning"
        variant="outlined"
        icon={<InfoOutlinedIcon />}
        sx={{
          '& .MuiAlert-message': {
            minWidth: 0,
          },
        }}
      >
        Values are calculated from analytical formulas. They are not measurements of a verified
        native CAD solid.
      </Alert>

      <Divider />

      <Typography variant="subtitle2" fontWeight={600}>
        Geometry Classification
      </Typography>

      <Box>
        <PropertyRow label="Representation" value="Triangle mesh" />

        <PropertyRow label="Native B-rep" value="No" />

        <PropertyRow label="Authoritative" value="No" />

        <PropertyRow label="Production ready" value="No" />

        <PropertyRow label="Length unit" value="mm" />

        <PropertyRow label="Angle unit" value="rad" />

        <PropertyRow label="Up axis" value="Z" />

        <PropertyRow label="Sketch plane" value="XY" />
      </Box>
    </Stack>
  );
}

/* =========================================================
 * Viewport overlays
 * ======================================================= */

function ViewportOverlay({
  cameraType,
  cameraView,
  selectedObject,
  benchmarkEnabled,
  diagnostics,
  colors,
}) {
  const theme = useTheme();

  return (
    <>
      <Stack
        spacing={0.5}
        sx={{
          position: 'absolute',
          top: 12,
          left: 12,
          zIndex: 1,
          pointerEvents: 'none',
        }}
      >
        <Paper
          elevation={0}
          sx={{
            px: 1.25,
            py: 0.75,

            backgroundColor: alpha(theme.palette.background.paper, 0.92),

            border: 1,
            borderColor: 'divider',
          }}
        >
          <Typography variant="caption" fontWeight={600} display="block">
            {cameraType === CAMERA_TYPES.PERSPECTIVE ? 'Perspective' : 'Orthographic'}
            {' · '}
            {STANDARD_VIEW_LABELS[cameraView]}
          </Typography>

          <Typography variant="caption" color="text.secondary">
            Millimeters · Z-up · XY plane
          </Typography>
        </Paper>

        <Chip
          size="small"
          color="warning"
          label="Preview mesh — Not B-rep"
          sx={{
            alignSelf: 'flex-start',
          }}
        />
      </Stack>

      <Stack
        spacing={0.5}
        sx={{
          position: 'absolute',
          top: 12,
          right: 12,
          zIndex: 1,
          pointerEvents: 'none',
          alignItems: 'flex-end',
        }}
      >
        {benchmarkEnabled && (
          <Chip
            size="small"
            label={`${formatNumber(diagnostics.fps, 1)} FPS`}
            icon={<SpeedIcon />}
            sx={{
              backgroundColor: theme.palette.background.paper,
            }}
          />
        )}

        {selectedObject && (
          <Chip
            size="small"
            label="1 preview object selected"
            sx={{
              backgroundColor: theme.palette.background.paper,
            }}
          />
        )}
      </Stack>

      <Paper
        elevation={0}
        sx={{
          position: 'absolute',
          bottom: 12,
          left: 12,
          px: 1,
          py: 0.75,
          zIndex: 1,
          pointerEvents: 'none',

          backgroundColor: alpha(theme.palette.background.paper, 0.92),

          border: 1,
          borderColor: 'divider',
        }}
      >
        <Stack direction="row" alignItems="center" spacing={1.5}>
          {[
            ['X', colors.axes.x],
            ['Y', colors.axes.y],
            ['Z', colors.axes.z],
          ].map(([axis, color]) => (
            <Stack key={axis} direction="row" alignItems="center" spacing={0.5}>
              <Box
                sx={{
                  width: 12,
                  height: 3,
                  backgroundColor: color,
                  borderRadius: 1,
                }}
              />

              <Typography variant="caption" fontWeight={600}>
                {axis}
              </Typography>
            </Stack>
          ))}
        </Stack>
      </Paper>
    </>
  );
}

/* =========================================================
 * Viewport footer
 * ======================================================= */

function ViewportStatusBar({
  webglAvailable,
  contextLost,
  kernel,
  selectedObject,
  benchmarkEnabled,
}) {
  return (
    <Stack
      direction="row"
      alignItems="center"
      justifyContent="space-between"
      flexWrap="wrap"
      gap={1}
      sx={{
        px: 1.5,
        py: 0.75,
        minHeight: 34,
        borderTop: 1,
        borderColor: 'divider',
        backgroundColor: 'background.paper',
      }}
    >
      <Stack direction="row" alignItems="center" flexWrap="wrap" gap={1.5}>
        <Stack direction="row" alignItems="center" spacing={0.5}>
          {webglAvailable && !contextLost ? (
            <CheckCircleOutlineIcon
              color="success"
              sx={{
                fontSize: 15,
              }}
            />
          ) : (
            <ErrorOutlineIcon
              color="warning"
              sx={{
                fontSize: 15,
              }}
            />
          )}

          <Typography variant="caption" color="text.secondary">
            {contextLost
              ? 'Context lost'
              : webglAvailable
                ? 'WebGL2 available'
                : 'WebGL2 unavailable'}
          </Typography>
        </Stack>

        <Typography variant="caption" color="text.secondary">
          {kernel.nativeReady ? 'Native capability reported' : 'Preview-only geometry'}
        </Typography>

        <Typography variant="caption" color="text.secondary">
          Selected: {selectedObject ? 1 : 0}
        </Typography>
      </Stack>

      <Stack direction="row" alignItems="center" spacing={1.5}>
        <Typography variant="caption" color="text.secondary">
          {benchmarkEnabled ? 'Continuous rendering' : 'Demand rendering'}
        </Typography>

        <Typography variant="caption" color="text.secondary">
          mm / rad
        </Typography>

        <Typography variant="caption" color="text.secondary">
          Z-up
        </Typography>
      </Stack>
    </Stack>
  );
}

/* =========================================================
 * Main ViewportProbe component
 * ======================================================= */

export function ViewportProbe({
  height = VIEWPORT_PROBE_CONFIG.defaultHeight,

  dimensions = DEFAULT_RING_DIMENSIONS,

  initialCameraType = VIEWPORT_PROBE_CONFIG.defaultCamera,

  initialCameraView = VIEWPORT_PROBE_CONFIG.defaultView,

  enableKernel = true,

  enableDiagnostics = true,

  showProperties = true,

  showToolbar = true,

  showHeader = true,

  showGizmo = true,

  kernelClientFactory = createKernelClient,

  kernelScope = DEFAULT_PROBE_SCOPE,

  onSelectionChange,

  onViewportError,

  onDiagnosticsChange,

  sx,
}) {
  const theme = useTheme();

  const colors = useViewportColors();

  const reducedMotion = useViewportReducedMotion();

  const documentVisible = useDocumentVisibility();

  const webgl = useWebGL2Support();

  const kernel = useViewportKernel({
    enabled: enableKernel,
    clientFactory: kernelClientFactory,
    scope: kernelScope,
  });

  const { innerDiameterMm, radialThicknessMm, bandWidthMm } = dimensions;

  const fixture = useMemo(
    () =>
      createAnalyticalRingFixture({
        innerDiameterMm,
        radialThicknessMm,
        bandWidthMm,
      }),
    [innerDiameterMm, radialThicknessMm, bandWidthMm],
  );

  const [cameraType, setCameraType] = useState(() => normalizeCameraType(initialCameraType));

  const [cameraView, setCameraView] = useState(() => normalizeCameraView(initialCameraView));

  const [cameraRevision, setCameraRevision] = useState(0);

  const [fitRevision, setFitRevision] = useState(0);

  const [canvasRevision, setCanvasRevision] = useState(0);

  const [displayMode, setDisplayMode] = useState(DISPLAY_MODES.SHADED);

  const [gridVisible, setGridVisible] = useState(VIEWPORT_PROBE_CONFIG.gridVisible);

  const [axesVisible, setAxesVisible] = useState(VIEWPORT_PROBE_CONFIG.axesVisible);

  const [ringVisible, setRingVisible] = useState(true);

  const [selectedObject, setSelectedObject] = useState(null);

  const [contextLost, setContextLost] = useState(false);

  const [renderError, setRenderError] = useState(false);

  const [benchmarkEnabled, setBenchmarkEnabled] = useState(false);

  const [diagnosticsVisible, setDiagnosticsVisible] = useState(enableDiagnostics);

  const [diagnostics, setDiagnostics] = useState(EMPTY_DIAGNOSTICS);

  const activeBenchmark =
    benchmarkEnabled && !reducedMotion && documentVisible && !contextLost && !renderError;

  const webglAvailable = webgl.status === VIEWPORT_STATUS.AVAILABLE;

  const viewportDisabled = !webglAvailable || contextLost || renderError;

  const viewportHeight =
    typeof height === 'number' ? Math.max(height, VIEWPORT_PROBE_CONFIG.minimumHeight) : height;

  const handleSelection = useCallback(
    (object) => {
      setSelectedObject(object);

      onSelectionChange?.(object);
    },
    [onSelectionChange],
  );

  const clearSelection = useCallback(() => {
    handleSelection(null);
  }, [handleSelection]);

  const selectPreviewRing = useCallback(() => {
    if (!ringVisible) {
      return;
    }

    handleSelection({
      objectId: fixture.id,
      name: fixture.name,
      geometryType: 'triangle-mesh',
      nativeGeometry: false,
      authoritative: false,
    });
  }, [fixture, ringVisible, handleSelection]);

  const handleCameraTypeChange = useCallback((value) => {
    setCameraType(normalizeCameraType(value));

    setCameraRevision((previous) => previous + 1);
  }, []);

  const handleCameraViewChange = useCallback((value) => {
    setCameraView(normalizeCameraView(value));

    setCameraRevision((previous) => previous + 1);
  }, []);

  const handleFit = useCallback(() => {
    setFitRevision((previous) => previous + 1);
  }, []);

  const handleReset = useCallback(() => {
    setCameraType(VIEWPORT_PROBE_CONFIG.defaultCamera);

    setCameraView(CAMERA_VIEWS.ISOMETRIC);

    setDisplayMode(DISPLAY_MODES.SHADED);

    setGridVisible(VIEWPORT_PROBE_CONFIG.gridVisible);

    setAxesVisible(VIEWPORT_PROBE_CONFIG.axesVisible);

    setRingVisible(true);
    setBenchmarkEnabled(false);

    clearSelection();

    setCameraRevision((previous) => previous + 1);

    setFitRevision((previous) => previous + 1);
  }, [clearSelection]);

  const handleToggleGrid = useCallback(() => {
    setGridVisible((previous) => !previous);
  }, []);

  const handleToggleAxes = useCallback(() => {
    setAxesVisible((previous) => !previous);
  }, []);

  const handleToggleRing = useCallback(() => {
    if (ringVisible) {
      clearSelection();
    }

    setRingVisible((previous) => !previous);
  }, [ringVisible, clearSelection]);

  const handleToggleBenchmark = useCallback(() => {
    if (reducedMotion) {
      return;
    }

    setBenchmarkEnabled((previous) => !previous);
  }, [reducedMotion]);

  const handleToggleDiagnostics = useCallback(() => {
    setDiagnosticsVisible((previous) => !previous);
  }, []);

  const handleDiagnostics = useCallback(
    (nextDiagnostics) => {
      setDiagnostics(nextDiagnostics);

      onDiagnosticsChange?.(nextDiagnostics);
    },
    [onDiagnosticsChange],
  );

  const handleContextLost = useCallback(() => {
    setContextLost(true);
    setBenchmarkEnabled(false);

    setDiagnostics((previous) => ({
      ...previous,
      contextLost: true,
    }));
  }, []);

  const handleContextRestored = useCallback(() => {
    setContextLost(false);

    setDiagnostics({
      ...EMPTY_DIAGNOSTICS,
      contextLost: false,
    });

    // Recreate the preview renderer and its resources.
    // This does not restore any native CAD model.
    setCanvasRevision((previous) => previous + 1);
  }, []);

  const handleRenderError = useCallback(
    (error) => {
      setRenderError(true);
      setBenchmarkEnabled(false);

      onViewportError?.({
        code: 'VIEWPORT_RENDER_ERROR',
        message: normalizeErrorMessage(error),
      });
    },
    [onViewportError],
  );

  const handleRetryViewport = useCallback(() => {
    setContextLost(false);
    setRenderError(false);
    setBenchmarkEnabled(false);

    setDiagnostics(EMPTY_DIAGNOSTICS);

    setCanvasRevision((previous) => previous + 1);

    webgl.retry();
  }, [webgl.retry]);

  useEffect(() => {
    if (reducedMotion) {
      setBenchmarkEnabled(false);
    }
  }, [reducedMotion]);

  const handleKeyboard = useCallback(
    (event) => {
      if (
        event.target !== event.currentTarget ||
        event.ctrlKey ||
        event.metaKey ||
        event.altKey ||
        event.repeat
      ) {
        return;
      }

      const key = event.key.toLowerCase();

      if (key === 'escape') {
        event.preventDefault();

        clearSelection();

        return;
      }

      if (viewportDisabled) {
        return;
      }

      switch (key) {
        case 'f':
          event.preventDefault();
          handleFit();
          break;

        case 'r':
          event.preventDefault();
          handleReset();
          break;

        case 'g':
          event.preventDefault();
          handleToggleGrid();
          break;

        case '1':
          event.preventDefault();
          handleCameraViewChange(CAMERA_VIEWS.FRONT);
          break;

        case '2':
          event.preventDefault();
          handleCameraViewChange(CAMERA_VIEWS.TOP);
          break;

        case '3':
          event.preventDefault();
          handleCameraViewChange(CAMERA_VIEWS.RIGHT);
          break;

        case '4':
          event.preventDefault();
          handleCameraViewChange(CAMERA_VIEWS.ISOMETRIC);
          break;

        default:
          break;
      }
    },
    [
      viewportDisabled,
      clearSelection,
      handleFit,
      handleReset,
      handleToggleGrid,
      handleCameraViewChange,
    ],
  );

  const customSx = Array.isArray(sx) ? sx : sx ? [sx] : [];

  return (
    <Paper
      variant="outlined"
      component="section"
      aria-label="JewelCAD Studio viewport feasibility probe"
      sx={[
        {
          width: '100%',
          minWidth: 0,
          overflow: 'hidden',
          borderRadius: 2,
          backgroundColor: 'background.paper',
        },
        ...customSx,
      ]}
    >
      {showHeader && (
        <Stack
          direction={{
            xs: 'column',
            md: 'row',
          }}
          alignItems={{
            xs: 'flex-start',
            md: 'center',
          }}
          justifyContent="space-between"
          spacing={2}
          sx={{
            p: 2,
            borderBottom: 1,
            borderColor: 'divider',
          }}
        >
          <Stack direction="row" alignItems="center" spacing={1.5}>
            <Box
              sx={{
                width: 44,
                height: 44,
                flexShrink: 0,
                display: 'grid',
                placeItems: 'center',
                borderRadius: 2,

                color: 'primary.main',

                backgroundColor: alpha(theme.palette.primary.main, 0.12),
              }}
            >
              <ViewInArIcon />
            </Box>

            <Box>
              <Typography variant="h6" fontWeight={700}>
                CAD Viewport Probe
              </Typography>

              <Typography variant="body2" color="text.secondary">
                JewelCAD Studio · Phase 1 Feasibility
              </Typography>
            </Box>
          </Stack>

          <Stack direction="row" alignItems="center" flexWrap="wrap" gap={1}>
            <Chip
              size="small"
              variant="outlined"
              color={webglAvailable ? 'success' : 'default'}
              label={webglAvailable ? 'WebGL2' : 'WebGL2 pending'}
            />

            <KernelStatusChip status={kernel.status} />

            {kernel.status === KERNEL_PROBE_STATUS.FAILED && (
              <Button
                size="small"
                variant="outlined"
                startIcon={<RefreshIcon />}
                onClick={kernel.retry}
              >
                Retry kernel
              </Button>
            )}
          </Stack>
        </Stack>
      )}

      <Alert
        severity="info"
        variant="standard"
        icon={<InfoOutlinedIcon />}
        sx={{
          borderRadius: 0,
        }}
      >
        <AlertTitle>Analytical visualization only</AlertTitle>
        This viewport renders a reference ring mesh. Native B-rep modelling, Boolean operations,
        manufacturing validation and production export are not verified by this preview.
      </Alert>

      {kernel.error && (
        <Alert
          severity="warning"
          sx={{
            borderRadius: 0,
          }}
          action={
            <Button color="inherit" size="small" onClick={kernel.retry}>
              Retry
            </Button>
          }
        >
          {kernel.error} The analytical preview can continue without native CAD functionality.
        </Alert>
      )}

      {showToolbar && (
        <ViewportToolbar
          cameraType={cameraType}
          cameraView={cameraView}
          displayMode={displayMode}
          gridVisible={gridVisible}
          axesVisible={axesVisible}
          ringVisible={ringVisible}
          benchmarkEnabled={activeBenchmark}
          diagnosticsVisible={diagnosticsVisible}
          disabled={viewportDisabled}
          reducedMotion={reducedMotion}
          onCameraTypeChange={handleCameraTypeChange}
          onCameraViewChange={handleCameraViewChange}
          onDisplayModeChange={setDisplayMode}
          onToggleGrid={handleToggleGrid}
          onToggleAxes={handleToggleAxes}
          onToggleRing={handleToggleRing}
          onToggleBenchmark={handleToggleBenchmark}
          onToggleDiagnostics={handleToggleDiagnostics}
          onFit={handleFit}
          onReset={handleReset}
        />
      )}

      <Box
        sx={{
          display: 'grid',

          gridTemplateColumns: {
            xs: 'minmax(0, 1fr)',

            lg: showProperties ? 'minmax(0, 1fr) 300px' : 'minmax(0, 1fr)',
          },

          minWidth: 0,
        }}
      >
        <Box
          role="region"
          tabIndex={0}
          aria-label="Interactive CAD preview. F to fit, R to reset, G to toggle grid, Escape to clear selection."
          onKeyDown={handleKeyboard}
          sx={{
            position: 'relative',
            width: '100%',
            minWidth: 0,

            height: {
              xs: 400,
              sm: viewportHeight,
            },

            minHeight: VIEWPORT_PROBE_CONFIG.minimumHeight,

            backgroundColor: colors.background,

            overflow: 'hidden',

            '&:focus-visible': {
              outline: `2px solid ${theme.palette.primary.main}`,
              outlineOffset: -2,
            },
          }}
        >
          {webgl.status === VIEWPORT_STATUS.CHECKING && (
            <ViewportLoading message="Checking WebGL2 support..." />
          )}

          {webgl.status === VIEWPORT_STATUS.UNAVAILABLE && (
            <ViewportUnavailable
              title="WebGL2 unavailable"
              message={
                webgl.capabilities?.reason ??
                'A compatible browser and graphics context are required.'
              }
              onRetry={handleRetryViewport}
            />
          )}

          {webglAvailable && (
            <ViewportErrorBoundary
              key={canvasRevision}
              onError={handleRenderError}
              fallback={
                <ViewportUnavailable
                  title="Viewport rendering failed"
                  message="The graphics renderer could not initialize or encountered an unexpected error."
                  onRetry={handleRetryViewport}
                />
              }
            >
              <Canvas
                key={canvasRevision}

                frameloop={
                  contextLost || !documentVisible ? 'never' : activeBenchmark ? 'always' : 'demand'
                }

                dpr={[VIEWPORT_PROBE_CONFIG.minimumDpr, VIEWPORT_PROBE_CONFIG.maximumDpr]}

                gl={{
                  antialias: VIEWPORT_PROBE_CONFIG.antialias,

                  alpha: false,

                  depth: true,

                  stencil: false,

                  preserveDrawingBuffer: false,

                  powerPreference: webglConfig.renderer?.powerPreference ?? 'high-performance',

                  failIfMajorPerformanceCaveat: false,
                }}

                camera={{
                  position: [35, -35, 35],

                  up: CANONICAL_UP,

                  fov: VIEWPORT_PROBE_CONFIG.cameraFov,

                  near: VIEWPORT_PROBE_CONFIG.cameraNear,

                  far: VIEWPORT_PROBE_CONFIG.cameraFar,
                }}

                onPointerMissed={clearSelection}

                fallback={
                  <ViewportUnavailable
                    message="The browser could not create the graphics renderer."
                    onRetry={handleRetryViewport}
                  />
                }

                style={{
                  width: '100%',
                  height: '100%',
                  display: 'block',
                  touchAction: 'none',
                }}
              >
                <Suspense fallback={null}>
                  <ViewportScene
                    fixture={fixture}
                    colors={colors}
                    cameraType={cameraType}
                    cameraView={cameraView}
                    cameraRevision={cameraRevision}
                    fitRevision={fitRevision}
                    gridVisible={gridVisible}
                    axesVisible={axesVisible}
                    ringVisible={ringVisible}
                    gizmoVisible={showGizmo}
                    displayMode={displayMode}
                    selectedObject={selectedObject}
                    reducedMotion={reducedMotion}
                    diagnosticsEnabled={enableDiagnostics || activeBenchmark}
                    onSelect={handleSelection}
                    onDiagnostics={handleDiagnostics}
                    onContextLost={handleContextLost}
                    onContextRestored={handleContextRestored}
                  />
                </Suspense>
              </Canvas>

              {!contextLost && !renderError && (
                <ViewportOverlay
                  cameraType={cameraType}
                  cameraView={cameraView}
                  selectedObject={selectedObject}
                  benchmarkEnabled={activeBenchmark}
                  diagnostics={diagnostics}
                  colors={colors}
                />
              )}
            </ViewportErrorBoundary>
          )}

          {contextLost && (
            <Box
              sx={{
                position: 'absolute',
                inset: 0,
                zIndex: 5,

                backgroundColor: alpha(theme.palette.background.paper, 0.96),
              }}
            >
              <ViewportUnavailable
                title="WebGL context lost"
                message="The graphics context was interrupted. Wait for automatic browser recovery or recreate the preview renderer."
                onRetry={handleRetryViewport}
              />
            </Box>
          )}
        </Box>

        {showProperties && (
          <Box
            component="aside"
            aria-label="Preview object properties"
            sx={{
              minWidth: 0,

              borderLeft: {
                xs: 0,
                lg: 1,
              },

              borderTop: {
                xs: 1,
                lg: 0,
              },

              borderColor: 'divider',

              maxHeight: {
                xs: 'none',
                lg: viewportHeight,
              },

              overflowY: 'auto',

              backgroundColor: 'background.paper',
            }}
          >
            <RingPropertiesPanel
              fixture={fixture}
              visible={ringVisible}
              selected={selectedObject?.objectId === fixture.id}
              onSelect={selectPreviewRing}
            />
          </Box>
        )}
      </Box>

      <ViewportStatusBar
        webglAvailable={webglAvailable}
        contextLost={contextLost}
        kernel={kernel}
        selectedObject={selectedObject}
        benchmarkEnabled={activeBenchmark}
      />

      {enableDiagnostics && (
        <ViewportDiagnostics
          diagnostics={diagnostics}
          capabilities={webgl.capabilities}
          benchmarkEnabled={activeBenchmark}
          kernel={kernel}
          visible={diagnosticsVisible}
          onToggle={handleToggleDiagnostics}
        />
      )}

      <Box
        sx={{
          px: 2,
          py: 1,
          borderTop: 1,
          borderColor: 'divider',
        }}
      >
        <Typography variant="caption" color="text.secondary">
          Mouse: drag to orbit, right-drag to pan, scroll to zoom. Touch: one finger to orbit, two
          fingers to zoom and pan. Keyboard: F fit, R reset, G grid, 1 front, 2 top, 3 right, 4
          isometric, Esc deselect.
        </Typography>
      </Box>
    </Paper>
  );
}

/* =========================================================
 * Isolated testing utilities
 * ======================================================= */

export function getAnalyticalRingFixture() {
  return createAnalyticalRingFixture(DEFAULT_RING_DIMENSIONS);
}

export function inspectPreviewGeometry(geometry) {
  if (!geometry?.isBufferGeometry) {
    throw new TypeError('A Three.js BufferGeometry is required.');
  }

  const position = geometry.getAttribute('position');

  const normal = geometry.getAttribute('normal');

  const index = geometry.getIndex();

  geometry.computeBoundingBox();

  const bounds = geometry.boundingBox;

  const size = bounds ? bounds.getSize(new THREE.Vector3()) : new THREE.Vector3();

  return {
    vertexCount: position?.count ?? 0,

    normalCount: normal?.count ?? 0,

    indexCount: index?.count ?? 0,

    triangleCount: (index?.count ?? 0) / 3,

    bounds: {
      widthMm: size.x,
      depthMm: size.y,
      heightMm: size.z,
    },

    geometryType: 'triangle-mesh',

    nativeGeometry: false,

    authoritative: false,
  };
}

export function createViewportProbeTestFixture(dimensions = DEFAULT_RING_DIMENSIONS) {
  const fixture = createAnalyticalRingFixture(dimensions);

  const geometry = createAnalyticalRingGeometry(fixture);

  return {
    fixture,
    geometry,

    inspect() {
      return inspectPreviewGeometry(geometry);
    },

    dispose() {
      geometry.dispose();
    },
  };
}

export function validateViewportConventions() {
  const errors = [];

  if (VIEWPORT_PROBE_CONFIG.canonicalLengthUnit !== 'mm') {
    errors.push('Canonical length unit must be mm.');
  }

  if (VIEWPORT_PROBE_CONFIG.canonicalAngleUnit !== 'rad') {
    errors.push('Canonical angle unit must be rad.');
  }

  if (
    appConfig.camera?.coordinateSystem?.upAxis &&
    appConfig.camera.coordinateSystem.upAxis !== 'Z'
  ) {
    errors.push('Application camera must use the Z-up coordinate system.');
  }

  if (appConfig.grid?.plane && appConfig.grid.plane !== 'XY') {
    errors.push('Application grid must use the XY sketch plane.');
  }

  if (appConfig.kernel?.geometryAuthority?.meshIsAuthoritative === true) {
    errors.push('Rendering meshes must not be authoritative CAD geometry.');
  }

  return {
    valid: errors.length === 0,

    errors,

    conventions: {
      lengthUnit: 'mm',
      angleUnit: 'rad',
      upAxis: 'Z',
      sketchPlane: 'XY',
      handedness: 'right',
    },

    constantsVersion: cadConstants.CAD_CONSTANTS_VERSION ?? null,

    nativeFeasibilityVerified: false,
  };
}

/* =========================================================
 * Public viewport service
 * ======================================================= */

export const viewportProbeService = Object.freeze({
  version: VIEWPORT_PROBE_VERSION,

  config: VIEWPORT_PROBE_CONFIG,

  detectWebGL2Support,

  createAnalyticalRingFixture,

  createAnalyticalRingGeometry,

  getAnalyticalRingFixture,

  getStandardCameraPosition,

  calculateFitDistance,

  inspectPreviewGeometry,

  normalizeKernelProbeSnapshot,

  validateViewportConventions,

  createTestFixture: createViewportProbeTestFixture,
});

export default ViewportProbe;

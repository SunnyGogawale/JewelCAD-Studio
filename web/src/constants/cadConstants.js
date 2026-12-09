import {
  kernelConfig,
  wasmConfig,
  workerConfig,
  tessellationConfig,
  webglConfig,
  cameraConfig,
  gridConfig,
  workspaceConfig,
  manufacturingConfig,
  jewelleryConfig,
  geometryCacheConfig,
} from '../config/appConfig.js';

import {
  CANONICAL_UNITS,
  DISPLAY_UNITS,
  GEOMETRY_TOLERANCES,
  MEASUREMENT_PRECISION,
  CONVERSION_CONSTANTS,
  degreesToRadians,
  isFiniteNumber,
  isValidPoint3D,
  isValidGeometryDimension,
} from './units.js';

// ============================================================
// JEWELCAD STUDIO
// Phase 1 - Step 1.3.4
// Centralized CAD Constants
// ============================================================

// ============================================================
// 01. IMMUTABILITY UTILITY
// ============================================================

function deepFreeze(value) {
  if (value === null || typeof value !== 'object' || Object.isFrozen(value)) {
    return value;
  }

  for (const nestedValue of Object.values(value)) {
    deepFreeze(nestedValue);
  }

  return Object.freeze(value);
}

// ============================================================
// 02. CONFIGURATION ACCESS UTILITIES
// ============================================================

function readConfig(source, paths, fallback) {
  for (const path of paths) {
    let value = source;

    for (const key of path.split('.')) {
      if (value === null || typeof value !== 'object' || !Object.hasOwn(value, key)) {
        value = undefined;
        break;
      }

      value = value[key];
    }

    if (value !== undefined && value !== null) {
      return value;
    }
  }

  return fallback;
}

function readNumber(source, paths, fallback) {
  const value = readConfig(source, paths, fallback);

  if (!isFiniteNumber(value)) {
    throw new TypeError(`Invalid CAD configuration: ${paths[0]}`);
  }

  return value;
}

function readPositiveNumber(source, paths, fallback) {
  const value = readNumber(source, paths, fallback);

  if (value <= 0) {
    throw new RangeError(`CAD configuration must be positive: ${paths[0]}`);
  }

  return value;
}

function readBoolean(source, paths, fallback) {
  const value = readConfig(source, paths, fallback);

  if (typeof value !== 'boolean') {
    throw new TypeError(`Invalid CAD boolean configuration: ${paths[0]}`);
  }

  return value;
}

// ============================================================
// 03. CAD ENGINE TYPES
// ============================================================

export const CAD_ENGINE_TYPES = Object.freeze({
  OPENCASCADE: 'opencascade',

  THREE_JS: 'threejs',

  ANALYTICAL: 'analytical',

  EXTERNAL: 'external',
});

export const GEOMETRY_REPRESENTATIONS = Object.freeze({
  BREP: 'brep',

  TESSELLATED_MESH: 'tessellated_mesh',

  PARAMETRIC_FEATURE_GRAPH: 'parametric_feature_graph',

  SKETCH: 'sketch',

  POINT_CLOUD: 'point_cloud',

  REFERENCE_GEOMETRY: 'reference_geometry',
});

export const GEOMETRY_AUTHORITY = Object.freeze({
  EXACT_KERNEL: 'exact_kernel',

  ANALYTICAL: 'analytical',

  PREVIEW_ONLY: 'preview_only',

  IMPORTED_UNVERIFIED: 'imported_unverified',

  UNKNOWN: 'unknown',
});

// ============================================================
// 04. CAD OBJECT TYPES
// ============================================================

export const CAD_OBJECT_TYPES = Object.freeze({
  SOLID: 'solid',

  SURFACE: 'surface',

  SHELL: 'shell',

  FACE: 'face',

  WIRE: 'wire',

  EDGE: 'edge',

  VERTEX: 'vertex',

  CURVE: 'curve',

  SKETCH: 'sketch',

  MESH: 'mesh',

  POINT: 'point',

  GROUP: 'group',

  COMPOUND: 'compound',

  ASSEMBLY: 'assembly',

  INSTANCE: 'instance',

  CONSTRUCTION_GEOMETRY: 'construction_geometry',

  REFERENCE_GEOMETRY: 'reference_geometry',

  REFERENCE_IMAGE: 'reference_image',

  GEMSTONE: 'gemstone',

  JEWELLERY_COMPONENT: 'jewellery_component',

  SETTING: 'setting',

  TEXT: 'text',

  DIMENSION: 'dimension',

  ANNOTATION: 'annotation',

  LIGHT: 'light',

  CAMERA: 'camera',

  SECTION_PLANE: 'section_plane',
});

// ============================================================
// 05. GEOMETRY TYPES
// ============================================================

export const GEOMETRY_TYPES = Object.freeze({
  POINT: 'point',

  LINE: 'line',

  POLYLINE: 'polyline',

  CIRCLE: 'circle',

  ARC: 'arc',

  ELLIPSE: 'ellipse',

  ELLIPTICAL_ARC: 'elliptical_arc',

  RECTANGLE: 'rectangle',

  ROUNDED_RECTANGLE: 'rounded_rectangle',

  POLYGON: 'polygon',

  SPLINE: 'spline',

  BSPLINE: 'bspline',

  NURBS: 'nurbs',

  BEZIER: 'bezier',

  HELIX: 'helix',

  PLANE: 'plane',

  BOX: 'box',

  SPHERE: 'sphere',

  CYLINDER: 'cylinder',

  CONE: 'cone',

  TORUS: 'torus',

  ELLIPSOID: 'ellipsoid',

  PRISM: 'prism',

  PYRAMID: 'pyramid',

  TUBE: 'tube',

  RING_BAND: 'ring_band',

  REVOLVED_SOLID: 'revolved_solid',

  EXTRUDED_SOLID: 'extruded_solid',

  SWEPT_SOLID: 'swept_solid',

  LOFTED_SOLID: 'lofted_solid',

  BOOLEAN_RESULT: 'boolean_result',

  OFFSET_SURFACE: 'offset_surface',

  FILLETED_SOLID: 'filleted_solid',

  CHAMFERED_SOLID: 'chamfered_solid',

  IMPORTED_BREP: 'imported_brep',

  IMPORTED_MESH: 'imported_mesh',

  CUSTOM: 'custom',
});

// ============================================================
// 06. TOPOLOGY TYPES
// ============================================================

export const TOPOLOGY_TYPES = Object.freeze({
  SHAPE: 'shape',

  COMPOUND: 'compound',

  COMPSOLID: 'compsolid',

  SOLID: 'solid',

  SHELL: 'shell',

  FACE: 'face',

  WIRE: 'wire',

  EDGE: 'edge',

  VERTEX: 'vertex',
});

export const TOPOLOGY_ORIENTATIONS = Object.freeze({
  FORWARD: 'forward',

  REVERSED: 'reversed',

  INTERNAL: 'internal',

  EXTERNAL: 'external',
});

export const TOPOLOGY_REFERENCE_STATUS = Object.freeze({
  RESOLVED: 'resolved',

  UNRESOLVED: 'unresolved',

  AMBIGUOUS: 'ambiguous',

  INVALID: 'invalid',

  MISSING: 'missing',
});

// ============================================================
// 07. CAD OBJECT STATUS
// ============================================================

export const CAD_OBJECT_STATUS = Object.freeze({
  DRAFT: 'draft',

  PENDING: 'pending',

  GENERATING: 'generating',

  VALID: 'valid',

  INVALID: 'invalid',

  WARNING: 'warning',

  SUPPRESSED: 'suppressed',

  FAILED: 'failed',

  STALE: 'stale',

  DELETED: 'deleted',
});

export const CAD_OBJECT_VISIBILITY = Object.freeze({
  VISIBLE: 'visible',

  HIDDEN: 'hidden',

  ISOLATED: 'isolated',

  GHOSTED: 'ghosted',
});

export const CAD_OBJECT_LOCK_STATUS = Object.freeze({
  LOCKED: 'locked',

  UNLOCKED: 'unlocked',
});

// ============================================================
// 08. JEWELLERY OBJECT CATEGORIES
// ============================================================

export const JEWELLERY_CATEGORIES = Object.freeze({
  RING: 'ring',

  EARRING: 'earring',

  PENDANT: 'pendant',

  NECKLACE: 'necklace',

  BRACELET: 'bracelet',

  BANGLE: 'bangle',

  CHAIN: 'chain',

  BROOCH: 'brooch',

  ANKLET: 'anklet',

  NOSE_PIN: 'nose_pin',

  CHARM: 'charm',

  CUFFLINK: 'cufflink',

  CUSTOM: 'custom',
});

export const JEWELLERY_COMPONENT_TYPES = Object.freeze({
  SHANK: 'shank',

  BAND: 'band',

  HEAD: 'head',

  SHOULDER: 'shoulder',

  GALLERY: 'gallery',

  BRIDGE: 'bridge',

  PRONG: 'prong',

  BEZEL: 'bezel',

  CHANNEL: 'channel',

  PAVE_BEAD: 'pave_bead',

  HALO: 'halo',

  BASKET: 'basket',

  GEMSTONE: 'gemstone',

  GEMSTONE_SEAT: 'gemstone_seat',

  BAIL: 'bail',

  CLASP: 'clasp',

  LINK: 'link',

  HINGE: 'hinge',

  POST: 'post',

  BACKING: 'backing',

  JUMP_RING: 'jump_ring',

  ENGRAVING: 'engraving',

  DECORATIVE_ELEMENT: 'decorative_element',
});

// ============================================================
// 09. RING TYPES
// ============================================================

export const RING_TYPES = Object.freeze({
  SOLITAIRE: 'solitaire',

  WEDDING_BAND: 'wedding_band',

  ENGAGEMENT: 'engagement',

  HALO: 'halo',

  DOUBLE_HALO: 'double_halo',

  ETERNITY: 'eternity',

  HALF_ETERNITY: 'half_eternity',

  THREE_STONE: 'three_stone',

  SIGNET: 'signet',

  SPLIT_SHANK: 'split_shank',

  BYPASS: 'bypass',

  COCKTAIL: 'cocktail',

  STACKABLE: 'stackable',

  CUSTOM: 'custom',
});

export const RING_PROFILE_TYPES = Object.freeze({
  RECTANGULAR: 'rectangular',

  ROUND: 'round',

  HALF_ROUND: 'half_round',

  OVAL: 'oval',

  D_SHAPE: 'd_shape',

  COMFORT_FIT: 'comfort_fit',

  KNIFE_EDGE: 'knife_edge',

  FLAT: 'flat',

  CONCAVE: 'concave',

  CONVEX: 'convex',

  CUSTOM: 'custom',
});

// ============================================================
// 10. GEMSTONE SHAPES
// ============================================================

export const GEMSTONE_SHAPES = Object.freeze({
  ROUND: 'round',

  OVAL: 'oval',

  PRINCESS: 'princess',

  CUSHION: 'cushion',

  EMERALD: 'emerald',

  ASSCHER: 'asscher',

  RADIANT: 'radiant',

  PEAR: 'pear',

  MARQUISE: 'marquise',

  HEART: 'heart',

  BAGUETTE: 'baguette',

  TRILLION: 'trillion',

  CABOCHON: 'cabochon',

  ROSE_CUT: 'rose_cut',

  CUSTOM: 'custom',
});

export const GEMSTONE_CUT_TYPES = Object.freeze({
  BRILLIANT: 'brilliant',

  STEP: 'step',

  MIXED: 'mixed',

  CABOCHON: 'cabochon',

  ROSE: 'rose',

  CUSTOM: 'custom',
});

// ============================================================
// 11. GEMSTONE SETTING TYPES
// ============================================================

export const SETTING_TYPES = Object.freeze({
  PRONG: 'prong',

  BEZEL: 'bezel',

  HALF_BEZEL: 'half_bezel',

  PAVE: 'pave',

  MICRO_PAVE: 'micro_pave',

  CHANNEL: 'channel',

  TENSION: 'tension',

  FLUSH: 'flush',

  BAR: 'bar',

  INVISIBLE: 'invisible',

  HALO: 'halo',

  CLUSTER: 'cluster',

  BASKET: 'basket',

  CUSTOM: 'custom',
});

export const PRONG_TYPES = Object.freeze({
  ROUND: 'round',

  CLAW: 'claw',

  DOUBLE_CLAW: 'double_claw',

  V_SHAPE: 'v_shape',

  FLAT: 'flat',

  SQUARE: 'square',

  TAB: 'tab',

  CUSTOM: 'custom',
});

export const PRONG_COUNT_PRESETS = Object.freeze([2, 3, 4, 5, 6, 8, 10, 12]);

// ============================================================
// 12. CAD TOOL CATEGORIES
// ============================================================

export const CAD_TOOL_CATEGORIES = Object.freeze({
  SELECTION: 'selection',

  NAVIGATION: 'navigation',

  SKETCH: 'sketch',

  PRIMITIVE: 'primitive',

  MODELLING: 'modelling',

  BOOLEAN: 'boolean',

  TRANSFORMATION: 'transformation',

  MODIFICATION: 'modification',

  PATTERN: 'pattern',

  CONSTRAINT: 'constraint',

  JEWELLERY: 'jewellery',

  MEASUREMENT: 'measurement',

  ANNOTATION: 'annotation',

  INSPECTION: 'inspection',

  RENDERING: 'rendering',
});

// ============================================================
// 13. CAD MODELLING TOOLS
// ============================================================

export const CAD_TOOLS = Object.freeze({
  // Selection

  SELECT: 'select',

  BOX_SELECT: 'box_select',

  LASSO_SELECT: 'lasso_select',

  SELECT_ALL: 'select_all',

  DESELECT_ALL: 'deselect_all',

  INVERT_SELECTION: 'invert_selection',

  // Navigation

  ORBIT: 'orbit',

  PAN: 'pan',

  ZOOM: 'zoom',

  ZOOM_EXTENTS: 'zoom_extents',

  ZOOM_SELECTION: 'zoom_selection',

  // Sketch

  CREATE_SKETCH: 'create_sketch',

  POINT: 'point',

  LINE: 'line',

  POLYLINE: 'polyline',

  CIRCLE: 'circle',

  ARC: 'arc',

  ELLIPSE: 'ellipse',

  RECTANGLE: 'rectangle',

  POLYGON: 'polygon',

  SPLINE: 'spline',

  BEZIER: 'bezier',

  HELIX: 'helix',

  // Primitive solids

  BOX: 'box',

  SPHERE: 'sphere',

  CYLINDER: 'cylinder',

  CONE: 'cone',

  TORUS: 'torus',

  TUBE: 'tube',

  // Solid modelling

  EXTRUDE: 'extrude',

  REVOLVE: 'revolve',

  SWEEP: 'sweep',

  LOFT: 'loft',

  THICKEN: 'thicken',

  SHELL: 'shell',

  OFFSET: 'offset',

  FILLET: 'fillet',

  CHAMFER: 'chamfer',

  DRAFT: 'draft',

  SPLIT: 'split',

  TRIM: 'trim',

  EXTEND: 'extend',

  JOIN: 'join',

  EXPLODE: 'explode',

  // Boolean modelling

  UNION: 'union',

  SUBTRACT: 'subtract',

  INTERSECT: 'intersect',

  // Transformation

  MOVE: 'move',

  ROTATE: 'rotate',

  SCALE: 'scale',

  MIRROR: 'mirror',

  DUPLICATE: 'duplicate',

  ALIGN: 'align',

  DISTRIBUTE: 'distribute',

  // Patterns

  LINEAR_ARRAY: 'linear_array',

  POLAR_ARRAY: 'polar_array',

  CURVE_ARRAY: 'curve_array',

  SURFACE_ARRAY: 'surface_array',

  // Object management

  GROUP: 'group',

  UNGROUP: 'ungroup',

  DELETE: 'delete',

  HIDE: 'hide',

  SHOW: 'show',

  ISOLATE: 'isolate',

  LOCK: 'lock',

  UNLOCK: 'unlock',

  // Jewellery modelling

  RING_BUILDER: 'ring_builder',

  GEMSTONE_BUILDER: 'gemstone_builder',

  SETTING_BUILDER: 'setting_builder',

  PRONG_BUILDER: 'prong_builder',

  BEZEL_BUILDER: 'bezel_builder',

  PAVE_BUILDER: 'pave_builder',

  CHANNEL_BUILDER: 'channel_builder',

  HALO_BUILDER: 'halo_builder',

  GEMSTONE_SEAT: 'gemstone_seat',

  ENGRAVE: 'engrave',

  EMBOSS: 'emboss',

  TEXT: 'text',

  // Measurement

  MEASURE_DISTANCE: 'measure_distance',

  MEASURE_ANGLE: 'measure_angle',

  MEASURE_RADIUS: 'measure_radius',

  MEASURE_DIAMETER: 'measure_diameter',

  MEASURE_AREA: 'measure_area',

  MEASURE_VOLUME: 'measure_volume',

  MEASURE_THICKNESS: 'measure_thickness',

  MEASURE_CLEARANCE: 'measure_clearance',

  MEASURE_WEIGHT: 'measure_weight',

  // Inspection

  SECTION_VIEW: 'section_view',

  INSPECT_TOPOLOGY: 'inspect_topology',

  VALIDATE_GEOMETRY: 'validate_geometry',

  VALIDATE_MANUFACTURING: 'validate_manufacturing',

  REPAIR_GEOMETRY: 'repair_geometry',
});

// ============================================================
// 14. TOOL INTERACTION STATES
// ============================================================

export const CAD_TOOL_STATES = Object.freeze({
  IDLE: 'idle',

  ACTIVE: 'active',

  WAITING_FOR_INPUT: 'waiting_for_input',

  WAITING_FOR_SELECTION: 'waiting_for_selection',

  PREVIEWING: 'previewing',

  EXECUTING: 'executing',

  COMPLETED: 'completed',

  CANCELLED: 'cancelled',

  FAILED: 'failed',
});

export const CAD_TOOL_INPUT_TYPES = Object.freeze({
  POINT: 'point',

  VECTOR: 'vector',

  NUMBER: 'number',

  LENGTH: 'length',

  ANGLE: 'angle',

  BOOLEAN: 'boolean',

  OBJECT: 'object',

  OBJECT_LIST: 'object_list',

  FACE: 'face',

  EDGE: 'edge',

  VERTEX: 'vertex',

  PLANE: 'plane',

  AXIS: 'axis',

  PROFILE: 'profile',

  PATH: 'path',

  TEXT: 'text',

  MATERIAL: 'material',

  GEMSTONE: 'gemstone',
});

// ============================================================
// 15. BOOLEAN OPERATIONS
// ============================================================

export const BOOLEAN_OPERATIONS = Object.freeze({
  UNION: 'union',

  SUBTRACT: 'subtract',

  INTERSECT: 'intersect',
});

export const BOOLEAN_KERNEL_OPERATIONS = Object.freeze({
  [BOOLEAN_OPERATIONS.UNION]: 'fuse',

  [BOOLEAN_OPERATIONS.SUBTRACT]: 'cut',

  [BOOLEAN_OPERATIONS.INTERSECT]: 'common',
});

export const BOOLEAN_RESULT_MODES = Object.freeze({
  REPLACE_INPUTS: 'replace_inputs',

  KEEP_INPUTS: 'keep_inputs',

  CREATE_NEW_OBJECT: 'create_new_object',
});

export const BOOLEAN_OPERAND_ROLES = Object.freeze({
  TARGET: 'target',

  TOOL: 'tool',
});

export const BOOLEAN_DEFAULT_OPTIONS = deepFreeze({
  resultMode: BOOLEAN_RESULT_MODES.REPLACE_INPUTS,

  preserveFeatureHistory: true,

  preserveLastValidGeometry: true,

  validateResult: true,

  requireCompatibleOperands: true,

  requireValidInputShapes: true,

  allowEmptyResult: false,

  fuzzyToleranceMm: GEOMETRY_TOLERANCES.GEOMETRY_MM,

  nonDestructive: true,
});

// ============================================================
// 16. TRANSFORMATION MODES
// ============================================================

export const TRANSFORMATION_MODES = Object.freeze({
  NONE: 'none',

  TRANSLATE: 'translate',

  ROTATE: 'rotate',

  SCALE: 'scale',

  MIRROR: 'mirror',

  ALIGN: 'align',
});

export const TRANSFORMATION_SPACES = Object.freeze({
  WORLD: 'world',

  LOCAL: 'local',

  WORKPLANE: 'workplane',

  CUSTOM: 'custom',
});

export const TRANSFORMATION_AXES = Object.freeze({
  X: 'x',

  Y: 'y',

  Z: 'z',

  XY: 'xy',

  XZ: 'xz',

  YZ: 'yz',

  XYZ: 'xyz',

  FREE: 'free',
});

export const TRANSFORMATION_PIVOT_TYPES = Object.freeze({
  OBJECT_ORIGIN: 'object_origin',

  OBJECT_CENTER: 'object_center',

  BOUNDING_BOX_CENTER: 'bounding_box_center',

  SELECTION_CENTER: 'selection_center',

  WORLD_ORIGIN: 'world_origin',

  CURSOR: 'cursor',

  CUSTOM: 'custom',
});

export const SCALE_MODES = Object.freeze({
  UNIFORM: 'uniform',

  NON_UNIFORM: 'non_uniform',
});

export const TRANSFORMATION_DEFAULTS = deepFreeze({
  position: {
    x: 0,
    y: 0,
    z: 0,
  },

  rotation: {
    x: 0,
    y: 0,
    z: 0,
  },

  quaternion: {
    x: 0,
    y: 0,
    z: 0,
    w: 1,
  },

  scale: {
    x: 1,
    y: 1,
    z: 1,
  },

  rotationOrder: 'XYZ',

  space: TRANSFORMATION_SPACES.WORLD,

  pivot: TRANSFORMATION_PIVOT_TYPES.OBJECT_ORIGIN,

  scaleMode: SCALE_MODES.UNIFORM,

  lengthUnit: CANONICAL_UNITS.LENGTH,

  angleUnit: CANONICAL_UNITS.ANGLE,
});

// ============================================================
// 17. ALIGNMENT AND DISTRIBUTION
// ============================================================

export const ALIGNMENT_MODES = Object.freeze({
  MINIMUM: 'minimum',

  CENTER: 'center',

  MAXIMUM: 'maximum',

  ORIGIN: 'origin',

  CUSTOM: 'custom',
});

export const DISTRIBUTION_MODES = Object.freeze({
  EQUAL_SPACING: 'equal_spacing',

  EQUAL_CENTER_DISTANCE: 'equal_center_distance',

  FIXED_DISTANCE: 'fixed_distance',
});

export const MIRROR_PLANES = Object.freeze({
  XY: 'xy',

  XZ: 'xz',

  YZ: 'yz',

  CUSTOM: 'custom',
});

// ============================================================
// 18. SELECTION MODES
// ============================================================

export const SELECTION_MODES = Object.freeze({
  OBJECT: 'object',

  SOLID: 'solid',

  SHELL: 'shell',

  FACE: 'face',

  EDGE: 'edge',

  VERTEX: 'vertex',

  CURVE: 'curve',

  SKETCH_ENTITY: 'sketch_entity',

  CONTROL_POINT: 'control_point',

  GEMSTONE: 'gemstone',

  FEATURE: 'feature',

  GROUP: 'group',
});

export const SELECTION_METHODS = Object.freeze({
  CLICK: 'click',

  BOX: 'box',

  LASSO: 'lasso',

  TREE: 'tree',

  PROGRAMMATIC: 'programmatic',
});

export const SELECTION_OPERATIONS = Object.freeze({
  REPLACE: 'replace',

  ADD: 'add',

  REMOVE: 'remove',

  TOGGLE: 'toggle',

  CLEAR: 'clear',

  INVERT: 'invert',
});

export const BOX_SELECTION_MODES = Object.freeze({
  WINDOW: 'window',

  CROSSING: 'crossing',
});

export const SELECTION_DEFAULTS = deepFreeze({
  mode: SELECTION_MODES.OBJECT,

  method: SELECTION_METHODS.CLICK,

  operation: SELECTION_OPERATIONS.REPLACE,

  enableMultiSelection: readBoolean(
    workspaceConfig,
    ['selection.enableMultiSelection', 'enableMultiSelection'],
    true,
  ),

  enableHighlight: readBoolean(
    workspaceConfig,
    ['selection.enableObjectHighlight', 'enableObjectHighlight'],
    true,
  ),

  enableOutline: readBoolean(
    workspaceConfig,
    ['selection.enableSelectionOutline', 'enableSelectionOutline'],
    true,
  ),

  allowHiddenObjects: false,

  allowLockedObjects: false,

  allowBackFaceSelection: false,

  boxSelectionMode: BOX_SELECTION_MODES.WINDOW,
});

// ============================================================
// 19. COORDINATE SYSTEMS
// ============================================================

export const COORDINATE_SYSTEMS = Object.freeze({
  WORLD: 'world',

  LOCAL: 'local',

  USER: 'user',

  WORKPLANE: 'workplane',

  SCREEN: 'screen',

  VIEW: 'view',
});

export const COORDINATE_SYSTEM_HANDEDNESS = Object.freeze({
  RIGHT_HANDED: 'right_handed',

  LEFT_HANDED: 'left_handed',
});

export const CAD_COORDINATE_SYSTEM = deepFreeze({
  handedness: COORDINATE_SYSTEM_HANDEDNESS.RIGHT_HANDED,

  upAxis: 'z',

  lengthUnit: CANONICAL_UNITS.LENGTH,

  angleUnit: CANONICAL_UNITS.ANGLE,

  origin: {
    x: 0,
    y: 0,
    z: 0,
  },

  axes: {
    x: {
      x: 1,
      y: 0,
      z: 0,
    },

    y: {
      x: 0,
      y: 1,
      z: 0,
    },

    z: {
      x: 0,
      y: 0,
      z: 1,
    },
  },
});

// ============================================================
// 20. CAD AND THREE.JS COORDINATE MAPPING
// ============================================================

// CAD: right-handed, Z-up.
// Three.js rendering convention: right-handed, Y-up.
// Apply the conversion once at the viewport boundary.

export const VIEWPORT_COORDINATE_SYSTEM = deepFreeze({
  handedness: COORDINATE_SYSTEM_HANDEDNESS.RIGHT_HANDED,

  upAxis: 'y',

  cadToViewportRotationXRad: -Math.PI / 2,

  viewportToCadRotationXRad: Math.PI / 2,

  lengthUnit: CANONICAL_UNITS.LENGTH,
});

export function cadPointToViewport(point) {
  if (!isValidPoint3D(point)) {
    throw new TypeError('Invalid CAD coordinate.');
  }

  return {
    x: point.x,

    y: point.z,

    z: -point.y,
  };
}

export function viewportPointToCad(point) {
  if (!isValidPoint3D(point)) {
    throw new TypeError('Invalid viewport coordinate.');
  }

  return {
    x: point.x,

    y: -point.z,

    z: point.y,
  };
}

// ============================================================
// 21. WORKPLANE TYPES
// ============================================================

export const WORKPLANE_TYPES = Object.freeze({
  XY: 'xy',

  XZ: 'xz',

  YZ: 'yz',

  FACE: 'face',

  OFFSET: 'offset',

  CUSTOM: 'custom',
});

export const WORKPLANE_PRESETS = deepFreeze({
  [WORKPLANE_TYPES.XY]: {
    id: 'xy',

    label: 'XY Plane',

    origin: { x: 0, y: 0, z: 0 },

    normal: { x: 0, y: 0, z: 1 },

    xAxis: { x: 1, y: 0, z: 0 },

    yAxis: { x: 0, y: 1, z: 0 },
  },

  [WORKPLANE_TYPES.XZ]: {
    id: 'xz',

    label: 'XZ Plane',

    origin: { x: 0, y: 0, z: 0 },

    normal: { x: 0, y: -1, z: 0 },

    xAxis: { x: 1, y: 0, z: 0 },

    yAxis: { x: 0, y: 0, z: 1 },
  },

  [WORKPLANE_TYPES.YZ]: {
    id: 'yz',

    label: 'YZ Plane',

    origin: { x: 0, y: 0, z: 0 },

    normal: { x: 1, y: 0, z: 0 },

    xAxis: { x: 0, y: 1, z: 0 },

    yAxis: { x: 0, y: 0, z: 1 },
  },
});

// ============================================================
// 22. SKETCH ENTITY TYPES
// ============================================================

export const SKETCH_ENTITY_TYPES = Object.freeze({
  POINT: 'point',

  LINE: 'line',

  POLYLINE: 'polyline',

  CIRCLE: 'circle',

  ARC: 'arc',

  ELLIPSE: 'ellipse',

  ELLIPTICAL_ARC: 'elliptical_arc',

  RECTANGLE: 'rectangle',

  ROUNDED_RECTANGLE: 'rounded_rectangle',

  POLYGON: 'polygon',

  SPLINE: 'spline',

  BSPLINE: 'bspline',

  BEZIER: 'bezier',

  CONSTRUCTION_LINE: 'construction_line',

  CENTERLINE: 'centerline',

  REFERENCE_POINT: 'reference_point',

  PROJECTED_EDGE: 'projected_edge',

  TEXT_OUTLINE: 'text_outline',
});

export const SKETCH_ENTITY_ROLES = Object.freeze({
  PROFILE: 'profile',

  CONSTRUCTION: 'construction',

  REFERENCE: 'reference',

  PROJECTED: 'projected',
});

export const SKETCH_STATUS = Object.freeze({
  EMPTY: 'empty',

  EDITING: 'editing',

  UNDER_CONSTRAINED: 'under_constrained',

  FULLY_CONSTRAINED: 'fully_constrained',

  OVER_CONSTRAINED: 'over_constrained',

  INCONSISTENT: 'inconsistent',

  INVALID: 'invalid',

  SOLVED: 'solved',
});

export const SKETCH_PROFILE_STATUS = Object.freeze({
  OPEN: 'open',

  CLOSED: 'closed',

  SELF_INTERSECTING: 'self_intersecting',

  DISCONNECTED: 'disconnected',

  DEGENERATE: 'degenerate',

  INVALID: 'invalid',

  VALID: 'valid',
});

// ============================================================
// 23. SKETCH CONSTRAINT TYPES
// ============================================================

export const GEOMETRIC_CONSTRAINT_TYPES = Object.freeze({
  COINCIDENT: 'coincident',

  POINT_ON_OBJECT: 'point_on_object',

  HORIZONTAL: 'horizontal',

  VERTICAL: 'vertical',

  PARALLEL: 'parallel',

  PERPENDICULAR: 'perpendicular',

  TANGENT: 'tangent',

  CONCENTRIC: 'concentric',

  EQUAL: 'equal',

  SYMMETRIC: 'symmetric',

  COLLINEAR: 'collinear',

  MIDPOINT: 'midpoint',

  FIXED: 'fixed',

  BLOCK: 'block',
});

export const DIMENSIONAL_CONSTRAINT_TYPES = Object.freeze({
  DISTANCE: 'distance',

  HORIZONTAL_DISTANCE: 'horizontal_distance',

  VERTICAL_DISTANCE: 'vertical_distance',

  LENGTH: 'length',

  ANGLE: 'angle',

  RADIUS: 'radius',

  DIAMETER: 'diameter',

  OFFSET: 'offset',

  COORDINATE_X: 'coordinate_x',

  COORDINATE_Y: 'coordinate_y',
});

export const CONSTRAINT_TYPES = Object.freeze({
  ...GEOMETRIC_CONSTRAINT_TYPES,

  ...DIMENSIONAL_CONSTRAINT_TYPES,
});

export const CONSTRAINT_CATEGORIES = Object.freeze({
  GEOMETRIC: 'geometric',

  DIMENSIONAL: 'dimensional',
});

export const CONSTRAINT_MODES = Object.freeze({
  DRIVING: 'driving',

  DRIVEN: 'driven',

  REFERENCE: 'reference',
});

export const CONSTRAINT_STATUS = Object.freeze({
  ACTIVE: 'active',

  SATISFIED: 'satisfied',

  UNSATISFIED: 'unsatisfied',

  REDUNDANT: 'redundant',

  CONFLICTING: 'conflicting',

  SUPPRESSED: 'suppressed',

  INVALID: 'invalid',
});

export const CONSTRAINT_SOLVER_STATUS = Object.freeze({
  IDLE: 'idle',

  SOLVING: 'solving',

  CONVERGED: 'converged',

  NOT_CONVERGED: 'not_converged',

  UNDER_CONSTRAINED: 'under_constrained',

  OVER_CONSTRAINED: 'over_constrained',

  INCONSISTENT: 'inconsistent',

  FAILED: 'failed',
});

// ============================================================
// 24. SKETCH DEFAULT CONFIGURATION
// ============================================================

export const SKETCH_DEFAULTS = deepFreeze({
  workplane: WORKPLANE_TYPES.XY,

  lengthUnit: CANONICAL_UNITS.LENGTH,

  angleUnit: CANONICAL_UNITS.ANGLE,

  enableAutoConstraints: true,

  enableConstructionGeometry: true,

  enableReferenceDimensions: true,

  enableProfileValidation: true,

  requireClosedProfileForSolidExtrusion: true,

  allowOpenProfileForSurface: true,

  allowSelfIntersectingSolidProfiles: false,

  pointMergeToleranceMm: GEOMETRY_TOLERANCES.POINT_MERGE_MM,

  curveJoinToleranceMm: GEOMETRY_TOLERANCES.CURVE_JOIN_MM,

  minimumEntityLengthMm: GEOMETRY_TOLERANCES.MIN_FEATURE_SIZE_MM,
});

// ============================================================
// 25. FEATURE GRAPH TYPES
// ============================================================

export const FEATURE_TYPES = Object.freeze({
  // Reference features

  ORIGIN: 'origin',

  DATUM_POINT: 'datum_point',

  DATUM_AXIS: 'datum_axis',

  DATUM_PLANE: 'datum_plane',

  // Sketch features

  SKETCH: 'sketch',

  PROFILE: 'profile',

  CURVE: 'curve',

  // Primitive features

  BOX: 'box',

  SPHERE: 'sphere',

  CYLINDER: 'cylinder',

  CONE: 'cone',

  TORUS: 'torus',

  TUBE: 'tube',

  // Solid and surface features

  EXTRUDE: 'extrude',

  REVOLVE: 'revolve',

  SWEEP: 'sweep',

  LOFT: 'loft',

  SHELL: 'shell',

  THICKEN: 'thicken',

  OFFSET: 'offset',

  FILLET: 'fillet',

  CHAMFER: 'chamfer',

  DRAFT: 'draft',

  SPLIT: 'split',

  TRIM: 'trim',

  // Boolean features

  BOOLEAN_UNION: 'boolean_union',

  BOOLEAN_SUBTRACT: 'boolean_subtract',

  BOOLEAN_INTERSECT: 'boolean_intersect',

  // Transformation features

  TRANSFORM: 'transform',

  MOVE: 'move',

  ROTATE: 'rotate',

  SCALE: 'scale',

  MIRROR: 'mirror',

  // Pattern features

  LINEAR_PATTERN: 'linear_pattern',

  POLAR_PATTERN: 'polar_pattern',

  CURVE_PATTERN: 'curve_pattern',

  SURFACE_PATTERN: 'surface_pattern',

  // Jewellery features

  RING_SHANK: 'ring_shank',

  GEMSTONE: 'gemstone',

  GEMSTONE_SEAT: 'gemstone_seat',

  PRONG_SETTING: 'prong_setting',

  BEZEL_SETTING: 'bezel_setting',

  PAVE_SETTING: 'pave_setting',

  CHANNEL_SETTING: 'channel_setting',

  HALO_SETTING: 'halo_setting',

  ENGRAVING: 'engraving',

  EMBOSSING: 'embossing',

  // Imported features

  IMPORTED_BREP: 'imported_brep',

  IMPORTED_MESH: 'imported_mesh',

  // Repair features

  GEOMETRY_REPAIR: 'geometry_repair',

  CUSTOM: 'custom',
});

export const FEATURE_STATUS = Object.freeze({
  PENDING: 'pending',

  DIRTY: 'dirty',

  COMPUTING: 'computing',

  VALID: 'valid',

  WARNING: 'warning',

  INVALID: 'invalid',

  FAILED: 'failed',

  SUPPRESSED: 'suppressed',

  BLOCKED: 'blocked',

  STALE: 'stale',
});

export const FEATURE_DEPENDENCY_TYPES = Object.freeze({
  GEOMETRY: 'geometry',

  PARAMETER: 'parameter',

  TOPOLOGY: 'topology',

  SKETCH: 'sketch',

  MATERIAL: 'material',

  REFERENCE: 'reference',
});

export const FEATURE_PARAMETER_TYPES = Object.freeze({
  NUMBER: 'number',

  INTEGER: 'integer',

  BOOLEAN: 'boolean',

  STRING: 'string',

  ENUM: 'enum',

  LENGTH: 'length',

  ANGLE: 'angle',

  AREA: 'area',

  VOLUME: 'volume',

  MASS: 'mass',

  DENSITY: 'density',

  VECTOR2: 'vector2',

  VECTOR3: 'vector3',

  QUATERNION: 'quaternion',

  MATRIX4: 'matrix4',

  OBJECT_REFERENCE: 'object_reference',

  FEATURE_REFERENCE: 'feature_reference',

  TOPOLOGY_REFERENCE: 'topology_reference',

  MATERIAL_REFERENCE: 'material_reference',

  EXPRESSION: 'expression',

  ARRAY: 'array',
});

export const FEATURE_EVALUATION_MODES = Object.freeze({
  PREVIEW: 'preview',

  COMMIT: 'commit',

  REBUILD: 'rebuild',

  VALIDATION: 'validation',

  EXPORT: 'export',
});

// ============================================================
// 26. FEATURE GRAPH CONFIGURATION
// ============================================================

export const FEATURE_GRAPH_DEFAULTS = deepFreeze({
  schemaVersion: readPositiveNumber(
    kernelConfig,
    ['featureSchemaVersion', 'schema.featureVersion'],
    1,
  ),

  graphType: 'directed_acyclic_graph',

  evaluationOrder: 'topological',

  allowCycles: false,

  allowMissingDependencies: false,

  preserveFeatureHistory: true,

  preserveLastValidGeometry: true,

  enableIncrementalRebuild: true,

  invalidateDependentFeatures: true,

  requireStableFeatureIds: true,

  requireRevisionMatching: true,

  allowUnresolvedTopologyReferences: false,

  maxFeatures: readPositiveNumber(
    workspaceConfig,
    ['limits.maxFeatureCount', 'maxFeatureCount'],
    5000,
  ),
});

// ============================================================
// 27. EXTRUSION MODES
// ============================================================

export const EXTRUSION_MODES = Object.freeze({
  SOLID: 'solid',

  SURFACE: 'surface',

  THIN: 'thin',
});

export const EXTRUSION_DIRECTIONS = Object.freeze({
  NORMAL: 'normal',

  REVERSE_NORMAL: 'reverse_normal',

  SYMMETRIC: 'symmetric',

  CUSTOM: 'custom',
});

export const EXTRUSION_EXTENT_TYPES = Object.freeze({
  DISTANCE: 'distance',

  THROUGH_ALL: 'through_all',

  UP_TO_FACE: 'up_to_face',

  UP_TO_NEXT: 'up_to_next',

  TWO_SIDED: 'two_sided',
});

export const FEATURE_RESULT_OPERATIONS = Object.freeze({
  NEW_BODY: 'new_body',

  JOIN: 'join',

  CUT: 'cut',

  INTERSECT: 'intersect',
});

// ============================================================
// 28. REVOLVE AND SWEEP MODES
// ============================================================

export const REVOLVE_MODES = Object.freeze({
  FULL: 'full',

  PARTIAL: 'partial',

  SYMMETRIC: 'symmetric',
});

export const SWEEP_ORIENTATION_MODES = Object.freeze({
  FRENET: 'frenet',

  CORRECTED_FRENET: 'corrected_frenet',

  FIXED: 'fixed',

  FIXED_BINORMAL: 'fixed_binormal',

  GUIDE_RAIL: 'guide_rail',
});

export const LOFT_CONTINUITY_TYPES = Object.freeze({
  POSITION: 'g0',

  TANGENT: 'g1',

  CURVATURE: 'g2',
});

export const LOFT_MODES = Object.freeze({
  SOLID: 'solid',

  SURFACE: 'surface',

  RULED: 'ruled',
});

// ============================================================
// 29. FILLET AND CHAMFER MODES
// ============================================================

export const FILLET_TYPES = Object.freeze({
  CONSTANT_RADIUS: 'constant_radius',

  VARIABLE_RADIUS: 'variable_radius',

  FACE_FILLET: 'face_fillet',
});

export const CHAMFER_TYPES = Object.freeze({
  EQUAL_DISTANCE: 'equal_distance',

  TWO_DISTANCES: 'two_distances',

  DISTANCE_ANGLE: 'distance_angle',
});

// ============================================================
// 30. PATTERN TYPES
// ============================================================

export const PATTERN_TYPES = Object.freeze({
  LINEAR: 'linear',

  POLAR: 'polar',

  CURVE: 'curve',

  SURFACE: 'surface',

  MIRROR: 'mirror',
});

export const PATTERN_SPACING_MODES = Object.freeze({
  FIXED_DISTANCE: 'fixed_distance',

  EQUAL_SPACING: 'equal_spacing',

  TOTAL_DISTANCE: 'total_distance',

  TOTAL_ANGLE: 'total_angle',
});

export const PATTERN_ORIENTATION_MODES = Object.freeze({
  FIXED: 'fixed',

  FOLLOW_PATH: 'follow_path',

  FOLLOW_TANGENT: 'follow_tangent',

  FOLLOW_NORMAL: 'follow_normal',

  RADIAL: 'radial',
});

export const PATTERN_DEFAULTS = deepFreeze({
  count: 2,

  includeSource: true,

  associative: true,

  spacingMode: PATTERN_SPACING_MODES.EQUAL_SPACING,

  orientation: PATTERN_ORIENTATION_MODES.FIXED,

  fullRotationRad: 2 * Math.PI,

  avoidDuplicateEndpoint: true,
});

// ============================================================
// 31. CAD VIEWPORT MODES
// ============================================================

export const VIEWPORT_MODES = Object.freeze({
  PERSPECTIVE: 'perspective',

  ORTHOGRAPHIC: 'orthographic',

  TOP: 'top',

  BOTTOM: 'bottom',

  FRONT: 'front',

  BACK: 'back',

  LEFT: 'left',

  RIGHT: 'right',

  ISOMETRIC: 'isometric',
});

export const VIEWPORT_LAYOUTS = Object.freeze({
  SINGLE: 'single',

  TWO_HORIZONTAL: 'two_horizontal',

  TWO_VERTICAL: 'two_vertical',

  FOUR_VIEW: 'four_view',
});

export const VIEWPORT_DISPLAY_MODES = Object.freeze({
  SHADED: 'shaded',

  SHADED_WITH_EDGES: 'shaded_with_edges',

  WIREFRAME: 'wireframe',

  HIDDEN_LINE: 'hidden_line',

  XRAY: 'xray',

  GHOSTED: 'ghosted',

  SOLID_COLOR: 'solid_color',

  MATERIAL_PREVIEW: 'material_preview',

  RENDERED: 'rendered',

  NORMALS: 'normals',

  SECTION: 'section',
});

export const VIEWPORT_RENDER_MODES = Object.freeze({
  ALWAYS: 'always',

  DEMAND: 'demand',

  NEVER: 'never',
});

export const VIEWPORT_INTERACTION_MODES = Object.freeze({
  MODELLING: 'modelling',

  SKETCHING: 'sketching',

  MEASUREMENT: 'measurement',

  INSPECTION: 'inspection',

  RENDERING: 'rendering',

  READ_ONLY: 'read_only',
});

export const VIEWPORT_STATUS = Object.freeze({
  UNINITIALIZED: 'uninitialized',

  INITIALIZING: 'initializing',

  READY: 'ready',

  CONTEXT_LOST: 'context_lost',

  RECOVERING: 'recovering',

  UNSUPPORTED: 'unsupported',

  FAILED: 'failed',

  DISPOSED: 'disposed',
});

// ============================================================
// 32. CAMERA TYPES
// ============================================================

export const CAMERA_TYPES = Object.freeze({
  PERSPECTIVE: 'perspective',

  ORTHOGRAPHIC: 'orthographic',
});

export const CAMERA_PRESET_TYPES = Object.freeze({
  PERSPECTIVE: 'perspective',

  ISOMETRIC: 'isometric',

  TOP: 'top',

  BOTTOM: 'bottom',

  FRONT: 'front',

  BACK: 'back',

  LEFT: 'left',

  RIGHT: 'right',

  CUSTOM: 'custom',
});

// ============================================================
// 33. CAMERA DEFAULTS
// ============================================================

export const CAMERA_DEFAULTS = deepFreeze({
  type: readConfig(
    cameraConfig,
    ['defaultType', 'type', 'defaultCamera'],
    CAMERA_TYPES.PERSPECTIVE,
  ),

  fov: readPositiveNumber(cameraConfig, ['fov', 'perspective.fov'], 45),

  near: readPositiveNumber(cameraConfig, ['near', 'clipping.near'], 0.1),

  far: readPositiveNumber(cameraConfig, ['far', 'clipping.far'], 10000),

  position: {
    x: readNumber(cameraConfig, ['position.x', 'defaultPosition.x', 'positionX'], 35),

    y: readNumber(cameraConfig, ['position.y', 'defaultPosition.y', 'positionY'], 35),

    z: readNumber(cameraConfig, ['position.z', 'defaultPosition.z', 'positionZ'], 35),
  },

  target: {
    x: readNumber(cameraConfig, ['target.x', 'defaultTarget.x', 'targetX'], 0),

    y: readNumber(cameraConfig, ['target.y', 'defaultTarget.y', 'targetY'], 0),

    z: readNumber(cameraConfig, ['target.z', 'defaultTarget.z', 'targetZ'], 0),
  },

  up: {
    x: 0,
    y: 0,
    z: 1,
  },

  minDistance: readPositiveNumber(cameraConfig, ['minDistance', 'controls.minDistance'], 1),

  maxDistance: readPositiveNumber(cameraConfig, ['maxDistance', 'controls.maxDistance'], 1000),

  enableDamping: readBoolean(cameraConfig, ['enableDamping', 'controls.enableDamping'], true),

  dampingFactor: readPositiveNumber(
    cameraConfig,
    ['dampingFactor', 'controls.dampingFactor'],
    0.08,
  ),

  enablePan: readBoolean(cameraConfig, ['enablePan', 'controls.enablePan'], true),

  enableRotate: readBoolean(cameraConfig, ['enableRotate', 'controls.enableRotate'], true),

  enableZoom: readBoolean(cameraConfig, ['enableZoom', 'controls.enableZoom'], true),

  coordinateSystem: COORDINATE_SYSTEMS.WORLD,
});

// ============================================================
// 34. CAMERA PRESETS
// ============================================================

function createCameraPreset(id, label, type, direction, up = { x: 0, y: 0, z: 1 }) {
  const magnitude = Math.hypot(direction.x, direction.y, direction.z);

  if (!Number.isFinite(magnitude) || magnitude === 0) {
    throw new RangeError('Invalid camera preset direction.');
  }

  const normalizedDirection = {
    x: direction.x / magnitude,

    y: direction.y / magnitude,

    z: direction.z / magnitude,
  };

  const distance = Math.min(Math.max(60, CAMERA_DEFAULTS.minDistance), CAMERA_DEFAULTS.maxDistance);

  const target = {
    ...CAMERA_DEFAULTS.target,
  };

  return deepFreeze({
    id,

    label,

    type,

    direction: normalizedDirection,

    position: {
      x: target.x + normalizedDirection.x * distance,

      y: target.y + normalizedDirection.y * distance,

      z: target.z + normalizedDirection.z * distance,
    },

    target,

    up: { ...up },

    near: CAMERA_DEFAULTS.near,

    far: CAMERA_DEFAULTS.far,

    fov: CAMERA_DEFAULTS.fov,
  });
}

export const CAMERA_PRESETS = deepFreeze({
  [CAMERA_PRESET_TYPES.PERSPECTIVE]: {
    id: CAMERA_PRESET_TYPES.PERSPECTIVE,

    label: 'Perspective',

    ...CAMERA_DEFAULTS,

    type: CAMERA_TYPES.PERSPECTIVE,
  },

  [CAMERA_PRESET_TYPES.ISOMETRIC]: createCameraPreset(
    'isometric',
    'Isometric',
    CAMERA_TYPES.ORTHOGRAPHIC,
    { x: 1, y: -1, z: 1 },
  ),

  [CAMERA_PRESET_TYPES.TOP]: createCameraPreset(
    'top',
    'Top',
    CAMERA_TYPES.ORTHOGRAPHIC,
    { x: 0, y: 0, z: 1 },
    { x: 0, y: 1, z: 0 },
  ),

  [CAMERA_PRESET_TYPES.BOTTOM]: createCameraPreset(
    'bottom',
    'Bottom',
    CAMERA_TYPES.ORTHOGRAPHIC,
    { x: 0, y: 0, z: -1 },
    { x: 0, y: -1, z: 0 },
  ),

  [CAMERA_PRESET_TYPES.FRONT]: createCameraPreset('front', 'Front', CAMERA_TYPES.ORTHOGRAPHIC, {
    x: 0,
    y: -1,
    z: 0,
  }),

  [CAMERA_PRESET_TYPES.BACK]: createCameraPreset('back', 'Back', CAMERA_TYPES.ORTHOGRAPHIC, {
    x: 0,
    y: 1,
    z: 0,
  }),

  [CAMERA_PRESET_TYPES.LEFT]: createCameraPreset('left', 'Left', CAMERA_TYPES.ORTHOGRAPHIC, {
    x: -1,
    y: 0,
    z: 0,
  }),

  [CAMERA_PRESET_TYPES.RIGHT]: createCameraPreset('right', 'Right', CAMERA_TYPES.ORTHOGRAPHIC, {
    x: 1,
    y: 0,
    z: 0,
  }),
});

// ============================================================
// 35. CAMERA NAVIGATION COMMANDS
// ============================================================

export const CAMERA_COMMANDS = Object.freeze({
  ORBIT: 'orbit',

  PAN: 'pan',

  ZOOM: 'zoom',

  FIT_ALL: 'fit_all',

  FIT_SELECTION: 'fit_selection',

  RESET: 'reset',

  SET_PRESET: 'set_preset',

  SET_TARGET: 'set_target',

  SET_PROJECTION: 'set_projection',

  TOGGLE_PROJECTION: 'toggle_projection',

  SAVE_VIEW: 'save_view',

  RESTORE_VIEW: 'restore_view',
});

// ============================================================
// 36. GRID CONFIGURATION
// ============================================================

export const GRID_TYPES = Object.freeze({
  RECTANGULAR: 'rectangular',

  POLAR: 'polar',

  ISOMETRIC: 'isometric',

  CUSTOM: 'custom',
});

export const GRID_DEFAULTS = deepFreeze({
  type: GRID_TYPES.RECTANGULAR,

  workplane: WORKPLANE_TYPES.XY,

  visible: readBoolean(gridConfig, ['visible', 'showGrid'], true),

  showAxes: readBoolean(gridConfig, ['showAxes', 'axes.visible'], true),

  showOrigin: readBoolean(gridConfig, ['showOrigin', 'origin.visible'], true),

  sizeMm: readPositiveNumber(gridConfig, ['sizeMm', 'gridSizeMm', 'size'], 100),

  divisions: readPositiveNumber(gridConfig, ['divisions', 'gridDivisions'], 100),

  majorIntervalMm: readPositiveNumber(gridConfig, ['majorIntervalMm', 'gridMajorIntervalMm'], 10),

  adaptive: true,

  fadeDistanceMm: 200,

  lengthUnit: CANONICAL_UNITS.LENGTH,
});

export const GRID_SPACING_PRESETS_MM = Object.freeze([
  0.01, 0.05, 0.1, 0.25, 0.5, 1, 2, 5, 10, 25, 50, 100,
]);

// ============================================================
// 37. SNAPPING MODES
// ============================================================

export const SNAP_MODES = Object.freeze({
  NONE: 'none',

  GRID: 'grid',

  ENDPOINT: 'endpoint',

  MIDPOINT: 'midpoint',

  CENTER: 'center',

  INTERSECTION: 'intersection',

  NEAREST: 'nearest',

  PERPENDICULAR: 'perpendicular',

  TANGENT: 'tangent',

  QUADRANT: 'quadrant',

  VERTEX: 'vertex',

  EDGE: 'edge',

  FACE: 'face',

  ORIGIN: 'origin',

  CONTROL_POINT: 'control_point',

  ANGLE: 'angle',

  DISTANCE: 'distance',

  SURFACE: 'surface',
});

export const SNAP_CATEGORIES = Object.freeze({
  GRID: 'grid',

  OBJECT: 'object',

  ANGULAR: 'angular',

  TRANSFORMATION: 'transformation',
});

export const SNAP_PRIORITY = Object.freeze([
  SNAP_MODES.ENDPOINT,

  SNAP_MODES.VERTEX,

  SNAP_MODES.INTERSECTION,

  SNAP_MODES.MIDPOINT,

  SNAP_MODES.CENTER,

  SNAP_MODES.QUADRANT,

  SNAP_MODES.PERPENDICULAR,

  SNAP_MODES.TANGENT,

  SNAP_MODES.CONTROL_POINT,

  SNAP_MODES.ORIGIN,

  SNAP_MODES.NEAREST,

  SNAP_MODES.GRID,
]);

// ============================================================
// 38. SNAPPING CONFIGURATION
// ============================================================

export const SNAP_DEFAULTS = deepFreeze({
  enableGridSnap: readBoolean(
    gridConfig,
    ['snap.enableGridSnap', 'snapping.grid', 'enableGridSnap'],
    true,
  ),

  enableObjectSnap: readBoolean(
    gridConfig,
    ['snap.enableObjectSnap', 'snapping.object', 'enableObjectSnap'],
    true,
  ),

  enableAngleSnap: readBoolean(
    gridConfig,
    ['snap.enableAngleSnap', 'snapping.angle', 'enableAngleSnap'],
    true,
  ),

  positionIncrementMm: readPositiveNumber(
    gridConfig,
    ['snap.positionSnapMm', 'snapping.positionIncrementMm', 'positionSnapMm'],
    0.1,
  ),

  rotationIncrementDeg: readPositiveNumber(
    gridConfig,
    ['snap.rotationSnapDeg', 'snapping.rotationIncrementDeg', 'rotationSnapDeg'],
    15,
  ),

  scaleIncrement: readPositiveNumber(
    gridConfig,
    ['snap.scaleSnap', 'snapping.scaleIncrement', 'scaleSnap'],
    0.1,
  ),

  tolerancePx: readPositiveNumber(
    gridConfig,
    ['snap.tolerancePx', 'snapping.tolerancePx', 'snapTolerancePx'],
    8,
  ),

  enabledObjectModes: [
    SNAP_MODES.ENDPOINT,

    SNAP_MODES.MIDPOINT,

    SNAP_MODES.CENTER,

    SNAP_MODES.INTERSECTION,

    SNAP_MODES.VERTEX,

    SNAP_MODES.ORIGIN,
  ],

  enableTemporaryOverride: true,

  snapHiddenObjects: false,

  snapLockedObjects: true,

  priority: SNAP_PRIORITY,
});

export const SNAP_ROTATION_INCREMENT_RAD = degreesToRadians(SNAP_DEFAULTS.rotationIncrementDeg);

export const ANGLE_SNAP_PRESETS_DEG = Object.freeze([1, 5, 10, 15, 22.5, 30, 45, 60, 90]);

export const ANGLE_SNAP_PRESETS_RAD = Object.freeze(ANGLE_SNAP_PRESETS_DEG.map(degreesToRadians));

// ============================================================
// 39. TESSELLATION QUALITY TYPES
// ============================================================

export const TESSELLATION_QUALITY = Object.freeze({
  PREVIEW: 'preview',

  LOW: 'low',

  MEDIUM: 'medium',

  HIGH: 'high',

  EXPORT: 'export',

  CUSTOM: 'custom',
});

export const TESSELLATION_PURPOSES = Object.freeze({
  INTERACTIVE_PREVIEW: 'interactive_preview',

  VIEWPORT: 'viewport',

  RENDERING: 'rendering',

  INSPECTION: 'inspection',

  EXPORT: 'export',
});

export const MESH_NORMAL_MODES = Object.freeze({
  FLAT: 'flat',

  SMOOTH: 'smooth',

  PRESERVE: 'preserve',
});

export const MESH_INDEX_TYPES = Object.freeze({
  UINT16: 'uint16',

  UINT32: 'uint32',
});

// ============================================================
// 40. TESSELLATION PRESET FACTORY
// ============================================================

function createTessellationPreset({
  id,
  label,
  purpose,
  linearDeflectionMm,
  angularDeflectionRad,
}) {
  if (
    !isFiniteNumber(linearDeflectionMm) ||
    linearDeflectionMm <= 0 ||
    !isFiniteNumber(angularDeflectionRad) ||
    angularDeflectionRad <= 0 ||
    angularDeflectionRad > Math.PI
  ) {
    throw new RangeError(`Invalid tessellation preset: ${id}`);
  }

  return deepFreeze({
    id,

    label,

    purpose,

    linearDeflectionMm,

    angularDeflectionRad,

    relative: readBoolean(tessellationConfig, ['relative', 'options.relative'], false),

    computeNormals: readBoolean(
      tessellationConfig,
      ['computeNormals', 'options.computeNormals'],
      true,
    ),

    normalMode: MESH_NORMAL_MODES.SMOOTH,

    lengthUnit: CANONICAL_UNITS.LENGTH,

    angleUnit: CANONICAL_UNITS.ANGLE,

    geometryAuthority: GEOMETRY_AUTHORITY.PREVIEW_ONLY,

    manufacturingCertified: false,
  });
}

// ============================================================
// 41. TESSELLATION PRESETS
// ============================================================

export const TESSELLATION_PRESETS = deepFreeze({
  [TESSELLATION_QUALITY.PREVIEW]: createTessellationPreset({
    id: TESSELLATION_QUALITY.PREVIEW,

    label: 'Interactive Preview',

    purpose: TESSELLATION_PURPOSES.INTERACTIVE_PREVIEW,

    linearDeflectionMm: readPositiveNumber(
      tessellationConfig,
      [
        'presets.preview.linearDeflectionMm',
        'preview.linearDeflectionMm',
        'previewLinearDeflectionMm',
      ],
      0.15,
    ),

    angularDeflectionRad: readPositiveNumber(
      tessellationConfig,
      [
        'presets.preview.angularDeflectionRad',
        'preview.angularDeflectionRad',
        'previewAngularDeflectionRad',
      ],
      0.5,
    ),
  }),

  [TESSELLATION_QUALITY.LOW]: createTessellationPreset({
    id: TESSELLATION_QUALITY.LOW,

    label: 'Low Quality',

    purpose: TESSELLATION_PURPOSES.VIEWPORT,

    linearDeflectionMm: 0.1,

    angularDeflectionRad: 0.4,
  }),

  [TESSELLATION_QUALITY.MEDIUM]: createTessellationPreset({
    id: TESSELLATION_QUALITY.MEDIUM,

    label: 'Medium Quality',

    purpose: TESSELLATION_PURPOSES.VIEWPORT,

    linearDeflectionMm: readPositiveNumber(
      tessellationConfig,
      ['presets.medium.linearDeflectionMm', 'medium.linearDeflectionMm', 'linearDeflectionMm'],
      0.05,
    ),

    angularDeflectionRad: readPositiveNumber(
      tessellationConfig,
      [
        'presets.medium.angularDeflectionRad',
        'medium.angularDeflectionRad',
        'angularDeflectionRad',
      ],
      0.3,
    ),
  }),

  [TESSELLATION_QUALITY.HIGH]: createTessellationPreset({
    id: TESSELLATION_QUALITY.HIGH,

    label: 'High Quality',

    purpose: TESSELLATION_PURPOSES.RENDERING,

    linearDeflectionMm: readPositiveNumber(
      tessellationConfig,
      [
        'presets.high.linearDeflectionMm',
        'high.linearDeflectionMm',
        'highQualityLinearDeflectionMm',
      ],
      0.01,
    ),

    angularDeflectionRad: readPositiveNumber(
      tessellationConfig,
      [
        'presets.high.angularDeflectionRad',
        'high.angularDeflectionRad',
        'highQualityAngularDeflectionRad',
      ],
      0.1,
    ),
  }),

  [TESSELLATION_QUALITY.EXPORT]: createTessellationPreset({
    id: TESSELLATION_QUALITY.EXPORT,

    label: 'Export Quality',

    purpose: TESSELLATION_PURPOSES.EXPORT,

    linearDeflectionMm: readPositiveNumber(
      tessellationConfig,
      [
        'presets.export.linearDeflectionMm',
        'export.linearDeflectionMm',
        'exportLinearDeflectionMm',
      ],
      0.01,
    ),

    angularDeflectionRad: readPositiveNumber(
      tessellationConfig,
      [
        'presets.export.angularDeflectionRad',
        'export.angularDeflectionRad',
        'exportAngularDeflectionRad',
      ],
      0.1,
    ),
  }),
});

// ============================================================
// 42. TESSELLATION LIMITS
// ============================================================

export const TESSELLATION_LIMITS = Object.freeze({
  maxVertices: readPositiveNumber(
    tessellationConfig,
    ['limits.maxVertices', 'maxMeshVertices', 'maxVertices'],
    1000000,
  ),

  maxTriangles: readPositiveNumber(
    tessellationConfig,
    ['limits.maxTriangles', 'maxMeshTriangles', 'maxTriangles'],
    2000000,
  ),

  minimumLinearDeflectionMm: GEOMETRY_TOLERANCES.GEOMETRY_MM,

  maximumAngularDeflectionRad: Math.PI,

  requireFiniteVertexPositions: true,

  requireValidTriangleIndices: true,

  rejectDegenerateTriangles: true,

  preserveTopologyMapping: true,
});

// ============================================================
// 43. GEOMETRY VALIDATION TYPES
// ============================================================

export const GEOMETRY_VALIDATION_TYPES = Object.freeze({
  FINITE_COORDINATES: 'finite_coordinates',

  VALID_DIMENSIONS: 'valid_dimensions',

  VALID_TOPOLOGY: 'valid_topology',

  CLOSED_WIRE: 'closed_wire',

  CLOSED_SHELL: 'closed_shell',

  CLOSED_SOLID: 'closed_solid',

  POSITIVE_VOLUME: 'positive_volume',

  NON_DEGENERATE_EDGES: 'non_degenerate_edges',

  NON_DEGENERATE_FACES: 'non_degenerate_faces',

  SELF_INTERSECTION: 'self_intersection',

  DUPLICATE_GEOMETRY: 'duplicate_geometry',

  MANIFOLD_MESH: 'manifold_mesh',

  WATERTIGHT_MESH: 'watertight_mesh',

  VALID_NORMALS: 'valid_normals',

  VALID_ORIENTATION: 'valid_orientation',

  BOUNDING_BOX: 'bounding_box',

  TOPOLOGY_REFERENCES: 'topology_references',

  FEATURE_DEPENDENCIES: 'feature_dependencies',
});

export const VALIDATION_STATUS = Object.freeze({
  NOT_RUN: 'not_run',

  PENDING: 'pending',

  RUNNING: 'running',

  PASSED: 'passed',

  WARNING: 'warning',

  FAILED: 'failed',

  ERROR: 'error',

  STALE: 'stale',

  SKIPPED: 'skipped',

  CANCELLED: 'cancelled',
});

export const VALIDATION_SEVERITY = Object.freeze({
  INFO: 'info',

  WARNING: 'warning',

  ERROR: 'error',

  CRITICAL: 'critical',
});

export const VALIDATION_SEVERITY_PRIORITY = Object.freeze({
  [VALIDATION_SEVERITY.INFO]: 1,

  [VALIDATION_SEVERITY.WARNING]: 2,

  [VALIDATION_SEVERITY.ERROR]: 3,

  [VALIDATION_SEVERITY.CRITICAL]: 4,
});

// ============================================================
// 44. GEOMETRY TOLERANCE CONFIGURATION
// ============================================================

export const CAD_GEOMETRY_TOLERANCES = deepFreeze({
  ...GEOMETRY_TOLERANCES,

  lengthUnit: CANONICAL_UNITS.LENGTH,

  angleUnit: CANONICAL_UNITS.ANGLE,

  volumeUnit: CANONICAL_UNITS.VOLUME,

  useForKernelValidation: true,

  useForReferenceFixtures: true,

  manufacturingAcceptanceLimits: false,
});

export const GEOMETRY_VALIDATION_DEFAULTS = deepFreeze({
  rejectNaN: true,

  rejectInfinity: true,

  rejectInvalidTopology: true,

  rejectInvalidDimensions: true,

  rejectDegenerateGeometry: true,

  rejectSelfIntersectingSolid: true,

  requirePositiveSolidVolume: true,

  validateBooleanResults: true,

  preserveLastValidGeometry: true,

  validateBeforeCommit: true,

  validateBeforeExport: true,

  toleranceMm: GEOMETRY_TOLERANCES.GEOMETRY_MM,
});

// ============================================================
// 45. CAD KERNEL STATUS
// ============================================================

export const CAD_KERNEL_STATUS = Object.freeze({
  DISABLED: 'disabled',

  UNINITIALIZED: 'uninitialized',

  INITIALIZING: 'initializing',

  LOADING_WASM: 'loading_wasm',

  READY: 'ready',

  BUSY: 'busy',

  DEGRADED: 'degraded',

  UNSUPPORTED: 'unsupported',

  RESTARTING: 'restarting',

  FAILED: 'failed',

  DISPOSED: 'disposed',
});

export const CAD_KERNEL_CAPABILITIES = Object.freeze({
  EXACT_BREP: 'exact_brep',

  PRIMITIVES: 'primitives',

  SKETCH_GEOMETRY: 'sketch_geometry',

  CONSTRAINT_SOLVING: 'constraint_solving',

  EXTRUDE: 'extrude',

  REVOLVE: 'revolve',

  SWEEP: 'sweep',

  LOFT: 'loft',

  BOOLEAN_UNION: 'boolean_union',

  BOOLEAN_SUBTRACT: 'boolean_subtract',

  BOOLEAN_INTERSECT: 'boolean_intersect',

  FILLET: 'fillet',

  CHAMFER: 'chamfer',

  SHELL: 'shell',

  OFFSET: 'offset',

  TRANSFORM: 'transform',

  TESSELLATION: 'tessellation',

  TOPOLOGY_INSPECTION: 'topology_inspection',

  GEOMETRY_VALIDATION: 'geometry_validation',

  GEOMETRY_REPAIR: 'geometry_repair',

  MASS_PROPERTIES: 'mass_properties',

  DISTANCE_MEASUREMENT: 'distance_measurement',

  STEP_IMPORT: 'step_import',

  STEP_EXPORT: 'step_export',

  BREP_IMPORT: 'brep_import',

  BREP_EXPORT: 'brep_export',

  STL_IMPORT: 'stl_import',

  STL_EXPORT: 'stl_export',

  IGES_IMPORT: 'iges_import',

  IGES_EXPORT: 'iges_export',
});

export const CAPABILITY_STATUS = Object.freeze({
  UNKNOWN: 'unknown',

  NOT_TESTED: 'not_tested',

  SUPPORTED: 'supported',

  PARTIALLY_SUPPORTED: 'partially_supported',

  UNSUPPORTED: 'unsupported',

  DISABLED: 'disabled',

  FAILED: 'failed',
});

// ============================================================
// 46. INITIAL KERNEL CAPABILITY REGISTRY
// ============================================================

// Capabilities remain unverified until runtime probing.
// Configuration flags alone do not prove kernel support.

export const INITIAL_KERNEL_CAPABILITIES = deepFreeze(
  Object.fromEntries(
    Object.values(CAD_KERNEL_CAPABILITIES).map((capability) => [
      capability,
      {
        status: CAPABILITY_STATUS.NOT_TESTED,

        verified: false,

        kernelVersion: null,
      },
    ]),
  ),
);

// ============================================================
// 47. CAD KERNEL ERROR CODES
// ============================================================

export const CAD_KERNEL_ERROR_CODES = Object.freeze({
  KERNEL_DISABLED: 'KERNEL_DISABLED',

  KERNEL_NOT_READY: 'KERNEL_NOT_READY',

  INITIALIZATION_FAILED: 'INITIALIZATION_FAILED',

  INITIALIZATION_TIMEOUT: 'INITIALIZATION_TIMEOUT',

  UNSUPPORTED_CAPABILITY: 'UNSUPPORTED_CAPABILITY',

  UNSUPPORTED_OPERATION: 'UNSUPPORTED_OPERATION',

  INVALID_ARGUMENT: 'INVALID_ARGUMENT',

  INVALID_DIMENSION: 'INVALID_DIMENSION',

  INVALID_GEOMETRY: 'INVALID_GEOMETRY',

  INVALID_TOPOLOGY: 'INVALID_TOPOLOGY',

  INVALID_PROFILE: 'INVALID_PROFILE',

  INVALID_REFERENCE: 'INVALID_REFERENCE',

  SHAPE_NOT_FOUND: 'SHAPE_NOT_FOUND',

  EMPTY_RESULT: 'EMPTY_RESULT',

  BOOLEAN_FAILED: 'BOOLEAN_FAILED',

  TESSELLATION_FAILED: 'TESSELLATION_FAILED',

  FEATURE_REBUILD_FAILED: 'FEATURE_REBUILD_FAILED',

  CYCLIC_DEPENDENCY: 'CYCLIC_DEPENDENCY',

  UNRESOLVED_DEPENDENCY: 'UNRESOLVED_DEPENDENCY',

  AMBIGUOUS_TOPOLOGY_REFERENCE: 'AMBIGUOUS_TOPOLOGY_REFERENCE',

  GEOMETRY_VALIDATION_FAILED: 'GEOMETRY_VALIDATION_FAILED',

  IMPORT_FAILED: 'IMPORT_FAILED',

  EXPORT_FAILED: 'EXPORT_FAILED',

  MEMORY_LIMIT_EXCEEDED: 'MEMORY_LIMIT_EXCEEDED',

  OPERATION_TIMEOUT: 'OPERATION_TIMEOUT',

  OPERATION_CANCELLED: 'OPERATION_CANCELLED',

  INTERNAL_ERROR: 'INTERNAL_ERROR',
});

// ============================================================
// 48. WASM STATUS
// ============================================================

export const WASM_STATUS = Object.freeze({
  UNINITIALIZED: 'uninitialized',

  FETCHING: 'fetching',

  COMPILING: 'compiling',

  INSTANTIATING: 'instantiating',

  READY: 'ready',

  UNSUPPORTED: 'unsupported',

  FAILED: 'failed',

  DISPOSED: 'disposed',
});

export const WASM_ERROR_CODES = Object.freeze({
  WASM_UNSUPPORTED: 'WASM_UNSUPPORTED',

  WASM_FETCH_FAILED: 'WASM_FETCH_FAILED',

  WASM_COMPILE_FAILED: 'WASM_COMPILE_FAILED',

  WASM_INSTANTIATION_FAILED: 'WASM_INSTANTIATION_FAILED',

  WASM_MEMORY_EXHAUSTED: 'WASM_MEMORY_EXHAUSTED',

  WASM_RUNTIME_ERROR: 'WASM_RUNTIME_ERROR',

  WASM_THREADS_UNAVAILABLE: 'WASM_THREADS_UNAVAILABLE',

  WASM_SIMD_UNAVAILABLE: 'WASM_SIMD_UNAVAILABLE',

  CROSS_ORIGIN_ISOLATION_REQUIRED: 'CROSS_ORIGIN_ISOLATION_REQUIRED',
});

// ============================================================
// 49. GEOMETRY WORKER STATUS
// ============================================================

export const GEOMETRY_WORKER_STATUS = Object.freeze({
  DISABLED: 'disabled',

  UNINITIALIZED: 'uninitialized',

  STARTING: 'starting',

  INITIALIZING: 'initializing',

  READY: 'ready',

  BUSY: 'busy',

  CANCELLING: 'cancelling',

  RESTARTING: 'restarting',

  TERMINATED: 'terminated',

  FAILED: 'failed',

  DISPOSED: 'disposed',
});

export const WORKER_JOB_STATUS = Object.freeze({
  CREATED: 'created',

  QUEUED: 'queued',

  RUNNING: 'running',

  CANCELLING: 'cancelling',

  COMPLETED: 'completed',

  FAILED: 'failed',

  CANCELLED: 'cancelled',

  TIMED_OUT: 'timed_out',

  STALE: 'stale',
});

export const WORKER_JOB_PRIORITY = Object.freeze({
  LOW: 10,

  NORMAL: 20,

  HIGH: 30,

  INTERACTIVE: 40,

  CRITICAL: 50,
});

// ============================================================
// 50. WORKER MESSAGE TYPES
// ============================================================

export const WORKER_MESSAGE_TYPES = Object.freeze({
  REQUEST: 'request',

  RESPONSE: 'response',

  EVENT: 'event',

  PROGRESS: 'progress',

  ERROR: 'error',

  CANCEL: 'cancel',

  CANCEL_ACKNOWLEDGED: 'cancel_acknowledged',

  READY: 'ready',

  HEARTBEAT: 'heartbeat',

  DIAGNOSTICS: 'diagnostics',
});

// ============================================================
// 51. WORKER OPERATION TYPES
// ============================================================

export const WORKER_OPERATION_TYPES = Object.freeze({
  // Lifecycle

  INITIALIZE: 'initialize',

  GET_STATUS: 'get_status',

  GET_CAPABILITIES: 'get_capabilities',

  GET_DIAGNOSTICS: 'get_diagnostics',

  PING: 'ping',

  RESET: 'reset',

  DISPOSE: 'dispose',

  // Geometry creation

  CREATE_POINT: 'create_point',

  CREATE_LINE: 'create_line',

  CREATE_CIRCLE: 'create_circle',

  CREATE_ARC: 'create_arc',

  CREATE_SPLINE: 'create_spline',

  CREATE_WIRE: 'create_wire',

  CREATE_FACE: 'create_face',

  CREATE_BOX: 'create_box',

  CREATE_SPHERE: 'create_sphere',

  CREATE_CYLINDER: 'create_cylinder',

  CREATE_CONE: 'create_cone',

  CREATE_TORUS: 'create_torus',

  CREATE_TUBE: 'create_tube',

  // Modelling

  EXTRUDE: 'extrude',

  REVOLVE: 'revolve',

  SWEEP: 'sweep',

  LOFT: 'loft',

  FILLET: 'fillet',

  CHAMFER: 'chamfer',

  SHELL: 'shell',

  OFFSET: 'offset',

  THICKEN: 'thicken',

  SPLIT: 'split',

  TRIM: 'trim',

  // Boolean operations

  BOOLEAN_UNION: 'boolean_union',

  BOOLEAN_SUBTRACT: 'boolean_subtract',

  BOOLEAN_INTERSECT: 'boolean_intersect',

  // Transformations

  TRANSFORM: 'transform',

  TRANSLATE: 'translate',

  ROTATE: 'rotate',

  SCALE: 'scale',

  MIRROR: 'mirror',

  DUPLICATE: 'duplicate',

  // Patterns

  CREATE_LINEAR_PATTERN: 'create_linear_pattern',

  CREATE_POLAR_PATTERN: 'create_polar_pattern',

  CREATE_CURVE_PATTERN: 'create_curve_pattern',

  CREATE_SURFACE_PATTERN: 'create_surface_pattern',

  // Sketches

  CREATE_SKETCH: 'create_sketch',

  SOLVE_SKETCH: 'solve_sketch',

  VALIDATE_SKETCH: 'validate_sketch',

  BUILD_SKETCH_PROFILE: 'build_sketch_profile',

  // Feature graph

  EVALUATE_FEATURE: 'evaluate_feature',

  EVALUATE_FEATURE_GRAPH: 'evaluate_feature_graph',

  REBUILD_FEATURE: 'rebuild_feature',

  REBUILD_FEATURE_GRAPH: 'rebuild_feature_graph',

  // Jewellery

  CREATE_RING_BAND: 'create_ring_band',

  CREATE_GEMSTONE: 'create_gemstone',

  CREATE_GEMSTONE_SEAT: 'create_gemstone_seat',

  CREATE_PRONG_SETTING: 'create_prong_setting',

  CREATE_BEZEL_SETTING: 'create_bezel_setting',

  CREATE_PAVE_SETTING: 'create_pave_setting',

  CREATE_CHANNEL_SETTING: 'create_channel_setting',

  CREATE_HALO_SETTING: 'create_halo_setting',

  CREATE_ENGRAVING: 'create_engraving',

  // Mesh generation

  TESSELLATE: 'tessellate',

  TESSELLATE_BATCH: 'tessellate_batch',

  GENERATE_NORMALS: 'generate_normals',

  GENERATE_EDGE_GEOMETRY: 'generate_edge_geometry',

  // Inspection

  GET_TOPOLOGY: 'get_topology',

  GET_BOUNDING_BOX: 'get_bounding_box',

  GET_MASS_PROPERTIES: 'get_mass_properties',

  GET_SURFACE_AREA: 'get_surface_area',

  GET_VOLUME: 'get_volume',

  MEASURE_DISTANCE: 'measure_distance',

  MEASURE_ANGLE: 'measure_angle',

  MEASURE_THICKNESS: 'measure_thickness',

  MEASURE_CLEARANCE: 'measure_clearance',

  // Validation

  VALIDATE_GEOMETRY: 'validate_geometry',

  VALIDATE_TOPOLOGY: 'validate_topology',

  VALIDATE_MESH: 'validate_mesh',

  VALIDATE_MANUFACTURING: 'validate_manufacturing',

  REPAIR_GEOMETRY: 'repair_geometry',

  // File exchange

  IMPORT_STEP: 'import_step',

  EXPORT_STEP: 'export_step',

  IMPORT_BREP: 'import_brep',

  EXPORT_BREP: 'export_brep',

  IMPORT_STL: 'import_stl',

  EXPORT_STL: 'export_stl',

  IMPORT_IGES: 'import_iges',

  EXPORT_IGES: 'export_iges',

  // Resource management

  RELEASE_SHAPE: 'release_shape',

  RELEASE_SHAPES: 'release_shapes',

  CLEAR_GEOMETRY_CACHE: 'clear_geometry_cache',

  CLEAR_PROJECT: 'clear_project',

  GET_MEMORY_USAGE: 'get_memory_usage',

  CANCEL_OPERATION: 'cancel_operation',
});

// ============================================================
// 52. WORKER OPERATION CATEGORIES
// ============================================================

export const WORKER_OPERATION_CATEGORIES = Object.freeze({
  LIFECYCLE: 'lifecycle',

  GEOMETRY: 'geometry',

  MODELLING: 'modelling',

  TRANSFORMATION: 'transformation',

  FEATURE_GRAPH: 'feature_graph',

  TESSELLATION: 'tessellation',

  MEASUREMENT: 'measurement',

  VALIDATION: 'validation',

  IMPORT: 'import',

  EXPORT: 'export',

  RESOURCE_MANAGEMENT: 'resource_management',
});

export const WORKER_EXPORT_OPERATIONS = Object.freeze([
  WORKER_OPERATION_TYPES.EXPORT_STEP,

  WORKER_OPERATION_TYPES.EXPORT_BREP,

  WORKER_OPERATION_TYPES.EXPORT_STL,

  WORKER_OPERATION_TYPES.EXPORT_IGES,
]);

export const WORKER_IMPORT_OPERATIONS = Object.freeze([
  WORKER_OPERATION_TYPES.IMPORT_STEP,

  WORKER_OPERATION_TYPES.IMPORT_BREP,

  WORKER_OPERATION_TYPES.IMPORT_STL,

  WORKER_OPERATION_TYPES.IMPORT_IGES,
]);

export const WORKER_CONTROL_OPERATIONS = Object.freeze([
  WORKER_OPERATION_TYPES.INITIALIZE,

  WORKER_OPERATION_TYPES.GET_STATUS,

  WORKER_OPERATION_TYPES.GET_CAPABILITIES,

  WORKER_OPERATION_TYPES.GET_DIAGNOSTICS,

  WORKER_OPERATION_TYPES.PING,

  WORKER_OPERATION_TYPES.CANCEL_OPERATION,

  WORKER_OPERATION_TYPES.RESET,

  WORKER_OPERATION_TYPES.DISPOSE,
]);

// ============================================================
// 53. WORKER ERROR CODES
// ============================================================

export const WORKER_ERROR_CODES = Object.freeze({
  WORKER_DISABLED: 'WORKER_DISABLED',

  WORKER_NOT_READY: 'WORKER_NOT_READY',

  WORKER_UNAVAILABLE: 'WORKER_UNAVAILABLE',

  WORKER_TERMINATED: 'WORKER_TERMINATED',

  INVALID_MESSAGE: 'INVALID_MESSAGE',

  INVALID_REQUEST: 'INVALID_REQUEST',

  INVALID_PAYLOAD: 'INVALID_PAYLOAD',

  PROTOCOL_VERSION_MISMATCH: 'PROTOCOL_VERSION_MISMATCH',

  DUPLICATE_REQUEST_ID: 'DUPLICATE_REQUEST_ID',

  UNKNOWN_OPERATION: 'UNKNOWN_OPERATION',

  QUEUE_LIMIT_EXCEEDED: 'QUEUE_LIMIT_EXCEEDED',

  REQUEST_TIMEOUT: 'REQUEST_TIMEOUT',

  REQUEST_CANCELLED: 'REQUEST_CANCELLED',

  STALE_RESPONSE: 'STALE_RESPONSE',

  SERIALIZATION_FAILED: 'SERIALIZATION_FAILED',

  TRANSFER_FAILED: 'TRANSFER_FAILED',

  MEMORY_LIMIT_EXCEEDED: 'MEMORY_LIMIT_EXCEEDED',

  MAX_RESTARTS_EXCEEDED: 'MAX_RESTARTS_EXCEEDED',

  INTERNAL_ERROR: 'INTERNAL_ERROR',
});

// ============================================================
// 54. WORKER PROTOCOL CONFIGURATION
// ============================================================

export const WORKER_PROTOCOL_DEFAULTS = deepFreeze({
  version: readPositiveNumber(kernelConfig, ['protocolVersion', 'protocol.version'], 1),

  requireRequestId: true,

  requireOperationType: true,

  requireProjectIdForProjectOperations: true,

  requireRevisionForGeometryOperations: true,

  requireWorkerGenerationId: true,

  validateRequestPayload: true,

  validateResponsePayload: true,

  discardStaleResponses: true,

  useTransferableBuffers: true,

  serializeErrors: true,

  allowRawKernelObjects: false,

  allowRawWasmPointers: false,

  allowExecutablePayloads: false,
});

// ============================================================
// 55. WORKER TIMEOUT CONFIGURATION
// ============================================================

export const WORKER_TIMEOUTS = Object.freeze({
  INITIALIZATION_MS: readPositiveNumber(
    workerConfig,
    ['initTimeoutMs', 'initializationTimeoutMs', 'timeouts.initializationMs'],
    60000,
  ),

  OPERATION_MS: readPositiveNumber(
    workerConfig,
    ['operationTimeoutMs', 'timeouts.operationMs'],
    30000,
  ),

  EXPORT_MS: readPositiveNumber(workerConfig, ['exportTimeoutMs', 'timeouts.exportMs'], 120000),

  HEARTBEAT_MS: 5000,

  CANCELLATION_GRACE_MS: 1000,
});

export function getWorkerOperationTimeout(operation) {
  if (!Object.values(WORKER_OPERATION_TYPES).includes(operation)) {
    throw new TypeError(`Unknown worker operation: ${String(operation)}`);
  }

  if (operation === WORKER_OPERATION_TYPES.INITIALIZE) {
    return WORKER_TIMEOUTS.INITIALIZATION_MS;
  }

  if (
    WORKER_EXPORT_OPERATIONS.includes(operation) ||
    WORKER_IMPORT_OPERATIONS.includes(operation)
  ) {
    return WORKER_TIMEOUTS.EXPORT_MS;
  }

  return WORKER_TIMEOUTS.OPERATION_MS;
}

// ============================================================
// 56. WORKER RESOURCE LIMITS
// ============================================================

export const WORKER_RESOURCE_LIMITS = Object.freeze({
  maxQueueSize: readPositiveNumber(workerConfig, ['maxQueueSize', 'queue.maxSize'], 20),

  maxConcurrentJobs: readPositiveNumber(
    workerConfig,
    ['maxConcurrentJobs', 'queue.maxConcurrentJobs'],
    1,
  ),

  autoRestart: readBoolean(workerConfig, ['autoRestart', 'restart.enabled'], true),

  maxRestarts: readNumber(workerConfig, ['maxRestarts', 'restart.maxAttempts'], 2),

  restartDelayMs: readPositiveNumber(workerConfig, ['restartDelayMs', 'restart.delayMs'], 1000),

  enableCancellation: readBoolean(
    workerConfig,
    ['enableCancellation', 'cancellation.enabled'],
    true,
  ),

  terminateOnUnresponsiveCancellation: true,

  invalidateShapeHandlesOnRestart: true,

  rebuildFromCommittedFeatureGraph: true,
});

// ============================================================
// 57. GEOMETRY CACHE TYPES
// ============================================================

export const GEOMETRY_CACHE_TYPES = Object.freeze({
  BREP: 'brep',

  MESH: 'mesh',

  EDGE_GEOMETRY: 'edge_geometry',

  TOPOLOGY: 'topology',

  MASS_PROPERTIES: 'mass_properties',

  BOUNDING_BOX: 'bounding_box',

  VALIDATION_RESULT: 'validation_result',

  FEATURE_RESULT: 'feature_result',
});

export const GEOMETRY_CACHE_STATUS = Object.freeze({
  HIT: 'hit',

  MISS: 'miss',

  STALE: 'stale',

  EVICTED: 'evicted',

  INVALIDATED: 'invalidated',
});

export const GEOMETRY_CACHE_DEFAULTS = deepFreeze({
  ...geometryCacheConfig,

  evictionPolicy: 'lru',

  requireProjectScope: true,

  requireRevisionScope: true,

  requireKernelVersion: true,

  requireGeometryFingerprint: true,

  requireTessellationSettingsForMeshes: true,

  invalidateOnFeatureChange: true,

  invalidateOnKernelRestart: true,

  disposeEvictedResources: true,
});

// ============================================================
// 58. CAD RESOURCE TYPES
// ============================================================

export const CAD_RESOURCE_TYPES = Object.freeze({
  KERNEL_SHAPE: 'kernel_shape',

  WASM_HANDLE: 'wasm_handle',

  BUFFER_GEOMETRY: 'buffer_geometry',

  MATERIAL: 'material',

  TEXTURE: 'texture',

  RENDER_TARGET: 'render_target',

  ARRAY_BUFFER: 'array_buffer',

  WORKER: 'worker',

  OBJECT_URL: 'object_url',
});

export const CAD_RESOURCE_STATUS = Object.freeze({
  ALLOCATED: 'allocated',

  ACTIVE: 'active',

  CACHED: 'cached',

  RELEASE_PENDING: 'release_pending',

  RELEASED: 'released',

  INVALID: 'invalid',

  DISPOSED: 'disposed',
});

// ============================================================
// 59. MEASUREMENT TOOL TYPES
// ============================================================

export const MEASUREMENT_TOOL_TYPES = Object.freeze({
  DISTANCE: 'distance',

  ANGLE: 'angle',

  RADIUS: 'radius',

  DIAMETER: 'diameter',

  CIRCUMFERENCE: 'circumference',

  CURVE_LENGTH: 'curve_length',

  AREA: 'area',

  VOLUME: 'volume',

  THICKNESS: 'thickness',

  CLEARANCE: 'clearance',

  BOUNDING_BOX: 'bounding_box',

  MASS: 'mass',

  GEMSTONE_CARAT: 'gemstone_carat',

  CENTER_OF_MASS: 'center_of_mass',
});

export const MEASUREMENT_RESULT_SOURCES = Object.freeze({
  EXACT_KERNEL: 'exact_kernel',

  ANALYTICAL: 'analytical',

  MESH_APPROXIMATION: 'mesh_approximation',

  USER_PROVIDED: 'user_provided',

  IMPORTED: 'imported',
});

export const MEASUREMENT_STATUS = Object.freeze({
  PENDING: 'pending',

  CALCULATING: 'calculating',

  VALID: 'valid',

  APPROXIMATE: 'approximate',

  INVALID: 'invalid',

  STALE: 'stale',

  FAILED: 'failed',
});

// ============================================================
// 60. MANUFACTURING PROCESS TYPES
// ============================================================

export const MANUFACTURING_PROCESS_TYPES = Object.freeze({
  LOST_WAX_CASTING: 'lost_wax_casting',

  RESIN_CASTING: 'resin_casting',

  DIRECT_METAL_PRINTING: 'direct_metal_printing',

  SLA_PRINTING: 'sla_printing',

  DLP_PRINTING: 'dlp_printing',

  CNC_MACHINING: 'cnc_machining',

  HAND_FABRICATION: 'hand_fabrication',

  CUSTOM: 'custom',
});

export const MANUFACTURING_MATERIAL_TYPES = Object.freeze({
  GOLD: 'gold',

  SILVER: 'silver',

  PLATINUM: 'platinum',

  PALLADIUM: 'palladium',

  TITANIUM: 'titanium',

  BRASS: 'brass',

  COPPER: 'copper',

  STAINLESS_STEEL: 'stainless_steel',

  CASTABLE_RESIN: 'castable_resin',

  WAX: 'wax',

  CUSTOM: 'custom',
});

// ============================================================
// 61. MANUFACTURING PROFILE STATUS
// ============================================================

export const MANUFACTURING_PROFILE_STATUS = Object.freeze({
  DRAFT: 'draft',

  ACTIVE: 'active',

  INACTIVE: 'inactive',

  ARCHIVED: 'archived',
});

export const MANUFACTURING_PROFILE_PARAMETERS = Object.freeze({
  MIN_WALL_THICKNESS_MM: 'minWallThicknessMm',

  MIN_PRONG_DIAMETER_MM: 'minProngDiameterMm',

  MIN_PRONG_HEIGHT_MM: 'minProngHeightMm',

  MIN_GEMSTONE_CLEARANCE_MM: 'minGemstoneClearanceMm',

  MIN_CHANNEL_WALL_THICKNESS_MM: 'minChannelWallThicknessMm',

  MIN_BEZEL_THICKNESS_MM: 'minBezelThicknessMm',

  MIN_ENGRAVING_DEPTH_MM: 'minEngravingDepthMm',

  MIN_ENGRAVING_WIDTH_MM: 'minEngravingWidthMm',

  MIN_FEATURE_SIZE_MM: 'minFeatureSizeMm',

  MAX_MODEL_DIMENSION_MM: 'maxModelDimensionMm',

  CASTING_SHRINKAGE_PERCENT: 'castingShrinkagePercent',

  POLISHING_ALLOWANCE_MM: 'polishingAllowanceMm',

  PRINTER_COMPENSATION_MM: 'printerCompensationMm',

  MATERIAL_DENSITY_G_PER_CM3: 'materialDensityGPerCm3',
});

// ============================================================
// 62. MANUFACTURING VALIDATION CATEGORIES
// ============================================================

export const MANUFACTURING_VALIDATION_CATEGORIES = Object.freeze({
  GEOMETRY: 'geometry',

  TOPOLOGY: 'topology',

  DIMENSIONS: 'dimensions',

  WALL_THICKNESS: 'wall_thickness',

  GEMSTONE_SETTING: 'gemstone_setting',

  MATERIAL: 'material',

  PRINTABILITY: 'printability',

  CASTABILITY: 'castability',

  MESH: 'mesh',

  REVISION: 'revision',

  EXPORT: 'export',
});

// ============================================================
// 63. MANUFACTURING VALIDATION RULES
// ============================================================

export const MANUFACTURING_VALIDATION_RULES = Object.freeze({
  PROFILE_REQUIRED: 'PROFILE_REQUIRED',

  PROFILE_VERSION_REQUIRED: 'PROFILE_VERSION_REQUIRED',

  EXACT_GEOMETRY_REQUIRED: 'EXACT_GEOMETRY_REQUIRED',

  VALID_SOLID_REQUIRED: 'VALID_SOLID_REQUIRED',

  CLOSED_SOLID_REQUIRED: 'CLOSED_SOLID_REQUIRED',

  POSITIVE_VOLUME_REQUIRED: 'POSITIVE_VOLUME_REQUIRED',

  NO_SELF_INTERSECTIONS: 'NO_SELF_INTERSECTIONS',

  NO_INVALID_TOPOLOGY: 'NO_INVALID_TOPOLOGY',

  NO_DEGENERATE_GEOMETRY: 'NO_DEGENERATE_GEOMETRY',

  MINIMUM_WALL_THICKNESS: 'MINIMUM_WALL_THICKNESS',

  MINIMUM_PRONG_DIAMETER: 'MINIMUM_PRONG_DIAMETER',

  MINIMUM_PRONG_HEIGHT: 'MINIMUM_PRONG_HEIGHT',

  GEMSTONE_CLEARANCE: 'GEMSTONE_CLEARANCE',

  GEMSTONE_SEAT_VALIDATION: 'GEMSTONE_SEAT_VALIDATION',

  CHANNEL_WALL_THICKNESS: 'CHANNEL_WALL_THICKNESS',

  BEZEL_WALL_THICKNESS: 'BEZEL_WALL_THICKNESS',

  MINIMUM_ENGRAVING_DEPTH: 'MINIMUM_ENGRAVING_DEPTH',

  MINIMUM_ENGRAVING_WIDTH: 'MINIMUM_ENGRAVING_WIDTH',

  MINIMUM_FEATURE_SIZE: 'MINIMUM_FEATURE_SIZE',

  MAXIMUM_MODEL_DIMENSION: 'MAXIMUM_MODEL_DIMENSION',

  MATERIAL_DENSITY_REQUIRED: 'MATERIAL_DENSITY_REQUIRED',

  MATERIAL_PROFILE_COMPATIBILITY: 'MATERIAL_PROFILE_COMPATIBILITY',

  CASTING_ALLOWANCE_VALIDATION: 'CASTING_ALLOWANCE_VALIDATION',

  PRINTING_COMPENSATION_VALIDATION: 'PRINTING_COMPENSATION_VALIDATION',

  MANIFOLD_MESH_REQUIRED: 'MANIFOLD_MESH_REQUIRED',

  WATERTIGHT_MESH_REQUIRED: 'WATERTIGHT_MESH_REQUIRED',

  VALID_MESH_NORMALS: 'VALID_MESH_NORMALS',

  NO_DEGENERATE_TRIANGLES: 'NO_DEGENERATE_TRIANGLES',

  VALID_EXPORT_UNITS: 'VALID_EXPORT_UNITS',

  VALIDATION_REVISION_MATCH: 'VALIDATION_REVISION_MATCH',

  APPROVED_REVISION_REQUIRED: 'APPROVED_REVISION_REQUIRED',

  NO_UNRESOLVED_FEATURES: 'NO_UNRESOLVED_FEATURES',

  EXPORT_CHECKSUM_REQUIRED: 'EXPORT_CHECKSUM_REQUIRED',
});

// ============================================================
// 64. MANUFACTURING VALIDATION RULE METADATA
// ============================================================

function createManufacturingRule(id, category, severity, requiredForRelease = true) {
  return Object.freeze({
    id,

    category,

    severity,

    requiredForRelease,

    defaultStatus: VALIDATION_STATUS.NOT_RUN,

    failClosed: requiredForRelease,
  });
}

const manufacturingCategories = MANUFACTURING_VALIDATION_CATEGORIES;

const manufacturingRules = MANUFACTURING_VALIDATION_RULES;

export const MANUFACTURING_RULE_METADATA = deepFreeze({
  [manufacturingRules.PROFILE_REQUIRED]: createManufacturingRule(
    manufacturingRules.PROFILE_REQUIRED,
    manufacturingCategories.MATERIAL,
    VALIDATION_SEVERITY.CRITICAL,
  ),

  [manufacturingRules.EXACT_GEOMETRY_REQUIRED]: createManufacturingRule(
    manufacturingRules.EXACT_GEOMETRY_REQUIRED,
    manufacturingCategories.GEOMETRY,
    VALIDATION_SEVERITY.CRITICAL,
  ),

  [manufacturingRules.VALID_SOLID_REQUIRED]: createManufacturingRule(
    manufacturingRules.VALID_SOLID_REQUIRED,
    manufacturingCategories.TOPOLOGY,
    VALIDATION_SEVERITY.CRITICAL,
  ),

  [manufacturingRules.MINIMUM_WALL_THICKNESS]: createManufacturingRule(
    manufacturingRules.MINIMUM_WALL_THICKNESS,
    manufacturingCategories.WALL_THICKNESS,
    VALIDATION_SEVERITY.ERROR,
  ),

  [manufacturingRules.MINIMUM_PRONG_DIAMETER]: createManufacturingRule(
    manufacturingRules.MINIMUM_PRONG_DIAMETER,
    manufacturingCategories.GEMSTONE_SETTING,
    VALIDATION_SEVERITY.ERROR,
  ),

  [manufacturingRules.MINIMUM_PRONG_HEIGHT]: createManufacturingRule(
    manufacturingRules.MINIMUM_PRONG_HEIGHT,
    manufacturingCategories.GEMSTONE_SETTING,
    VALIDATION_SEVERITY.ERROR,
  ),

  [manufacturingRules.GEMSTONE_CLEARANCE]: createManufacturingRule(
    manufacturingRules.GEMSTONE_CLEARANCE,
    manufacturingCategories.GEMSTONE_SETTING,
    VALIDATION_SEVERITY.ERROR,
  ),

  [manufacturingRules.MANIFOLD_MESH_REQUIRED]: createManufacturingRule(
    manufacturingRules.MANIFOLD_MESH_REQUIRED,
    manufacturingCategories.MESH,
    VALIDATION_SEVERITY.CRITICAL,
  ),

  [manufacturingRules.WATERTIGHT_MESH_REQUIRED]: createManufacturingRule(
    manufacturingRules.WATERTIGHT_MESH_REQUIRED,
    manufacturingCategories.MESH,
    VALIDATION_SEVERITY.CRITICAL,
  ),

  [manufacturingRules.APPROVED_REVISION_REQUIRED]: createManufacturingRule(
    manufacturingRules.APPROVED_REVISION_REQUIRED,
    manufacturingCategories.REVISION,
    VALIDATION_SEVERITY.CRITICAL,
  ),

  [manufacturingRules.VALIDATION_REVISION_MATCH]: createManufacturingRule(
    manufacturingRules.VALIDATION_REVISION_MATCH,
    manufacturingCategories.REVISION,
    VALIDATION_SEVERITY.CRITICAL,
  ),
});

// ============================================================
// 65. MANUFACTURING VALIDATION DEFAULTS
// ============================================================

// Null values require a verified manufacturing profile.
// Kernel tolerances must never become manufacturing thresholds.

export const MANUFACTURING_THRESHOLD_DEFAULTS = Object.freeze({
  minWallThicknessMm: null,

  minProngDiameterMm: null,

  minProngHeightMm: null,

  minGemstoneClearanceMm: null,

  minChannelWallThicknessMm: null,

  minBezelThicknessMm: null,

  minEngravingDepthMm: null,

  minEngravingWidthMm: null,

  minFeatureSizeMm: null,

  maxModelDimensionMm: null,

  castingShrinkagePercent: null,

  polishingAllowanceMm: null,

  printerCompensationMm: null,

  materialDensityGPerCm3: null,
});

export const MANUFACTURING_VALIDATION_DEFAULTS = deepFreeze({
  requireProfile: true,

  requireVerifiedProfileVersion: true,

  requireExactGeometry: true,

  validateSolid: true,

  validateWallThickness: readBoolean(
    manufacturingConfig,
    ['validateWallThickness', 'validation.wallThickness'],
    true,
  ),

  validateProngDimensions: readBoolean(
    manufacturingConfig,
    ['validateProngDimensions', 'validation.prongDimensions'],
    true,
  ),

  validateGemstoneClearance: readBoolean(
    manufacturingConfig,
    ['validateGemstoneClearance', 'validation.gemstoneClearance'],
    true,
  ),

  validateMeshManifold: true,

  requireApprovedRevision: true,

  requireRevisionMatching: true,

  requireServerValidation: true,

  blockInvalidExport: true,

  blockMissingValidation: true,

  blockStaleValidation: true,

  blockUnverifiedMaterialDensity: true,

  allowPreviewExport: true,

  allowAutomaticApproval: false,

  thresholds: MANUFACTURING_THRESHOLD_DEFAULTS,
});

// ============================================================
// 66. MANUFACTURING RELEASE STATUS
// ============================================================

export const MANUFACTURING_RELEASE_STATUS = Object.freeze({
  NOT_READY: 'not_ready',

  VALIDATION_REQUIRED: 'validation_required',

  VALIDATING: 'validating',

  VALIDATION_FAILED: 'validation_failed',

  REVIEW_REQUIRED: 'review_required',

  APPROVED: 'approved',

  REJECTED: 'rejected',

  RELEASE_PENDING: 'release_pending',

  RELEASED: 'released',

  REVOKED: 'revoked',
});

export const MANUFACTURING_EXPORT_TYPES = Object.freeze({
  PREVIEW: 'preview',

  REVIEW: 'review',

  PRODUCTION: 'production',
});

export const MANUFACTURING_PACKAGE_ARTIFACTS = Object.freeze({
  EXACT_GEOMETRY: 'exact_geometry',

  STL_MESH: 'stl_mesh',

  STEP_MODEL: 'step_model',

  DIMENSION_REPORT: 'dimension_report',

  BILL_OF_MATERIALS: 'bill_of_materials',

  VALIDATION_REPORT: 'validation_report',

  MANUFACTURING_PROFILE: 'manufacturing_profile',

  PROCESS_ALLOWANCES: 'process_allowances',

  REVISION_METADATA: 'revision_metadata',

  UNIT_METADATA: 'unit_metadata',

  CHECKSUM_MANIFEST: 'checksum_manifest',
});

// ============================================================
// 67. MANUFACTURING BLOCKING STATUSES
// ============================================================

export const MANUFACTURING_BLOCKING_STATUSES = Object.freeze([
  VALIDATION_STATUS.NOT_RUN,

  VALIDATION_STATUS.PENDING,

  VALIDATION_STATUS.RUNNING,

  VALIDATION_STATUS.FAILED,

  VALIDATION_STATUS.ERROR,

  VALIDATION_STATUS.STALE,

  VALIDATION_STATUS.SKIPPED,

  VALIDATION_STATUS.CANCELLED,
]);

export const MANUFACTURING_BLOCKING_SEVERITIES = Object.freeze([
  VALIDATION_SEVERITY.ERROR,

  VALIDATION_SEVERITY.CRITICAL,
]);

// ============================================================
// 68. CAD HISTORY COMMAND TYPES
// ============================================================

export const CAD_COMMAND_TYPES = Object.freeze({
  CREATE_OBJECT: 'create_object',

  UPDATE_OBJECT: 'update_object',

  DELETE_OBJECT: 'delete_object',

  DUPLICATE_OBJECT: 'duplicate_object',

  TRANSFORM_OBJECT: 'transform_object',

  SET_OBJECT_VISIBILITY: 'set_object_visibility',

  SET_OBJECT_LOCK: 'set_object_lock',

  SET_OBJECT_MATERIAL: 'set_object_material',

  CREATE_FEATURE: 'create_feature',

  UPDATE_FEATURE: 'update_feature',

  DELETE_FEATURE: 'delete_feature',

  SUPPRESS_FEATURE: 'suppress_feature',

  RESTORE_FEATURE: 'restore_feature',

  REORDER_FEATURE: 'reorder_feature',

  CREATE_SKETCH: 'create_sketch',

  UPDATE_SKETCH: 'update_sketch',

  ADD_CONSTRAINT: 'add_constraint',

  UPDATE_CONSTRAINT: 'update_constraint',

  REMOVE_CONSTRAINT: 'remove_constraint',

  BOOLEAN_OPERATION: 'boolean_operation',

  CREATE_GROUP: 'create_group',

  DELETE_GROUP: 'delete_group',

  CREATE_LAYER: 'create_layer',

  UPDATE_LAYER: 'update_layer',

  DELETE_LAYER: 'delete_layer',

  MOVE_OBJECT_TO_LAYER: 'move_object_to_layer',

  IMPORT_GEOMETRY: 'import_geometry',

  REPAIR_GEOMETRY: 'repair_geometry',

  BATCH: 'batch',
});

export const CAD_COMMAND_STATUS = Object.freeze({
  CREATED: 'created',

  EXECUTING: 'executing',

  COMMITTED: 'committed',

  UNDONE: 'undone',

  REDONE: 'redone',

  CANCELLED: 'cancelled',

  FAILED: 'failed',
});

export const CAD_HISTORY_DEFAULTS = deepFreeze({
  enabled: readBoolean(workspaceConfig, ['history.enabled', 'enableUndoRedo'], true),

  limit: readPositiveNumber(workspaceConfig, ['history.limit', 'historyLimit'], 100),

  clearRedoOnNewCommand: true,

  recordCommittedCommandsOnly: true,

  groupCompoundOperations: true,

  excludeSelectionChanges: true,

  excludeCameraChanges: true,

  excludeHoverChanges: true,

  preserveFeatureGraphConsistency: true,

  preserveApprovedRevisionImmutability: true,
});

// ============================================================
// 69. CAD LAYER TYPES
// ============================================================

export const CAD_LAYER_TYPES = Object.freeze({
  DEFAULT: 'default',

  GEOMETRY: 'geometry',

  SKETCH: 'sketch',

  CONSTRUCTION: 'construction',

  GEMSTONE: 'gemstone',

  SETTING: 'setting',

  REFERENCE: 'reference',

  ANNOTATION: 'annotation',

  MANUFACTURING: 'manufacturing',

  CUSTOM: 'custom',
});

export const DEFAULT_CAD_LAYERS = deepFreeze([
  {
    id: 'default',

    name: 'Default',

    type: CAD_LAYER_TYPES.DEFAULT,

    visible: true,

    locked: false,

    color: '#9CA3AF',

    order: 0,
  },

  {
    id: 'metal',

    name: 'Metal Geometry',

    type: CAD_LAYER_TYPES.GEOMETRY,

    visible: true,

    locked: false,

    color: '#D4AF37',

    order: 1,
  },

  {
    id: 'gemstones',

    name: 'Gemstones',

    type: CAD_LAYER_TYPES.GEMSTONE,

    visible: true,

    locked: false,

    color: '#BAE6FD',

    order: 2,
  },

  {
    id: 'settings',

    name: 'Settings',

    type: CAD_LAYER_TYPES.SETTING,

    visible: true,

    locked: false,

    color: '#C0C0C0',

    order: 3,
  },

  {
    id: 'sketches',

    name: 'Sketches',

    type: CAD_LAYER_TYPES.SKETCH,

    visible: true,

    locked: false,

    color: '#38BDF8',

    order: 4,
  },

  {
    id: 'construction',

    name: 'Construction Geometry',

    type: CAD_LAYER_TYPES.CONSTRUCTION,

    visible: true,

    locked: false,

    color: '#64748B',

    order: 5,
  },

  {
    id: 'reference',

    name: 'Reference Geometry',

    type: CAD_LAYER_TYPES.REFERENCE,

    visible: true,

    locked: true,

    color: '#A78BFA',

    order: 6,
  },

  {
    id: 'dimensions',

    name: 'Dimensions',

    type: CAD_LAYER_TYPES.ANNOTATION,

    visible: true,

    locked: false,

    color: '#22C55E',

    order: 7,
  },
]);

// ============================================================
// 70. CAD VIEWPORT COLORS
// ============================================================

export const CAD_VIEWPORT_COLORS = deepFreeze({
  dark: {
    background: '#111827',

    gridMinor: '#263244',

    gridMajor: '#374151',

    geometry: '#CBD5E1',

    edge: '#94A3B8',

    selected: '#0D9488',

    hover: '#5EEAD4',

    sketch: '#38BDF8',

    construction: '#64748B',

    dimension: '#22C55E',

    warning: '#F59E0B',

    error: '#EF4444',
  },

  light: {
    background: '#F8FAFC',

    gridMinor: '#E2E8F0',

    gridMajor: '#CBD5E1',

    geometry: '#94A3B8',

    edge: '#475569',

    selected: '#0F766E',

    hover: '#0D9488',

    sketch: '#0284C7',

    construction: '#64748B',

    dimension: '#15803D',

    warning: '#D97706',

    error: '#DC2626',
  },

  axes: {
    x: '#EF4444',

    y: '#22C55E',

    z: '#3B82F6',
  },

  constraints: {
    underConstrained: '#38BDF8',

    fullyConstrained: '#22C55E',

    overConstrained: '#EF4444',

    construction: '#94A3B8',

    reference: '#A78BFA',
  },
});

// ============================================================
// 71. CAD MATERIAL PREVIEW PRESETS
// ============================================================

// Visual PBR values only.
// These presets do not define alloy composition or density.

export const CAD_MATERIAL_PREVIEW_PRESETS = deepFreeze({
  yellowGold: {
    id: 'yellow_gold',

    label: 'Yellow Gold',

    color: '#D4AF37',

    metalness: 1,

    roughness: 0.2,

    previewOnly: true,
  },

  roseGold: {
    id: 'rose_gold',

    label: 'Rose Gold',

    color: '#B76E79',

    metalness: 1,

    roughness: 0.22,

    previewOnly: true,
  },

  whiteGold: {
    id: 'white_gold',

    label: 'White Gold',

    color: '#D9D9D6',

    metalness: 1,

    roughness: 0.18,

    previewOnly: true,
  },

  silver: {
    id: 'silver',

    label: 'Silver',

    color: '#C0C0C0',

    metalness: 1,

    roughness: 0.16,

    previewOnly: true,
  },

  platinum: {
    id: 'platinum',

    label: 'Platinum',

    color: '#E5E4E2',

    metalness: 1,

    roughness: 0.2,

    previewOnly: true,
  },

  diamond: {
    id: 'diamond',

    label: 'Diamond',

    color: '#FFFFFF',

    metalness: 0,

    roughness: 0.02,

    transmission: 1,

    ior: 2.417,

    previewOnly: true,
  },

  ruby: {
    id: 'ruby',

    label: 'Ruby',

    color: '#E0115F',

    metalness: 0,

    roughness: 0.04,

    transmission: 0.9,

    ior: 1.765,

    previewOnly: true,
  },

  emerald: {
    id: 'emerald',

    label: 'Emerald',

    color: '#009B77',

    metalness: 0,

    roughness: 0.05,

    transmission: 0.9,

    ior: 1.58,

    previewOnly: true,
  },
});

// ============================================================
// 72. CAD WORKSPACE PANELS
// ============================================================

export const CAD_WORKSPACE_PANELS = Object.freeze({
  TOOLBAR: 'toolbar',

  OBJECT_EXPLORER: 'object_explorer',

  FEATURE_TREE: 'feature_tree',

  PROPERTIES: 'properties',

  LAYERS: 'layers',

  MATERIALS: 'materials',

  GEMSTONES: 'gemstones',

  COMPONENT_LIBRARY: 'component_library',

  MEASUREMENTS: 'measurements',

  MANUFACTURING: 'manufacturing',

  VALIDATION: 'validation',

  COMMAND_HISTORY: 'command_history',

  STATUS_BAR: 'status_bar',

  VIEW_CUBE: 'view_cube',

  DEBUG: 'debug',
});

export const CAD_PANEL_POSITIONS = Object.freeze({
  TOP: 'top',

  LEFT: 'left',

  RIGHT: 'right',

  BOTTOM: 'bottom',

  FLOATING: 'floating',
});

export const CAD_PANEL_DEFAULTS = deepFreeze({
  toolbar: {
    position: CAD_PANEL_POSITIONS.LEFT,

    visible: true,

    width: 56,
  },

  objectExplorer: {
    position: CAD_PANEL_POSITIONS.LEFT,

    visible: true,

    width: 260,
  },

  properties: {
    position: CAD_PANEL_POSITIONS.RIGHT,

    visible: true,

    width: 320,
  },

  layers: {
    position: CAD_PANEL_POSITIONS.RIGHT,

    visible: true,
  },

  featureTree: {
    position: CAD_PANEL_POSITIONS.LEFT,

    visible: true,
  },

  statusBar: {
    position: CAD_PANEL_POSITIONS.BOTTOM,

    visible: true,

    height: 28,
  },

  commandHistory: {
    position: CAD_PANEL_POSITIONS.BOTTOM,

    visible: false,

    height: 180,
  },
});

// ============================================================
// 73. CAD KEYBOARD SHORTCUTS
// ============================================================

export const CAD_SHORTCUT_ACTIONS = Object.freeze({
  SELECT: 'select',

  SELECT_ALL: 'select_all',

  DESELECT_ALL: 'deselect_all',

  MOVE: 'move',

  ROTATE: 'rotate',

  SCALE: 'scale',

  DELETE: 'delete',

  DUPLICATE: 'duplicate',

  UNDO: 'undo',

  REDO: 'redo',

  SAVE: 'save',

  FIT_ALL: 'fit_all',

  FIT_SELECTION: 'fit_selection',

  TOGGLE_GRID: 'toggle_grid',

  TOGGLE_SNAP: 'toggle_snap',

  CANCEL: 'cancel',

  CONFIRM: 'confirm',

  HIDE: 'hide',

  SHOW_ALL: 'show_all',

  ISOLATE: 'isolate',

  TOP_VIEW: 'top_view',

  FRONT_VIEW: 'front_view',

  RIGHT_VIEW: 'right_view',

  ISOMETRIC_VIEW: 'isometric_view',
});

export const CAD_KEYBOARD_SHORTCUTS = deepFreeze({
  [CAD_SHORTCUT_ACTIONS.SELECT]: ['KeyQ'],

  [CAD_SHORTCUT_ACTIONS.SELECT_ALL]: ['Mod+KeyA'],

  [CAD_SHORTCUT_ACTIONS.DESELECT_ALL]: ['Mod+Shift+KeyA'],

  [CAD_SHORTCUT_ACTIONS.MOVE]: ['KeyG'],

  [CAD_SHORTCUT_ACTIONS.ROTATE]: ['KeyR'],

  [CAD_SHORTCUT_ACTIONS.SCALE]: ['KeyS'],

  [CAD_SHORTCUT_ACTIONS.DELETE]: ['Delete'],

  [CAD_SHORTCUT_ACTIONS.DUPLICATE]: ['Mod+KeyD'],

  [CAD_SHORTCUT_ACTIONS.UNDO]: ['Mod+KeyZ'],

  [CAD_SHORTCUT_ACTIONS.REDO]: ['Mod+Shift+KeyZ', 'Mod+KeyY'],

  [CAD_SHORTCUT_ACTIONS.SAVE]: ['Mod+KeyS'],

  [CAD_SHORTCUT_ACTIONS.FIT_ALL]: ['Home'],

  [CAD_SHORTCUT_ACTIONS.FIT_SELECTION]: ['KeyF'],

  [CAD_SHORTCUT_ACTIONS.TOGGLE_GRID]: ['Shift+KeyG'],

  [CAD_SHORTCUT_ACTIONS.TOGGLE_SNAP]: ['Shift+KeyS'],

  [CAD_SHORTCUT_ACTIONS.CANCEL]: ['Escape'],

  [CAD_SHORTCUT_ACTIONS.CONFIRM]: ['Enter'],

  [CAD_SHORTCUT_ACTIONS.HIDE]: ['KeyH'],

  [CAD_SHORTCUT_ACTIONS.SHOW_ALL]: ['Shift+KeyH'],

  [CAD_SHORTCUT_ACTIONS.ISOLATE]: ['KeyI'],

  [CAD_SHORTCUT_ACTIONS.TOP_VIEW]: ['Numpad7'],

  [CAD_SHORTCUT_ACTIONS.FRONT_VIEW]: ['Numpad1'],

  [CAD_SHORTCUT_ACTIONS.RIGHT_VIEW]: ['Numpad3'],

  [CAD_SHORTCUT_ACTIONS.ISOMETRIC_VIEW]: ['Numpad0'],
});

export const CAD_SHORTCUT_DEFAULTS = Object.freeze({
  modifierAlias: 'Mod',

  macModifier: 'Meta',

  defaultModifier: 'Control',

  usePhysicalKeyCodes: true,

  ignoreEditableElements: true,

  ignoreContentEditable: true,

  ignoreCompositionEvents: true,

  ignoreRepeatedDestructiveCommands: true,

  requireActiveWorkspace: true,
});

// ============================================================
// 74. JEWELLERY MODELLING DEFAULTS
// ============================================================

export const JEWELLERY_MODELLING_DEFAULTS = deepFreeze({
  category: readConfig(jewelleryConfig, ['defaultCategory', 'category'], JEWELLERY_CATEGORIES.RING),

  ring: {
    type: RING_TYPES.WEDDING_BAND,

    profile: RING_PROFILE_TYPES.RECTANGULAR,

    innerDiameterMm: readPositiveNumber(
      jewelleryConfig,
      ['ring.innerDiameterMm', 'ring.defaultInnerDiameterMm', 'ringDefaultInnerDiameterMm'],
      18,
    ),

    bandWidthMm: readPositiveNumber(
      jewelleryConfig,
      ['ring.bandWidthMm', 'ring.defaultBandWidthMm', 'ringDefaultBandWidthMm'],
      3,
    ),

    radialThicknessMm: readPositiveNumber(
      jewelleryConfig,
      ['ring.radialThicknessMm', 'ring.defaultRadialThicknessMm', 'ringDefaultRadialThicknessMm'],
      1.8,
    ),
  },

  gemstone: {
    shape: readConfig(
      jewelleryConfig,
      ['gemstone.defaultShape', 'gemstone.shape', 'gemstoneDefaultShape'],
      GEMSTONE_SHAPES.ROUND,
    ),

    diameterMm: readPositiveNumber(
      jewelleryConfig,
      ['gemstone.defaultDiameterMm', 'gemstone.diameterMm', 'gemstoneDefaultDiameterMm'],
      5,
    ),

    cut: GEMSTONE_CUT_TYPES.BRILLIANT,
  },

  setting: {
    type: readConfig(
      jewelleryConfig,
      ['setting.defaultType', 'setting.type', 'settingDefaultType'],
      SETTING_TYPES.PRONG,
    ),

    prongCount: readPositiveNumber(
      jewelleryConfig,
      ['setting.defaultProngCount', 'setting.prongCount', 'settingDefaultProngCount'],
      4,
    ),

    prongType: PRONG_TYPES.ROUND,
  },

  requireMaterialSelectionForWeight: true,

  requireManufacturingProfileForProduction: true,

  manufacturingCertified: false,
});

// ============================================================
// 75. CAD TOOL DEFINITION FACTORY
// ============================================================

function createToolDefinition(id, label, category, options = {}) {
  return deepFreeze({
    id,

    label,

    category,

    requiresKernel: false,

    requiresSelection: false,

    minimumSelection: 0,

    requiresSketch: false,

    mutatesGeometry: false,

    supportsPreview: false,

    supportsUndo: false,

    requiredCapability: null,

    ...options,
  });
}

// ============================================================
// 76. CAD TOOL REGISTRY
// ============================================================

const toolCategories = CAD_TOOL_CATEGORIES;

const capabilities = CAD_KERNEL_CAPABILITIES;

const kernelMutationOptions = Object.freeze({
  requiresKernel: true,

  mutatesGeometry: true,

  supportsPreview: true,

  supportsUndo: true,
});

const selectionMutationOptions = Object.freeze({
  ...kernelMutationOptions,

  requiresSelection: true,

  minimumSelection: 1,
});

const toolOverrides = {
  [CAD_TOOLS.SELECT]: {
    label: 'Select',

    category: toolCategories.SELECTION,
  },

  [CAD_TOOLS.BOX_SELECT]: {
    label: 'Box Select',

    category: toolCategories.SELECTION,
  },

  [CAD_TOOLS.LASSO_SELECT]: {
    label: 'Lasso Select',

    category: toolCategories.SELECTION,
  },

  [CAD_TOOLS.MOVE]: {
    label: 'Move',

    category: toolCategories.TRANSFORMATION,

    ...selectionMutationOptions,

    requiredCapability: capabilities.TRANSFORM,
  },

  [CAD_TOOLS.ROTATE]: {
    label: 'Rotate',

    category: toolCategories.TRANSFORMATION,

    ...selectionMutationOptions,

    requiredCapability: capabilities.TRANSFORM,
  },

  [CAD_TOOLS.SCALE]: {
    label: 'Scale',

    category: toolCategories.TRANSFORMATION,

    ...selectionMutationOptions,

    requiredCapability: capabilities.TRANSFORM,
  },

  [CAD_TOOLS.BOX]: {
    label: 'Box',

    category: toolCategories.PRIMITIVE,

    ...kernelMutationOptions,

    requiredCapability: capabilities.PRIMITIVES,
  },

  [CAD_TOOLS.CYLINDER]: {
    label: 'Cylinder',

    category: toolCategories.PRIMITIVE,

    ...kernelMutationOptions,

    requiredCapability: capabilities.PRIMITIVES,
  },

  [CAD_TOOLS.SPHERE]: {
    label: 'Sphere',

    category: toolCategories.PRIMITIVE,

    ...kernelMutationOptions,

    requiredCapability: capabilities.PRIMITIVES,
  },

  [CAD_TOOLS.EXTRUDE]: {
    label: 'Extrude',

    category: toolCategories.MODELLING,

    ...selectionMutationOptions,

    requiresSketch: true,

    requiredCapability: capabilities.EXTRUDE,
  },

  [CAD_TOOLS.REVOLVE]: {
    label: 'Revolve',

    category: toolCategories.MODELLING,

    ...selectionMutationOptions,

    requiredCapability: capabilities.REVOLVE,
  },

  [CAD_TOOLS.SWEEP]: {
    label: 'Sweep',

    category: toolCategories.MODELLING,

    ...selectionMutationOptions,

    minimumSelection: 2,

    requiredCapability: capabilities.SWEEP,
  },

  [CAD_TOOLS.LOFT]: {
    label: 'Loft',

    category: toolCategories.MODELLING,

    ...selectionMutationOptions,

    minimumSelection: 2,

    requiredCapability: capabilities.LOFT,
  },

  [CAD_TOOLS.UNION]: {
    label: 'Boolean Union',

    category: toolCategories.BOOLEAN,

    ...selectionMutationOptions,

    minimumSelection: 2,

    requiredCapability: capabilities.BOOLEAN_UNION,
  },

  [CAD_TOOLS.SUBTRACT]: {
    label: 'Boolean Subtract',

    category: toolCategories.BOOLEAN,

    ...selectionMutationOptions,

    minimumSelection: 2,

    requiredCapability: capabilities.BOOLEAN_SUBTRACT,
  },

  [CAD_TOOLS.INTERSECT]: {
    label: 'Boolean Intersect',

    category: toolCategories.BOOLEAN,

    ...selectionMutationOptions,

    minimumSelection: 2,

    requiredCapability: capabilities.BOOLEAN_INTERSECT,
  },

  [CAD_TOOLS.FILLET]: {
    label: 'Fillet',

    category: toolCategories.MODIFICATION,

    ...selectionMutationOptions,

    requiredCapability: capabilities.FILLET,
  },

  [CAD_TOOLS.CHAMFER]: {
    label: 'Chamfer',

    category: toolCategories.MODIFICATION,

    ...selectionMutationOptions,

    requiredCapability: capabilities.CHAMFER,
  },

  [CAD_TOOLS.RING_BUILDER]: {
    label: 'Ring Builder',

    category: toolCategories.JEWELLERY,

    ...kernelMutationOptions,

    requiredCapability: capabilities.EXACT_BREP,
  },

  [CAD_TOOLS.GEMSTONE_BUILDER]: {
    label: 'Gemstone Builder',

    category: toolCategories.JEWELLERY,

    ...kernelMutationOptions,

    requiredCapability: capabilities.EXACT_BREP,
  },

  [CAD_TOOLS.SETTING_BUILDER]: {
    label: 'Setting Builder',

    category: toolCategories.JEWELLERY,

    ...kernelMutationOptions,

    requiredCapability: capabilities.EXACT_BREP,
  },

  [CAD_TOOLS.MEASURE_DISTANCE]: {
    label: 'Measure Distance',

    category: toolCategories.MEASUREMENT,

    requiresSelection: true,

    minimumSelection: 2,
  },

  [CAD_TOOLS.MEASURE_VOLUME]: {
    label: 'Measure Volume',

    category: toolCategories.MEASUREMENT,

    requiresKernel: true,

    requiresSelection: true,

    minimumSelection: 1,

    requiredCapability: capabilities.MASS_PROPERTIES,
  },

  [CAD_TOOLS.VALIDATE_GEOMETRY]: {
    label: 'Validate Geometry',

    category: toolCategories.INSPECTION,

    requiresKernel: true,

    requiresSelection: true,

    minimumSelection: 1,

    requiredCapability: capabilities.GEOMETRY_VALIDATION,
  },
};

function formatToolLabel(id) {
  return id
    .split('_')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

export const CAD_TOOL_REGISTRY = deepFreeze(
  Object.fromEntries(
    Object.values(CAD_TOOLS).map((id) => {
      const override = toolOverrides[id];

      const definition = createToolDefinition(
        id,

        override?.label ?? formatToolLabel(id),

        override?.category ?? CAD_TOOL_CATEGORIES.MODELLING,

        {
          ...override,

          implementationStatus: 'not_implemented',

          enabledByDefault: false,
        },
      );

      return [id, definition];
    }),
  ),
);

// ============================================================
// 77. CAD WORKSPACE DEFAULTS
// ============================================================

export const CAD_WORKSPACE_DEFAULTS = deepFreeze({
  activeTool: readConfig(workspaceConfig, ['defaultTool', 'tools.default'], CAD_TOOLS.SELECT),

  toolState: CAD_TOOL_STATES.IDLE,

  interactionMode: VIEWPORT_INTERACTION_MODES.MODELLING,

  viewportMode: VIEWPORT_MODES.PERSPECTIVE,

  viewportLayout: VIEWPORT_LAYOUTS.SINGLE,

  displayMode: VIEWPORT_DISPLAY_MODES.SHADED_WITH_EDGES,

  selectionMode: SELECTION_MODES.OBJECT,

  transformationMode: TRANSFORMATION_MODES.NONE,

  transformationSpace: TRANSFORMATION_SPACES.WORLD,

  coordinateSystem: COORDINATE_SYSTEMS.WORLD,

  activeWorkplane: WORKPLANE_TYPES.XY,

  tessellationQuality: readConfig(
    tessellationConfig,
    ['defaultQuality', 'quality'],
    TESSELLATION_QUALITY.MEDIUM,
  ),

  maxObjects: readPositiveNumber(
    workspaceConfig,
    ['limits.maxProjectObjects', 'maxProjectObjects'],
    1000,
  ),

  showViewCube: readBoolean(workspaceConfig, ['viewport.showViewCube', 'showViewCube'], true),

  enableTransformGizmo: readBoolean(
    workspaceConfig,
    ['transformation.enableGizmo', 'enableTransformGizmo'],
    true,
  ),

  enableKeyboardShortcuts: readBoolean(
    workspaceConfig,
    ['enableKeyboardShortcuts', 'keyboard.enabled'],
    true,
  ),

  confirmDelete: readBoolean(workspaceConfig, ['confirmDelete', 'confirmation.delete'], true),

  lengthUnit: CANONICAL_UNITS.LENGTH,

  angleUnit: CANONICAL_UNITS.ANGLE,

  displayLengthUnit: DISPLAY_UNITS.LENGTH,

  displayAngleUnit: DISPLAY_UNITS.ANGLE,
});

// ============================================================
// 78. GENERIC CAD ENUM VALIDATION
// ============================================================

export function isValidCadEnumValue(enumObject, value) {
  if (enumObject === null || typeof enumObject !== 'object') {
    return false;
  }

  return Object.values(enumObject).includes(value);
}

export function assertCadEnumValue(enumObject, value, name = 'CAD value') {
  if (!isValidCadEnumValue(enumObject, value)) {
    throw new TypeError(`Invalid ${name}: ${String(value)}`);
  }

  return value;
}

// ============================================================
// 79. CAD TYPE VALIDATION HELPERS
// ============================================================

export function isValidCadObjectType(type) {
  return isValidCadEnumValue(CAD_OBJECT_TYPES, type);
}

export function isValidGeometryType(type) {
  return isValidCadEnumValue(GEOMETRY_TYPES, type);
}

export function isValidCadTool(tool) {
  return isValidCadEnumValue(CAD_TOOLS, tool);
}

export function isValidBooleanOperation(operation) {
  return isValidCadEnumValue(BOOLEAN_OPERATIONS, operation);
}

export function isValidTransformationMode(mode) {
  return isValidCadEnumValue(TRANSFORMATION_MODES, mode);
}

export function isValidSelectionMode(mode) {
  return isValidCadEnumValue(SELECTION_MODES, mode);
}

export function isValidSketchEntityType(type) {
  return isValidCadEnumValue(SKETCH_ENTITY_TYPES, type);
}

export function isValidConstraintType(type) {
  return isValidCadEnumValue(CONSTRAINT_TYPES, type);
}

export function isValidFeatureType(type) {
  return isValidCadEnumValue(FEATURE_TYPES, type);
}

export function isValidViewportMode(mode) {
  return isValidCadEnumValue(VIEWPORT_MODES, mode);
}

export function isValidSnapMode(mode) {
  return isValidCadEnumValue(SNAP_MODES, mode);
}

export function isValidKernelStatus(status) {
  return isValidCadEnumValue(CAD_KERNEL_STATUS, status);
}

export function isValidWorkerOperation(operation) {
  return isValidCadEnumValue(WORKER_OPERATION_TYPES, operation);
}

export function isValidJewelleryCategory(category) {
  return isValidCadEnumValue(JEWELLERY_CATEGORIES, category);
}

export function isValidGemstoneShape(shape) {
  return isValidCadEnumValue(GEMSTONE_SHAPES, shape);
}

export function isValidSettingType(type) {
  return isValidCadEnumValue(SETTING_TYPES, type);
}

// ============================================================
// 80. CAD TOOL ACCESSORS
// ============================================================

export function getCadToolDefinition(tool) {
  assertCadEnumValue(CAD_TOOLS, tool, 'CAD tool');

  return CAD_TOOL_REGISTRY[tool];
}

export function getCadToolsByCategory(category) {
  assertCadEnumValue(CAD_TOOL_CATEGORIES, category, 'CAD tool category');

  return Object.freeze(
    Object.values(CAD_TOOL_REGISTRY).filter((tool) => tool.category === category),
  );
}

export function doesToolRequireKernel(tool) {
  return getCadToolDefinition(tool).requiresKernel;
}

export function doesToolRequireSelection(tool) {
  return getCadToolDefinition(tool).requiresSelection;
}

// ============================================================
// 81. CAD TOOL AVAILABILITY
// ============================================================

export function getCadToolAvailability(
  tool,
  {
    kernelStatus = CAD_KERNEL_STATUS.UNINITIALIZED,

    capabilities: runtimeCapabilities = {},

    implementedTools = [],

    selectionCount = 0,

    readOnly = true,

    hasActiveSketch = false,
  } = {},
) {
  const definition = getCadToolDefinition(tool);

  const reasons = [];

  if (!Array.isArray(implementedTools) || !implementedTools.includes(tool)) {
    reasons.push('TOOL_NOT_IMPLEMENTED');
  }

  if (readOnly && definition.mutatesGeometry) {
    reasons.push('WORKSPACE_READ_ONLY');
  }

  if (definition.requiresKernel && kernelStatus !== CAD_KERNEL_STATUS.READY) {
    reasons.push('KERNEL_NOT_READY');
  }

  if (
    !Number.isSafeInteger(selectionCount) ||
    selectionCount < 0 ||
    (definition.requiresSelection && selectionCount < definition.minimumSelection)
  ) {
    reasons.push('INSUFFICIENT_SELECTION');
  }

  if (definition.requiresSketch && !hasActiveSketch) {
    reasons.push('ACTIVE_SKETCH_REQUIRED');
  }

  if (definition.requiredCapability !== null) {
    const capability = runtimeCapabilities[definition.requiredCapability];

    if (capability?.status !== CAPABILITY_STATUS.SUPPORTED || capability?.verified !== true) {
      reasons.push('CAPABILITY_NOT_VERIFIED');
    }
  }

  return deepFreeze({
    tool,

    available: reasons.length === 0,

    reasons,
  });
}

// ============================================================
// 82. CAMERA PRESET ACCESSORS
// ============================================================

export function getCameraPreset(preset) {
  if (!Object.hasOwn(CAMERA_PRESETS, preset)) {
    throw new TypeError(`Unknown camera preset: ${String(preset)}`);
  }

  return CAMERA_PRESETS[preset];
}

export function getViewportCameraPreset(preset) {
  const camera = getCameraPreset(preset);

  return deepFreeze({
    ...camera,

    position: cadPointToViewport(camera.position),

    target: cadPointToViewport(camera.target),

    up: cadPointToViewport(camera.up),

    ...(camera.direction
      ? {
          direction: cadPointToViewport(camera.direction),
        }
      : {}),
  });
}

export function getCameraPresetOptions() {
  return deepFreeze(
    Object.values(CAMERA_PRESETS).map((preset) => ({
      value: preset.id,

      label: preset.label,

      type: preset.type,
    })),
  );
}

// ============================================================
// 83. TESSELLATION PRESET ACCESSORS
// ============================================================

export function getTessellationPreset(quality) {
  if (!Object.hasOwn(TESSELLATION_PRESETS, quality)) {
    throw new TypeError(`Unknown tessellation preset: ${String(quality)}`);
  }

  return TESSELLATION_PRESETS[quality];
}

export function getTessellationPresetOptions() {
  return deepFreeze(
    Object.values(TESSELLATION_PRESETS).map((preset) => ({
      value: preset.id,

      label: preset.label,

      linearDeflectionMm: preset.linearDeflectionMm,

      angularDeflectionRad: preset.angularDeflectionRad,
    })),
  );
}

export function isValidTessellationSettings(settings) {
  return (
    settings !== null &&
    typeof settings === 'object' &&
    isFiniteNumber(settings.linearDeflectionMm) &&
    settings.linearDeflectionMm >= TESSELLATION_LIMITS.minimumLinearDeflectionMm &&
    isFiniteNumber(settings.angularDeflectionRad) &&
    settings.angularDeflectionRad > 0 &&
    settings.angularDeflectionRad <= TESSELLATION_LIMITS.maximumAngularDeflectionRad &&
    typeof settings.relative === 'boolean' &&
    typeof settings.computeNormals === 'boolean'
  );
}

// ============================================================
// 84. WORKPLANE ACCESSORS
// ============================================================

export function getWorkplanePreset(type) {
  if (!Object.hasOwn(WORKPLANE_PRESETS, type)) {
    throw new TypeError(`Unknown workplane preset: ${String(type)}`);
  }

  return WORKPLANE_PRESETS[type];
}

export function getWorkplaneOptions() {
  return deepFreeze(
    Object.values(WORKPLANE_PRESETS).map((plane) => ({
      value: plane.id,

      label: plane.label,
    })),
  );
}

// ============================================================
// 85. MANUFACTURING VALIDATION HELPERS
// ============================================================

export function isBlockingValidationStatus(status) {
  if (!isValidCadEnumValue(VALIDATION_STATUS, status)) {
    return true;
  }

  return MANUFACTURING_BLOCKING_STATUSES.includes(status);
}

export function isBlockingValidationSeverity(severity) {
  if (!isValidCadEnumValue(VALIDATION_SEVERITY, severity)) {
    return true;
  }

  return MANUFACTURING_BLOCKING_SEVERITIES.includes(severity);
}

export function getManufacturingRuleMetadata(ruleId) {
  assertCadEnumValue(MANUFACTURING_VALIDATION_RULES, ruleId, 'manufacturing rule');

  return (
    MANUFACTURING_RULE_METADATA[ruleId] ??
    createManufacturingRule(
      ruleId,

      MANUFACTURING_VALIDATION_CATEGORIES.GEOMETRY,

      VALIDATION_SEVERITY.ERROR,

      true,
    )
  );
}

// ============================================================
// 86. MANUFACTURING CLIENT-SIDE RELEASE CHECK
// ============================================================

// This is a preliminary UI gate, not production authorization.
// Backend authorization and independent validation are required.

function isPassedRuleResult(result) {
  return (
    result !== null &&
    typeof result === 'object' &&
    result.status === VALIDATION_STATUS.PASSED &&
    isValidCadEnumValue(VALIDATION_SEVERITY, result.severity) &&
    !isBlockingValidationSeverity(result.severity)
  );
}

function hasRequiredRuleResults(requiredRuleIds, results) {
  if (!Array.isArray(requiredRuleIds) || requiredRuleIds.length === 0 || !Array.isArray(results)) {
    return false;
  }

  const uniqueRuleIds = new Set(requiredRuleIds);

  if (uniqueRuleIds.size !== requiredRuleIds.length) {
    return false;
  }

  return requiredRuleIds.every((ruleId) => {
    if (!isValidCadEnumValue(MANUFACTURING_VALIDATION_RULES, ruleId)) {
      return false;
    }

    const matches = results.filter((result) => result?.ruleId === ruleId);

    return matches.length === 1 && isPassedRuleResult(matches[0]);
  });
}

export function getManufacturingReleaseEligibility({
  projectId,

  revisionId,

  geometryFingerprint,

  approval,

  profile,

  validation,

  requiredRuleIds = [],
} = {}) {
  const reasons = [];

  if (
    typeof projectId !== 'string' ||
    projectId.trim() === '' ||
    typeof revisionId !== 'string' ||
    revisionId.trim() === ''
  ) {
    reasons.push('PROJECT_REVISION_REQUIRED');
  }

  if (typeof geometryFingerprint !== 'string' || geometryFingerprint.trim() === '') {
    reasons.push('GEOMETRY_FINGERPRINT_REQUIRED');
  }

  if (
    !profile?.id ||
    !profile?.version ||
    profile.status !== MANUFACTURING_PROFILE_STATUS.ACTIVE ||
    profile.verified !== true
  ) {
    reasons.push('VERIFIED_PROFILE_REQUIRED');
  }

  if (
    approval?.status !== MANUFACTURING_RELEASE_STATUS.APPROVED ||
    approval?.projectId !== projectId ||
    approval?.revisionId !== revisionId ||
    approval?.geometryFingerprint !== geometryFingerprint
  ) {
    reasons.push('APPROVED_REVISION_REQUIRED');
  }

  if (
    validation?.status !== VALIDATION_STATUS.PASSED ||
    validation?.source !== 'server' ||
    validation?.projectId !== projectId ||
    validation?.revisionId !== revisionId ||
    validation?.geometryFingerprint !== geometryFingerprint ||
    validation?.profileId !== profile?.id ||
    validation?.profileVersion !== profile?.version
  ) {
    reasons.push('CURRENT_SERVER_VALIDATION_REQUIRED');
  }

  if (!hasRequiredRuleResults(requiredRuleIds, validation?.results)) {
    reasons.push('REQUIRED_VALIDATION_RULES_NOT_PASSED');
  }

  if (
    !Array.isArray(validation?.results) ||
    validation.results.some(
      (result) =>
        !result ||
        isBlockingValidationStatus(result.status) ||
        isBlockingValidationSeverity(result.severity),
    )
  ) {
    reasons.push('BLOCKING_VALIDATION_RESULT');
  }

  return deepFreeze({
    eligibleForReleaseRequest: reasons.length === 0,

    reasons,

    requiresServerAuthorization: true,

    productionAuthorized: false,

    manufacturingCertified: false,
  });
}

// ============================================================
// 87. CAD CONFIGURATION VALIDATION
// ============================================================

function assertPositiveInteger(value, name) {
  if (!Number.isSafeInteger(value) || value <= 0) {
    throw new RangeError(`${name} must be a positive safe integer.`);
  }
}

function validateCameraDefaults() {
  assertCadEnumValue(CAMERA_TYPES, CAMERA_DEFAULTS.type, 'camera type');

  if (CAMERA_DEFAULTS.fov <= 0 || CAMERA_DEFAULTS.fov >= 180) {
    throw new RangeError('Camera field of view must be between 0 and 180 degrees.');
  }

  if (CAMERA_DEFAULTS.near >= CAMERA_DEFAULTS.far) {
    throw new RangeError('Camera near plane must be less than far plane.');
  }

  if (CAMERA_DEFAULTS.minDistance > CAMERA_DEFAULTS.maxDistance) {
    throw new RangeError('Invalid camera distance limits.');
  }

  if (CAMERA_DEFAULTS.dampingFactor > 1) {
    throw new RangeError('Camera damping factor cannot exceed 1.');
  }

  const distance = Math.hypot(
    CAMERA_DEFAULTS.position.x - CAMERA_DEFAULTS.target.x,

    CAMERA_DEFAULTS.position.y - CAMERA_DEFAULTS.target.y,

    CAMERA_DEFAULTS.position.z - CAMERA_DEFAULTS.target.z,
  );

  if (!Number.isFinite(distance) || distance === 0) {
    throw new RangeError('Camera position must differ from its target.');
  }
}

function validateResourceLimits() {
  assertPositiveInteger(GRID_DEFAULTS.divisions, 'Grid divisions');

  assertPositiveInteger(FEATURE_GRAPH_DEFAULTS.schemaVersion, 'Feature schema version');

  assertPositiveInteger(FEATURE_GRAPH_DEFAULTS.maxFeatures, 'Maximum feature count');

  assertPositiveInteger(WORKER_PROTOCOL_DEFAULTS.version, 'Worker protocol version');

  assertPositiveInteger(WORKER_RESOURCE_LIMITS.maxQueueSize, 'Worker queue size');

  assertPositiveInteger(WORKER_RESOURCE_LIMITS.maxConcurrentJobs, 'Worker concurrency');

  if (WORKER_RESOURCE_LIMITS.maxConcurrentJobs !== 1) {
    throw new RangeError('Phase 1 requires one active kernel job per worker.');
  }

  if (
    !Number.isSafeInteger(WORKER_RESOURCE_LIMITS.maxRestarts) ||
    WORKER_RESOURCE_LIMITS.maxRestarts < 0
  ) {
    throw new RangeError('Invalid worker restart limit.');
  }

  assertPositiveInteger(TESSELLATION_LIMITS.maxVertices, 'Maximum mesh vertices');

  assertPositiveInteger(TESSELLATION_LIMITS.maxTriangles, 'Maximum mesh triangles');

  assertPositiveInteger(CAD_WORKSPACE_DEFAULTS.maxObjects, 'Maximum workspace objects');

  assertPositiveInteger(CAD_HISTORY_DEFAULTS.limit, 'CAD history limit');
}

function validateJewelleryDefaults() {
  const defaults = JEWELLERY_MODELLING_DEFAULTS;

  assertCadEnumValue(JEWELLERY_CATEGORIES, defaults.category, 'jewellery category');

  assertCadEnumValue(GEMSTONE_SHAPES, defaults.gemstone.shape, 'gemstone shape');

  assertCadEnumValue(SETTING_TYPES, defaults.setting.type, 'setting type');

  const dimensions = [
    defaults.ring.innerDiameterMm,

    defaults.ring.bandWidthMm,

    defaults.ring.radialThicknessMm,

    defaults.gemstone.diameterMm,

    defaults.ring.innerDiameterMm + 2 * defaults.ring.radialThicknessMm,
  ];

  if (!dimensions.every((dimension) => isValidGeometryDimension(dimension))) {
    throw new RangeError('Invalid default jewellery dimensions.');
  }

  assertPositiveInteger(defaults.setting.prongCount, 'Default prong count');
}

export function validateCadConfiguration() {
  validateCameraDefaults();

  validateResourceLimits();

  validateJewelleryDefaults();

  assertCadEnumValue(CAD_TOOLS, CAD_WORKSPACE_DEFAULTS.activeTool, 'default CAD tool');

  getTessellationPreset(CAD_WORKSPACE_DEFAULTS.tessellationQuality);

  for (const preset of Object.values(TESSELLATION_PRESETS)) {
    if (!isValidTessellationSettings(preset)) {
      throw new RangeError(`Invalid tessellation settings: ${preset.id}`);
    }
  }

  return true;
}

validateCadConfiguration();

// ============================================================
// 88. CAD ENGINE CONFIGURATION
// ============================================================

export const CAD_ENGINE_DEFAULTS = deepFreeze({
  engine: CAD_ENGINE_TYPES.OPENCASCADE,

  renderingEngine: CAD_ENGINE_TYPES.THREE_JS,

  authoritativeRepresentation: GEOMETRY_REPRESENTATIONS.BREP,

  displayRepresentation: GEOMETRY_REPRESENTATIONS.TESSELLATED_MESH,

  geometryAuthority: GEOMETRY_AUTHORITY.EXACT_KERNEL,

  kernel: kernelConfig,

  wasm: wasmConfig,

  worker: workerConfig,

  capabilities: INITIAL_KERNEL_CAPABILITIES,

  preserveExactGeometry: true,

  preserveFeatureGraph: true,

  enableKernelResourceDisposal: true,

  enableGeometryResourceDisposal: true,

  allowMeshAsExactGeometry: false,

  allowPreviewAsProductionGeometry: false,

  requireRuntimeCapabilityVerification: true,
});

// ============================================================
// 89. CENTRALIZED CAD CONSTANTS REGISTRY
// ============================================================

export const cadConstants = deepFreeze({
  engine: CAD_ENGINE_DEFAULTS,

  engineTypes: CAD_ENGINE_TYPES,

  geometryRepresentations: GEOMETRY_REPRESENTATIONS,

  geometryAuthority: GEOMETRY_AUTHORITY,

  objectTypes: CAD_OBJECT_TYPES,

  objectStatus: CAD_OBJECT_STATUS,

  objectVisibility: CAD_OBJECT_VISIBILITY,

  objectLockStatus: CAD_OBJECT_LOCK_STATUS,

  geometryTypes: GEOMETRY_TYPES,

  topology: {
    types: TOPOLOGY_TYPES,

    orientations: TOPOLOGY_ORIENTATIONS,

    referenceStatus: TOPOLOGY_REFERENCE_STATUS,
  },

  jewellery: {
    categories: JEWELLERY_CATEGORIES,

    componentTypes: JEWELLERY_COMPONENT_TYPES,

    ringTypes: RING_TYPES,

    ringProfiles: RING_PROFILE_TYPES,

    gemstoneShapes: GEMSTONE_SHAPES,

    gemstoneCuts: GEMSTONE_CUT_TYPES,

    settingTypes: SETTING_TYPES,

    prongTypes: PRONG_TYPES,

    prongCountPresets: PRONG_COUNT_PRESETS,

    defaults: JEWELLERY_MODELLING_DEFAULTS,
  },

  tools: {
    types: CAD_TOOLS,

    categories: CAD_TOOL_CATEGORIES,

    states: CAD_TOOL_STATES,

    inputTypes: CAD_TOOL_INPUT_TYPES,

    registry: CAD_TOOL_REGISTRY,
  },

  boolean: {
    operations: BOOLEAN_OPERATIONS,

    kernelOperations: BOOLEAN_KERNEL_OPERATIONS,

    resultModes: BOOLEAN_RESULT_MODES,

    operandRoles: BOOLEAN_OPERAND_ROLES,

    defaults: BOOLEAN_DEFAULT_OPTIONS,
  },

  transformation: {
    modes: TRANSFORMATION_MODES,

    spaces: TRANSFORMATION_SPACES,

    axes: TRANSFORMATION_AXES,

    pivots: TRANSFORMATION_PIVOT_TYPES,

    scaleModes: SCALE_MODES,

    alignmentModes: ALIGNMENT_MODES,

    distributionModes: DISTRIBUTION_MODES,

    mirrorPlanes: MIRROR_PLANES,

    defaults: TRANSFORMATION_DEFAULTS,
  },

  selection: {
    modes: SELECTION_MODES,

    methods: SELECTION_METHODS,

    operations: SELECTION_OPERATIONS,

    boxModes: BOX_SELECTION_MODES,

    defaults: SELECTION_DEFAULTS,
  },

  coordinates: {
    systems: COORDINATE_SYSTEMS,

    cad: CAD_COORDINATE_SYSTEM,

    viewport: VIEWPORT_COORDINATE_SYSTEM,

    workplaneTypes: WORKPLANE_TYPES,

    workplanePresets: WORKPLANE_PRESETS,
  },

  sketch: {
    entityTypes: SKETCH_ENTITY_TYPES,

    entityRoles: SKETCH_ENTITY_ROLES,

    status: SKETCH_STATUS,

    profileStatus: SKETCH_PROFILE_STATUS,

    defaults: SKETCH_DEFAULTS,
  },

  constraints: {
    types: CONSTRAINT_TYPES,

    geometric: GEOMETRIC_CONSTRAINT_TYPES,

    dimensional: DIMENSIONAL_CONSTRAINT_TYPES,

    categories: CONSTRAINT_CATEGORIES,

    modes: CONSTRAINT_MODES,

    status: CONSTRAINT_STATUS,

    solverStatus: CONSTRAINT_SOLVER_STATUS,
  },

  featureGraph: {
    types: FEATURE_TYPES,

    status: FEATURE_STATUS,

    dependencyTypes: FEATURE_DEPENDENCY_TYPES,

    parameterTypes: FEATURE_PARAMETER_TYPES,

    evaluationModes: FEATURE_EVALUATION_MODES,

    defaults: FEATURE_GRAPH_DEFAULTS,
  },

  modelling: {
    extrusionModes: EXTRUSION_MODES,

    extrusionDirections: EXTRUSION_DIRECTIONS,

    extrusionExtentTypes: EXTRUSION_EXTENT_TYPES,

    resultOperations: FEATURE_RESULT_OPERATIONS,

    revolveModes: REVOLVE_MODES,

    sweepOrientationModes: SWEEP_ORIENTATION_MODES,

    loftContinuityTypes: LOFT_CONTINUITY_TYPES,

    loftModes: LOFT_MODES,

    filletTypes: FILLET_TYPES,

    chamferTypes: CHAMFER_TYPES,
  },

  patterns: {
    types: PATTERN_TYPES,

    spacingModes: PATTERN_SPACING_MODES,

    orientationModes: PATTERN_ORIENTATION_MODES,

    defaults: PATTERN_DEFAULTS,
  },

  viewport: {
    modes: VIEWPORT_MODES,

    layouts: VIEWPORT_LAYOUTS,

    displayModes: VIEWPORT_DISPLAY_MODES,

    renderModes: VIEWPORT_RENDER_MODES,

    interactionModes: VIEWPORT_INTERACTION_MODES,

    status: VIEWPORT_STATUS,

    colors: CAD_VIEWPORT_COLORS,

    webgl: webglConfig,
  },

  camera: {
    types: CAMERA_TYPES,

    presetTypes: CAMERA_PRESET_TYPES,

    presets: CAMERA_PRESETS,

    commands: CAMERA_COMMANDS,

    defaults: CAMERA_DEFAULTS,
  },

  grid: {
    types: GRID_TYPES,

    spacingPresetsMm: GRID_SPACING_PRESETS_MM,

    defaults: GRID_DEFAULTS,
  },

  snapping: {
    modes: SNAP_MODES,

    categories: SNAP_CATEGORIES,

    priority: SNAP_PRIORITY,

    rotationIncrementRad: SNAP_ROTATION_INCREMENT_RAD,

    anglePresetsDeg: ANGLE_SNAP_PRESETS_DEG,

    anglePresetsRad: ANGLE_SNAP_PRESETS_RAD,

    defaults: SNAP_DEFAULTS,
  },

  tessellation: {
    quality: TESSELLATION_QUALITY,

    purposes: TESSELLATION_PURPOSES,

    presets: TESSELLATION_PRESETS,

    limits: TESSELLATION_LIMITS,

    normalModes: MESH_NORMAL_MODES,

    indexTypes: MESH_INDEX_TYPES,
  },

  validation: {
    types: GEOMETRY_VALIDATION_TYPES,

    status: VALIDATION_STATUS,

    severity: VALIDATION_SEVERITY,

    severityPriority: VALIDATION_SEVERITY_PRIORITY,

    defaults: GEOMETRY_VALIDATION_DEFAULTS,
  },

  kernel: {
    status: CAD_KERNEL_STATUS,

    capabilities: CAD_KERNEL_CAPABILITIES,

    capabilityStatus: CAPABILITY_STATUS,

    initialCapabilities: INITIAL_KERNEL_CAPABILITIES,

    errorCodes: CAD_KERNEL_ERROR_CODES,
  },

  wasm: {
    status: WASM_STATUS,

    errorCodes: WASM_ERROR_CODES,

    configuration: wasmConfig,
  },

  worker: {
    status: GEOMETRY_WORKER_STATUS,

    jobStatus: WORKER_JOB_STATUS,

    jobPriority: WORKER_JOB_PRIORITY,

    messageTypes: WORKER_MESSAGE_TYPES,

    operationTypes: WORKER_OPERATION_TYPES,

    operationCategories: WORKER_OPERATION_CATEGORIES,

    exportOperations: WORKER_EXPORT_OPERATIONS,

    importOperations: WORKER_IMPORT_OPERATIONS,

    controlOperations: WORKER_CONTROL_OPERATIONS,

    errorCodes: WORKER_ERROR_CODES,

    protocol: WORKER_PROTOCOL_DEFAULTS,

    timeouts: WORKER_TIMEOUTS,

    limits: WORKER_RESOURCE_LIMITS,
  },

  cache: {
    types: GEOMETRY_CACHE_TYPES,

    status: GEOMETRY_CACHE_STATUS,

    defaults: GEOMETRY_CACHE_DEFAULTS,
  },

  resources: {
    types: CAD_RESOURCE_TYPES,

    status: CAD_RESOURCE_STATUS,
  },

  measurement: {
    types: MEASUREMENT_TOOL_TYPES,

    sources: MEASUREMENT_RESULT_SOURCES,

    status: MEASUREMENT_STATUS,

    canonicalUnits: CANONICAL_UNITS,

    displayUnits: DISPLAY_UNITS,

    precision: MEASUREMENT_PRECISION,

    conversionConstants: CONVERSION_CONSTANTS,

    tolerances: CAD_GEOMETRY_TOLERANCES,
  },

  manufacturing: {
    processTypes: MANUFACTURING_PROCESS_TYPES,

    materialTypes: MANUFACTURING_MATERIAL_TYPES,

    profileStatus: MANUFACTURING_PROFILE_STATUS,

    profileParameters: MANUFACTURING_PROFILE_PARAMETERS,

    validationCategories: MANUFACTURING_VALIDATION_CATEGORIES,

    validationRules: MANUFACTURING_VALIDATION_RULES,

    ruleMetadata: MANUFACTURING_RULE_METADATA,

    thresholdDefaults: MANUFACTURING_THRESHOLD_DEFAULTS,

    validationDefaults: MANUFACTURING_VALIDATION_DEFAULTS,

    releaseStatus: MANUFACTURING_RELEASE_STATUS,

    exportTypes: MANUFACTURING_EXPORT_TYPES,

    packageArtifacts: MANUFACTURING_PACKAGE_ARTIFACTS,

    blockingStatuses: MANUFACTURING_BLOCKING_STATUSES,

    blockingSeverities: MANUFACTURING_BLOCKING_SEVERITIES,
  },

  history: {
    commandTypes: CAD_COMMAND_TYPES,

    commandStatus: CAD_COMMAND_STATUS,

    defaults: CAD_HISTORY_DEFAULTS,
  },

  layers: {
    types: CAD_LAYER_TYPES,

    defaults: DEFAULT_CAD_LAYERS,
  },

  materials: {
    previewPresets: CAD_MATERIAL_PREVIEW_PRESETS,
  },

  panels: {
    types: CAD_WORKSPACE_PANELS,

    positions: CAD_PANEL_POSITIONS,

    defaults: CAD_PANEL_DEFAULTS,
  },

  shortcuts: {
    actions: CAD_SHORTCUT_ACTIONS,

    mappings: CAD_KEYBOARD_SHORTCUTS,

    defaults: CAD_SHORTCUT_DEFAULTS,
  },

  workspace: CAD_WORKSPACE_DEFAULTS,
});

// ============================================================
// 90. DEFAULT EXPORT
// ============================================================

export default cadConstants;

// ============================================================
// IMPLEMENTATION NOTES
// ============================================================
// 1. Constants define contracts, not implemented CAD operations.
// 2. All kernel capabilities require runtime verification.
// 3. CAD coordinates use Z-up; viewport coordinates use Y-up.
// 4. Camera presets and shortcuts are provisional design choices.
// 5. Tool metadata must be completed as tools are implemented.
// 6. Configuration aliases must be checked against appConfig.js.
// 7. Worker contracts will be enforced in kernelProtocol.js.
// 8. Manufacturing thresholds require verified process profiles.
// 9. Production release requires server-side authorization.
// 10. Local execution and integration tests remain pending.
// ============================================================

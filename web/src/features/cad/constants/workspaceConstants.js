/**
 * =========================================================
 * JewelCAD Studio
 * Phase 4 — CAD Workspace & Geometry Foundation
 * Step 4.1.2 — CAD Workspace Constants
 * =========================================================
 *
 * Centralized immutable identifiers for the CAD workspace.
 *
 * Coordinate system: Right-handed, Y-up.
 * Internal length unit: Millimeters.
 * Internal angular unit: Radians.
 *
 * Configuration values remain owned by workspaceConfig.js.
 *
 * Preview meshes are not exact CAD geometry.
 * Declared operation identifiers do not imply implementation.
 *
 * Integration limitations:
 * - Existing repository source has not been inspected.
 * - Identifiers introduced here are proposed contracts.
 * - Keyboard shortcuts require future event integration.
 * - Worker operation identifiers require protocol verification.
 * - All five unresolved Phase 3 steps remain deferred.
 * - Runtime and production build verification remain pending.
 * =========================================================
 */

import workspaceConfig, {
  WORKSPACE_CONFIG_VERSION,
  WORKSPACE_MODES,
  WORKSPACE_VIEW_MODES,
  WORKSPACE_CAMERA_VIEWS,
  WORKSPACE_CAMERA_PRESETS,
  WORKSPACE_DISPLAY_MODES,
  WORKSPACE_SELECTION_MODES,
  WORKSPACE_TRANSFORM_MODES,
  WORKSPACE_TRANSFORM_SPACES,
  WORKSPACE_PLANES,
  WORKSPACE_QUALITY_LEVELS,
  WORKSPACE_GEOMETRY_SOURCES,
  WORKSPACE_KERNEL_STATES,
  WORKSPACE_STATES,
  WORKSPACE_UNITS,
  WORKSPACE_ANGLE_UNITS,
  WORKSPACE_UNIT_FACTORS,
  WORKSPACE_RENDER_QUALITY_PRESETS,
  isWorkspaceFeatureConfigured,
} from "../config/workspaceConfig.js";

/* =========================================================
 * 1. Version
 * ======================================================= */

export const WORKSPACE_CONSTANTS_VERSION = "1.0.0";

/* =========================================================
 * 2. Immutable constant utility
 * ======================================================= */

function deepFreeze(value) {
  if (value === null || typeof value !== "object") {
    return value;
  }

  Object.values(value).forEach(deepFreeze);

  return Object.freeze(value);
}

/* =========================================================
 * 3. Re-export centralized configuration identifiers
 * ======================================================= */

export {
  WORKSPACE_CONFIG_VERSION,
  WORKSPACE_MODES,
  WORKSPACE_VIEW_MODES,
  WORKSPACE_CAMERA_VIEWS,
  WORKSPACE_CAMERA_PRESETS,
  WORKSPACE_DISPLAY_MODES,
  WORKSPACE_SELECTION_MODES,
  WORKSPACE_TRANSFORM_MODES,
  WORKSPACE_TRANSFORM_SPACES,
  WORKSPACE_PLANES,
  WORKSPACE_QUALITY_LEVELS,
  WORKSPACE_GEOMETRY_SOURCES,
  WORKSPACE_KERNEL_STATES,
  WORKSPACE_STATES,
  WORKSPACE_UNITS,
  WORKSPACE_ANGLE_UNITS,
  WORKSPACE_UNIT_FACTORS,
  WORKSPACE_RENDER_QUALITY_PRESETS,
};

/* =========================================================
 * 4. Coordinate system
 * ======================================================= */

export const WORKSPACE_COORDINATE_SYSTEM = deepFreeze({
  HANDEDNESS: workspaceConfig.workspace.coordinateSystem,

  UP_AXIS: workspaceConfig.workspace.upAxis,

  ORIGIN: workspaceConfig.workspace.origin,

  LENGTH_UNIT: workspaceConfig.units.internalLengthUnit,

  ANGLE_UNIT: workspaceConfig.units.internalAngleUnit,

  DEFAULT_PLANE: workspaceConfig.workspace.defaultConstructionPlane,
});

export const WORKSPACE_AXES = deepFreeze({
  X: "x",
  Y: "y",
  Z: "z",
});

export const WORKSPACE_AXIS_DIRECTIONS = deepFreeze({
  x: [1, 0, 0],
  y: [0, 1, 0],
  z: [0, 0, 1],
});

export const WORKSPACE_AXIS_LABELS = deepFreeze({
  x: "X",
  y: "Y",
  z: "Z",
});

export const WORKSPACE_PLANE_NORMALS = deepFreeze({
  [WORKSPACE_PLANES.XY]: [0, 0, 1],

  [WORKSPACE_PLANES.XZ]: [0, 1, 0],

  [WORKSPACE_PLANES.YZ]: [1, 0, 0],
});

export const WORKSPACE_PLANE_LABELS = deepFreeze({
  [WORKSPACE_PLANES.XY]: "XY Plane",

  [WORKSPACE_PLANES.XZ]: "XZ Plane",

  [WORKSPACE_PLANES.YZ]: "YZ Plane",
});

/* =========================================================
 * 5. Workspace sections
 * ======================================================= */

export const WORKSPACE_REGIONS = deepFreeze({
  ROOT: "workspace-root",

  HEADER: "workspace-header",

  TOP_TOOLBAR: "workspace-top-toolbar",

  LEFT_TOOLBAR: "workspace-left-toolbar",

  VIEWPORT: "workspace-viewport",

  RIGHT_PANEL: "workspace-right-panel",

  BOTTOM_PANEL: "workspace-bottom-panel",

  STATUS_BAR: "workspace-status-bar",

  MOBILE_DRAWER: "workspace-mobile-drawer",
});

/* =========================================================
 * 6. Workspace panels
 * ======================================================= */

export const WORKSPACE_PANELS = deepFreeze({
  OBJECT_TREE: "object-tree",

  PROPERTIES: "properties",

  LAYERS: "layers",

  MATERIALS: "materials",

  GEMSTONES: "gemstones",

  HISTORY: "history",

  MEASUREMENTS: "measurements",

  COMPONENT_LIBRARY: "component-library",

  VALIDATION: "validation",

  RENDER_SETTINGS: "render-settings",

  VIEWPORT_SETTINGS: "viewport-settings",

  KERNEL_DIAGNOSTICS: "kernel-diagnostics",
});

export const WORKSPACE_PANEL_LABELS = deepFreeze({
  [WORKSPACE_PANELS.OBJECT_TREE]: "Object Tree",

  [WORKSPACE_PANELS.PROPERTIES]: "Properties",

  [WORKSPACE_PANELS.LAYERS]: "Layers",

  [WORKSPACE_PANELS.MATERIALS]: "Materials",

  [WORKSPACE_PANELS.GEMSTONES]: "Gemstones",

  [WORKSPACE_PANELS.HISTORY]: "History",

  [WORKSPACE_PANELS.MEASUREMENTS]: "Measurements",

  [WORKSPACE_PANELS.COMPONENT_LIBRARY]: "Component Library",

  [WORKSPACE_PANELS.VALIDATION]: "Manufacturing Validation",

  [WORKSPACE_PANELS.RENDER_SETTINGS]: "Render Settings",

  [WORKSPACE_PANELS.VIEWPORT_SETTINGS]: "Viewport Settings",

  [WORKSPACE_PANELS.KERNEL_DIAGNOSTICS]: "CAD Kernel Diagnostics",
});

export const WORKSPACE_PANEL_POSITIONS = deepFreeze({
  LEFT: "left",

  RIGHT: "right",

  TOP: "top",

  BOTTOM: "bottom",

  FLOATING: "floating",
});

export const WORKSPACE_PANEL_STATES = deepFreeze({
  OPEN: "open",

  CLOSED: "closed",

  COLLAPSED: "collapsed",
});

/* =========================================================
 * 7. Viewport identifiers
 * ======================================================= */

export const WORKSPACE_VIEWPORT_IDS = deepFreeze({
  MAIN: "main-viewport",

  PERSPECTIVE: "perspective-viewport",

  FRONT: "front-viewport",

  TOP: "top-viewport",

  RIGHT: "right-viewport",

  PREVIEW: "preview-viewport",
});

export const WORKSPACE_VIEWPORT_LAYOUTS = deepFreeze({
  SINGLE: "single",

  HORIZONTAL_SPLIT: "horizontal-split",

  VERTICAL_SPLIT: "vertical-split",

  QUAD: "quad",
});

export const WORKSPACE_VIEWPORT_OVERLAYS = deepFreeze({
  GRID: "grid",

  AXES: "axes",

  ORIGIN: "origin",

  VIEW_CUBE: "view-cube",

  ORIENTATION_GIZMO: "orientation-gizmo",

  COORDINATES: "coordinates",

  SELECTION_OUTLINE: "selection-outline",

  BOUNDING_BOX: "bounding-box",

  PERFORMANCE_MONITOR: "performance-monitor",

  MEASUREMENT_LABELS: "measurement-labels",
});

/* =========================================================
 * 8. Camera commands
 * ======================================================= */

export const WORKSPACE_CAMERA_COMMANDS = deepFreeze({
  SET_VIEW: "camera:set-view",

  SET_PROJECTION: "camera:set-projection",

  RESET: "camera:reset",

  FIT_ALL: "camera:fit-all",

  FIT_SELECTION: "camera:fit-selection",

  ZOOM_IN: "camera:zoom-in",

  ZOOM_OUT: "camera:zoom-out",

  ORBIT: "camera:orbit",

  PAN: "camera:pan",

  SET_TARGET: "camera:set-target",

  SET_POSITION: "camera:set-position",
});

/* =========================================================
 * 9. Workspace tool groups
 * ======================================================= */

export const WORKSPACE_TOOL_GROUPS = deepFreeze({
  NAVIGATION: "navigation",

  SELECTION: "selection",

  SKETCH: "sketch",

  PRIMITIVES: "primitives",

  TRANSFORM: "transform",

  MODELLING: "modelling",

  BOOLEAN: "boolean",

  JEWELLERY: "jewellery",

  GEMSTONES: "gemstones",

  MEASUREMENT: "measurement",

  RENDERING: "rendering",

  HISTORY: "history",

  FILE: "file",
});

export const WORKSPACE_TOOL_GROUP_LABELS = deepFreeze({
  navigation: "Navigation",

  selection: "Selection",

  sketch: "Sketch Tools",

  primitives: "Primitive Objects",

  transform: "Transform Tools",

  modelling: "CAD Modelling",

  boolean: "Boolean Operations",

  jewellery: "Jewellery Tools",

  gemstones: "Gemstone Tools",

  measurement: "Measurement Tools",

  rendering: "Rendering",

  history: "History",

  file: "File Operations",
});

/* =========================================================
 * 10. Workspace tool identifiers
 * ======================================================= */

export const WORKSPACE_TOOLS = deepFreeze({
  /* Navigation */

  ORBIT: "orbit",

  PAN: "pan",

  ZOOM: "zoom",

  FIT_ALL: "fit-all",

  FIT_SELECTION: "fit-selection",

  RESET_VIEW: "reset-view",

  /* Selection */

  SELECT: "select",

  SELECT_ALL: "select-all",

  DESELECT_ALL: "deselect-all",

  SELECT_FACE: "select-face",

  SELECT_EDGE: "select-edge",

  SELECT_VERTEX: "select-vertex",

  /* Sketch */

  POINT: "point",

  LINE: "line",

  POLYLINE: "polyline",

  CIRCLE: "circle",

  ARC: "arc",

  RECTANGLE: "rectangle",

  ELLIPSE: "ellipse",

  SPLINE: "spline",

  TRIM: "trim",

  EXTEND: "extend",

  OFFSET_CURVE: "offset-curve",

  /* Primitives */

  BOX: "box",

  SPHERE: "sphere",

  CYLINDER: "cylinder",

  CONE: "cone",

  TORUS: "torus",

  PLANE: "plane",

  /* Transform */

  MOVE: "move",

  ROTATE: "rotate",

  SCALE: "scale",

  DUPLICATE: "duplicate",

  MIRROR: "mirror",

  DELETE: "delete",

  LINEAR_ARRAY: "linear-array",

  POLAR_ARRAY: "polar-array",

  /* CAD modelling */

  EXTRUDE: "extrude",

  REVOLVE: "revolve",

  SWEEP: "sweep",

  LOFT: "loft",

  FILLET: "fillet",

  CHAMFER: "chamfer",

  SHELL: "shell",

  OFFSET_SURFACE: "offset-surface",

  ENGRAVE: "engrave",

  /* Boolean operations */

  UNION: "boolean-union",

  SUBTRACT: "boolean-subtract",

  INTERSECT: "boolean-intersect",

  /* Jewellery */

  RING_SHANK: "ring-shank",

  RING_RESIZE: "ring-resize",

  EARRING_BUILDER: "earring-builder",

  PENDANT_BUILDER: "pendant-builder",

  NECKLACE_BUILDER: "necklace-builder",

  BRACELET_BUILDER: "bracelet-builder",

  BANGLE_BUILDER: "bangle-builder",

  /* Gemstones and settings */

  PLACE_GEMSTONE: "place-gemstone",

  PRONG_SETTING: "prong-setting",

  BEZEL_SETTING: "bezel-setting",

  PAVE_SETTING: "pave-setting",

  CHANNEL_SETTING: "channel-setting",

  HALO_SETTING: "halo-setting",

  /* Measurements */

  MEASURE_DISTANCE: "measure-distance",

  MEASURE_ANGLE: "measure-angle",

  MEASURE_RADIUS: "measure-radius",

  MEASURE_DIAMETER: "measure-diameter",

  MEASURE_THICKNESS: "measure-thickness",

  MEASURE_VOLUME: "measure-volume",

  CALCULATE_WEIGHT: "calculate-weight",

  CALCULATE_COST: "calculate-cost",

  /* Rendering */

  SHADED_VIEW: "shaded-view",

  WIREFRAME_VIEW: "wireframe-view",

  SHADED_EDGES_VIEW: "shaded-edges-view",

  XRAY_VIEW: "xray-view",

  RENDER_PREVIEW: "render-preview",

  /* History */

  UNDO: "undo",

  REDO: "redo",

  /* File operations */

  NEW_PROJECT: "new-project",

  OPEN_PROJECT: "open-project",

  SAVE_PROJECT: "save-project",

  IMPORT_GEOMETRY: "import-geometry",

  EXPORT_GEOMETRY: "export-geometry",

  EXPORT_MANUFACTURING: "export-manufacturing",

  APPLY_TEMPLATE: "apply-template",
});

/* =========================================================
 * 11. Workspace tool labels
 * ======================================================= */

export const WORKSPACE_TOOL_LABELS = deepFreeze({
  orbit: "Orbit",

  pan: "Pan",

  zoom: "Zoom",

  "fit-all": "Fit All",

  "fit-selection": "Fit Selection",

  "reset-view": "Reset View",

  select: "Select Object",

  "select-all": "Select All",

  "deselect-all": "Clear Selection",

  "select-face": "Select Face",

  "select-edge": "Select Edge",

  "select-vertex": "Select Vertex",

  point: "Point",

  line: "Line",

  polyline: "Polyline",

  circle: "Circle",

  arc: "Arc",

  rectangle: "Rectangle",

  ellipse: "Ellipse",

  spline: "Spline",

  trim: "Trim",

  extend: "Extend",

  "offset-curve": "Offset Curve",

  box: "Box",

  sphere: "Sphere",

  cylinder: "Cylinder",

  cone: "Cone",

  torus: "Torus",

  plane: "Plane",

  move: "Move",

  rotate: "Rotate",

  scale: "Scale",

  duplicate: "Duplicate",

  mirror: "Mirror",

  delete: "Delete",

  "linear-array": "Linear Array",

  "polar-array": "Polar Array",

  extrude: "Extrude",

  revolve: "Revolve",

  sweep: "Sweep",

  loft: "Loft",

  fillet: "Fillet",

  chamfer: "Chamfer",

  shell: "Shell",

  "offset-surface": "Offset Surface",

  engrave: "Engrave",

  "boolean-union": "Union",

  "boolean-subtract": "Subtract",

  "boolean-intersect": "Intersect",

  "ring-shank": "Ring Shank",

  "ring-resize": "Ring Resize",

  "earring-builder": "Earring Builder",

  "pendant-builder": "Pendant Builder",

  "necklace-builder": "Necklace Builder",

  "bracelet-builder": "Bracelet Builder",

  "bangle-builder": "Bangle Builder",

  "place-gemstone": "Place Gemstone",

  "prong-setting": "Prong Setting",

  "bezel-setting": "Bezel Setting",

  "pave-setting": "Pavé Setting",

  "channel-setting": "Channel Setting",

  "halo-setting": "Halo Setting",

  "measure-distance": "Measure Distance",

  "measure-angle": "Measure Angle",

  "measure-radius": "Measure Radius",

  "measure-diameter": "Measure Diameter",

  "measure-thickness": "Measure Thickness",

  "measure-volume": "Measure Volume",

  "calculate-weight": "Calculate Weight",

  "calculate-cost": "Calculate Cost",

  "shaded-view": "Shaded View",

  "wireframe-view": "Wireframe View",

  "shaded-edges-view": "Shaded with Edges",

  "xray-view": "X-Ray View",

  "render-preview": "Render Preview",

  undo: "Undo",

  redo: "Redo",

  "new-project": "New Project",

  "open-project": "Open Project",

  "save-project": "Save Project",

  "import-geometry": "Import Geometry",

  "export-geometry": "Export Geometry",

  "export-manufacturing": "Manufacturing Export",

  "apply-template": "Apply Template",
});

/* =========================================================
 * 12. Tool group registry
 * ======================================================= */

export const WORKSPACE_TOOL_GROUP_REGISTRY = deepFreeze({
  [WORKSPACE_TOOL_GROUPS.NAVIGATION]: [
    WORKSPACE_TOOLS.ORBIT,
    WORKSPACE_TOOLS.PAN,
    WORKSPACE_TOOLS.ZOOM,
    WORKSPACE_TOOLS.FIT_ALL,
    WORKSPACE_TOOLS.FIT_SELECTION,
    WORKSPACE_TOOLS.RESET_VIEW,
  ],

  [WORKSPACE_TOOL_GROUPS.SELECTION]: [
    WORKSPACE_TOOLS.SELECT,
    WORKSPACE_TOOLS.SELECT_ALL,
    WORKSPACE_TOOLS.DESELECT_ALL,
    WORKSPACE_TOOLS.SELECT_FACE,
    WORKSPACE_TOOLS.SELECT_EDGE,
    WORKSPACE_TOOLS.SELECT_VERTEX,
  ],

  [WORKSPACE_TOOL_GROUPS.SKETCH]: [
    WORKSPACE_TOOLS.POINT,
    WORKSPACE_TOOLS.LINE,
    WORKSPACE_TOOLS.POLYLINE,
    WORKSPACE_TOOLS.CIRCLE,
    WORKSPACE_TOOLS.ARC,
    WORKSPACE_TOOLS.RECTANGLE,
    WORKSPACE_TOOLS.ELLIPSE,
    WORKSPACE_TOOLS.SPLINE,
    WORKSPACE_TOOLS.TRIM,
    WORKSPACE_TOOLS.EXTEND,
    WORKSPACE_TOOLS.OFFSET_CURVE,
  ],

  [WORKSPACE_TOOL_GROUPS.PRIMITIVES]: [
    WORKSPACE_TOOLS.BOX,
    WORKSPACE_TOOLS.SPHERE,
    WORKSPACE_TOOLS.CYLINDER,
    WORKSPACE_TOOLS.CONE,
    WORKSPACE_TOOLS.TORUS,
    WORKSPACE_TOOLS.PLANE,
  ],

  [WORKSPACE_TOOL_GROUPS.TRANSFORM]: [
    WORKSPACE_TOOLS.MOVE,
    WORKSPACE_TOOLS.ROTATE,
    WORKSPACE_TOOLS.SCALE,
    WORKSPACE_TOOLS.DUPLICATE,
    WORKSPACE_TOOLS.MIRROR,
    WORKSPACE_TOOLS.DELETE,
    WORKSPACE_TOOLS.LINEAR_ARRAY,
    WORKSPACE_TOOLS.POLAR_ARRAY,
  ],

  [WORKSPACE_TOOL_GROUPS.MODELLING]: [
    WORKSPACE_TOOLS.EXTRUDE,
    WORKSPACE_TOOLS.REVOLVE,
    WORKSPACE_TOOLS.SWEEP,
    WORKSPACE_TOOLS.LOFT,
    WORKSPACE_TOOLS.FILLET,
    WORKSPACE_TOOLS.CHAMFER,
    WORKSPACE_TOOLS.SHELL,
    WORKSPACE_TOOLS.OFFSET_SURFACE,
    WORKSPACE_TOOLS.ENGRAVE,
  ],

  [WORKSPACE_TOOL_GROUPS.BOOLEAN]: [
    WORKSPACE_TOOLS.UNION,
    WORKSPACE_TOOLS.SUBTRACT,
    WORKSPACE_TOOLS.INTERSECT,
  ],

  [WORKSPACE_TOOL_GROUPS.JEWELLERY]: [
    WORKSPACE_TOOLS.RING_SHANK,
    WORKSPACE_TOOLS.RING_RESIZE,
    WORKSPACE_TOOLS.EARRING_BUILDER,
    WORKSPACE_TOOLS.PENDANT_BUILDER,
    WORKSPACE_TOOLS.NECKLACE_BUILDER,
    WORKSPACE_TOOLS.BRACELET_BUILDER,
    WORKSPACE_TOOLS.BANGLE_BUILDER,
  ],

  [WORKSPACE_TOOL_GROUPS.GEMSTONES]: [
    WORKSPACE_TOOLS.PLACE_GEMSTONE,
    WORKSPACE_TOOLS.PRONG_SETTING,
    WORKSPACE_TOOLS.BEZEL_SETTING,
    WORKSPACE_TOOLS.PAVE_SETTING,
    WORKSPACE_TOOLS.CHANNEL_SETTING,
    WORKSPACE_TOOLS.HALO_SETTING,
  ],

  [WORKSPACE_TOOL_GROUPS.MEASUREMENT]: [
    WORKSPACE_TOOLS.MEASURE_DISTANCE,
    WORKSPACE_TOOLS.MEASURE_ANGLE,
    WORKSPACE_TOOLS.MEASURE_RADIUS,
    WORKSPACE_TOOLS.MEASURE_DIAMETER,
    WORKSPACE_TOOLS.MEASURE_THICKNESS,
    WORKSPACE_TOOLS.MEASURE_VOLUME,
    WORKSPACE_TOOLS.CALCULATE_WEIGHT,
    WORKSPACE_TOOLS.CALCULATE_COST,
  ],

  [WORKSPACE_TOOL_GROUPS.RENDERING]: [
    WORKSPACE_TOOLS.SHADED_VIEW,
    WORKSPACE_TOOLS.WIREFRAME_VIEW,
    WORKSPACE_TOOLS.SHADED_EDGES_VIEW,
    WORKSPACE_TOOLS.XRAY_VIEW,
    WORKSPACE_TOOLS.RENDER_PREVIEW,
  ],

  [WORKSPACE_TOOL_GROUPS.HISTORY]: [WORKSPACE_TOOLS.UNDO, WORKSPACE_TOOLS.REDO],

  [WORKSPACE_TOOL_GROUPS.FILE]: [
    WORKSPACE_TOOLS.NEW_PROJECT,
    WORKSPACE_TOOLS.OPEN_PROJECT,
    WORKSPACE_TOOLS.SAVE_PROJECT,
    WORKSPACE_TOOLS.IMPORT_GEOMETRY,
    WORKSPACE_TOOLS.EXPORT_GEOMETRY,
    WORKSPACE_TOOLS.EXPORT_MANUFACTURING,
    WORKSPACE_TOOLS.APPLY_TEMPLATE,
  ],
});

/* =========================================================
 * 13. Object identifiers
 * ======================================================= */

export const WORKSPACE_OBJECT_TYPES = deepFreeze({
  GROUP: "group",

  PREVIEW_MESH: "preview-mesh",

  PREVIEW_CURVE: "preview-curve",

  PREVIEW_POINT: "preview-point",

  SKETCH: "sketch",

  CURVE: "curve",

  SURFACE: "surface",

  SOLID: "solid",

  COMPOUND: "compound",

  GEMSTONE: "gemstone",

  SETTING: "setting",

  REFERENCE: "reference",

  ANNOTATION: "annotation",

  MEASUREMENT: "measurement",

  HELPER: "helper",
});

export const WORKSPACE_OBJECT_STATES = deepFreeze({
  VISIBLE: "visible",

  HIDDEN: "hidden",

  SELECTED: "selected",

  LOCKED: "locked",

  INVALID: "invalid",

  DISPOSED: "disposed",
});

export const WORKSPACE_OBJECT_ROLES = deepFreeze({
  PREVIEW: "preview",

  MODEL: "model",

  CONSTRUCTION: "construction",

  REFERENCE: "reference",

  HELPER: "helper",

  ANNOTATION: "annotation",
});

/* =========================================================
 * 14. Geometry identifiers
 * ======================================================= */

export const WORKSPACE_GEOMETRY_TYPES = deepFreeze({
  NONE: "none",

  BUFFER_GEOMETRY: "buffer-geometry",

  TRIANGLE_MESH: "triangle-mesh",

  LINE_SEGMENTS: "line-segments",

  POINT_CLOUD: "point-cloud",

  PARAMETRIC_CURVE: "parametric-curve",

  PARAMETRIC_SURFACE: "parametric-surface",

  BREP_VERTEX: "brep-vertex",

  BREP_EDGE: "brep-edge",

  BREP_WIRE: "brep-wire",

  BREP_FACE: "brep-face",

  BREP_SHELL: "brep-shell",

  BREP_SOLID: "brep-solid",

  BREP_COMPOUND: "brep-compound",
});

export const WORKSPACE_GEOMETRY_AUTHORITY = deepFreeze({
  NONE: workspaceConfig.geometry.authority,

  EXACT_BREP: workspaceConfig.geometry.intendedAuthority,
});

export const WORKSPACE_GEOMETRY_STATES = deepFreeze({
  UNAVAILABLE: "unavailable",

  PENDING: "pending",

  PROCESSING: "processing",

  PREVIEW_READY: "preview-ready",

  EXACT_READY: "exact-ready",

  INVALID: "invalid",

  ERROR: "error",

  CANCELLED: "cancelled",

  DISPOSED: "disposed",
});

export const WORKSPACE_PREVIEW_GEOMETRY_TYPES = deepFreeze([
  WORKSPACE_GEOMETRY_TYPES.BUFFER_GEOMETRY,

  WORKSPACE_GEOMETRY_TYPES.TRIANGLE_MESH,

  WORKSPACE_GEOMETRY_TYPES.LINE_SEGMENTS,

  WORKSPACE_GEOMETRY_TYPES.POINT_CLOUD,
]);

export const WORKSPACE_EXACT_GEOMETRY_TYPES = deepFreeze([
  WORKSPACE_GEOMETRY_TYPES.BREP_VERTEX,

  WORKSPACE_GEOMETRY_TYPES.BREP_EDGE,

  WORKSPACE_GEOMETRY_TYPES.BREP_WIRE,

  WORKSPACE_GEOMETRY_TYPES.BREP_FACE,

  WORKSPACE_GEOMETRY_TYPES.BREP_SHELL,

  WORKSPACE_GEOMETRY_TYPES.BREP_SOLID,

  WORKSPACE_GEOMETRY_TYPES.BREP_COMPOUND,
]);

/* =========================================================
 * 15. Selection identifiers
 * ======================================================= */

export const WORKSPACE_SELECTION_ACTIONS = deepFreeze({
  REPLACE: "replace",

  ADD: "add",

  REMOVE: "remove",

  TOGGLE: "toggle",

  CLEAR: "clear",

  SELECT_ALL: "select-all",
});

export const WORKSPACE_SELECTION_SOURCES = deepFreeze({
  VIEWPORT: "viewport",

  OBJECT_TREE: "object-tree",

  LAYERS_PANEL: "layers-panel",

  KEYBOARD: "keyboard",

  PROGRAMMATIC: "programmatic",
});

export const WORKSPACE_SELECTION_TARGETS = deepFreeze({
  OBJECT: WORKSPACE_SELECTION_MODES.OBJECT,

  FACE: WORKSPACE_SELECTION_MODES.FACE,

  EDGE: WORKSPACE_SELECTION_MODES.EDGE,

  VERTEX: WORKSPACE_SELECTION_MODES.VERTEX,
});

/* =========================================================
 * 16. Transform identifiers
 * ======================================================= */

export const WORKSPACE_TRANSFORM_ACTIONS = deepFreeze({
  BEGIN: "transform:begin",

  UPDATE: "transform:update",

  COMMIT: "transform:commit",

  CANCEL: "transform:cancel",

  RESET: "transform:reset",
});

export const WORKSPACE_TRANSFORM_PROPERTIES = deepFreeze({
  POSITION: "position",

  ROTATION: "rotation",

  QUATERNION: "quaternion",

  SCALE: "scale",

  MATRIX: "matrix",
});

export const WORKSPACE_TRANSFORM_PIVOTS = deepFreeze({
  OBJECT_ORIGIN: "object-origin",

  BOUNDING_BOX_CENTER: "bounding-box-center",

  WORLD_ORIGIN: "world-origin",

  CUSTOM: "custom",
});

/* =========================================================
 * 17. Snapping identifiers
 * ======================================================= */

export const WORKSPACE_SNAP_TYPES = deepFreeze({
  NONE: "none",

  GRID: "grid",

  VERTEX: "vertex",

  EDGE: "edge",

  MIDPOINT: "midpoint",

  CENTER: "center",

  INTERSECTION: "intersection",

  TRANSLATION: "translation",

  ROTATION: "rotation",

  SCALE: "scale",
});

/* =========================================================
 * 18. Input identifiers
 *
 * Values follow DOM PointerEvent / MouseEvent conventions.
 * ======================================================= */

export const WORKSPACE_MOUSE_BUTTONS = deepFreeze({
  PRIMARY: 0,

  AUXILIARY: 1,

  SECONDARY: 2,

  BACK: 3,

  FORWARD: 4,
});

export const WORKSPACE_MOUSE_BUTTON_MASKS = deepFreeze({
  NONE: 0,

  PRIMARY: 1,

  SECONDARY: 2,

  AUXILIARY: 4,

  BACK: 8,

  FORWARD: 16,
});

export const WORKSPACE_POINTER_TYPES = deepFreeze({
  MOUSE: "mouse",

  TOUCH: "touch",

  PEN: "pen",
});

export const WORKSPACE_POINTER_EVENTS = deepFreeze({
  DOWN: "pointerdown",

  MOVE: "pointermove",

  UP: "pointerup",

  CANCEL: "pointercancel",

  ENTER: "pointerenter",

  LEAVE: "pointerleave",

  LOST_CAPTURE: "lostpointercapture",

  CLICK: "click",

  DOUBLE_CLICK: "dblclick",

  WHEEL: "wheel",

  CONTEXT_MENU: "contextmenu",
});

export const WORKSPACE_POINTER_STATES = deepFreeze({
  IDLE: "idle",

  HOVERING: "hovering",

  PRESSED: "pressed",

  DRAGGING: "dragging",

  ORBITING: "orbiting",

  PANNING: "panning",

  ZOOMING: "zooming",

  CANCELLED: "cancelled",
});

export const WORKSPACE_CURSOR_TYPES = deepFreeze({
  DEFAULT: "default",

  POINTER: "pointer",

  CROSSHAIR: "crosshair",

  GRAB: "grab",

  GRABBING: "grabbing",

  MOVE: "move",

  ZOOM_IN: "zoom-in",

  ZOOM_OUT: "zoom-out",

  NOT_ALLOWED: "not-allowed",

  WAIT: "wait",
});

/* =========================================================
 * 19. Proposed pointer interaction mappings
 *
 * These definitions do not register event handlers.
 * OrbitControls integration must prevent selection conflicts.
 * ======================================================= */

export const WORKSPACE_POINTER_ACTIONS = deepFreeze({
  SELECT: "select",

  TOGGLE_SELECTION: "toggle-selection",

  ORBIT: "orbit",

  PAN: "pan",

  ZOOM: "zoom",

  NONE: "none",
});

export const WORKSPACE_MOUSE_BINDINGS = deepFreeze({
  primaryClick: {
    button: WORKSPACE_MOUSE_BUTTONS.PRIMARY,

    action: WORKSPACE_POINTER_ACTIONS.SELECT,

    requiresClickWithoutDrag: true,
  },

  primaryDrag: {
    button: WORKSPACE_MOUSE_BUTTONS.PRIMARY,

    action: WORKSPACE_POINTER_ACTIONS.ORBIT,
  },

  auxiliaryDrag: {
    button: WORKSPACE_MOUSE_BUTTONS.AUXILIARY,

    action: WORKSPACE_POINTER_ACTIONS.ZOOM,
  },

  secondaryDrag: {
    button: WORKSPACE_MOUSE_BUTTONS.SECONDARY,

    action: WORKSPACE_POINTER_ACTIONS.PAN,
  },

  wheel: {
    action: WORKSPACE_POINTER_ACTIONS.ZOOM,
  },

  shiftPrimaryClick: {
    button: WORKSPACE_MOUSE_BUTTONS.PRIMARY,

    shiftKey: true,

    action: WORKSPACE_POINTER_ACTIONS.TOGGLE_SELECTION,

    requiresClickWithoutDrag: true,
  },
});

export const WORKSPACE_TOUCH_BINDINGS = deepFreeze({
  oneFingerDrag: {
    action: WORKSPACE_POINTER_ACTIONS.ORBIT,
  },

  twoFingerDrag: {
    action: WORKSPACE_POINTER_ACTIONS.PAN,
  },

  pinch: {
    action: WORKSPACE_POINTER_ACTIONS.ZOOM,
  },

  tap: {
    action: WORKSPACE_POINTER_ACTIONS.SELECT,

    requiresClickWithoutDrag: true,
  },
});

/* =========================================================
 * 20. Keyboard identifiers
 * ======================================================= */

export const WORKSPACE_KEY_CODES = deepFreeze({
  ESCAPE: "Escape",

  DELETE: "Delete",

  BACKSPACE: "Backspace",

  ENTER: "Enter",

  SPACE: "Space",

  TAB: "Tab",

  ARROW_UP: "ArrowUp",

  ARROW_DOWN: "ArrowDown",

  ARROW_LEFT: "ArrowLeft",

  ARROW_RIGHT: "ArrowRight",

  KEY_A: "KeyA",

  KEY_D: "KeyD",

  KEY_F: "KeyF",

  KEY_G: "KeyG",

  KEY_H: "KeyH",

  KEY_M: "KeyM",

  KEY_N: "KeyN",

  KEY_O: "KeyO",

  KEY_R: "KeyR",

  KEY_S: "KeyS",

  KEY_V: "KeyV",

  KEY_W: "KeyW",

  KEY_X: "KeyX",

  KEY_Y: "KeyY",

  KEY_Z: "KeyZ",

  DIGIT_0: "Digit0",

  DIGIT_1: "Digit1",

  DIGIT_2: "Digit2",

  DIGIT_3: "Digit3",

  DIGIT_4: "Digit4",

  DIGIT_5: "Digit5",

  DIGIT_6: "Digit6",

  DIGIT_7: "Digit7",

  DIGIT_8: "Digit8",
});

/* =========================================================
 * 21. Keyboard command identifiers
 * ======================================================= */

export const WORKSPACE_KEYBOARD_COMMANDS = deepFreeze({
  CANCEL: "cancel",

  SELECT_ALL: "select-all",

  CLEAR_SELECTION: "clear-selection",

  FIT_ALL: "fit-all",

  FIT_SELECTION: "fit-selection",

  RESET_VIEW: "reset-view",

  TOGGLE_GRID: "toggle-grid",

  TOGGLE_AXES: "toggle-axes",

  SET_PERSPECTIVE: "set-perspective",

  SET_FRONT: "set-front",

  SET_BACK: "set-back",

  SET_LEFT: "set-left",

  SET_RIGHT: "set-right",

  SET_TOP: "set-top",

  SET_BOTTOM: "set-bottom",

  SET_ISOMETRIC: "set-isometric",

  SET_SELECT_TOOL: "set-select-tool",

  SET_MOVE_TOOL: "set-move-tool",

  SET_ROTATE_TOOL: "set-rotate-tool",

  SET_SCALE_TOOL: "set-scale-tool",

  TOGGLE_WIREFRAME: "toggle-wireframe",

  DELETE_SELECTION: "delete-selection",

  DUPLICATE_SELECTION: "duplicate-selection",

  UNDO: "undo",

  REDO: "redo",

  SAVE_PROJECT: "save-project",
});

/* =========================================================
 * 22. Keyboard shortcut definitions
 *
 * primaryModifier means Control on Windows/Linux
 * and Meta on macOS.
 *
 * Shortcuts are declarations only.
 * Browser defaults must not be prevented unless a verified
 * workspace handler successfully accepts the command.
 * ======================================================= */

function defineShortcut(command, code, label, options = {}) {
  return {
    command,

    code,

    label,

    primaryModifier: options.primaryModifier === true,

    shiftKey: options.shiftKey === true,

    altKey: options.altKey === true,

    repeatAllowed: false,

    requiresWorkspaceFocus: true,

    ignoreEditableElements: true,

    ignoreOpenDialogs: true,

    preventDefaultWhenHandled: true,
  };
}

export const WORKSPACE_KEYBOARD_SHORTCUTS = deepFreeze([
  defineShortcut(
    WORKSPACE_KEYBOARD_COMMANDS.CANCEL,
    WORKSPACE_KEY_CODES.ESCAPE,
    "Esc",
  ),

  defineShortcut(
    WORKSPACE_KEYBOARD_COMMANDS.SELECT_ALL,
    WORKSPACE_KEY_CODES.KEY_A,
    "Ctrl/Cmd + A",
    {
      primaryModifier: true,
    },
  ),

  defineShortcut(
    WORKSPACE_KEYBOARD_COMMANDS.FIT_ALL,
    WORKSPACE_KEY_CODES.KEY_F,
    "F",
  ),

  defineShortcut(
    WORKSPACE_KEYBOARD_COMMANDS.FIT_SELECTION,
    WORKSPACE_KEY_CODES.KEY_F,
    "Shift + F",
    {
      shiftKey: true,
    },
  ),

  defineShortcut(
    WORKSPACE_KEYBOARD_COMMANDS.RESET_VIEW,
    WORKSPACE_KEY_CODES.DIGIT_0,
    "0",
  ),

  defineShortcut(
    WORKSPACE_KEYBOARD_COMMANDS.TOGGLE_GRID,
    WORKSPACE_KEY_CODES.KEY_G,
    "G",
  ),

  defineShortcut(
    WORKSPACE_KEYBOARD_COMMANDS.TOGGLE_AXES,
    WORKSPACE_KEY_CODES.KEY_X,
    "Shift + X",
    {
      shiftKey: true,
    },
  ),

  defineShortcut(
    WORKSPACE_KEYBOARD_COMMANDS.SET_PERSPECTIVE,
    WORKSPACE_KEY_CODES.DIGIT_1,
    "1",
  ),

  defineShortcut(
    WORKSPACE_KEYBOARD_COMMANDS.SET_FRONT,
    WORKSPACE_KEY_CODES.DIGIT_2,
    "2",
  ),

  defineShortcut(
    WORKSPACE_KEYBOARD_COMMANDS.SET_BACK,
    WORKSPACE_KEY_CODES.DIGIT_3,
    "3",
  ),

  defineShortcut(
    WORKSPACE_KEYBOARD_COMMANDS.SET_LEFT,
    WORKSPACE_KEY_CODES.DIGIT_4,
    "4",
  ),

  defineShortcut(
    WORKSPACE_KEYBOARD_COMMANDS.SET_RIGHT,
    WORKSPACE_KEY_CODES.DIGIT_5,
    "5",
  ),

  defineShortcut(
    WORKSPACE_KEYBOARD_COMMANDS.SET_TOP,
    WORKSPACE_KEY_CODES.DIGIT_6,
    "6",
  ),

  defineShortcut(
    WORKSPACE_KEYBOARD_COMMANDS.SET_BOTTOM,
    WORKSPACE_KEY_CODES.DIGIT_7,
    "7",
  ),

  defineShortcut(
    WORKSPACE_KEYBOARD_COMMANDS.SET_ISOMETRIC,
    WORKSPACE_KEY_CODES.DIGIT_8,
    "8",
  ),

  defineShortcut(
    WORKSPACE_KEYBOARD_COMMANDS.SET_SELECT_TOOL,
    WORKSPACE_KEY_CODES.KEY_V,
    "V",
  ),

  defineShortcut(
    WORKSPACE_KEYBOARD_COMMANDS.SET_MOVE_TOOL,
    WORKSPACE_KEY_CODES.KEY_M,
    "M",
  ),

  defineShortcut(
    WORKSPACE_KEYBOARD_COMMANDS.SET_ROTATE_TOOL,
    WORKSPACE_KEY_CODES.KEY_R,
    "R",
  ),

  defineShortcut(
    WORKSPACE_KEYBOARD_COMMANDS.SET_SCALE_TOOL,
    WORKSPACE_KEY_CODES.KEY_S,
    "S",
  ),

  defineShortcut(
    WORKSPACE_KEYBOARD_COMMANDS.TOGGLE_WIREFRAME,
    WORKSPACE_KEY_CODES.KEY_W,
    "W",
  ),

  defineShortcut(
    WORKSPACE_KEYBOARD_COMMANDS.DELETE_SELECTION,
    WORKSPACE_KEY_CODES.DELETE,
    "Delete",
  ),

  defineShortcut(
    WORKSPACE_KEYBOARD_COMMANDS.DUPLICATE_SELECTION,
    WORKSPACE_KEY_CODES.KEY_D,
    "Ctrl/Cmd + D",
    {
      primaryModifier: true,
    },
  ),

  defineShortcut(
    WORKSPACE_KEYBOARD_COMMANDS.UNDO,
    WORKSPACE_KEY_CODES.KEY_Z,
    "Ctrl/Cmd + Z",
    {
      primaryModifier: true,
    },
  ),

  defineShortcut(
    WORKSPACE_KEYBOARD_COMMANDS.REDO,
    WORKSPACE_KEY_CODES.KEY_Z,
    "Ctrl/Cmd + Shift + Z",
    {
      primaryModifier: true,

      shiftKey: true,
    },
  ),

  defineShortcut(
    WORKSPACE_KEYBOARD_COMMANDS.REDO,
    WORKSPACE_KEY_CODES.KEY_Y,
    "Ctrl/Cmd + Y",
    {
      primaryModifier: true,
    },
  ),

  defineShortcut(
    WORKSPACE_KEYBOARD_COMMANDS.SAVE_PROJECT,
    WORKSPACE_KEY_CODES.KEY_S,
    "Ctrl/Cmd + S",
    {
      primaryModifier: true,
    },
  ),
]);

/* =========================================================
 * 23. Keyboard camera view mappings
 * ======================================================= */

export const WORKSPACE_KEYBOARD_CAMERA_VIEWS = deepFreeze({
  [WORKSPACE_KEYBOARD_COMMANDS.SET_PERSPECTIVE]:
    WORKSPACE_CAMERA_VIEWS.PERSPECTIVE,

  [WORKSPACE_KEYBOARD_COMMANDS.SET_FRONT]: WORKSPACE_CAMERA_VIEWS.FRONT,

  [WORKSPACE_KEYBOARD_COMMANDS.SET_BACK]: WORKSPACE_CAMERA_VIEWS.BACK,

  [WORKSPACE_KEYBOARD_COMMANDS.SET_LEFT]: WORKSPACE_CAMERA_VIEWS.LEFT,

  [WORKSPACE_KEYBOARD_COMMANDS.SET_RIGHT]: WORKSPACE_CAMERA_VIEWS.RIGHT,

  [WORKSPACE_KEYBOARD_COMMANDS.SET_TOP]: WORKSPACE_CAMERA_VIEWS.TOP,

  [WORKSPACE_KEYBOARD_COMMANDS.SET_BOTTOM]: WORKSPACE_CAMERA_VIEWS.BOTTOM,

  [WORKSPACE_KEYBOARD_COMMANDS.SET_ISOMETRIC]: WORKSPACE_CAMERA_VIEWS.ISOMETRIC,
});

/* =========================================================
 * 24. Geometry worker protocol identifiers
 *
 * Reserved protocol identifiers.
 * No worker is initialized or implemented by this module.
 * ======================================================= */

export const WORKSPACE_WORKER_PROTOCOL_VERSION =
  workspaceConfig.worker.protocolVersion;

export const WORKSPACE_WORKER_MESSAGE_TYPES = deepFreeze({
  REQUEST: "request",

  RESPONSE: "response",

  PROGRESS: "progress",

  ERROR: "error",

  CANCEL: "cancel",

  CANCELLED: "cancelled",

  READY: "ready",

  DISPOSED: "disposed",
});

export const WORKSPACE_WORKER_STATES = deepFreeze({
  NOT_INITIALIZED: "not-initialized",

  INITIALIZING: "initializing",

  READY: "ready",

  BUSY: "busy",

  ERROR: "error",

  UNAVAILABLE: "unavailable",

  TERMINATING: "terminating",

  TERMINATED: "terminated",
});

export const WORKSPACE_WORKER_OPERATIONS = deepFreeze({
  INITIALIZE: "kernel:initialize",

  PING: "kernel:ping",

  GET_CAPABILITIES: "kernel:get-capabilities",

  GET_DIAGNOSTICS: "kernel:get-diagnostics",

  DISPOSE: "kernel:dispose",

  CREATE_BOX: "geometry:create-box",

  CREATE_SPHERE: "geometry:create-sphere",

  CREATE_CYLINDER: "geometry:create-cylinder",

  CREATE_CONE: "geometry:create-cone",

  CREATE_TORUS: "geometry:create-torus",

  CREATE_WIRE: "geometry:create-wire",

  CREATE_FACE: "geometry:create-face",

  EXTRUDE: "geometry:extrude",

  REVOLVE: "geometry:revolve",

  SWEEP: "geometry:sweep",

  LOFT: "geometry:loft",

  FILLET: "geometry:fillet",

  CHAMFER: "geometry:chamfer",

  SHELL: "geometry:shell",

  UNION: "geometry:boolean-union",

  SUBTRACT: "geometry:boolean-subtract",

  INTERSECT: "geometry:boolean-intersect",

  TRANSFORM: "geometry:transform",

  TESSELLATE: "geometry:tessellate",

  VALIDATE: "geometry:validate",

  GET_BOUNDING_BOX: "geometry:get-bounding-box",

  GET_VOLUME: "geometry:get-volume",

  GET_SURFACE_AREA: "geometry:get-surface-area",

  IMPORT_STEP: "exchange:import-step",

  EXPORT_STEP: "exchange:export-step",

  IMPORT_BREP: "exchange:import-brep",

  EXPORT_BREP: "exchange:export-brep",

  EXPORT_STL: "exchange:export-stl",

  RELEASE_GEOMETRY: "geometry:release",

  CANCEL_OPERATION: "operation:cancel",
});

export const WORKSPACE_WORKER_REQUEST_STATES = deepFreeze({
  QUEUED: "queued",

  RUNNING: "running",

  COMPLETED: "completed",

  FAILED: "failed",

  CANCELLED: "cancelled",

  TIMED_OUT: "timed-out",
});

/* =========================================================
 * 25. Workspace event identifiers
 *
 * Event names do not create a global event bus.
 * ======================================================= */

export const WORKSPACE_EVENTS = deepFreeze({
  INITIALIZING: "workspace:initializing",

  READY: "workspace:ready",

  ERROR: "workspace:error",

  DISPOSED: "workspace:disposed",

  MODE_CHANGED: "workspace:mode-changed",

  TOOL_CHANGED: "workspace:tool-changed",

  VIEW_CHANGED: "viewport:view-changed",

  LAYOUT_CHANGED: "viewport:layout-changed",

  DISPLAY_MODE_CHANGED: "viewport:display-mode-changed",

  QUALITY_CHANGED: "viewport:quality-changed",

  VIEWPORT_RESIZED: "viewport:resized",

  CONTEXT_LOST: "viewport:context-lost",

  CONTEXT_RESTORED: "viewport:context-restored",

  CAMERA_CHANGED: "camera:changed",

  CAMERA_RESET: "camera:reset",

  CAMERA_FITTED: "camera:fitted",

  GRID_CHANGED: "grid:changed",

  AXES_CHANGED: "axes:changed",

  PLANE_CHANGED: "plane:changed",

  OBJECT_ADDED: "object:added",

  OBJECT_REMOVED: "object:removed",

  OBJECT_UPDATED: "object:updated",

  OBJECT_VISIBILITY_CHANGED: "object:visibility-changed",

  OBJECT_LOCK_CHANGED: "object:lock-changed",

  SELECTION_CHANGED: "selection:changed",

  SELECTION_CLEARED: "selection:cleared",

  HOVER_CHANGED: "selection:hover-changed",

  TRANSFORM_STARTED: "transform:started",

  TRANSFORM_UPDATED: "transform:updated",

  TRANSFORM_COMMITTED: "transform:committed",

  TRANSFORM_CANCELLED: "transform:cancelled",

  PANEL_OPENED: "panel:opened",

  PANEL_CLOSED: "panel:closed",

  PANEL_RESIZED: "panel:resized",

  PANEL_COLLAPSED: "panel:collapsed",

  UNITS_CHANGED: "units:changed",

  SNAP_CHANGED: "snap:changed",

  KERNEL_STATE_CHANGED: "kernel:state-changed",

  WORKER_STATE_CHANGED: "worker:state-changed",

  GEOMETRY_UPDATED: "geometry:updated",

  GEOMETRY_DISPOSED: "geometry:disposed",

  OPERATION_STARTED: "operation:started",

  OPERATION_PROGRESS: "operation:progress",

  OPERATION_COMPLETED: "operation:completed",

  OPERATION_FAILED: "operation:failed",

  OPERATION_CANCELLED: "operation:cancelled",
});

/* =========================================================
 * 26. Workspace error codes
 * ======================================================= */

export const WORKSPACE_ERROR_CODES = deepFreeze({
  UNKNOWN: "WORKSPACE_UNKNOWN_ERROR",

  INVALID_CONFIGURATION: "WORKSPACE_INVALID_CONFIGURATION",

  INVALID_TOOL: "WORKSPACE_INVALID_TOOL",

  INVALID_VIEW: "WORKSPACE_INVALID_VIEW",

  INVALID_OBJECT: "WORKSPACE_INVALID_OBJECT",

  INVALID_GEOMETRY: "WORKSPACE_INVALID_GEOMETRY",

  INVALID_SELECTION: "WORKSPACE_INVALID_SELECTION",

  INVALID_TRANSFORM: "WORKSPACE_INVALID_TRANSFORM",

  FEATURE_DISABLED: "WORKSPACE_FEATURE_DISABLED",

  OPERATION_UNAVAILABLE: "WORKSPACE_OPERATION_UNAVAILABLE",

  ACCESS_REQUIRED: "WORKSPACE_ACCESS_REQUIRED",

  READ_ONLY: "WORKSPACE_READ_ONLY",

  WEBGL_UNAVAILABLE: "WORKSPACE_WEBGL_UNAVAILABLE",

  CONTEXT_LOST: "WORKSPACE_CONTEXT_LOST",

  KERNEL_UNAVAILABLE: "WORKSPACE_KERNEL_UNAVAILABLE",

  KERNEL_INITIALIZATION_FAILED: "WORKSPACE_KERNEL_INITIALIZATION_FAILED",

  WORKER_UNAVAILABLE: "WORKSPACE_WORKER_UNAVAILABLE",

  WORKER_PROTOCOL_MISMATCH: "WORKSPACE_WORKER_PROTOCOL_MISMATCH",

  OPERATION_TIMEOUT: "WORKSPACE_OPERATION_TIMEOUT",

  OPERATION_CANCELLED: "WORKSPACE_OPERATION_CANCELLED",

  GEOMETRY_LIMIT_EXCEEDED: "WORKSPACE_GEOMETRY_LIMIT_EXCEEDED",

  MANUFACTURING_NOT_VALIDATED: "WORKSPACE_MANUFACTURING_NOT_VALIDATED",

  RESOURCE_DISPOSED: "WORKSPACE_RESOURCE_DISPOSED",
});

/* =========================================================
 * 27. Capability classifications
 * ======================================================= */

export const WORKSPACE_CAPABILITY_TYPES = deepFreeze({
  UI: "ui",

  PREVIEW: "preview",

  EXACT_CAD: "exact-cad",

  PROJECT: "project",

  MANUFACTURING: "manufacturing",

  EXCHANGE: "exchange",

  CALCULATION: "calculation",
});

export const WORKSPACE_CAPABILITY_STATES = deepFreeze({
  PLANNED: "planned",

  CONFIGURED: "configured",

  AVAILABLE: "available",

  DISABLED: "disabled",

  UNAVAILABLE: "unavailable",
});

export const WORKSPACE_OPERATION_EFFECTS = deepFreeze({
  VIEW_ONLY: "view-only",

  PREVIEW_SELECTION: "preview-selection",

  PREVIEW_MUTATION: "preview-mutation",

  EXACT_GEOMETRY_MUTATION: "exact-geometry-mutation",

  PROJECT_MUTATION: "project-mutation",

  EXPORT: "export",

  CALCULATION: "calculation",
});

export const WORKSPACE_UNAVAILABLE_REASONS = deepFreeze({
  INVALID_IDENTIFIER: "Invalid workspace operation identifier.",

  FEATURE_DISABLED: "This feature is disabled.",

  IMPLEMENTATION_PENDING: "Implementation is not available yet.",

  KERNEL_REQUIRED: "A verified exact CAD kernel is required.",

  WORKER_REQUIRED: "A verified geometry worker is required.",

  PROJECT_INTEGRATION_REQUIRED: "Project integration is currently deferred.",

  MANUFACTURING_VALIDATION_REQUIRED:
    "Verified manufacturing validation is required.",

  RUNTIME_VERIFICATION_REQUIRED:
    "Runtime implementation has not been verified.",

  PREVIEW_ONLY: "Only preview workspace operations are planned.",

  ACCESS_REQUIRED: "Verified access is required.",

  READ_ONLY: "The current workspace is read-only.",
});

/* =========================================================
 * 28. Preview capability definitions
 *
 * These are configuration requirements, not executable
 * implementations or authorization decisions.
 * ======================================================= */

const previewToolDefinitions = deepFreeze({
  [WORKSPACE_TOOLS.ORBIT]: {
    feature: "cameraControls",

    effect: WORKSPACE_OPERATION_EFFECTS.VIEW_ONLY,

    configSection: "controls",

    configFlag: "enableRotate",
  },

  [WORKSPACE_TOOLS.PAN]: {
    feature: "cameraControls",

    effect: WORKSPACE_OPERATION_EFFECTS.VIEW_ONLY,

    configSection: "controls",

    configFlag: "enablePan",
  },

  [WORKSPACE_TOOLS.ZOOM]: {
    feature: "cameraControls",

    effect: WORKSPACE_OPERATION_EFFECTS.VIEW_ONLY,

    configSection: "controls",

    configFlag: "enableZoom",
  },

  [WORKSPACE_TOOLS.FIT_ALL]: {
    feature: "cameraControls",

    effect: WORKSPACE_OPERATION_EFFECTS.VIEW_ONLY,
  },

  [WORKSPACE_TOOLS.FIT_SELECTION]: {
    feature: "cameraControls",

    effect: WORKSPACE_OPERATION_EFFECTS.VIEW_ONLY,
  },

  [WORKSPACE_TOOLS.RESET_VIEW]: {
    feature: "cameraControls",

    effect: WORKSPACE_OPERATION_EFFECTS.VIEW_ONLY,
  },

  [WORKSPACE_TOOLS.SELECT]: {
    feature: "previewObjectSelection",

    effect: WORKSPACE_OPERATION_EFFECTS.PREVIEW_SELECTION,
  },

  [WORKSPACE_TOOLS.SELECT_ALL]: {
    feature: "previewObjectSelection",

    effect: WORKSPACE_OPERATION_EFFECTS.PREVIEW_SELECTION,

    configSection: "selection",

    configFlag: "allowMultiple",
  },

  [WORKSPACE_TOOLS.DESELECT_ALL]: {
    feature: "previewObjectSelection",

    effect: WORKSPACE_OPERATION_EFFECTS.PREVIEW_SELECTION,
  },

  [WORKSPACE_TOOLS.SHADED_VIEW]: {
    feature: "previewMeshRendering",

    effect: WORKSPACE_OPERATION_EFFECTS.VIEW_ONLY,
  },

  [WORKSPACE_TOOLS.WIREFRAME_VIEW]: {
    feature: "previewMeshRendering",

    effect: WORKSPACE_OPERATION_EFFECTS.VIEW_ONLY,
  },

  [WORKSPACE_TOOLS.SHADED_EDGES_VIEW]: {
    feature: "previewMeshRendering",

    effect: WORKSPACE_OPERATION_EFFECTS.VIEW_ONLY,
  },

  [WORKSPACE_TOOLS.XRAY_VIEW]: {
    feature: "previewMeshRendering",

    effect: WORKSPACE_OPERATION_EFFECTS.VIEW_ONLY,
  },

  [WORKSPACE_TOOLS.RENDER_PREVIEW]: {
    feature: "previewMeshRendering",

    effect: WORKSPACE_OPERATION_EFFECTS.VIEW_ONLY,
  },
});

/* =========================================================
 * 29. Restricted capability definitions
 * ======================================================= */

const restrictedToolDefinitions = deepFreeze({
  [WORKSPACE_TOOLS.NEW_PROJECT]: {
    feature: "projectCreation",

    type: WORKSPACE_CAPABILITY_TYPES.PROJECT,

    effect: WORKSPACE_OPERATION_EFFECTS.PROJECT_MUTATION,

    reason: WORKSPACE_UNAVAILABLE_REASONS.PROJECT_INTEGRATION_REQUIRED,
  },

  [WORKSPACE_TOOLS.OPEN_PROJECT]: {
    feature: "projectIntegration",

    type: WORKSPACE_CAPABILITY_TYPES.PROJECT,

    effect: WORKSPACE_OPERATION_EFFECTS.VIEW_ONLY,

    reason: WORKSPACE_UNAVAILABLE_REASONS.PROJECT_INTEGRATION_REQUIRED,
  },

  [WORKSPACE_TOOLS.SAVE_PROJECT]: {
    feature: "projectSaving",

    type: WORKSPACE_CAPABILITY_TYPES.PROJECT,

    effect: WORKSPACE_OPERATION_EFFECTS.PROJECT_MUTATION,

    reason: WORKSPACE_UNAVAILABLE_REASONS.PROJECT_INTEGRATION_REQUIRED,
  },

  [WORKSPACE_TOOLS.APPLY_TEMPLATE]: {
    feature: "templateApplication",

    type: WORKSPACE_CAPABILITY_TYPES.PROJECT,

    effect: WORKSPACE_OPERATION_EFFECTS.PROJECT_MUTATION,

    reason: WORKSPACE_UNAVAILABLE_REASONS.PROJECT_INTEGRATION_REQUIRED,
  },

  [WORKSPACE_TOOLS.IMPORT_GEOMETRY]: {
    feature: "cadImport",

    type: WORKSPACE_CAPABILITY_TYPES.EXCHANGE,

    effect: WORKSPACE_OPERATION_EFFECTS.EXACT_GEOMETRY_MUTATION,

    reason: WORKSPACE_UNAVAILABLE_REASONS.KERNEL_REQUIRED,
  },

  [WORKSPACE_TOOLS.EXPORT_GEOMETRY]: {
    feature: "cadExport",

    type: WORKSPACE_CAPABILITY_TYPES.EXCHANGE,

    effect: WORKSPACE_OPERATION_EFFECTS.EXPORT,

    reason: WORKSPACE_UNAVAILABLE_REASONS.KERNEL_REQUIRED,
  },

  [WORKSPACE_TOOLS.EXPORT_MANUFACTURING]: {
    feature: "manufacturingExport",

    type: WORKSPACE_CAPABILITY_TYPES.MANUFACTURING,

    effect: WORKSPACE_OPERATION_EFFECTS.EXPORT,

    reason: WORKSPACE_UNAVAILABLE_REASONS.MANUFACTURING_VALIDATION_REQUIRED,
  },

  [WORKSPACE_TOOLS.CALCULATE_WEIGHT]: {
    feature: "weightCalculation",

    type: WORKSPACE_CAPABILITY_TYPES.CALCULATION,

    effect: WORKSPACE_OPERATION_EFFECTS.CALCULATION,

    reason: WORKSPACE_UNAVAILABLE_REASONS.KERNEL_REQUIRED,
  },

  [WORKSPACE_TOOLS.CALCULATE_COST]: {
    feature: "costCalculation",

    type: WORKSPACE_CAPABILITY_TYPES.CALCULATION,

    effect: WORKSPACE_OPERATION_EFFECTS.CALCULATION,

    reason: WORKSPACE_UNAVAILABLE_REASONS.IMPLEMENTATION_PENDING,
  },
});

/* =========================================================
 * 30. Identifier lookup utilities
 * ======================================================= */

const toolIds = new Set(Object.values(WORKSPACE_TOOLS));

const panelIds = new Set(Object.values(WORKSPACE_PANELS));

const eventIds = new Set(Object.values(WORKSPACE_EVENTS));

const workerOperationIds = new Set(Object.values(WORKSPACE_WORKER_OPERATIONS));

const geometryTypeIds = new Set(Object.values(WORKSPACE_GEOMETRY_TYPES));

export function isWorkspaceTool(value) {
  return toolIds.has(value);
}

export function isWorkspacePanel(value) {
  return panelIds.has(value);
}

export function isWorkspaceEvent(value) {
  return eventIds.has(value);
}

export function isWorkspaceWorkerOperation(value) {
  return workerOperationIds.has(value);
}

export function isWorkspaceGeometryType(value) {
  return geometryTypeIds.has(value);
}

export function isWorkspaceCameraView(value) {
  return Object.values(WORKSPACE_CAMERA_VIEWS).includes(value);
}

export function isWorkspaceDisplayMode(value) {
  return Object.values(WORKSPACE_DISPLAY_MODES).includes(value);
}

export function isWorkspaceConstructionPlane(value) {
  return Object.values(WORKSPACE_PLANES).includes(value);
}

export function isWorkspaceSelectionMode(value) {
  return Object.values(WORKSPACE_SELECTION_MODES).includes(value);
}

export function isWorkspaceTransformMode(value) {
  return Object.values(WORKSPACE_TRANSFORM_MODES).includes(value);
}

export function isWorkspacePreviewGeometry(value) {
  return WORKSPACE_PREVIEW_GEOMETRY_TYPES.includes(value);
}

export function isWorkspaceExactGeometry(value) {
  return WORKSPACE_EXACT_GEOMETRY_TYPES.includes(value);
}

/* =========================================================
 * 31. Label utilities
 * ======================================================= */

export function getWorkspaceToolLabel(tool) {
  return isWorkspaceTool(tool) ? WORKSPACE_TOOL_LABELS[tool] : "Unknown Tool";
}

export function getWorkspacePanelLabel(panel) {
  return isWorkspacePanel(panel)
    ? WORKSPACE_PANEL_LABELS[panel]
    : "Unknown Panel";
}

export function getWorkspaceToolGroup(tool) {
  if (!isWorkspaceTool(tool)) {
    return null;
  }

  for (const [group, tools] of Object.entries(WORKSPACE_TOOL_GROUP_REGISTRY)) {
    if (tools.includes(tool)) {
      return group;
    }
  }

  return null;
}

export function getWorkspaceToolGroupLabel(group) {
  if (
    !Object.prototype.hasOwnProperty.call(WORKSPACE_TOOL_GROUP_LABELS, group)
  ) {
    return "Unknown Tool Group";
  }

  return WORKSPACE_TOOL_GROUP_LABELS[group];
}

export function getWorkspaceToolsByGroup(group) {
  if (
    !Object.prototype.hasOwnProperty.call(WORKSPACE_TOOL_GROUP_REGISTRY, group)
  ) {
    return Object.freeze([]);
  }

  return WORKSPACE_TOOL_GROUP_REGISTRY[group];
}

export function getWorkspaceToolShortcuts(tool) {
  if (!isWorkspaceTool(tool)) {
    return Object.freeze([]);
  }

  const commandByTool = {
    [WORKSPACE_TOOLS.SELECT]: WORKSPACE_KEYBOARD_COMMANDS.SET_SELECT_TOOL,

    [WORKSPACE_TOOLS.SELECT_ALL]: WORKSPACE_KEYBOARD_COMMANDS.SELECT_ALL,

    [WORKSPACE_TOOLS.FIT_ALL]: WORKSPACE_KEYBOARD_COMMANDS.FIT_ALL,

    [WORKSPACE_TOOLS.FIT_SELECTION]: WORKSPACE_KEYBOARD_COMMANDS.FIT_SELECTION,

    [WORKSPACE_TOOLS.RESET_VIEW]: WORKSPACE_KEYBOARD_COMMANDS.RESET_VIEW,

    [WORKSPACE_TOOLS.MOVE]: WORKSPACE_KEYBOARD_COMMANDS.SET_MOVE_TOOL,

    [WORKSPACE_TOOLS.ROTATE]: WORKSPACE_KEYBOARD_COMMANDS.SET_ROTATE_TOOL,

    [WORKSPACE_TOOLS.SCALE]: WORKSPACE_KEYBOARD_COMMANDS.SET_SCALE_TOOL,

    [WORKSPACE_TOOLS.WIREFRAME_VIEW]:
      WORKSPACE_KEYBOARD_COMMANDS.TOGGLE_WIREFRAME,

    [WORKSPACE_TOOLS.DELETE]: WORKSPACE_KEYBOARD_COMMANDS.DELETE_SELECTION,

    [WORKSPACE_TOOLS.DUPLICATE]:
      WORKSPACE_KEYBOARD_COMMANDS.DUPLICATE_SELECTION,

    [WORKSPACE_TOOLS.UNDO]: WORKSPACE_KEYBOARD_COMMANDS.UNDO,

    [WORKSPACE_TOOLS.REDO]: WORKSPACE_KEYBOARD_COMMANDS.REDO,

    [WORKSPACE_TOOLS.SAVE_PROJECT]: WORKSPACE_KEYBOARD_COMMANDS.SAVE_PROJECT,
  };

  const command = commandByTool[tool];

  return Object.freeze(
    WORKSPACE_KEYBOARD_SHORTCUTS.filter(
      (shortcut) => shortcut.command === command,
    ),
  );
}

/* =========================================================
 * 32. Tool availability
 *
 * Configuration intent is separate from implementation.
 *
 * No tool is executable merely because it is declared
 * or configured.
 *
 * Future viewport components must implement their own
 * verified handlers and enforce applicable access rules.
 * ======================================================= */

export function getWorkspaceToolAvailability(tool) {
  if (!isWorkspaceTool(tool)) {
    return deepFreeze({
      tool: null,

      recognized: false,

      configured: false,

      implemented: false,

      enabled: false,

      state: WORKSPACE_CAPABILITY_STATES.UNAVAILABLE,

      reason: WORKSPACE_UNAVAILABLE_REASONS.INVALID_IDENTIFIER,
    });
  }

  const previewDefinition = previewToolDefinitions[tool];

  if (previewDefinition) {
    let configured =
      workspaceConfig.viewport.enabled &&
      isWorkspaceFeatureConfigured("independentViewport") &&
      isWorkspaceFeatureConfigured(previewDefinition.feature);

    if (previewDefinition.feature === "cameraControls") {
      configured = configured && workspaceConfig.controls.enabled;
    }

    if (previewDefinition.feature === "previewObjectSelection") {
      configured =
        configured &&
        workspaceConfig.selection.enabled &&
        workspaceConfig.geometry.allowPreviewMeshes &&
        isWorkspaceFeatureConfigured("previewMeshRendering");
    }

    if (previewDefinition.feature === "previewMeshRendering") {
      configured = configured && workspaceConfig.geometry.allowPreviewMeshes;
    }

    if (previewDefinition.configSection && previewDefinition.configFlag) {
      configured =
        configured &&
        workspaceConfig[previewDefinition.configSection][
          previewDefinition.configFlag
        ] === true;
    }

    return deepFreeze({
      tool,

      label: getWorkspaceToolLabel(tool),

      group: getWorkspaceToolGroup(tool),

      recognized: true,

      configured,

      implemented: false,

      enabled: false,

      previewOnly: true,

      exactCadRequired: false,

      type: WORKSPACE_CAPABILITY_TYPES.PREVIEW,

      effect: previewDefinition.effect,

      feature: previewDefinition.feature,

      state: configured
        ? WORKSPACE_CAPABILITY_STATES.CONFIGURED
        : WORKSPACE_CAPABILITY_STATES.DISABLED,

      reason: configured
        ? WORKSPACE_UNAVAILABLE_REASONS.RUNTIME_VERIFICATION_REQUIRED
        : WORKSPACE_UNAVAILABLE_REASONS.FEATURE_DISABLED,
    });
  }

  const restrictedDefinition = restrictedToolDefinitions[tool];

  if (restrictedDefinition) {
    return deepFreeze({
      tool,

      label: getWorkspaceToolLabel(tool),

      group: getWorkspaceToolGroup(tool),

      recognized: true,

      configured: false,

      implemented: false,

      enabled: false,

      previewOnly: false,

      type: restrictedDefinition.type,

      effect: restrictedDefinition.effect,

      feature: restrictedDefinition.feature,

      state: WORKSPACE_CAPABILITY_STATES.DISABLED,

      reason: restrictedDefinition.reason,
    });
  }

  const group = getWorkspaceToolGroup(tool);

  const isHistoryTool = group === WORKSPACE_TOOL_GROUPS.HISTORY;

  const isMeasurementTool = group === WORKSPACE_TOOL_GROUPS.MEASUREMENT;

  const isSelectionTool = group === WORKSPACE_TOOL_GROUPS.SELECTION;

  const isTransformTool = group === WORKSPACE_TOOL_GROUPS.TRANSFORM;

  let effect = WORKSPACE_OPERATION_EFFECTS.EXACT_GEOMETRY_MUTATION;

  if (isMeasurementTool || isSelectionTool) {
    effect = WORKSPACE_OPERATION_EFFECTS.VIEW_ONLY;
  }

  if (isHistoryTool) {
    effect = WORKSPACE_OPERATION_EFFECTS.PROJECT_MUTATION;
  }

  return deepFreeze({
    tool,

    label: getWorkspaceToolLabel(tool),

    group,

    recognized: true,

    configured: false,

    implemented: false,

    enabled: false,

    previewOnly: false,

    exactCadRequired: !isHistoryTool && !isTransformTool,

    type: isHistoryTool
      ? WORKSPACE_CAPABILITY_TYPES.PROJECT
      : WORKSPACE_CAPABILITY_TYPES.EXACT_CAD,

    effect,

    state: WORKSPACE_CAPABILITY_STATES.DISABLED,

    reason:
      isHistoryTool || isTransformTool
        ? WORKSPACE_UNAVAILABLE_REASONS.IMPLEMENTATION_PENDING
        : WORKSPACE_UNAVAILABLE_REASONS.KERNEL_REQUIRED,
  });
}

export function isWorkspaceToolConfigured(tool) {
  return getWorkspaceToolAvailability(tool).configured === true;
}

export function isWorkspaceToolEnabled(tool) {
  return getWorkspaceToolAvailability(tool).enabled === true;
}

export function getWorkspaceConfiguredTools() {
  return Object.freeze(
    Object.values(WORKSPACE_TOOLS).filter(isWorkspaceToolConfigured),
  );
}

export function getWorkspaceEnabledTools() {
  return Object.freeze(
    Object.values(WORKSPACE_TOOLS).filter(isWorkspaceToolEnabled),
  );
}

export function getWorkspaceDisabledTools() {
  return Object.freeze(
    Object.values(WORKSPACE_TOOLS).filter(
      (tool) => !isWorkspaceToolEnabled(tool),
    ),
  );
}

/* =========================================================
 * 33. Worker operation availability
 *
 * All operations remain disabled until the worker protocol,
 * WASM runtime and actual CAD bindings are implemented.
 * ======================================================= */

export function getWorkspaceWorkerOperationAvailability(operation) {
  const recognized = isWorkspaceWorkerOperation(operation);

  return deepFreeze({
    operation: recognized ? operation : null,

    recognized,

    protocolVersion: WORKSPACE_WORKER_PROTOCOL_VERSION,

    workerConfigured: workspaceConfig.worker.enabled,

    kernelConfigured: workspaceConfig.kernel.enabled,

    implemented: false,

    enabled: false,

    state: recognized
      ? WORKSPACE_CAPABILITY_STATES.DISABLED
      : WORKSPACE_CAPABILITY_STATES.UNAVAILABLE,

    reason: recognized
      ? WORKSPACE_UNAVAILABLE_REASONS.WORKER_REQUIRED
      : WORKSPACE_UNAVAILABLE_REASONS.INVALID_IDENTIFIER,
  });
}

/* =========================================================
 * 34. Keyboard shortcut matching
 *
 * Pure matching utility.
 * Does not execute commands, intercept events or register
 * global keyboard listeners.
 * ======================================================= */

export function findWorkspaceKeyboardShortcut(
  event,
  {
    platform = "unknown",
    workspaceFocused = false,
    editableTarget = false,
    dialogOpen = false,
  } = {},
) {
  if (
    !event ||
    typeof event.code !== "string" ||
    event.defaultPrevented ||
    event.isComposing ||
    event.repeat ||
    !workspaceFocused ||
    editableTarget ||
    dialogOpen ||
    !workspaceConfig.input.keyboardEnabled
  ) {
    return null;
  }

  const isMac = platform === "macos";

  const knownPlatform = isMac || platform === "windows" || platform === "linux";

  return (
    WORKSPACE_KEYBOARD_SHORTCUTS.find((shortcut) => {
      if (
        shortcut.code !== event.code ||
        shortcut.shiftKey !== Boolean(event.shiftKey) ||
        shortcut.altKey !== Boolean(event.altKey)
      ) {
        return false;
      }

      const ctrlKey = Boolean(event.ctrlKey);

      const metaKey = Boolean(event.metaKey);

      if (!shortcut.primaryModifier) {
        return !ctrlKey && !metaKey;
      }

      if (!knownPlatform) {
        return false;
      }

      return isMac ? metaKey && !ctrlKey : ctrlKey && !metaKey;
    }) ?? null
  );
}

/* =========================================================
 * 35. Shortcut availability
 *
 * No shortcut is enabled until its actual command handler
 * is implemented in a subsequent development step.
 * ======================================================= */

export function getWorkspaceShortcutAvailability(command) {
  const recognized = Object.values(WORKSPACE_KEYBOARD_COMMANDS).includes(
    command,
  );

  const shortcuts = recognized
    ? WORKSPACE_KEYBOARD_SHORTCUTS.filter(
        (shortcut) => shortcut.command === command,
      )
    : [];

  return deepFreeze({
    command: recognized ? command : null,

    recognized,

    shortcuts,

    keyboardConfigured: workspaceConfig.input.keyboardEnabled,

    implemented: false,

    enabled: false,

    state: recognized
      ? WORKSPACE_CAPABILITY_STATES.PLANNED
      : WORKSPACE_CAPABILITY_STATES.UNAVAILABLE,

    reason: recognized
      ? WORKSPACE_UNAVAILABLE_REASONS.IMPLEMENTATION_PENDING
      : WORKSPACE_UNAVAILABLE_REASONS.INVALID_IDENTIFIER,
  });
}

/* =========================================================
 * 36. Constants validation
 * ======================================================= */

export function validateWorkspaceConstants() {
  const errors = [];

  const tools = Object.values(WORKSPACE_TOOLS);

  const registeredTools = Object.values(WORKSPACE_TOOL_GROUP_REGISTRY).flat();

  if (new Set(tools).size !== tools.length) {
    errors.push("Duplicate workspace tool identifiers.");
  }

  if (new Set(registeredTools).size !== registeredTools.length) {
    errors.push("A workspace tool belongs to multiple groups.");
  }

  for (const tool of tools) {
    if (typeof WORKSPACE_TOOL_LABELS[tool] !== "string") {
      errors.push(`Missing tool label: ${tool}`);
    }

    if (!registeredTools.includes(tool)) {
      errors.push(`Missing tool group: ${tool}`);
    }
  }

  for (const tool of registeredTools) {
    if (!toolIds.has(tool)) {
      errors.push(`Unknown registered tool: ${tool}`);
    }
  }

  for (const group of Object.values(WORKSPACE_TOOL_GROUPS)) {
    if (!Array.isArray(WORKSPACE_TOOL_GROUP_REGISTRY[group])) {
      errors.push(`Missing tool group registry: ${group}`);
    }
  }

  const shortcutSignatures = new Set();

  const commands = new Set(Object.values(WORKSPACE_KEYBOARD_COMMANDS));

  const keyCodes = new Set(Object.values(WORKSPACE_KEY_CODES));

  for (const shortcut of WORKSPACE_KEYBOARD_SHORTCUTS) {
    if (!commands.has(shortcut.command)) {
      errors.push(`Unknown shortcut command: ${shortcut.command}`);
    }

    if (!keyCodes.has(shortcut.code)) {
      errors.push(`Unknown shortcut key: ${shortcut.code}`);
    }

    const signature = [
      shortcut.code,
      shortcut.primaryModifier,
      shortcut.shiftKey,
      shortcut.altKey,
    ].join(":");

    if (shortcutSignatures.has(signature)) {
      errors.push(`Duplicate keyboard shortcut: ${signature}`);
    }

    shortcutSignatures.add(signature);
  }

  for (const panel of Object.values(WORKSPACE_PANELS)) {
    if (typeof WORKSPACE_PANEL_LABELS[panel] !== "string") {
      errors.push(`Missing panel label: ${panel}`);
    }
  }

  for (const view of Object.values(WORKSPACE_KEYBOARD_CAMERA_VIEWS)) {
    if (!isWorkspaceCameraView(view)) {
      errors.push(`Invalid keyboard camera view: ${view}`);
    }
  }

  for (const tool of Object.keys(previewToolDefinitions)) {
    if (!isWorkspaceTool(tool)) {
      errors.push(`Unknown preview capability tool: ${tool}`);
    }
  }

  for (const tool of Object.keys(restrictedToolDefinitions)) {
    if (!isWorkspaceTool(tool)) {
      errors.push(`Unknown restricted capability tool: ${tool}`);
    }
  }

  for (const tool of tools) {
    if (isWorkspaceToolEnabled(tool)) {
      errors.push(`Unverified tool must remain disabled: ${tool}`);
    }
  }

  for (const operation of Object.values(WORKSPACE_WORKER_OPERATIONS)) {
    if (getWorkspaceWorkerOperationAvailability(operation).enabled) {
      errors.push(`Unverified worker operation: ${operation}`);
    }
  }

  if (
    WORKSPACE_COORDINATE_SYSTEM.HANDEDNESS !== "right-handed" ||
    WORKSPACE_COORDINATE_SYSTEM.UP_AXIS !== "Y" ||
    WORKSPACE_COORDINATE_SYSTEM.LENGTH_UNIT !== "mm" ||
    WORKSPACE_COORDINATE_SYSTEM.ANGLE_UNIT !== "rad"
  ) {
    errors.push("Invalid workspace coordinate conventions.");
  }

  return deepFreeze({
    valid: errors.length === 0,

    errors,
  });
}

/* =========================================================
 * 37. Integration diagnostics
 * ======================================================= */

export function getWorkspaceConstantsDiagnostics() {
  const validation = validateWorkspaceConstants();

  const configuredTools = getWorkspaceConfiguredTools();

  const enabledTools = getWorkspaceEnabledTools();

  const disabledTools = getWorkspaceDisabledTools();

  return deepFreeze({
    version: WORKSPACE_CONSTANTS_VERSION,

    configVersion: WORKSPACE_CONFIG_VERSION,

    valid: validation.valid,

    errors: [...validation.errors],

    coordinateSystem: WORKSPACE_COORDINATE_SYSTEM,

    counts: {
      toolGroups: Object.keys(WORKSPACE_TOOL_GROUPS).length,

      tools: Object.keys(WORKSPACE_TOOLS).length,

      configuredTools: configuredTools.length,

      enabledTools: enabledTools.length,

      disabledTools: disabledTools.length,

      panels: Object.keys(WORKSPACE_PANELS).length,

      cameraViews: Object.keys(WORKSPACE_CAMERA_VIEWS).length,

      keyboardShortcuts: WORKSPACE_KEYBOARD_SHORTCUTS.length,

      workerOperations: Object.keys(WORKSPACE_WORKER_OPERATIONS).length,

      enabledWorkerOperations: 0,

      events: Object.keys(WORKSPACE_EVENTS).length,
    },

    configuredTools: [...configuredTools],

    enabledTools: [...enabledTools],

    disabledTools: [...disabledTools],

    geometry: {
      previewMeshConfigured: workspaceConfig.geometry.allowPreviewMeshes,

      exactGeometryEnabled: false,

      geometryAuthority: WORKSPACE_GEOMETRY_AUTHORITY.NONE,

      intendedGeometryAuthority: WORKSPACE_GEOMETRY_AUTHORITY.EXACT_BREP,

      manufacturingValidated: false,
    },

    worker: {
      protocolVersion: WORKSPACE_WORKER_PROTOCOL_VERSION,

      enabled: false,

      implemented: false,

      protocolVerified: false,
    },

    verification: {
      configurationContractReused: true,

      existingRepositoryInspected: false,

      toolIdentifiersRuntimeVerified: false,

      pointerBindingsRuntimeVerified: false,

      keyboardBindingsRuntimeVerified: false,

      viewportIntegrationVerified: false,

      workspaceStoreIntegrationVerified: false,

      themeIntegrationVerified: false,

      kernelIntegrationVerified: false,

      projectIntegrationVerified: false,

      productionBuildVerified: false,

      runtimeVerified: false,
    },

    restrictions: {
      projectIntegration: false,

      projectCreation: false,

      projectSaving: false,

      templateApplication: false,

      exactCadModelling: false,

      exactTopologySelection: false,

      geometryImport: false,

      geometryExport: false,

      manufacturingValidation: false,

      manufacturingExport: false,

      weightCalculation: false,

      costCalculation: false,
    },
  });
}

/* =========================================================
 * 38. Default constants registry
 * ======================================================= */

export const workspaceConstants = deepFreeze({
  version: WORKSPACE_CONSTANTS_VERSION,

  configVersion: WORKSPACE_CONFIG_VERSION,

  coordinateSystem: WORKSPACE_COORDINATE_SYSTEM,

  axes: WORKSPACE_AXES,

  axisDirections: WORKSPACE_AXIS_DIRECTIONS,

  axisLabels: WORKSPACE_AXIS_LABELS,

  planes: WORKSPACE_PLANES,

  planeNormals: WORKSPACE_PLANE_NORMALS,

  planeLabels: WORKSPACE_PLANE_LABELS,

  modes: WORKSPACE_MODES,

  states: WORKSPACE_STATES,

  regions: WORKSPACE_REGIONS,

  panels: WORKSPACE_PANELS,

  panelLabels: WORKSPACE_PANEL_LABELS,

  panelPositions: WORKSPACE_PANEL_POSITIONS,

  panelStates: WORKSPACE_PANEL_STATES,

  viewportIds: WORKSPACE_VIEWPORT_IDS,

  viewportLayouts: WORKSPACE_VIEWPORT_LAYOUTS,

  viewportOverlays: WORKSPACE_VIEWPORT_OVERLAYS,

  cameraViews: WORKSPACE_CAMERA_VIEWS,

  cameraPresets: WORKSPACE_CAMERA_PRESETS,

  cameraCommands: WORKSPACE_CAMERA_COMMANDS,

  viewModes: WORKSPACE_VIEW_MODES,

  displayModes: WORKSPACE_DISPLAY_MODES,

  qualityLevels: WORKSPACE_QUALITY_LEVELS,

  renderQualityPresets: WORKSPACE_RENDER_QUALITY_PRESETS,

  toolGroups: WORKSPACE_TOOL_GROUPS,

  toolGroupLabels: WORKSPACE_TOOL_GROUP_LABELS,

  tools: WORKSPACE_TOOLS,

  toolLabels: WORKSPACE_TOOL_LABELS,

  toolGroupRegistry: WORKSPACE_TOOL_GROUP_REGISTRY,

  objectTypes: WORKSPACE_OBJECT_TYPES,

  objectStates: WORKSPACE_OBJECT_STATES,

  objectRoles: WORKSPACE_OBJECT_ROLES,

  geometryTypes: WORKSPACE_GEOMETRY_TYPES,

  geometrySources: WORKSPACE_GEOMETRY_SOURCES,

  geometryAuthority: WORKSPACE_GEOMETRY_AUTHORITY,

  geometryStates: WORKSPACE_GEOMETRY_STATES,

  previewGeometryTypes: WORKSPACE_PREVIEW_GEOMETRY_TYPES,

  exactGeometryTypes: WORKSPACE_EXACT_GEOMETRY_TYPES,

  selectionModes: WORKSPACE_SELECTION_MODES,

  selectionActions: WORKSPACE_SELECTION_ACTIONS,

  selectionSources: WORKSPACE_SELECTION_SOURCES,

  selectionTargets: WORKSPACE_SELECTION_TARGETS,

  transformModes: WORKSPACE_TRANSFORM_MODES,

  transformSpaces: WORKSPACE_TRANSFORM_SPACES,

  transformActions: WORKSPACE_TRANSFORM_ACTIONS,

  transformProperties: WORKSPACE_TRANSFORM_PROPERTIES,

  transformPivots: WORKSPACE_TRANSFORM_PIVOTS,

  snapTypes: WORKSPACE_SNAP_TYPES,

  mouseButtons: WORKSPACE_MOUSE_BUTTONS,

  mouseButtonMasks: WORKSPACE_MOUSE_BUTTON_MASKS,

  mouseBindings: WORKSPACE_MOUSE_BINDINGS,

  touchBindings: WORKSPACE_TOUCH_BINDINGS,

  pointerTypes: WORKSPACE_POINTER_TYPES,

  pointerEvents: WORKSPACE_POINTER_EVENTS,

  pointerStates: WORKSPACE_POINTER_STATES,

  pointerActions: WORKSPACE_POINTER_ACTIONS,

  cursorTypes: WORKSPACE_CURSOR_TYPES,

  keyCodes: WORKSPACE_KEY_CODES,

  keyboardCommands: WORKSPACE_KEYBOARD_COMMANDS,

  keyboardShortcuts: WORKSPACE_KEYBOARD_SHORTCUTS,

  keyboardCameraViews: WORKSPACE_KEYBOARD_CAMERA_VIEWS,

  kernelStates: WORKSPACE_KERNEL_STATES,

  workerProtocolVersion: WORKSPACE_WORKER_PROTOCOL_VERSION,

  workerMessageTypes: WORKSPACE_WORKER_MESSAGE_TYPES,

  workerStates: WORKSPACE_WORKER_STATES,

  workerOperations: WORKSPACE_WORKER_OPERATIONS,

  workerRequestStates: WORKSPACE_WORKER_REQUEST_STATES,

  events: WORKSPACE_EVENTS,

  errorCodes: WORKSPACE_ERROR_CODES,

  capabilityTypes: WORKSPACE_CAPABILITY_TYPES,

  capabilityStates: WORKSPACE_CAPABILITY_STATES,

  operationEffects: WORKSPACE_OPERATION_EFFECTS,

  unavailableReasons: WORKSPACE_UNAVAILABLE_REASONS,

  units: WORKSPACE_UNITS,

  angleUnits: WORKSPACE_ANGLE_UNITS,

  unitFactors: WORKSPACE_UNIT_FACTORS,
});

/* =========================================================
 * 39. Default export
 * ======================================================= */

export default workspaceConstants;

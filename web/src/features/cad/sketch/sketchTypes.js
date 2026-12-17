import {
  BASIC_TOOLS_CONFIG_VERSION,
  BASIC_TOOLS_COORDINATES,
  BASIC_TOOLS_NUMERIC_CONFIG,
  BASIC_TOOLS_TOLERANCES,
  BASIC_TOOLS_SKETCH_CONFIG,
  BASIC_TOOLS_CONSTRAINT_CONFIG,
  BASIC_TOOLS_PREVIEW_CONFIG,
  BASIC_TOOLS_FEATURES,
  BASIC_TOOLS_RESTRICTED_CAPABILITIES,
} from "../config/basicToolsConfig.js";

import * as basicToolsConstants from "../constants/basicToolsConstants.js";
import * as basicToolsUtils from "../utils/basicToolsUtils.js";
import * as commandTypes from "../commands/commandTypes.js";
import * as commandRegistryModule from "../commands/commandRegistry.js";

import {
  inspectCommandValidationData,
  COMMAND_VALIDATION_VERSION,
  COMMAND_VALIDATION_EXECUTION_ENABLED,
} from "../commands/commandValidation.js";

/* ==========================================================================
 * JewelCAD Studio
 * Phase 5.2.1 — Centralized Sketch Types
 *
 * Responsibilities:
 * - Immutable sketch entity definitions
 * - Sketch point contracts
 * - Construction-plane contracts
 * - Primitive parameter contracts
 * - Line descriptors
 * - Polyline descriptors
 * - Circle descriptors
 * - Arc descriptors
 * - Ellipse descriptors
 * - Spline descriptors
 * - Sketch document contracts
 * - Constraint reference contracts
 * - Preview geometry descriptors
 * - Safe immutable factories
 * - Serializable data validation
 * - Compatibility diagnostics
 * - Isolated self-checks
 *
 * Coordinate system:
 * - Right-handed
 * - Y-up
 * - Millimeters
 * - Radians
 *
 * Restrictions:
 * - No command execution
 * - No actual geometry generation
 * - No Three.js resource allocation
 * - No OpenCascade execution
 * - No live workspace mutation
 * - No project persistence
 * - No backend integration
 * ========================================================================== */

/* ==========================================================================
 * 01. Module metadata
 * ========================================================================== */

export const SKETCH_TYPES_VERSION = "1.0.0";

export const SKETCH_TYPES_PHASE = "5.2.1";

export const SKETCH_CONTRACT_VERSION = 1;

export const SKETCH_EXECUTION_ENABLED = false;

export const SKETCH_TYPES_METADATA = Object.freeze({
  application: "JewelCAD Studio",
  module: "sketchTypes",
  version: SKETCH_TYPES_VERSION,
  phase: SKETCH_TYPES_PHASE,
  contractVersion: SKETCH_CONTRACT_VERSION,

  configurationVersion: BASIC_TOOLS_CONFIG_VERSION,
  validationVersion: COMMAND_VALIDATION_VERSION,

  geometryMode: "preview",
  coordinateSystem: "right-handed",
  upAxis: "Y",
  lengthUnit: "mm",
  angleUnit: "rad",

  executionEnabled: false,
  exactGeometrySupported: false,
  runtimeVerified: false,

  phase4TechnicalAcceptance: "pending",
  phase51TechnicalAcceptance: "pending",
  deferredPhase3Steps: 5,
});

/* ==========================================================================
 * 02. Sketch entity types
 * ========================================================================== */

export const SKETCH_ENTITY_TYPE = Object.freeze({
  LINE: "line",
  POLYLINE: "polyline",
  CIRCLE: "circle",
  ARC: "arc",
  ELLIPSE: "ellipse",
  SPLINE: "spline",
});

export const SKETCH_ENTITY_TYPES = Object.freeze(
  Object.values(SKETCH_ENTITY_TYPE),
);

export const SKETCH_ENTITY_CATEGORY = Object.freeze({
  LINEAR: "linear",
  CIRCULAR: "circular",
  ELLIPTICAL: "elliptical",
  FREEFORM: "freeform",
});

export const SKETCH_ENTITY_STATUS = Object.freeze({
  DRAFT: "draft",
  DEFINED: "defined",
  INVALID: "invalid",
  ARCHIVED: "archived",
});

export const SKETCH_DOCUMENT_STATUS = Object.freeze({
  DRAFT: "draft",
  DEFINED: "defined",
  ARCHIVED: "archived",
});

/* ==========================================================================
 * 03. Sketch operation identifiers
 *
 * Construction geometry is an entity property.
 * Trim and offset are operations, not geometric primitive types.
 * ========================================================================== */

export const SKETCH_OPERATION_TYPE = Object.freeze({
  CREATE: "create",
  UPDATE: "update",
  DELETE: "delete",
  TRIM: "trim",
  OFFSET: "offset",
  CONSTRUCTION: "construction",
});

/* ==========================================================================
 * 04. Point and coordinate contracts
 * ========================================================================== */

export const SKETCH_POINT_ROLE = Object.freeze({
  START: "start",
  END: "end",
  CENTER: "center",
  VERTEX: "vertex",
  CONTROL: "control",
  INTERPOLATION: "interpolation",
  REFERENCE: "reference",
});

export const SKETCH_COORDINATE_SPACE = Object.freeze({
  LOCAL: "local",
  WORLD: "world",
});

export const SKETCH_COORDINATE_DIMENSION = Object.freeze({
  LOCAL: 2,
  WORLD: 3,
});

export const SKETCH_CONSTRUCTION_PLANE = Object.freeze({
  XY: "XY",
  XZ: "XZ",
  YZ: "YZ",
});

export const SKETCH_CONSTRUCTION_PLANES = Object.freeze(
  Object.values(SKETCH_CONSTRUCTION_PLANE),
);

export const SKETCH_COORDINATE_CONTRACT = Object.freeze({
  handedness: BASIC_TOOLS_COORDINATES.handedness,
  upAxis: BASIC_TOOLS_COORDINATES.upAxis,
  lengthUnit: BASIC_TOOLS_COORDINATES.lengthUnit,
  angleUnit: BASIC_TOOLS_COORDINATES.angleUnit,
  defaultPlane: BASIC_TOOLS_COORDINATES.defaultPlane,

  localDimensions: 2,
  worldDimensions: 3,
});

/* ==========================================================================
 * 05. Arc and spline contracts
 * ========================================================================== */

export const SKETCH_ARC_DIRECTION = Object.freeze({
  CLOCKWISE: "clockwise",
  COUNTERCLOCKWISE: "counterclockwise",
});

export const SKETCH_SPLINE_REPRESENTATION = Object.freeze({
  CONTROL_POINTS: "control-points",
  INTERPOLATION_POINTS: "interpolation-points",
});

export const SKETCH_SPLINE_BASIS = Object.freeze({
  UNSPECIFIED: "unspecified",
  BSPLINE: "bspline",
  CATMULL_ROM: "catmull-rom",
});

/* ==========================================================================
 * 06. Constraint contracts
 * ========================================================================== */

export const SKETCH_CONSTRAINT_TYPE = Object.freeze({
  COINCIDENT: "coincident",
  HORIZONTAL: "horizontal",
  VERTICAL: "vertical",
  PARALLEL: "parallel",
  PERPENDICULAR: "perpendicular",
  EQUAL: "equal",
  DISTANCE: "distance",
  ANGLE: "angle",
  RADIUS: "radius",
  FIXED: "fixed",
  TANGENT: "tangent",
});

export const SKETCH_CONSTRAINT_STATUS = Object.freeze({
  PROPOSED: "proposed",
  UNVERIFIED: "unverified",
  INVALID: "invalid",
});

export const SKETCH_REFERENCE_TYPE = Object.freeze({
  ENTITY: "entity",
  POINT: "point",
});

export const SKETCH_DIMENSION_TYPE = Object.freeze({
  LENGTH: "length",
  DISTANCE: "distance",
  RADIUS: "radius",
  DIAMETER: "diameter",
  ANGLE: "angle",
  MAJOR_RADIUS: "major-radius",
  MINOR_RADIUS: "minor-radius",
});

/* ==========================================================================
 * 07. Preview contracts
 * ========================================================================== */

export const SKETCH_PREVIEW_TYPE = Object.freeze({
  POINTS: "points",
  LINE_STRIP: "line-strip",
  LINE_LOOP: "line-loop",
});

export const SKETCH_PREVIEW_STATUS = Object.freeze({
  EMPTY: "empty",
  DEFINED: "defined",
  INVALID: "invalid",
});

export const SKETCH_PREVIEW_MODE = Object.freeze({
  DESCRIPTOR_ONLY: "descriptor-only",
});

/* ==========================================================================
 * 08. Validation statuses and issue codes
 * ========================================================================== */

export const SKETCH_VALIDATION_STATUS = Object.freeze({
  VALID: "valid",
  INVALID: "invalid",
  UNVERIFIED: "unverified",
});

export const SKETCH_VALIDATION_CODE = Object.freeze({
  INVALID_INPUT: "INVALID_INPUT",
  INVALID_IDENTIFIER: "INVALID_IDENTIFIER",
  INVALID_ENTITY_TYPE: "INVALID_ENTITY_TYPE",
  INVALID_POINT: "INVALID_POINT",
  INVALID_VECTOR: "INVALID_VECTOR",
  INVALID_NUMBER: "INVALID_NUMBER",
  INVALID_PLANE: "INVALID_PLANE",
  INVALID_PARAMETER: "INVALID_PARAMETER",
  INVALID_METADATA: "INVALID_METADATA",
  INVALID_DIMENSION: "INVALID_DIMENSION",
  INVALID_CONSTRAINT: "INVALID_CONSTRAINT",
  INVALID_REFERENCE: "INVALID_REFERENCE",
  INVALID_PREVIEW: "INVALID_PREVIEW",
  INVALID_DOCUMENT: "INVALID_DOCUMENT",
  INVALID_REVISION: "INVALID_REVISION",

  UNKNOWN_PROPERTY: "UNKNOWN_PROPERTY",
  DUPLICATE_IDENTIFIER: "DUPLICATE_IDENTIFIER",
  DUPLICATE_POINT: "DUPLICATE_POINT",
  DEGENERATE_GEOMETRY: "DEGENERATE_GEOMETRY",

  OUT_OF_RANGE: "OUT_OF_RANGE",
  RESOURCE_LIMIT_EXCEEDED: "RESOURCE_LIMIT_EXCEEDED",
  NON_SERIALIZABLE_DATA: "NON_SERIALIZABLE_DATA",

  CONTRACT_VERSION_MISMATCH: "CONTRACT_VERSION_MISMATCH",
  COORDINATE_CONTRACT_MISMATCH: "COORDINATE_CONTRACT_MISMATCH",

  ENTITY_NOT_FOUND: "ENTITY_NOT_FOUND",
  PLANE_MISMATCH: "PLANE_MISMATCH",
  SKETCH_MISMATCH: "SKETCH_MISMATCH",

  DEPENDENCY_UNAVAILABLE: "DEPENDENCY_UNAVAILABLE",
  DEPENDENCY_CONTRACT_MISMATCH: "DEPENDENCY_CONTRACT_MISMATCH",

  EXECUTION_DISABLED: "EXECUTION_DISABLED",
  RESTRICTED_CAPABILITY: "RESTRICTED_CAPABILITY",
  INTERNAL_VALIDATION_ERROR: "INTERNAL_VALIDATION_ERROR",
});

/* ==========================================================================
 * 09. Shared configuration
 *
 * Numeric and resource limits are reused from basicToolsConfig.js.
 * No independent geometry tolerance system is introduced.
 * ========================================================================== */

export const SKETCH_TYPE_LIMITS = Object.freeze({
  maximumIdentifierLength: 128,
  maximumNameLength: 128,
  maximumDescriptionLength: 2048,

  maximumEntities: BASIC_TOOLS_SKETCH_CONFIG.maximumEntitiesPerSketch,

  maximumPointsPerEntity: BASIC_TOOLS_SKETCH_CONFIG.maximumPointsPerEntity,

  maximumConstraints: BASIC_TOOLS_CONSTRAINT_CONFIG.maximumConstraints,

  maximumConstraintsPerEntity:
    BASIC_TOOLS_CONSTRAINT_CONFIG.maximumConstraintsPerEntity,

  maximumPreviewVertices: BASIC_TOOLS_PREVIEW_CONFIG.maximumVerticesPerEntity,

  maximumPreviewSegments: BASIC_TOOLS_PREVIEW_CONFIG.maximumPreviewSegments,

  maximumCoordinateMagnitude:
    BASIC_TOOLS_NUMERIC_CONFIG.maximumCoordinateMagnitude,

  minimumLength: BASIC_TOOLS_NUMERIC_CONFIG.minimumLength,

  maximumLength: BASIC_TOOLS_NUMERIC_CONFIG.maximumLength,

  minimumRadius: BASIC_TOOLS_NUMERIC_CONFIG.minimumRadius,

  maximumRadius: BASIC_TOOLS_NUMERIC_CONFIG.maximumRadius,

  pointTolerance: BASIC_TOOLS_TOLERANCES.pointEquality,

  linearTolerance: BASIC_TOOLS_TOLERANCES.linear,

  angularTolerance: BASIC_TOOLS_TOLERANCES.angular,

  maximumIssues: 250,

  maximumDescriptorBytes: 262144,
  maximumDocumentBytes: 4194304,
});

const EMPTY_OBJECT = Object.freeze({});
const EMPTY_ARRAY = Object.freeze([]);

export class SketchContractError extends Error {
  constructor(message, report) {
    super(message);

    this.name = "SketchContractError";
    this.report = report;

    this.issues = report?.issues ?? EMPTY_ARRAY;
  }
}

const FULL_CIRCLE = BASIC_TOOLS_NUMERIC_CONFIG.fullCircleAngle;

const PRIMITIVE_CONFIG = BASIC_TOOLS_SKETCH_CONFIG.primitives;

/* ==========================================================================
 * 10. Internal immutable helpers
 * ========================================================================== */

function isPlainObject(value) {
  if (value === null || typeof value !== "object" || Array.isArray(value)) {
    return false;
  }

  const prototype = Object.getPrototypeOf(value);

  return prototype === Object.prototype || prototype === null;
}

function hasOwn(value, key) {
  return Object.prototype.hasOwnProperty.call(value, key);
}

function deepFreeze(value) {
  if (value === null || typeof value !== "object") {
    return value;
  }

  for (const child of Object.values(value)) {
    deepFreeze(child);
  }

  return Object.freeze(value);
}

function cloneSerializable(value) {
  if (value === null || typeof value !== "object") {
    return value;
  }

  if (Array.isArray(value)) {
    return value.map(cloneSerializable);
  }

  return Object.fromEntries(
    Object.entries(value).map(([key, item]) => [key, cloneSerializable(item)]),
  );
}

function immutableCopy(value) {
  return deepFreeze(cloneSerializable(value));
}

function isFiniteNumber(value) {
  return typeof value === "number" && Number.isFinite(value);
}

function isSafeInteger(value) {
  return Number.isSafeInteger(value) && value >= 0;
}

function isNumberInRange(value, minimum, maximum) {
  return isFiniteNumber(value) && value >= minimum && value <= maximum;
}

function isEnumValue(value, enumeration) {
  return Object.values(enumeration).includes(value);
}

function isBoolean(value) {
  return typeof value === "boolean";
}

function isBoundedString(value, maximumLength, allowEmpty = false) {
  return (
    typeof value === "string" &&
    value.length <= maximumLength &&
    (allowEmpty || value.trim().length > 0)
  );
}

export function isSketchIdentifier(value) {
  return (
    typeof value === "string" &&
    value.length > 0 &&
    value.length <= SKETCH_TYPE_LIMITS.maximumIdentifierLength &&
    /^[A-Za-z0-9][A-Za-z0-9._:-]*$/.test(value) &&
    !["__proto__", "prototype", "constructor"].includes(value)
  );
}

export function isKnownSketchEntityType(type) {
  return SKETCH_ENTITY_TYPES.includes(type);
}

export function isKnownSketchConstructionPlane(plane) {
  return SKETCH_CONSTRUCTION_PLANES.includes(plane);
}

/* ==========================================================================
 * 11. Structured validation issues
 * ========================================================================== */

export function createSketchValidationIssue({
  code = SKETCH_VALIDATION_CODE.INVALID_INPUT,
  path = "$",
  message = "Sketch validation failed.",
} = EMPTY_OBJECT) {
  return Object.freeze({
    code: Object.values(SKETCH_VALIDATION_CODE).includes(code)
      ? code
      : SKETCH_VALIDATION_CODE.INVALID_INPUT,

    path: typeof path === "string" ? path.slice(0, 2048) : "$",

    message:
      typeof message === "string"
        ? message.slice(0, 2048)
        : "Sketch validation failed.",

    severity: "error",
  });
}

function createIssueCollector() {
  const issues = [];
  let truncated = false;

  function add(code, path, message) {
    if (issues.length >= SKETCH_TYPE_LIMITS.maximumIssues) {
      truncated = true;
      return;
    }

    issues.push(
      createSketchValidationIssue({
        code,
        path,
        message,
      }),
    );
  }

  function merge(validationReport, prefix = "") {
    for (const item of validationReport.issues ?? EMPTY_ARRAY) {
      add(item.code, `${prefix}${item.path.replace(/^\$/, "")}`, item.message);
    }

    if (validationReport.complete === false) {
      truncated = true;
    }
  }

  function report() {
    return Object.freeze({
      version: SKETCH_TYPES_VERSION,
      contractVersion: SKETCH_CONTRACT_VERSION,

      valid: issues.length === 0 && !truncated,

      status:
        issues.length > 0
          ? SKETCH_VALIDATION_STATUS.INVALID
          : truncated
            ? SKETCH_VALIDATION_STATUS.UNVERIFIED
            : SKETCH_VALIDATION_STATUS.VALID,

      complete: !truncated,
      issueCount: issues.length,
      issues: Object.freeze([...issues]),

      executionEnabled: false,
      geometryGenerated: false,
      exactGeometryVerified: false,
    });
  }

  return Object.freeze({
    add,
    merge,
    report,
    hasErrors: () => issues.length > 0,
  });
}

/* ==========================================================================
 * 12. Serializable input preparation
 *
 * Reuse the Phase 5.1.6 serialization validator.
 * ========================================================================== */

export function validateSketchSerializableData(
  input,
  { maximumBytes = SKETCH_TYPE_LIMITS.maximumDescriptorBytes } = EMPTY_OBJECT,
) {
  const collector = createIssueCollector();

  try {
    const result = inspectCommandValidationData(input, {
      maximumBytes,
    });

    if (
      !isPlainObject(result) ||
      typeof result.valid !== "boolean" ||
      !Array.isArray(result.issues)
    ) {
      collector.add(
        SKETCH_VALIDATION_CODE.DEPENDENCY_CONTRACT_MISMATCH,
        "$",
        "Unsupported serialization validation result.",
      );

      return collector.report();
    }

    if (!result.valid || result.complete !== true) {
      for (const item of result.issues) {
        collector.add(
          item.code === "RESOURCE_BUDGET_EXCEEDED"
            ? SKETCH_VALIDATION_CODE.RESOURCE_LIMIT_EXCEEDED
            : SKETCH_VALIDATION_CODE.NON_SERIALIZABLE_DATA,

          item.path ?? "$",

          item.message ?? "Unsupported serializable value.",
        );
      }

      if (result.issues.length === 0) {
        collector.add(
          SKETCH_VALIDATION_CODE.NON_SERIALIZABLE_DATA,
          "$",
          "Serializable data validation was incomplete.",
        );
      }
    }
  } catch {
    collector.add(
      SKETCH_VALIDATION_CODE.INTERNAL_VALIDATION_ERROR,
      "$",
      "Unable to inspect sketch data safely.",
    );
  }

  return collector.report();
}

function prepareInput(
  input,
  maximumBytes = SKETCH_TYPE_LIMITS.maximumDescriptorBytes,
) {
  const report = validateSketchSerializableData(input, {
    maximumBytes,
  });

  if (!report.valid) {
    return Object.freeze({
      ok: false,
      value: null,
      report,
    });
  }

  try {
    return Object.freeze({
      ok: true,
      value: immutableCopy(input),
      report,
    });
  } catch {
    const collector = createIssueCollector();

    collector.add(
      SKETCH_VALIDATION_CODE.NON_SERIALIZABLE_DATA,
      "$",
      "Unable to create immutable sketch data.",
    );

    return Object.freeze({
      ok: false,
      value: null,
      report: collector.report(),
    });
  }
}

/* ==========================================================================
 * 13. Property validation helpers
 * ========================================================================== */

function validateAllowedProperties(value, allowedProperties, collector, path) {
  for (const key of Object.keys(value)) {
    if (!allowedProperties.includes(key)) {
      collector.add(
        SKETCH_VALIDATION_CODE.UNKNOWN_PROPERTY,
        `${path}.${key}`,
        "Unsupported property.",
      );
    }
  }
}

function validateRequiredIdentifier(value, collector, path) {
  if (!isSketchIdentifier(value)) {
    collector.add(
      SKETCH_VALIDATION_CODE.INVALID_IDENTIFIER,
      path,
      "A valid sketch identifier is required.",
    );

    return false;
  }

  return true;
}

function validateOptionalIdentifier(value, collector, path) {
  if (value === null) {
    return true;
  }

  return validateRequiredIdentifier(value, collector, path);
}

function validateRange(value, minimum, maximum, collector, path) {
  if (!isNumberInRange(value, minimum, maximum)) {
    collector.add(
      SKETCH_VALIDATION_CODE.OUT_OF_RANGE,
      path,
      `Value must be between ${minimum} and ${maximum}.`,
    );

    return false;
  }

  return true;
}

function validateBoolean(value, collector, path) {
  if (!isBoolean(value)) {
    collector.add(
      SKETCH_VALIDATION_CODE.INVALID_PARAMETER,
      path,
      "An explicit boolean is required.",
    );

    return false;
  }

  return true;
}

/* ==========================================================================
 * 14. Local sketch point validation
 *
 * Canonical point representation:
 * [u, v]
 *
 * Both coordinates are expressed in millimeters.
 * ========================================================================== */

function isLocalPoint(value) {
  return (
    Array.isArray(value) &&
    value.length === 2 &&
    value.every((coordinate) =>
      isNumberInRange(
        coordinate,
        -SKETCH_TYPE_LIMITS.maximumCoordinateMagnitude,
        SKETCH_TYPE_LIMITS.maximumCoordinateMagnitude,
      ),
    )
  );
}

function validateLocalPointInternal(point, collector, path) {
  if (!isLocalPoint(point)) {
    collector.add(
      SKETCH_VALIDATION_CODE.INVALID_POINT,
      path,
      "A finite two-dimensional sketch point is required.",
    );

    return false;
  }

  return true;
}

export function validateSketchPoint(point) {
  const prepared = prepareInput(point);

  if (!prepared.ok) {
    return prepared.report;
  }

  const collector = createIssueCollector();

  validateLocalPointInternal(prepared.value, collector, "$");

  return collector.report();
}

/* ==========================================================================
 * 15. World point validation
 * ========================================================================== */

function isWorldPoint(value) {
  return (
    Array.isArray(value) &&
    value.length === 3 &&
    value.every((coordinate) =>
      isNumberInRange(
        coordinate,
        -SKETCH_TYPE_LIMITS.maximumCoordinateMagnitude,
        SKETCH_TYPE_LIMITS.maximumCoordinateMagnitude,
      ),
    )
  );
}

export function validateSketchWorldPoint(point) {
  const prepared = prepareInput(point);

  if (!prepared.ok) {
    return prepared.report;
  }

  const collector = createIssueCollector();

  if (!isWorldPoint(prepared.value)) {
    collector.add(
      SKETCH_VALIDATION_CODE.INVALID_POINT,
      "$",
      "A finite three-dimensional world point is required.",
    );
  }

  return collector.report();
}

/* ==========================================================================
 * 16. Point factories
 * ========================================================================== */

export function createSketchPoint(u, v) {
  const point = [u, v];

  const report = validateSketchPoint(point);

  if (!report.valid) {
    throw new SketchContractError("Invalid local sketch point.", report);
  }

  return Object.freeze(point);
}

export function createSketchWorldPoint(x, y, z) {
  const point = [x, y, z];

  const report = validateSketchWorldPoint(point);

  if (!report.valid) {
    throw new SketchContractError("Invalid world point.", report);
  }

  return Object.freeze(point);
}

/* ==========================================================================
 * 17. Minimal internal mathematical predicates
 *
 * These are descriptor-level checks only.
 * Reusable mathematical operations belong in Step 5.2.2.
 * ========================================================================== */

function pointDistanceSquared(first, second) {
  const du = first[0] - second[0];
  const dv = first[1] - second[1];

  return du * du + dv * dv;
}

function pointsEqual(first, second) {
  const tolerance = SKETCH_TYPE_LIMITS.pointTolerance;

  return pointDistanceSquared(first, second) <= tolerance * tolerance;
}

function isDegenerateSegment(first, second) {
  const minimum = BASIC_TOOLS_TOLERANCES.minimumSegmentLength;

  return pointDistanceSquared(first, second) < minimum * minimum;
}

function validatePointCollection(
  points,
  {
    minimum,
    maximum,
    closed = false,
    rejectAllDuplicates = true,
    path = "$.points",
  },
  collector,
) {
  if (
    !Array.isArray(points) ||
    points.length < minimum ||
    points.length > maximum
  ) {
    collector.add(
      SKETCH_VALIDATION_CODE.INVALID_PARAMETER,
      path,
      `Point collection must contain ${minimum} to ${maximum} points.`,
    );

    return false;
  }

  let valid = true;

  points.forEach((point, index) => {
    if (!validateLocalPointInternal(point, collector, `${path}[${index}]`)) {
      valid = false;
    }
  });

  if (!valid) {
    return false;
  }

  for (let index = 1; index < points.length; index += 1) {
    if (isDegenerateSegment(points[index - 1], points[index])) {
      collector.add(
        SKETCH_VALIDATION_CODE.DEGENERATE_GEOMETRY,
        `${path}[${index}]`,
        "Consecutive points are too close together.",
      );

      valid = false;
    }
  }

  if (closed && isDegenerateSegment(points[points.length - 1], points[0])) {
    collector.add(
      SKETCH_VALIDATION_CODE.DEGENERATE_GEOMETRY,
      path,
      "Closing segment is degenerate. Do not repeat the first point.",
    );

    valid = false;
  }

  /*
   * Bounded quadratic comparison.
   * Maximum point count is limited by configuration.
   * Future sketchUtils.js may replace this with a spatial index.
   */

  if (rejectAllDuplicates) {
    for (let first = 0; first < points.length; first += 1) {
      for (let second = first + 1; second < points.length; second += 1) {
        if (pointsEqual(points[first], points[second])) {
          collector.add(
            SKETCH_VALIDATION_CODE.DUPLICATE_POINT,
            `${path}[${second}]`,
            `Point duplicates point ${first}.`,
          );

          return false;
        }
      }
    }
  }

  return valid;
}

/* ==========================================================================
 * 18. Construction-plane definitions
 *
 * XZ basis:
 * U = +X
 * V = -Z
 * Normal = +Y
 *
 * This preserves U × V = Normal.
 * ========================================================================== */

export const SKETCH_PLANE_DEFINITIONS = immutableCopy(
  Object.fromEntries(
    SKETCH_CONSTRUCTION_PLANES.map((plane) => [
      plane,
      {
        type: plane,

        u: BASIC_TOOLS_COORDINATES.planeDefinitions[plane].uAxis,

        v: BASIC_TOOLS_COORDINATES.planeDefinitions[plane].vAxis,

        normal: BASIC_TOOLS_COORDINATES.planeDefinitions[plane].normal,
      },
    ]),
  ),
);

export function getSketchPlaneDefinition(type) {
  return isKnownSketchConstructionPlane(type)
    ? SKETCH_PLANE_DEFINITIONS[type]
    : null;
}

/* ==========================================================================
 * 19. Construction-plane validation
 * ========================================================================== */

function vectorsExactlyEqual(first, second) {
  return (
    Array.isArray(first) &&
    Array.isArray(second) &&
    first.length === second.length &&
    first.every((value, index) => value === second[index])
  );
}

function validatePlaneInternal(plane, collector, path) {
  if (!isPlainObject(plane)) {
    collector.add(
      SKETCH_VALIDATION_CODE.INVALID_PLANE,
      path,
      "Construction plane must be a plain object.",
    );

    return;
  }

  validateAllowedProperties(
    plane,
    [
      "id",
      "type",
      "origin",
      "u",
      "v",
      "normal",
      "lengthUnit",
      "handedness",
      "upAxis",
    ],
    collector,
    path,
  );

  validateRequiredIdentifier(plane.id, collector, `${path}.id`);

  const definition = getSketchPlaneDefinition(plane.type);

  if (!definition) {
    collector.add(
      SKETCH_VALIDATION_CODE.INVALID_PLANE,
      `${path}.type`,
      "Unsupported construction plane.",
    );

    return;
  }

  if (!isWorldPoint(plane.origin)) {
    collector.add(
      SKETCH_VALIDATION_CODE.INVALID_POINT,
      `${path}.origin`,
      "Construction-plane origin must be a finite world point.",
    );
  }

  for (const key of ["u", "v", "normal"]) {
    if (!vectorsExactlyEqual(plane[key], definition[key])) {
      collector.add(
        SKETCH_VALIDATION_CODE.COORDINATE_CONTRACT_MISMATCH,
        `${path}.${key}`,
        "Plane basis differs from the canonical coordinate system.",
      );
    }
  }

  if (
    plane.lengthUnit !== "mm" ||
    plane.handedness !== "right" ||
    plane.upAxis !== "Y"
  ) {
    collector.add(
      SKETCH_VALIDATION_CODE.COORDINATE_CONTRACT_MISMATCH,
      path,
      "Invalid construction-plane coordinate conventions.",
    );
  }
}

export function validateSketchConstructionPlane(plane) {
  const prepared = prepareInput(plane);

  if (!prepared.ok) {
    return prepared.report;
  }

  const collector = createIssueCollector();

  validatePlaneInternal(prepared.value, collector, "$");

  return collector.report();
}

/* ==========================================================================
 * 20. Construction-plane factory
 * ========================================================================== */

export function createSketchConstructionPlane(input = EMPTY_OBJECT) {
  const prepared = prepareInput(input);

  if (!prepared.ok) {
    throw new SketchContractError(
      "Invalid construction-plane input.",
      prepared.report,
    );
  }

  const collector = createIssueCollector();

  if (!isPlainObject(prepared.value)) {
    collector.add(
      SKETCH_VALIDATION_CODE.INVALID_PLANE,
      "$",
      "Construction-plane input must be an object.",
    );

    throw new SketchContractError(
      "Invalid construction plane.",
      collector.report(),
    );
  }

  const value = prepared.value;

  validateAllowedProperties(value, ["id", "type", "origin"], collector, "$");

  const type = value.type ?? SKETCH_COORDINATE_CONTRACT.defaultPlane;

  const definition = getSketchPlaneDefinition(type);

  if (!definition) {
    collector.add(
      SKETCH_VALIDATION_CODE.INVALID_PLANE,
      "$.type",
      "Unsupported construction-plane type.",
    );
  }

  if (collector.hasErrors()) {
    throw new SketchContractError(
      "Invalid construction plane.",
      collector.report(),
    );
  }

  const plane = {
    id: value.id ?? `plane-${type.toLowerCase()}`,

    type,

    origin: value.origin ?? [0, 0, 0],

    u: definition.u,
    v: definition.v,
    normal: definition.normal,

    lengthUnit: "mm",
    handedness: "right",
    upAxis: "Y",
  };

  const report = validateSketchConstructionPlane(plane);

  if (!report.valid) {
    throw new SketchContractError("Invalid construction plane.", report);
  }

  return immutableCopy(plane);
}

/* ==========================================================================
 * 21. Immutable entity definitions
 * ========================================================================== */

export const SKETCH_ENTITY_DEFINITIONS = deepFreeze({
  [SKETCH_ENTITY_TYPE.LINE]: {
    type: SKETCH_ENTITY_TYPE.LINE,
    label: "Line",
    category: SKETCH_ENTITY_CATEGORY.LINEAR,

    requiredParameters: ["start", "end"],

    optionalParameters: [],

    supportsConstruction: true,
    supportsClosedProfile: false,
    executionEnabled: false,
  },

  [SKETCH_ENTITY_TYPE.POLYLINE]: {
    type: SKETCH_ENTITY_TYPE.POLYLINE,
    label: "Polyline",
    category: SKETCH_ENTITY_CATEGORY.LINEAR,

    requiredParameters: ["points", "closed"],

    optionalParameters: [],

    supportsConstruction: true,
    supportsClosedProfile: true,
    executionEnabled: false,
  },

  [SKETCH_ENTITY_TYPE.CIRCLE]: {
    type: SKETCH_ENTITY_TYPE.CIRCLE,
    label: "Circle",
    category: SKETCH_ENTITY_CATEGORY.CIRCULAR,

    requiredParameters: ["center", "radius"],

    optionalParameters: [],

    supportsConstruction: true,
    supportsClosedProfile: true,
    executionEnabled: false,
  },

  [SKETCH_ENTITY_TYPE.ARC]: {
    type: SKETCH_ENTITY_TYPE.ARC,
    label: "Arc",
    category: SKETCH_ENTITY_CATEGORY.CIRCULAR,

    requiredParameters: [
      "center",
      "radius",
      "startAngle",
      "sweepAngle",
      "direction",
    ],

    optionalParameters: [],

    supportsConstruction: true,
    supportsClosedProfile: false,
    executionEnabled: false,
  },

  [SKETCH_ENTITY_TYPE.ELLIPSE]: {
    type: SKETCH_ENTITY_TYPE.ELLIPSE,
    label: "Ellipse",
    category: SKETCH_ENTITY_CATEGORY.ELLIPTICAL,

    requiredParameters: ["center", "majorRadius", "minorRadius", "rotation"],

    optionalParameters: [],

    supportsConstruction: true,
    supportsClosedProfile: true,
    executionEnabled: false,
  },

  [SKETCH_ENTITY_TYPE.SPLINE]: {
    type: SKETCH_ENTITY_TYPE.SPLINE,
    label: "Spline",
    category: SKETCH_ENTITY_CATEGORY.FREEFORM,

    requiredParameters: [
      "points",
      "representation",
      "basis",
      "degree",
      "closed",
    ],

    optionalParameters: ["tension"],

    supportsConstruction: true,
    supportsClosedProfile: true,
    executionEnabled: false,
  },
});

export function getSketchEntityDefinition(type) {
  return isKnownSketchEntityType(type) ? SKETCH_ENTITY_DEFINITIONS[type] : null;
}

export function getSketchEntityDefinitions() {
  return Object.freeze(Object.values(SKETCH_ENTITY_DEFINITIONS));
}

/* ==========================================================================
 * 22. Primitive parameter defaults
 *
 * Defaults do not create or execute geometry.
 * ========================================================================== */

export const SKETCH_PRIMITIVE_DEFAULTS = deepFreeze({
  line: {
    start: [0, 0],
    end: [PRIMITIVE_CONFIG.line.defaultLength, 0],
  },

  polyline: {
    points: [
      [0, 0],
      [10, 0],
    ],

    closed: PRIMITIVE_CONFIG.polyline.defaultClosed,
  },

  circle: {
    center: [0, 0],

    radius: PRIMITIVE_CONFIG.circle.defaultRadius,
  },

  arc: {
    center: [0, 0],

    radius: PRIMITIVE_CONFIG.arc.defaultRadius,

    startAngle: PRIMITIVE_CONFIG.arc.defaultStartAngle,

    sweepAngle: PRIMITIVE_CONFIG.arc.defaultSweepAngle,

    direction: PRIMITIVE_CONFIG.arc.defaultClockwise
      ? SKETCH_ARC_DIRECTION.CLOCKWISE
      : SKETCH_ARC_DIRECTION.COUNTERCLOCKWISE,
  },

  ellipse: {
    center: [0, 0],

    majorRadius: PRIMITIVE_CONFIG.ellipse.defaultMajorRadius,

    minorRadius: PRIMITIVE_CONFIG.ellipse.defaultMinorRadius,

    rotation: PRIMITIVE_CONFIG.ellipse.defaultRotation,
  },

  spline: {
    points: [
      [0, 0],
      [5, 5],
      [10, 0],
      [15, 5],
    ],

    representation: SKETCH_SPLINE_REPRESENTATION.CONTROL_POINTS,

    basis: SKETCH_SPLINE_BASIS.UNSPECIFIED,

    degree: PRIMITIVE_CONFIG.spline.defaultDegree,

    tension: PRIMITIVE_CONFIG.spline.defaultTension,

    closed: PRIMITIVE_CONFIG.spline.defaultClosed,
  },
});

export function getSketchPrimitiveDefaults(type) {
  if (!isKnownSketchEntityType(type)) {
    return null;
  }

  return SKETCH_PRIMITIVE_DEFAULTS[type];
}

/* ==========================================================================
 * 23. Line parameter validation
 * ========================================================================== */

function validateLineParameters(parameters, collector, path) {
  const startValid = validateLocalPointInternal(
    parameters.start,
    collector,
    `${path}.start`,
  );

  const endValid = validateLocalPointInternal(
    parameters.end,
    collector,
    `${path}.end`,
  );

  if (!startValid || !endValid) {
    return;
  }

  const length = Math.sqrt(
    pointDistanceSquared(parameters.start, parameters.end),
  );

  validateRange(
    length,
    PRIMITIVE_CONFIG.line.minimumLength,
    PRIMITIVE_CONFIG.line.maximumLength,
    collector,
    `${path}.length`,
  );
}

/* ==========================================================================
 * 24. Polyline parameter validation
 * ========================================================================== */

function validatePolylineParameters(parameters, collector, path) {
  const closedValid = validateBoolean(
    parameters.closed,
    collector,
    `${path}.closed`,
  );

  const minimumPoints =
    parameters.closed === true
      ? Math.max(3, PRIMITIVE_CONFIG.polyline.minimumPoints)
      : PRIMITIVE_CONFIG.polyline.minimumPoints;

  validatePointCollection(
    parameters.points,
    {
      minimum: minimumPoints,

      maximum: Math.min(
        PRIMITIVE_CONFIG.polyline.maximumPoints,
        SKETCH_TYPE_LIMITS.maximumPointsPerEntity,
      ),

      closed: closedValid && parameters.closed,

      path: `${path}.points`,
    },
    collector,
  );
}

/* ==========================================================================
 * 25. Circle parameter validation
 * ========================================================================== */

function validateCircleParameters(parameters, collector, path) {
  validateLocalPointInternal(parameters.center, collector, `${path}.center`);

  validateRange(
    parameters.radius,
    PRIMITIVE_CONFIG.circle.minimumRadius,
    PRIMITIVE_CONFIG.circle.maximumRadius,
    collector,
    `${path}.radius`,
  );
}

/* ==========================================================================
 * 26. Arc parameter validation
 *
 * Sweep angle is a positive magnitude.
 * Direction is stored independently.
 * Full circles use the circle entity type.
 * ========================================================================== */

function validateArcParameters(parameters, collector, path) {
  validateLocalPointInternal(parameters.center, collector, `${path}.center`);

  validateRange(
    parameters.radius,
    PRIMITIVE_CONFIG.arc.minimumRadius,
    PRIMITIVE_CONFIG.arc.maximumRadius,
    collector,
    `${path}.radius`,
  );

  validateRange(
    parameters.startAngle,
    BASIC_TOOLS_NUMERIC_CONFIG.minimumAngle,
    BASIC_TOOLS_NUMERIC_CONFIG.maximumAngle,
    collector,
    `${path}.startAngle`,
  );

  validateRange(
    parameters.sweepAngle,
    PRIMITIVE_CONFIG.arc.minimumSweepAngle,

    Math.min(
      PRIMITIVE_CONFIG.arc.maximumSweepAngle,
      FULL_CIRCLE - SKETCH_TYPE_LIMITS.angularTolerance,
    ),

    collector,
    `${path}.sweepAngle`,
  );

  if (!isEnumValue(parameters.direction, SKETCH_ARC_DIRECTION)) {
    collector.add(
      SKETCH_VALIDATION_CODE.INVALID_PARAMETER,
      `${path}.direction`,
      "Invalid arc direction.",
    );
  }
}

/* ==========================================================================
 * 27. Ellipse parameter validation
 * ========================================================================== */

function validateEllipseParameters(parameters, collector, path) {
  validateLocalPointInternal(parameters.center, collector, `${path}.center`);

  const majorValid = validateRange(
    parameters.majorRadius,
    PRIMITIVE_CONFIG.ellipse.minimumRadius,
    PRIMITIVE_CONFIG.ellipse.maximumRadius,
    collector,
    `${path}.majorRadius`,
  );

  const minorValid = validateRange(
    parameters.minorRadius,
    PRIMITIVE_CONFIG.ellipse.minimumRadius,
    PRIMITIVE_CONFIG.ellipse.maximumRadius,
    collector,
    `${path}.minorRadius`,
  );

  if (
    majorValid &&
    minorValid &&
    parameters.minorRadius > parameters.majorRadius
  ) {
    collector.add(
      SKETCH_VALIDATION_CODE.INVALID_PARAMETER,
      `${path}.minorRadius`,
      "Minor radius cannot exceed major radius.",
    );
  }

  validateRange(
    parameters.rotation,
    BASIC_TOOLS_NUMERIC_CONFIG.minimumAngle,
    BASIC_TOOLS_NUMERIC_CONFIG.maximumAngle,
    collector,
    `${path}.rotation`,
  );
}

/* ==========================================================================
 * 28. Spline parameter validation
 *
 * The spline descriptor does not define a complete exact NURBS curve.
 * Knot vectors, weights and exact periodicity are deferred.
 * ========================================================================== */

function validateSplineParameters(parameters, collector, path) {
  const closedValid = validateBoolean(
    parameters.closed,
    collector,
    `${path}.closed`,
  );

  if (!isEnumValue(parameters.representation, SKETCH_SPLINE_REPRESENTATION)) {
    collector.add(
      SKETCH_VALIDATION_CODE.INVALID_PARAMETER,
      `${path}.representation`,
      "Invalid spline point representation.",
    );
  }

  if (!isEnumValue(parameters.basis, SKETCH_SPLINE_BASIS)) {
    collector.add(
      SKETCH_VALIDATION_CODE.INVALID_PARAMETER,
      `${path}.basis`,
      "Unsupported spline basis.",
    );
  }

  const degreeValid =
    Number.isInteger(parameters.degree) &&
    isNumberInRange(
      parameters.degree,
      PRIMITIVE_CONFIG.spline.minimumDegree,
      PRIMITIVE_CONFIG.spline.maximumDegree,
    );

  if (!degreeValid) {
    collector.add(
      SKETCH_VALIDATION_CODE.INVALID_PARAMETER,
      `${path}.degree`,
      "Invalid spline degree.",
    );
  }

  const minimumPoints = Math.max(
    PRIMITIVE_CONFIG.spline.minimumControlPoints,
    degreeValid ? parameters.degree + 1 : 2,

    parameters.closed === true ? 3 : 2,
  );

  validatePointCollection(
    parameters.points,
    {
      minimum: minimumPoints,

      maximum: Math.min(
        PRIMITIVE_CONFIG.spline.maximumControlPoints,
        SKETCH_TYPE_LIMITS.maximumPointsPerEntity,
      ),

      closed: closedValid && parameters.closed,

      path: `${path}.points`,
    },
    collector,
  );

  if (
    parameters.basis === SKETCH_SPLINE_BASIS.CATMULL_ROM &&
    parameters.degree !== 3
  ) {
    collector.add(
      SKETCH_VALIDATION_CODE.INVALID_PARAMETER,
      `${path}.degree`,
      "The proposed Catmull-Rom contract requires cubic degree.",
    );
  }

  if (hasOwn(parameters, "tension")) {
    validateRange(parameters.tension, 0, 1, collector, `${path}.tension`);
  }
}

/* ==========================================================================
 * 29. Centralized primitive parameter validation
 * ========================================================================== */

const PRIMITIVE_PARAMETER_VALIDATORS = Object.freeze({
  line: validateLineParameters,
  polyline: validatePolylineParameters,
  circle: validateCircleParameters,
  arc: validateArcParameters,
  ellipse: validateEllipseParameters,
  spline: validateSplineParameters,
});

function validateParametersInternal(type, parameters, collector, path) {
  const definition = getSketchEntityDefinition(type);

  if (!definition) {
    collector.add(
      SKETCH_VALIDATION_CODE.INVALID_ENTITY_TYPE,
      path,
      "Unknown sketch entity type.",
    );

    return;
  }

  if (!isPlainObject(parameters)) {
    collector.add(
      SKETCH_VALIDATION_CODE.INVALID_PARAMETER,
      path,
      "Primitive parameters must be a plain object.",
    );

    return;
  }

  validateAllowedProperties(
    parameters,
    [...definition.requiredParameters, ...definition.optionalParameters],
    collector,
    path,
  );

  let missingRequired = false;

  for (const key of definition.requiredParameters) {
    if (!hasOwn(parameters, key)) {
      missingRequired = true;

      collector.add(
        SKETCH_VALIDATION_CODE.INVALID_PARAMETER,
        `${path}.${key}`,
        "Required primitive parameter is missing.",
      );
    }
  }

  if (missingRequired) {
    return;
  }

  PRIMITIVE_PARAMETER_VALIDATORS[type](parameters, collector, path);
}

export function validateSketchPrimitiveParameters(type, parameters) {
  const prepared = prepareInput(parameters);

  if (!prepared.ok) {
    return prepared.report;
  }

  const collector = createIssueCollector();

  validateParametersInternal(type, prepared.value, collector, "$");

  return collector.report();
}

/* ==========================================================================
 * 30. Sketch metadata contracts
 * ========================================================================== */

export const SKETCH_METADATA_DEFAULTS = Object.freeze({
  name: "Untitled sketch entity",
  description: "",
  createdAt: null,
  updatedAt: null,
  createdBy: null,
  source: "manual",
});

const SKETCH_METADATA_SOURCES = Object.freeze([
  "manual",
  "generated",
  "duplicate",
  "fixture",
]);

function isCanonicalTimestamp(value) {
  if (value === null) {
    return true;
  }

  if (typeof value !== "string" || value.length !== 24) {
    return false;
  }

  const timestamp = Date.parse(value);

  return (
    Number.isFinite(timestamp) && new Date(timestamp).toISOString() === value
  );
}

function validateMetadataInternal(metadata, collector, path) {
  if (!isPlainObject(metadata)) {
    collector.add(
      SKETCH_VALIDATION_CODE.INVALID_METADATA,
      path,
      "Sketch metadata must be an object.",
    );

    return;
  }

  validateAllowedProperties(
    metadata,
    Object.keys(SKETCH_METADATA_DEFAULTS),
    collector,
    path,
  );

  if (!isBoundedString(metadata.name, SKETCH_TYPE_LIMITS.maximumNameLength)) {
    collector.add(
      SKETCH_VALIDATION_CODE.INVALID_METADATA,
      `${path}.name`,
      "Invalid sketch name.",
    );
  }

  if (
    !isBoundedString(
      metadata.description,
      SKETCH_TYPE_LIMITS.maximumDescriptionLength,
      true,
    )
  ) {
    collector.add(
      SKETCH_VALIDATION_CODE.INVALID_METADATA,
      `${path}.description`,
      "Invalid sketch description.",
    );
  }

  for (const key of ["createdAt", "updatedAt"]) {
    if (!isCanonicalTimestamp(metadata[key])) {
      collector.add(
        SKETCH_VALIDATION_CODE.INVALID_METADATA,
        `${path}.${key}`,
        "Timestamp must be null or a canonical UTC ISO timestamp.",
      );
    }
  }

  if (
    isCanonicalTimestamp(metadata.createdAt) &&
    isCanonicalTimestamp(metadata.updatedAt) &&
    metadata.createdAt !== null &&
    metadata.updatedAt !== null &&
    metadata.updatedAt < metadata.createdAt
  ) {
    collector.add(
      SKETCH_VALIDATION_CODE.INVALID_METADATA,
      `${path}.updatedAt`,
      "Updated timestamp cannot precede creation.",
    );
  }

  validateOptionalIdentifier(
    metadata.createdBy,
    collector,
    `${path}.createdBy`,
  );

  if (!SKETCH_METADATA_SOURCES.includes(metadata.source)) {
    collector.add(
      SKETCH_VALIDATION_CODE.INVALID_METADATA,
      `${path}.source`,
      "Unsupported metadata source.",
    );
  }
}

export function validateSketchMetadata(metadata) {
  const prepared = prepareInput(metadata);

  if (!prepared.ok) {
    return prepared.report;
  }

  const collector = createIssueCollector();

  validateMetadataInternal(prepared.value, collector, "$");

  return collector.report();
}

export function createSketchMetadata(input = EMPTY_OBJECT) {
  const prepared = prepareInput(input);

  if (!prepared.ok || !isPlainObject(prepared.value)) {
    throw new SketchContractError(
      "Invalid sketch metadata.",
      prepared.ok
        ? invalidInputReport("Metadata must be a plain object.")
        : prepared.report,
    );
  }

  const metadata = {
    ...SKETCH_METADATA_DEFAULTS,
    ...prepared.value,
  };

  const report = validateSketchMetadata(metadata);

  if (!report.valid) {
    throw new SketchContractError("Invalid sketch metadata.", report);
  }

  return immutableCopy(metadata);
}

/* ==========================================================================
 * 31. Identifier collection validation
 * ========================================================================== */

function validateIdentifierCollection(identifiers, maximum, collector, path) {
  if (!Array.isArray(identifiers) || identifiers.length > maximum) {
    collector.add(
      SKETCH_VALIDATION_CODE.RESOURCE_LIMIT_EXCEEDED,
      path,
      "Invalid or oversized identifier collection.",
    );

    return;
  }

  const unique = new Set();

  identifiers.forEach((id, index) => {
    if (!validateRequiredIdentifier(id, collector, `${path}[${index}]`)) {
      return;
    }

    if (unique.has(id)) {
      collector.add(
        SKETCH_VALIDATION_CODE.DUPLICATE_IDENTIFIER,
        `${path}[${index}]`,
        "Duplicate identifier.",
      );
    }

    unique.add(id);
  });
}

/* ==========================================================================
 * 32. Sketch entity descriptor validation
 * ========================================================================== */

function validateEntityInternal(entity, collector, path) {
  if (!isPlainObject(entity)) {
    collector.add(
      SKETCH_VALIDATION_CODE.INVALID_INPUT,
      path,
      "Sketch entity must be a plain object.",
    );

    return;
  }

  validateAllowedProperties(
    entity,
    [
      "id",
      "sketchId",
      "planeId",
      "type",
      "contractVersion",
      "revision",
      "status",
      "parameters",
      "metadata",
      "constraintIds",
      "construction",
      "visible",
      "locked",
      "lengthUnit",
      "angleUnit",
      "executionEnabled",
    ],
    collector,
    path,
  );

  for (const key of ["id", "sketchId", "planeId"]) {
    validateRequiredIdentifier(entity[key], collector, `${path}.${key}`);
  }

  if (entity.contractVersion !== SKETCH_CONTRACT_VERSION) {
    collector.add(
      SKETCH_VALIDATION_CODE.CONTRACT_VERSION_MISMATCH,
      `${path}.contractVersion`,
      "Unsupported sketch entity contract version.",
    );
  }

  if (!isSafeInteger(entity.revision)) {
    collector.add(
      SKETCH_VALIDATION_CODE.INVALID_REVISION,
      `${path}.revision`,
      "Revision must be a non-negative safe integer.",
    );
  }

  if (!isEnumValue(entity.status, SKETCH_ENTITY_STATUS)) {
    collector.add(
      SKETCH_VALIDATION_CODE.INVALID_PARAMETER,
      `${path}.status`,
      "Invalid sketch entity status.",
    );
  }

  for (const key of ["construction", "visible", "locked"]) {
    validateBoolean(entity[key], collector, `${path}.${key}`);
  }

  if (entity.lengthUnit !== "mm" || entity.angleUnit !== "rad") {
    collector.add(
      SKETCH_VALIDATION_CODE.COORDINATE_CONTRACT_MISMATCH,
      path,
      "Sketch entities must use millimeters and radians.",
    );
  }

  if (entity.executionEnabled !== false) {
    collector.add(
      SKETCH_VALIDATION_CODE.EXECUTION_DISABLED,
      `${path}.executionEnabled`,
      "Sketch execution cannot be enabled.",
    );
  }

  validateParametersInternal(
    entity.type,
    entity.parameters,
    collector,
    `${path}.parameters`,
  );

  validateMetadataInternal(entity.metadata, collector, `${path}.metadata`);

  validateIdentifierCollection(
    entity.constraintIds,
    SKETCH_TYPE_LIMITS.maximumConstraintsPerEntity,
    collector,
    `${path}.constraintIds`,
  );
}

export function validateSketchEntity(entity) {
  const prepared = prepareInput(entity);

  if (!prepared.ok) {
    return prepared.report;
  }

  const collector = createIssueCollector();

  validateEntityInternal(prepared.value, collector, "$");

  return collector.report();
}

/* ==========================================================================
 * 33. Input validation guards
 * ========================================================================== */

function invalidInputReport(message) {
  const collector = createIssueCollector();

  collector.add(SKETCH_VALIDATION_CODE.INVALID_INPUT, "$", message);

  return collector.report();
}

function requireObjectInput(
  input,
  maximumBytes = SKETCH_TYPE_LIMITS.maximumDescriptorBytes,
) {
  const prepared = prepareInput(input, maximumBytes);

  if (!prepared.ok) {
    throw new SketchContractError(
      "Invalid serializable sketch input.",
      prepared.report,
    );
  }

  if (!isPlainObject(prepared.value)) {
    throw new SketchContractError(
      "Invalid sketch input.",
      invalidInputReport("Input must be a plain object."),
    );
  }

  return prepared.value;
}

/* ==========================================================================
 * 34. Centralized sketch entity factory
 *
 * IDs are supplied by the caller.
 * No random IDs, timestamps or live state changes are performed.
 * ========================================================================== */

export function createSketchEntity(input) {
  const value = requireObjectInput(input);

  const collector = createIssueCollector();

  validateAllowedProperties(
    value,
    [
      "id",
      "sketchId",
      "planeId",
      "type",
      "revision",
      "status",
      "parameters",
      "metadata",
      "constraintIds",
      "construction",
      "visible",
      "locked",
    ],
    collector,
    "$",
  );

  if (!isKnownSketchEntityType(value.type)) {
    collector.add(
      SKETCH_VALIDATION_CODE.INVALID_ENTITY_TYPE,
      "$.type",
      "Unknown sketch entity type.",
    );
  }

  if (collector.hasErrors()) {
    throw new SketchContractError(
      "Invalid sketch entity input.",
      collector.report(),
    );
  }

  const definition = getSketchEntityDefinition(value.type);

  const entity = {
    id: value.id,
    sketchId: value.sketchId,
    planeId: value.planeId,
    type: value.type,

    contractVersion: SKETCH_CONTRACT_VERSION,

    revision: value.revision ?? 0,

    status: value.status ?? SKETCH_ENTITY_STATUS.DEFINED,

    /*
     * Geometry parameters must be supplied explicitly.
     * Default geometry is never created silently.
     */

    parameters: value.parameters,

    metadata: createSketchMetadata({
      name: definition.label,
      ...(value.metadata ?? EMPTY_OBJECT),
    }),

    constraintIds: value.constraintIds ?? [],

    construction: value.construction ?? false,

    visible: value.visible ?? true,

    locked: value.locked ?? false,

    lengthUnit: "mm",
    angleUnit: "rad",

    executionEnabled: false,
  };

  const report = validateSketchEntity(entity);

  if (!report.valid) {
    throw new SketchContractError("Invalid sketch entity descriptor.", report);
  }

  return immutableCopy(entity);
}

/* ==========================================================================
 * 35. Safe factory wrapper
 * ========================================================================== */

function tryCreate(factory, input) {
  try {
    const value = factory(input);

    return Object.freeze({
      ok: true,
      value,
      issues: EMPTY_ARRAY,
      executionEnabled: false,
    });
  } catch (error) {
    const issues =
      error instanceof SketchContractError
        ? error.issues
        : Object.freeze([
            createSketchValidationIssue({
              code: SKETCH_VALIDATION_CODE.INTERNAL_VALIDATION_ERROR,

              message: "Sketch descriptor creation failed.",
            }),
          ]);

    return Object.freeze({
      ok: false,
      value: null,
      issues,
      executionEnabled: false,
    });
  }
}

export function tryCreateSketchEntity(input) {
  return tryCreate(createSketchEntity, input);
}

export function tryCreateSketchConstructionPlane(input) {
  return tryCreate(createSketchConstructionPlane, input);
}

/* ==========================================================================
 * 36. Specialized primitive factories
 * ========================================================================== */

function createTypedSketchEntity(type, input) {
  const value = requireObjectInput(input);

  if (hasOwn(value, "type") && value.type !== type) {
    throw new SketchContractError(
      "Primitive type mismatch.",
      invalidInputReport("Input type does not match the selected factory."),
    );
  }

  return createSketchEntity({
    ...value,
    type,
  });
}

export function createSketchLine(input) {
  return createTypedSketchEntity(SKETCH_ENTITY_TYPE.LINE, input);
}

export function createSketchPolyline(input) {
  return createTypedSketchEntity(SKETCH_ENTITY_TYPE.POLYLINE, input);
}

export function createSketchCircle(input) {
  return createTypedSketchEntity(SKETCH_ENTITY_TYPE.CIRCLE, input);
}

export function createSketchArc(input) {
  return createTypedSketchEntity(SKETCH_ENTITY_TYPE.ARC, input);
}

export function createSketchEllipse(input) {
  return createTypedSketchEntity(SKETCH_ENTITY_TYPE.ELLIPSE, input);
}

export function createSketchSpline(input) {
  return createTypedSketchEntity(SKETCH_ENTITY_TYPE.SPLINE, input);
}

export function tryCreateSketchLine(input) {
  return tryCreate(createSketchLine, input);
}

export function tryCreateSketchPolyline(input) {
  return tryCreate(createSketchPolyline, input);
}

export function tryCreateSketchCircle(input) {
  return tryCreate(createSketchCircle, input);
}

export function tryCreateSketchArc(input) {
  return tryCreate(createSketchArc, input);
}

export function tryCreateSketchEllipse(input) {
  return tryCreate(createSketchEllipse, input);
}

export function tryCreateSketchSpline(input) {
  return tryCreate(createSketchSpline, input);
}

/* ==========================================================================
 * 37. Sketch point reference contracts
 *
 * Stable entity IDs are used for references.
 * Point references use a role and optional point index.
 * ========================================================================== */

function validateReferenceInternal(reference, collector, path) {
  if (!isPlainObject(reference)) {
    collector.add(
      SKETCH_VALIDATION_CODE.INVALID_REFERENCE,
      path,
      "Sketch reference must be an object.",
    );

    return;
  }

  validateAllowedProperties(
    reference,
    ["entityId", "type", "role", "index"],
    collector,
    path,
  );

  validateRequiredIdentifier(reference.entityId, collector, `${path}.entityId`);

  if (!isEnumValue(reference.type, SKETCH_REFERENCE_TYPE)) {
    collector.add(
      SKETCH_VALIDATION_CODE.INVALID_REFERENCE,
      `${path}.type`,
      "Unknown reference type.",
    );

    return;
  }

  if (reference.type === SKETCH_REFERENCE_TYPE.ENTITY) {
    if (reference.role !== null || reference.index !== null) {
      collector.add(
        SKETCH_VALIDATION_CODE.INVALID_REFERENCE,
        path,
        "Entity references cannot include point roles or indexes.",
      );
    }

    return;
  }

  if (!isEnumValue(reference.role, SKETCH_POINT_ROLE)) {
    collector.add(
      SKETCH_VALIDATION_CODE.INVALID_REFERENCE,
      `${path}.role`,
      "Invalid point reference role.",
    );
  }

  const indexedRole = [
    SKETCH_POINT_ROLE.VERTEX,
    SKETCH_POINT_ROLE.CONTROL,
    SKETCH_POINT_ROLE.INTERPOLATION,
  ].includes(reference.role);

  if (indexedRole) {
    if (
      !isSafeInteger(reference.index) ||
      reference.index >= SKETCH_TYPE_LIMITS.maximumPointsPerEntity
    ) {
      collector.add(
        SKETCH_VALIDATION_CODE.INVALID_REFERENCE,
        `${path}.index`,
        "Invalid point reference index.",
      );
    }
  } else if (reference.index !== null) {
    collector.add(
      SKETCH_VALIDATION_CODE.INVALID_REFERENCE,
      `${path}.index`,
      "This point role does not accept an index.",
    );
  }
}

export function validateSketchReference(reference) {
  const prepared = prepareInput(reference);

  if (!prepared.ok) {
    return prepared.report;
  }

  const collector = createIssueCollector();

  validateReferenceInternal(prepared.value, collector, "$");

  return collector.report();
}

export function createSketchReference(input) {
  const value = requireObjectInput(input);

  const reference = {
    ...value,

    type: value.type ?? SKETCH_REFERENCE_TYPE.ENTITY,

    role: value.role ?? null,

    index: value.index ?? null,
  };

  const report = validateSketchReference(reference);

  if (!report.valid) {
    throw new SketchContractError("Invalid sketch reference.", report);
  }

  return immutableCopy(reference);
}

/* ==========================================================================
 * 38. Reference compatibility with an entity
 *
 * This verifies descriptor references, not exact CAD topology.
 * ========================================================================== */

function isReferenceCompatible(reference, entity) {
  if (reference.entityId !== entity.id) {
    return false;
  }

  if (reference.type === SKETCH_REFERENCE_TYPE.ENTITY) {
    return true;
  }

  const parameters = entity.parameters;

  switch (entity.type) {
    case SKETCH_ENTITY_TYPE.LINE:
      return [SKETCH_POINT_ROLE.START, SKETCH_POINT_ROLE.END].includes(
        reference.role,
      );

    case SKETCH_ENTITY_TYPE.POLYLINE:
      return (
        reference.role === SKETCH_POINT_ROLE.VERTEX &&
        isSafeInteger(reference.index) &&
        reference.index < parameters.points.length
      );

    case SKETCH_ENTITY_TYPE.CIRCLE:
    case SKETCH_ENTITY_TYPE.ELLIPSE:
      return reference.role === SKETCH_POINT_ROLE.CENTER;

    case SKETCH_ENTITY_TYPE.ARC:
      return [
        SKETCH_POINT_ROLE.CENTER,
        SKETCH_POINT_ROLE.START,
        SKETCH_POINT_ROLE.END,
      ].includes(reference.role);

    case SKETCH_ENTITY_TYPE.SPLINE: {
      const expectedRole =
        parameters.representation ===
        SKETCH_SPLINE_REPRESENTATION.CONTROL_POINTS
          ? SKETCH_POINT_ROLE.CONTROL
          : SKETCH_POINT_ROLE.INTERPOLATION;

      return (
        reference.role === expectedRole &&
        isSafeInteger(reference.index) &&
        reference.index < parameters.points.length
      );
    }

    default:
      return false;
  }
}

export function validateSketchEntityReference(reference, entity) {
  const collector = createIssueCollector();

  const referenceInput = prepareInput(reference);

  const entityInput = prepareInput(entity);

  if (!referenceInput.ok) {
    collector.merge(referenceInput.report);
  }

  if (!entityInput.ok) {
    collector.merge(entityInput.report);
  }

  if (collector.hasErrors()) {
    return collector.report();
  }

  validateReferenceInternal(referenceInput.value, collector, "$.reference");

  validateEntityInternal(entityInput.value, collector, "$.entity");

  if (
    !collector.hasErrors() &&
    !isReferenceCompatible(referenceInput.value, entityInput.value)
  ) {
    collector.add(
      SKETCH_VALIDATION_CODE.INVALID_REFERENCE,
      "$.reference",
      "Reference does not identify a supported entity point.",
    );
  }

  return collector.report();
}

/* ==========================================================================
 * 39. Constraint definitions
 *
 * These define structural requirements only.
 * No constraint solver is implemented.
 * ========================================================================== */

export const SKETCH_CONSTRAINT_DEFINITIONS = deepFreeze({
  coincident: {
    minimumReferences: 2,
    maximumReferences: 2,
    referenceType: "point",
    dimension: null,
  },

  horizontal: {
    minimumReferences: 1,
    maximumReferences: 1,
    referenceType: "entity",
    dimension: null,
  },

  vertical: {
    minimumReferences: 1,
    maximumReferences: 1,
    referenceType: "entity",
    dimension: null,
  },

  parallel: {
    minimumReferences: 2,
    maximumReferences: 2,
    referenceType: "entity",
    dimension: null,
  },

  perpendicular: {
    minimumReferences: 2,
    maximumReferences: 2,
    referenceType: "entity",
    dimension: null,
  },

  equal: {
    minimumReferences: 2,
    maximumReferences: 2,
    referenceType: "entity",
    dimension: null,
  },

  distance: {
    minimumReferences: 2,
    maximumReferences: 2,
    referenceType: "point",
    dimension: "length",
  },

  angle: {
    minimumReferences: 2,
    maximumReferences: 2,
    referenceType: "entity",
    dimension: "angle",
  },

  radius: {
    minimumReferences: 1,
    maximumReferences: 1,
    referenceType: "entity",
    dimension: "length",
  },

  fixed: {
    minimumReferences: 1,
    maximumReferences: 1,
    referenceType: "any",
    dimension: null,
  },

  tangent: {
    minimumReferences: 2,
    maximumReferences: 2,
    referenceType: "entity",
    dimension: null,
  },
});

export function getSketchConstraintDefinition(type) {
  return isEnumValue(type, SKETCH_CONSTRAINT_TYPE)
    ? SKETCH_CONSTRAINT_DEFINITIONS[type]
    : null;
}

/* ==========================================================================
 * 40. Constraint descriptor validation
 * ========================================================================== */

function validateConstraintInternal(constraint, collector, path) {
  if (!isPlainObject(constraint)) {
    collector.add(
      SKETCH_VALIDATION_CODE.INVALID_CONSTRAINT,
      path,
      "Constraint must be an object.",
    );

    return;
  }

  validateAllowedProperties(
    constraint,
    [
      "id",
      "sketchId",
      "type",
      "references",
      "value",
      "unit",
      "status",
      "enabled",
      "solverEnabled",
    ],
    collector,
    path,
  );

  validateRequiredIdentifier(constraint.id, collector, `${path}.id`);

  validateRequiredIdentifier(
    constraint.sketchId,
    collector,
    `${path}.sketchId`,
  );

  const definition = getSketchConstraintDefinition(constraint.type);

  if (!definition) {
    collector.add(
      SKETCH_VALIDATION_CODE.INVALID_CONSTRAINT,
      `${path}.type`,
      "Unsupported constraint type.",
    );

    return;
  }

  if (
    !Array.isArray(constraint.references) ||
    constraint.references.length < definition.minimumReferences ||
    constraint.references.length > definition.maximumReferences
  ) {
    collector.add(
      SKETCH_VALIDATION_CODE.INVALID_CONSTRAINT,
      `${path}.references`,
      "Invalid constraint reference count.",
    );

    return;
  }

  const referenceKeys = new Set();

  constraint.references.forEach((reference, index) => {
    const referencePath = `${path}.references[${index}]`;

    validateReferenceInternal(reference, collector, referencePath);

    if (!isPlainObject(reference)) {
      return;
    }

    if (
      definition.referenceType !== "any" &&
      reference.type !== definition.referenceType
    ) {
      collector.add(
        SKETCH_VALIDATION_CODE.INVALID_REFERENCE,
        referencePath,
        "Reference type is incompatible with this constraint.",
      );
    }

    const key = JSON.stringify([
      reference.entityId,
      reference.type,
      reference.role,
      reference.index,
    ]);

    if (referenceKeys.has(key)) {
      collector.add(
        SKETCH_VALIDATION_CODE.DUPLICATE_IDENTIFIER,
        referencePath,
        "Duplicate constraint reference.",
      );
    }

    referenceKeys.add(key);
  });

  if (definition.dimension === null) {
    if (constraint.value !== null || constraint.unit !== null) {
      collector.add(
        SKETCH_VALIDATION_CODE.INVALID_DIMENSION,
        path,
        "Non-dimensional constraints cannot contain a numeric dimension.",
      );
    }
  } else if (definition.dimension === "length") {
    const minimum =
      constraint.type === SKETCH_CONSTRAINT_TYPE.RADIUS
        ? SKETCH_TYPE_LIMITS.minimumRadius
        : 0;

    const maximum =
      constraint.type === SKETCH_CONSTRAINT_TYPE.RADIUS
        ? SKETCH_TYPE_LIMITS.maximumRadius
        : SKETCH_TYPE_LIMITS.maximumLength;

    validateRange(
      constraint.value,
      minimum,
      maximum,
      collector,
      `${path}.value`,
    );

    if (constraint.unit !== "mm") {
      collector.add(
        SKETCH_VALIDATION_CODE.INVALID_DIMENSION,
        `${path}.unit`,
        "Length constraints must use millimeters.",
      );
    }
  } else if (definition.dimension === "angle") {
    validateRange(constraint.value, 0, Math.PI, collector, `${path}.value`);

    if (constraint.unit !== "rad") {
      collector.add(
        SKETCH_VALIDATION_CODE.INVALID_DIMENSION,
        `${path}.unit`,
        "Angular constraints must use radians.",
      );
    }
  }

  if (!isEnumValue(constraint.status, SKETCH_CONSTRAINT_STATUS)) {
    collector.add(
      SKETCH_VALIDATION_CODE.INVALID_CONSTRAINT,
      `${path}.status`,
      "Invalid constraint status.",
    );
  }

  validateBoolean(constraint.enabled, collector, `${path}.enabled`);

  if (constraint.solverEnabled !== false) {
    collector.add(
      SKETCH_VALIDATION_CODE.EXECUTION_DISABLED,
      `${path}.solverEnabled`,
      "Constraint solving remains disabled.",
    );
  }
}

export function validateSketchConstraint(constraint) {
  const prepared = prepareInput(constraint);

  if (!prepared.ok) {
    return prepared.report;
  }

  const collector = createIssueCollector();

  validateConstraintInternal(prepared.value, collector, "$");

  return collector.report();
}

/* ==========================================================================
 * 41. Constraint factory
 * ========================================================================== */

export function createSketchConstraint(input) {
  const value = requireObjectInput(input);

  const definition = getSketchConstraintDefinition(value.type);

  if (!definition) {
    throw new SketchContractError(
      "Unknown sketch constraint.",
      invalidInputReport("Unsupported constraint type."),
    );
  }

  const constraint = {
    ...value,

    value: value.value ?? null,

    unit:
      value.unit ??
      (definition.dimension === "length"
        ? "mm"
        : definition.dimension === "angle"
          ? "rad"
          : null),

    status: value.status ?? SKETCH_CONSTRAINT_STATUS.PROPOSED,

    enabled: value.enabled ?? true,

    solverEnabled: hasOwn(value, "solverEnabled") ? value.solverEnabled : false,
  };

  const report = validateSketchConstraint(constraint);

  if (!report.valid) {
    throw new SketchContractError(
      "Invalid sketch constraint descriptor.",
      report,
    );
  }

  return immutableCopy(constraint);
}

export function tryCreateSketchConstraint(input) {
  return tryCreate(createSketchConstraint, input);
}

/* ==========================================================================
 * 42. Dimensional parameter contracts
 * ========================================================================== */

export function validateSketchDimension(dimension) {
  const prepared = prepareInput(dimension);

  if (!prepared.ok) {
    return prepared.report;
  }

  const collector = createIssueCollector();

  const value = prepared.value;

  if (!isPlainObject(value)) {
    return invalidInputReport("Dimension must be a plain object.");
  }

  validateAllowedProperties(
    value,
    ["id", "entityId", "type", "value", "unit", "driving"],
    collector,
    "$",
  );

  validateRequiredIdentifier(value.id, collector, "$.id");

  validateRequiredIdentifier(value.entityId, collector, "$.entityId");

  if (!isEnumValue(value.type, SKETCH_DIMENSION_TYPE)) {
    collector.add(
      SKETCH_VALIDATION_CODE.INVALID_DIMENSION,
      "$.type",
      "Unknown dimensional parameter type.",
    );

    return collector.report();
  }

  const angular = value.type === SKETCH_DIMENSION_TYPE.ANGLE;

  const radial = [
    SKETCH_DIMENSION_TYPE.RADIUS,
    SKETCH_DIMENSION_TYPE.MAJOR_RADIUS,
    SKETCH_DIMENSION_TYPE.MINOR_RADIUS,
  ].includes(value.type);

  const diameter = value.type === SKETCH_DIMENSION_TYPE.DIAMETER;

  const minimum = angular
    ? -FULL_CIRCLE
    : radial
      ? SKETCH_TYPE_LIMITS.minimumRadius
      : diameter
        ? SKETCH_TYPE_LIMITS.minimumRadius * 2
        : 0;

  const maximum = angular
    ? FULL_CIRCLE
    : radial
      ? SKETCH_TYPE_LIMITS.maximumRadius
      : diameter
        ? SKETCH_TYPE_LIMITS.maximumRadius * 2
        : SKETCH_TYPE_LIMITS.maximumLength;

  validateRange(value.value, minimum, maximum, collector, "$.value");

  if (value.unit !== (angular ? "rad" : "mm")) {
    collector.add(
      SKETCH_VALIDATION_CODE.INVALID_DIMENSION,
      "$.unit",
      "Dimension uses an incompatible unit.",
    );
  }

  validateBoolean(value.driving, collector, "$.driving");

  return collector.report();
}

export function createSketchDimension(input) {
  const value = requireObjectInput(input);

  const dimension = {
    ...value,

    unit:
      value.unit ?? (value.type === SKETCH_DIMENSION_TYPE.ANGLE ? "rad" : "mm"),

    driving: value.driving ?? false,
  };

  const report = validateSketchDimension(dimension);

  if (!report.valid) {
    throw new SketchContractError("Invalid dimensional parameter.", report);
  }

  return immutableCopy(dimension);
}

export function tryCreateSketchDimension(input) {
  return tryCreate(createSketchDimension, input);
}

/* ==========================================================================
 * 43. Preview geometry descriptor validation
 *
 * Only small serializable local point collections are allowed.
 * No BufferGeometry, Material, Texture or native handles.
 * ========================================================================== */

export function validateSketchPreviewDescriptor(preview) {
  const prepared = prepareInput(preview);

  if (!prepared.ok) {
    return prepared.report;
  }

  const collector = createIssueCollector();

  const value = prepared.value;

  if (!isPlainObject(value)) {
    return invalidInputReport("Preview descriptor must be an object.");
  }

  validateAllowedProperties(
    value,
    [
      "id",
      "entityId",
      "entityRevision",
      "planeId",
      "type",
      "status",
      "mode",
      "points",
      "closed",
      "lengthUnit",
      "executionEnabled",
      "exactGeometry",
    ],
    collector,
    "$",
  );

  for (const key of ["id", "entityId", "planeId"]) {
    validateRequiredIdentifier(value[key], collector, `$.${key}`);
  }

  if (!isSafeInteger(value.entityRevision)) {
    collector.add(
      SKETCH_VALIDATION_CODE.INVALID_REVISION,
      "$.entityRevision",
      "Invalid preview entity revision.",
    );
  }

  if (!isEnumValue(value.type, SKETCH_PREVIEW_TYPE)) {
    collector.add(
      SKETCH_VALIDATION_CODE.INVALID_PREVIEW,
      "$.type",
      "Unknown preview topology.",
    );
  }

  if (!isEnumValue(value.status, SKETCH_PREVIEW_STATUS)) {
    collector.add(
      SKETCH_VALIDATION_CODE.INVALID_PREVIEW,
      "$.status",
      "Invalid preview status.",
    );
  }

  if (value.mode !== SKETCH_PREVIEW_MODE.DESCRIPTOR_ONLY) {
    collector.add(
      SKETCH_VALIDATION_CODE.INVALID_PREVIEW,
      "$.mode",
      "Only descriptor-based previews are permitted.",
    );
  }

  if (value.executionEnabled !== false || value.exactGeometry !== false) {
    collector.add(
      SKETCH_VALIDATION_CODE.EXECUTION_DISABLED,
      "$",
      "Preview descriptors cannot enable geometry execution.",
    );
  }

  if (value.lengthUnit !== "mm") {
    collector.add(
      SKETCH_VALIDATION_CODE.COORDINATE_CONTRACT_MISMATCH,
      "$.lengthUnit",
      "Preview points must use millimeters.",
    );
  }

  validateBoolean(value.closed, collector, "$.closed");

  const expectedClosed = value.type === SKETCH_PREVIEW_TYPE.LINE_LOOP;

  if (value.closed !== expectedClosed) {
    collector.add(
      SKETCH_VALIDATION_CODE.INVALID_PREVIEW,
      "$.closed",
      "Preview closure does not match its topology.",
    );
  }

  if (
    !Array.isArray(value.points) ||
    value.points.length > SKETCH_TYPE_LIMITS.maximumPreviewVertices
  ) {
    collector.add(
      SKETCH_VALIDATION_CODE.RESOURCE_LIMIT_EXCEEDED,
      "$.points",
      "Invalid or oversized preview point collection.",
    );

    return collector.report();
  }

  value.points.forEach((point, index) => {
    validateLocalPointInternal(point, collector, `$.points[${index}]`);
  });

  if (value.status === SKETCH_PREVIEW_STATUS.EMPTY) {
    if (value.points.length !== 0) {
      collector.add(
        SKETCH_VALIDATION_CODE.INVALID_PREVIEW,
        "$.points",
        "Empty previews cannot contain points.",
      );
    }
  }

  if (value.status === SKETCH_PREVIEW_STATUS.DEFINED) {
    const minimum =
      value.type === SKETCH_PREVIEW_TYPE.POINTS ? 1 : value.closed ? 3 : 2;

    if (value.points.length < minimum) {
      collector.add(
        SKETCH_VALIDATION_CODE.INVALID_PREVIEW,
        "$.points",
        "Insufficient points for the selected preview topology.",
      );
    }

    if (value.type !== SKETCH_PREVIEW_TYPE.POINTS) {
      const segmentCount = value.closed
        ? value.points.length
        : Math.max(0, value.points.length - 1);

      if (segmentCount > SKETCH_TYPE_LIMITS.maximumPreviewSegments) {
        collector.add(
          SKETCH_VALIDATION_CODE.RESOURCE_LIMIT_EXCEEDED,
          "$.points",
          "Preview segment limit exceeded.",
        );
      }

      if (value.points.length >= minimum && value.points.every(isLocalPoint)) {
        for (let index = 1; index < value.points.length; index += 1) {
          if (pointsEqual(value.points[index - 1], value.points[index])) {
            collector.add(
              SKETCH_VALIDATION_CODE.DEGENERATE_GEOMETRY,
              `$.points[${index}]`,
              "Preview contains a zero-length segment.",
            );
          }
        }

        if (
          value.closed &&
          pointsEqual(value.points[0], value.points[value.points.length - 1])
        ) {
          collector.add(
            SKETCH_VALIDATION_CODE.DUPLICATE_POINT,
            "$.points",
            "Closed previews must not repeat the first point.",
          );
        }
      }
    }
  }

  return collector.report();
}

/* ==========================================================================
 * 44. Preview descriptor factory
 *
 * The caller supplies preview points.
 * This factory never calculates or tessellates geometry.
 * ========================================================================== */

export function createSketchPreviewDescriptor(input) {
  const value = requireObjectInput(input);

  const collector = createIssueCollector();

  validateAllowedProperties(
    value,
    [
      "id",
      "entityId",
      "entityRevision",
      "planeId",
      "type",
      "status",
      "points",
      "closed",
    ],
    collector,
    "$",
  );

  if (collector.hasErrors()) {
    throw new SketchContractError(
      "Invalid preview descriptor input.",
      collector.report(),
    );
  }

  const type = value.type ?? SKETCH_PREVIEW_TYPE.LINE_STRIP;

  const preview = {
    ...value,

    type,

    status: value.status ?? SKETCH_PREVIEW_STATUS.EMPTY,

    points: value.points ?? [],

    closed: value.closed ?? type === SKETCH_PREVIEW_TYPE.LINE_LOOP,

    mode: SKETCH_PREVIEW_MODE.DESCRIPTOR_ONLY,

    lengthUnit: "mm",
    executionEnabled: false,
    exactGeometry: false,
  };

  const report = validateSketchPreviewDescriptor(preview);

  if (!report.valid) {
    throw new SketchContractError("Invalid preview descriptor.", report);
  }

  return immutableCopy(preview);
}

export function tryCreateSketchPreviewDescriptor(input) {
  return tryCreate(createSketchPreviewDescriptor, input);
}

/* ==========================================================================
 * 45. Preview-to-entity compatibility
 * ========================================================================== */

export function validateSketchPreviewCompatibility(preview, entity) {
  const collector = createIssueCollector();

  const previewInput = prepareInput(preview);

  const entityInput = prepareInput(entity);

  if (!previewInput.ok) {
    collector.merge(previewInput.report);
  }

  if (!entityInput.ok) {
    collector.merge(entityInput.report);
  }

  if (collector.hasErrors()) {
    return collector.report();
  }

  collector.merge(
    validateSketchPreviewDescriptor(previewInput.value),
    "$.preview",
  );

  collector.merge(validateSketchEntity(entityInput.value), "$.entity");

  if (collector.hasErrors()) {
    return collector.report();
  }

  const previewValue = previewInput.value;
  const entityValue = entityInput.value;

  if (previewValue.entityId !== entityValue.id) {
    collector.add(
      SKETCH_VALIDATION_CODE.INVALID_REFERENCE,
      "$.preview.entityId",
      "Preview references a different entity.",
    );
  }

  if (previewValue.entityRevision !== entityValue.revision) {
    collector.add(
      SKETCH_VALIDATION_CODE.INVALID_REVISION,
      "$.preview.entityRevision",
      "Preview references an outdated entity revision.",
    );
  }

  if (previewValue.planeId !== entityValue.planeId) {
    collector.add(
      SKETCH_VALIDATION_CODE.PLANE_MISMATCH,
      "$.preview.planeId",
      "Preview and entity construction planes differ.",
    );
  }

  return collector.report();
}

/* ==========================================================================
 * 46. Sketch document contracts
 *
 * A sketch document is an in-memory descriptor.
 * It is not a persisted project record.
 * ========================================================================== */

function validateDocumentInternal(document, collector, path) {
  if (!isPlainObject(document)) {
    collector.add(
      SKETCH_VALIDATION_CODE.INVALID_DOCUMENT,
      path,
      "Sketch document must be an object.",
    );

    return;
  }

  validateAllowedProperties(
    document,
    [
      "id",
      "contractVersion",
      "revision",
      "status",
      "plane",
      "metadata",
      "entities",
      "constraints",
      "dimensions",
      "lengthUnit",
      "angleUnit",
      "executionEnabled",
      "persistenceEnabled",
    ],
    collector,
    path,
  );

  validateRequiredIdentifier(document.id, collector, `${path}.id`);

  if (document.contractVersion !== SKETCH_CONTRACT_VERSION) {
    collector.add(
      SKETCH_VALIDATION_CODE.CONTRACT_VERSION_MISMATCH,
      `${path}.contractVersion`,
      "Unsupported sketch document contract version.",
    );
  }

  if (!isSafeInteger(document.revision)) {
    collector.add(
      SKETCH_VALIDATION_CODE.INVALID_REVISION,
      `${path}.revision`,
      "Invalid sketch document revision.",
    );
  }

  if (!isEnumValue(document.status, SKETCH_DOCUMENT_STATUS)) {
    collector.add(
      SKETCH_VALIDATION_CODE.INVALID_DOCUMENT,
      `${path}.status`,
      "Invalid sketch document status.",
    );
  }

  if (document.lengthUnit !== "mm" || document.angleUnit !== "rad") {
    collector.add(
      SKETCH_VALIDATION_CODE.COORDINATE_CONTRACT_MISMATCH,
      path,
      "Sketch document uses incompatible units.",
    );
  }

  if (
    document.executionEnabled !== false ||
    document.persistenceEnabled !== false
  ) {
    collector.add(
      SKETCH_VALIDATION_CODE.EXECUTION_DISABLED,
      path,
      "Sketch execution and persistence remain disabled.",
    );
  }

  validatePlaneInternal(document.plane, collector, `${path}.plane`);

  validateMetadataInternal(document.metadata, collector, `${path}.metadata`);

  const collections = [
    ["entities", SKETCH_TYPE_LIMITS.maximumEntities],

    ["constraints", SKETCH_TYPE_LIMITS.maximumConstraints],

    ["dimensions", SKETCH_TYPE_LIMITS.maximumConstraints],
  ];

  let collectionsValid = true;

  for (const [key, maximum] of collections) {
    if (!Array.isArray(document[key]) || document[key].length > maximum) {
      collectionsValid = false;

      collector.add(
        SKETCH_VALIDATION_CODE.RESOURCE_LIMIT_EXCEEDED,
        `${path}.${key}`,
        "Invalid or oversized sketch collection.",
      );
    }
  }

  if (!collectionsValid) {
    return;
  }

  const entities = new Map();
  const constraints = new Map();
  const dimensions = new Set();

  document.entities.forEach((entity, index) => {
    const entityPath = `${path}.entities[${index}]`;

    validateEntityInternal(entity, collector, entityPath);

    if (!isPlainObject(entity)) {
      return;
    }

    if (entities.has(entity.id)) {
      collector.add(
        SKETCH_VALIDATION_CODE.DUPLICATE_IDENTIFIER,
        `${entityPath}.id`,
        "Duplicate sketch entity identifier.",
      );
    }

    entities.set(entity.id, entity);

    if (entity.sketchId !== document.id) {
      collector.add(
        SKETCH_VALIDATION_CODE.SKETCH_MISMATCH,
        `${entityPath}.sketchId`,
        "Entity belongs to another sketch.",
      );
    }

    if (entity.planeId !== document.plane?.id) {
      collector.add(
        SKETCH_VALIDATION_CODE.PLANE_MISMATCH,
        `${entityPath}.planeId`,
        "Entity uses another construction plane.",
      );
    }
  });

  document.constraints.forEach((constraint, index) => {
    const constraintPath = `${path}.constraints[${index}]`;

    validateConstraintInternal(constraint, collector, constraintPath);

    if (!isPlainObject(constraint)) {
      return;
    }

    if (constraints.has(constraint.id)) {
      collector.add(
        SKETCH_VALIDATION_CODE.DUPLICATE_IDENTIFIER,
        `${constraintPath}.id`,
        "Duplicate sketch constraint identifier.",
      );
    }

    constraints.set(constraint.id, constraint);

    if (constraint.sketchId !== document.id) {
      collector.add(
        SKETCH_VALIDATION_CODE.SKETCH_MISMATCH,
        `${constraintPath}.sketchId`,
        "Constraint belongs to another sketch.",
      );
    }
  });

  document.dimensions.forEach((dimension, index) => {
    const dimensionPath = `${path}.dimensions[${index}]`;

    collector.merge(validateSketchDimension(dimension), dimensionPath);

    if (!isPlainObject(dimension)) {
      return;
    }

    if (dimensions.has(dimension.id)) {
      collector.add(
        SKETCH_VALIDATION_CODE.DUPLICATE_IDENTIFIER,
        `${dimensionPath}.id`,
        "Duplicate dimensional parameter identifier.",
      );
    }

    dimensions.add(dimension.id);

    if (!entities.has(dimension.entityId)) {
      collector.add(
        SKETCH_VALIDATION_CODE.ENTITY_NOT_FOUND,
        `${dimensionPath}.entityId`,
        "Dimension references a missing entity.",
      );
    }
  });

  /*
   * Reference compatibility requires structurally valid entities
   * and constraints. Avoid dereferencing malformed parameters.
   */

  if (collector.hasErrors()) {
    return;
  }

  for (const constraint of constraints.values()) {
    for (const reference of constraint.references) {
      const entity = entities.get(reference.entityId);

      if (!entity) {
        collector.add(
          SKETCH_VALIDATION_CODE.ENTITY_NOT_FOUND,
          `${path}.constraints`,
          `Constraint ${constraint.id} references a missing entity.`,
        );

        continue;
      }

      if (!isReferenceCompatible(reference, entity)) {
        collector.add(
          SKETCH_VALIDATION_CODE.INVALID_REFERENCE,
          `${path}.constraints`,
          `Constraint ${constraint.id} contains an incompatible point reference.`,
        );
      }

      if (!entity.constraintIds.includes(constraint.id)) {
        collector.add(
          SKETCH_VALIDATION_CODE.INVALID_REFERENCE,
          `${path}.entities`,
          `Entity ${entity.id} is missing its constraint reference.`,
        );
      }
    }
  }

  for (const entity of entities.values()) {
    for (const constraintId of entity.constraintIds) {
      const constraint = constraints.get(constraintId);

      if (
        !constraint ||
        !constraint.references.some(
          (reference) => reference.entityId === entity.id,
        )
      ) {
        collector.add(
          SKETCH_VALIDATION_CODE.INVALID_REFERENCE,
          `${path}.entities`,
          `Entity ${entity.id} contains a stale constraint reference.`,
        );
      }
    }
  }
}

export function validateSketchDocument(document) {
  const prepared = prepareInput(
    document,
    SKETCH_TYPE_LIMITS.maximumDocumentBytes,
  );

  if (!prepared.ok) {
    return prepared.report;
  }

  const collector = createIssueCollector();

  validateDocumentInternal(prepared.value, collector, "$");

  return collector.report();
}

/* ==========================================================================
 * 47. Sketch document factory
 * ========================================================================== */

export function createSketchDocument(input) {
  const value = requireObjectInput(
    input,
    SKETCH_TYPE_LIMITS.maximumDocumentBytes,
  );

  const collector = createIssueCollector();

  validateAllowedProperties(
    value,
    [
      "id",
      "revision",
      "status",
      "plane",
      "metadata",
      "entities",
      "constraints",
      "dimensions",
    ],
    collector,
    "$",
  );

  if (collector.hasErrors()) {
    throw new SketchContractError(
      "Invalid sketch document input.",
      collector.report(),
    );
  }

  const document = {
    id: value.id,

    contractVersion: SKETCH_CONTRACT_VERSION,

    revision: value.revision ?? 0,

    status: value.status ?? SKETCH_DOCUMENT_STATUS.DRAFT,

    plane: value.plane ?? createSketchConstructionPlane(),

    metadata: createSketchMetadata({
      name: "Untitled sketch",
      ...(value.metadata ?? EMPTY_OBJECT),
    }),

    entities: value.entities ?? [],

    constraints: value.constraints ?? [],

    dimensions: value.dimensions ?? [],

    lengthUnit: "mm",
    angleUnit: "rad",

    executionEnabled: false,
    persistenceEnabled: false,
  };

  const report = validateSketchDocument(document);

  if (!report.valid) {
    throw new SketchContractError("Invalid sketch document.", report);
  }

  return immutableCopy(document);
}

export function tryCreateSketchDocument(input) {
  return tryCreate(createSketchDocument, input);
}

/* ==========================================================================
 * 48. Safe sketch entity accessors
 * ========================================================================== */

export function getSketchEntityById(document, entityId) {
  if (!isSketchIdentifier(entityId)) {
    return null;
  }

  const prepared = prepareInput(
    document,
    SKETCH_TYPE_LIMITS.maximumDocumentBytes,
  );

  if (!prepared.ok || !validateSketchDocument(prepared.value).valid) {
    return null;
  }

  return (
    prepared.value.entities.find((entity) => entity.id === entityId) ?? null
  );
}

export function getSketchEntitiesByType(document, type) {
  if (!isKnownSketchEntityType(type)) {
    return EMPTY_ARRAY;
  }

  const prepared = prepareInput(
    document,
    SKETCH_TYPE_LIMITS.maximumDocumentBytes,
  );

  if (!prepared.ok || !validateSketchDocument(prepared.value).valid) {
    return EMPTY_ARRAY;
  }

  return Object.freeze(
    prepared.value.entities.filter((entity) => entity.type === type),
  );
}

export function getSketchEntityParameters(entity) {
  const prepared = prepareInput(entity);

  if (!prepared.ok || !validateSketchEntity(prepared.value).valid) {
    return null;
  }

  return prepared.value.parameters;
}

/* ==========================================================================
 * 49. Entity profile classification
 *
 * Closed-profile intent does not prove geometric validity.
 * Self-intersection and profile topology checks are deferred.
 * ========================================================================== */

export function getSketchEntityProfileIntent(entity) {
  const prepared = prepareInput(entity);

  if (!prepared.ok || !validateSketchEntity(prepared.value).valid) {
    return null;
  }

  const value = prepared.value;

  let closed = false;

  switch (value.type) {
    case SKETCH_ENTITY_TYPE.CIRCLE:
    case SKETCH_ENTITY_TYPE.ELLIPSE:
      closed = true;
      break;

    case SKETCH_ENTITY_TYPE.POLYLINE:
    case SKETCH_ENTITY_TYPE.SPLINE:
      closed = value.parameters.closed;
      break;

    default:
      closed = false;
  }

  return Object.freeze({
    entityId: value.id,
    closed,
    construction: value.construction,

    intendedProfileCandidate:
      closed &&
      !value.construction &&
      value.status === SKETCH_ENTITY_STATUS.DEFINED,

    topologyVerified: false,
    selfIntersectionVerified: false,
    manufacturingVerified: false,
    exactGeometryVerified: false,
  });
}

/* ==========================================================================
 * 50. Sketch execution restrictions
 * ========================================================================== */

export const SKETCH_RESTRICTED_CAPABILITIES = Object.freeze([
  ...new Set([
    ...BASIC_TOOLS_RESTRICTED_CAPABILITIES,
    "commandExecution",
    "sketchPrimitiveExecution",
    "previewGeometryExecution",
    "constraintSolving",
    "geometryImport",
  ]),
]);

export function isSketchExecutionEnabled() {
  return false;
}

export function isSketchPrimitiveExecutionEnabled(type) {
  if (!isKnownSketchEntityType(type)) {
    return false;
  }

  return false;
}

export function inspectSketchRestrictions() {
  const checks = [];

  for (const capability of SKETCH_RESTRICTED_CAPABILITIES) {
    const declared = hasOwn(BASIC_TOOLS_FEATURES, capability);

    checks.push(
      Object.freeze({
        capability,

        declared,

        configuredValue: declared ? BASIC_TOOLS_FEATURES[capability] : null,

        status: !declared
          ? "unverified"
          : BASIC_TOOLS_FEATURES[capability] === false
            ? "passed"
            : "failed",
      }),
    );
  }

  const failed = checks.filter((check) => check.status === "failed").length;

  const unverified = checks.filter(
    (check) => check.status === "unverified",
  ).length;

  const localExecutionDisabled =
    SKETCH_EXECUTION_ENABLED === false &&
    COMMAND_VALIDATION_EXECUTION_ENABLED === false;

  return Object.freeze({
    valid: localExecutionDisabled && failed === 0 && unverified === 0,

    localExecutionDisabled,

    status:
      !localExecutionDisabled || failed > 0
        ? "failed"
        : unverified > 0
          ? "unverified"
          : "passed",

    checks: Object.freeze(checks),

    executionEnabled: false,
    geometryGenerationEnabled: false,
    constraintSolverEnabled: false,
    exactCadEnabled: false,
    projectPersistenceEnabled: false,
    backendIntegrationEnabled: false,

    applicationWideRestrictionsVerified: false,
  });
}

/* ==========================================================================
 * 51. Compatibility diagnostic helpers
 * ========================================================================== */

function createDiagnosticCheck(id, status, message) {
  return Object.freeze({
    id,
    status,
    passed: status === "passed",
    message,
  });
}

function createDiagnosticReport(checks, diagnosticType) {
  const passed = checks.filter((check) => check.status === "passed").length;

  const failed = checks.filter((check) => check.status === "failed").length;

  const unverified = checks.filter(
    (check) => check.status === "unverified",
  ).length;

  return Object.freeze({
    version: SKETCH_TYPES_VERSION,
    phase: SKETCH_TYPES_PHASE,
    diagnosticType,

    status: failed > 0 ? "failed" : unverified > 0 ? "unverified" : "passed",

    passed: checks.length > 0 && passed === checks.length,

    summary: Object.freeze({
      total: checks.length,
      passed,
      failed,
      unverified,
    }),

    checks: Object.freeze([...checks]),

    executionEnabled: false,
    integrationVerified: false,

    phase4TechnicalAcceptance: "pending",
    phase51TechnicalAcceptance: "pending",
    deferredPhase3Steps: 5,
  });
}

/* ==========================================================================
 * 52. Coordinate compatibility diagnostics
 * ========================================================================== */

function crossProduct(first, second) {
  return [
    first[1] * second[2] - first[2] * second[1],

    first[2] * second[0] - first[0] * second[2],

    first[0] * second[1] - first[1] * second[0],
  ];
}

function dotProduct(first, second) {
  return first[0] * second[0] + first[1] * second[1] + first[2] * second[2];
}

function nearlyEqual(first, second) {
  return Math.abs(first - second) <= SKETCH_TYPE_LIMITS.linearTolerance;
}

function validateCanonicalPlaneBasis(plane) {
  const vectors = [plane.u, plane.v, plane.normal];

  if (
    !vectors.every(
      (vector) =>
        Array.isArray(vector) &&
        vector.length === 3 &&
        vector.every(isFiniteNumber),
    )
  ) {
    return false;
  }

  const unitLength = vectors.every((vector) =>
    nearlyEqual(dotProduct(vector, vector), 1),
  );

  const orthogonal =
    nearlyEqual(dotProduct(plane.u, plane.v), 0) &&
    nearlyEqual(dotProduct(plane.u, plane.normal), 0) &&
    nearlyEqual(dotProduct(plane.v, plane.normal), 0);

  const cross = crossProduct(plane.u, plane.v);

  const rightHanded = cross.every((value, index) =>
    nearlyEqual(value, plane.normal[index]),
  );

  return unitLength && orthogonal && rightHanded;
}

export function inspectSketchCoordinateCompatibility() {
  const checks = [];

  const coordinateChecks = [
    [
      "coordinates.handedness",
      SKETCH_COORDINATE_CONTRACT.handedness === "right",
    ],

    ["coordinates.up-axis", SKETCH_COORDINATE_CONTRACT.upAxis === "Y"],

    ["coordinates.length-unit", SKETCH_COORDINATE_CONTRACT.lengthUnit === "mm"],

    ["coordinates.angle-unit", SKETCH_COORDINATE_CONTRACT.angleUnit === "rad"],

    [
      "coordinates.default-plane",
      SKETCH_COORDINATE_CONTRACT.defaultPlane === "XZ",
    ],
  ];

  for (const [id, passed] of coordinateChecks) {
    checks.push(
      createDiagnosticCheck(
        id,
        passed ? "passed" : "failed",
        "Canonical coordinate contract.",
      ),
    );
  }

  for (const type of SKETCH_CONSTRUCTION_PLANES) {
    const definition = getSketchPlaneDefinition(type);

    const passed = validateCanonicalPlaneBasis(definition);

    checks.push(
      createDiagnosticCheck(
        `coordinates.plane.${type}`,
        passed ? "passed" : "failed",
        "Construction-plane basis must be orthonormal and right-handed.",
      ),
    );
  }

  return createDiagnosticReport(checks, "sketch-coordinate-compatibility");
}

/* ==========================================================================
 * 53. Upstream dependency inspection
 *
 * Configuration and serialization contracts are directly reused.
 * Unconfirmed utility and command mappings remain unverified.
 * ========================================================================== */

export function inspectSketchTypesDependencies() {
  const checks = [];

  checks.push(
    createDiagnosticCheck(
      "dependencies.configuration",
      typeof BASIC_TOOLS_CONFIG_VERSION === "string" ? "passed" : "failed",
      "Basic tools configuration version.",
    ),
  );

  checks.push(
    createDiagnosticCheck(
      "dependencies.serialization",
      typeof inspectCommandValidationData === "function" ? "passed" : "failed",
      "Phase 5.1 serialization validation contract.",
    ),
  );

  const configuredPrimitives = Object.keys(PRIMITIVE_CONFIG);

  const primitiveCompatibility = SKETCH_ENTITY_TYPES.every((type) =>
    configuredPrimitives.includes(type),
  );

  checks.push(
    createDiagnosticCheck(
      "dependencies.primitives",
      primitiveCompatibility ? "passed" : "failed",
      "Sketch entity types match configured primitives.",
    ),
  );

  const configuredConstraints = BASIC_TOOLS_CONSTRAINT_CONFIG.supportedTypes;

  const constraintCompatibility =
    Array.isArray(configuredConstraints) &&
    configuredConstraints.length ===
      Object.values(SKETCH_CONSTRAINT_TYPE).length &&
    Object.values(SKETCH_CONSTRAINT_TYPE).every((type) =>
      configuredConstraints.includes(type),
    );

  checks.push(
    createDiagnosticCheck(
      "dependencies.constraints",
      constraintCompatibility ? "passed" : "failed",
      "Constraint identifiers match centralized configuration.",
    ),
  );

  const namespaces = [
    ["constants", basicToolsConstants],

    ["utilities", basicToolsUtils],

    ["command-types", commandTypes],

    ["command-registry", commandRegistryModule],
  ];

  for (const [name, namespace] of namespaces) {
    checks.push(
      createDiagnosticCheck(
        `dependencies.${name}`,

        Object.keys(namespace).length > 0 ? "unverified" : "failed",

        "Module is imported; semantic compatibility requires actual source verification.",
      ),
    );
  }

  return createDiagnosticReport(checks, "sketch-dependency-compatibility");
}

/* ==========================================================================
 * 54. Complete sketch compatibility diagnostics
 * ========================================================================== */

export function runSketchTypesDiagnostics() {
  const coordinateReport = inspectSketchCoordinateCompatibility();

  const dependencyReport = inspectSketchTypesDependencies();

  const restrictions = inspectSketchRestrictions();

  const checks = [
    ...coordinateReport.checks,
    ...dependencyReport.checks,

    createDiagnosticCheck(
      "restrictions.execution",
      restrictions.localExecutionDisabled ? "passed" : "failed",
      "Local sketch and command execution restrictions.",
    ),

    createDiagnosticCheck(
      "restrictions.configuration",
      restrictions.status,
      "Configured restricted capabilities.",
    ),

    createDiagnosticCheck(
      "integration.workspace",
      "unverified",
      "Live workspace integration is not implemented.",
    ),

    createDiagnosticCheck(
      "integration.primitive-engine",
      "unverified",
      "Primitive mathematical execution is deferred.",
    ),

    createDiagnosticCheck(
      "integration.constraint-semantics",
      "unverified",
      "Constraint applicability and solving are not verified.",
    ),

    createDiagnosticCheck(
      "integration.preview-rendering",
      "unverified",
      "Actual preview rendering remains unverified.",
    ),

    createDiagnosticCheck(
      "integration.phase4",
      "unverified",
      "Phase 4 technical acceptance remains pending.",
    ),

    createDiagnosticCheck(
      "integration.phase51",
      "unverified",
      "Phase 5.1 technical acceptance remains pending.",
    ),
  ];

  return createDiagnosticReport(checks, "sketch-types-compatibility");
}

/* ==========================================================================
 * 55. Isolated fixture factories
 * ========================================================================== */

function createEntityFixture(type, overrides = EMPTY_OBJECT) {
  return {
    id: `entity-${type}-001`,
    sketchId: "sketch-fixture-001",
    planeId: "plane-xz",
    type,

    parameters: cloneSerializable(getSketchPrimitiveDefaults(type)),

    ...overrides,
  };
}

function createLineFixture(overrides = EMPTY_OBJECT) {
  return createSketchLine(
    createEntityFixture(SKETCH_ENTITY_TYPE.LINE, overrides),
  );
}

function createDocumentFixture(overrides = EMPTY_OBJECT) {
  return createSketchDocument({
    id: "sketch-fixture-001",

    plane: createSketchConstructionPlane({
      id: "plane-xz",
      type: "XZ",
    }),

    entities: [createLineFixture()],

    ...overrides,
  });
}

function containsIssue(report, code) {
  return (
    Array.isArray(report?.issues) &&
    report.issues.some((item) => item.code === code)
  );
}

/* ==========================================================================
 * 56. Isolated self-check runner
 *
 * No test files, live store or CAD kernel required.
 * ========================================================================== */

export function runSketchTypesSelfChecks() {
  const checks = [];

  function check(id, callback) {
    try {
      const passed = callback() === true;

      checks.push(
        createDiagnosticCheck(
          id,
          passed ? "passed" : "failed",

          passed
            ? "Isolated sketch contract check passed."
            : "Isolated sketch contract check failed.",
        ),
      );
    } catch (error) {
      checks.push(
        createDiagnosticCheck(
          id,
          "failed",

          error instanceof Error
            ? error.message
            : "Unexpected sketch contract error.",
        ),
      );
    }
  }

  /* ------------------------------------------------------------------------
   * Entity catalog
   * ------------------------------------------------------------------------ */

  check("catalog.six-primitives", () => SKETCH_ENTITY_TYPES.length === 6);

  check(
    "catalog.unique-types",
    () => new Set(SKETCH_ENTITY_TYPES).size === SKETCH_ENTITY_TYPES.length,
  );

  check(
    "catalog.immutable",
    () =>
      Object.isFrozen(SKETCH_ENTITY_DEFINITIONS) &&
      Object.isFrozen(SKETCH_ENTITY_DEFINITIONS.line),
  );

  check("catalog.trim-not-primitive", () => !isKnownSketchEntityType("trim"));

  check(
    "catalog.offset-not-primitive",
    () => !isKnownSketchEntityType("offset"),
  );

  /* ------------------------------------------------------------------------
   * Identifiers
   * ------------------------------------------------------------------------ */

  check("identifier.valid", () => isSketchIdentifier("sketch-001"));

  check("identifier.empty-rejected", () => !isSketchIdentifier(""));

  check(
    "identifier.reserved-rejected",
    () => !isSketchIdentifier("constructor"),
  );

  /* ------------------------------------------------------------------------
   * Serializable data
   * ------------------------------------------------------------------------ */

  check(
    "serialization.valid",
    () =>
      validateSketchSerializableData({
        point: [0, 10],
      }).valid,
  );

  check(
    "serialization.nan-rejected",
    () =>
      !validateSketchSerializableData({
        point: [NaN, 10],
      }).valid,
  );

  check(
    "serialization.infinity-rejected",
    () =>
      !validateSketchSerializableData({
        point: [Infinity, 10],
      }).valid,
  );

  check(
    "serialization.function-rejected",
    () =>
      !validateSketchSerializableData({
        callback: () => true,
      }).valid,
  );

  check(
    "serialization.native-instance-rejected",
    () => !validateSketchSerializableData(new Date()).valid,
  );

  check("serialization.circular-rejected", () => {
    const fixture = {};

    fixture.self = fixture;

    return !validateSketchSerializableData(fixture).valid;
  });

  /* ------------------------------------------------------------------------
   * Points
   * ------------------------------------------------------------------------ */

  check("point.valid-local", () => validateSketchPoint([10, 20]).valid);

  check(
    "point.invalid-local-dimension",
    () => !validateSketchPoint([10, 20, 30]).valid,
  );

  check(
    "point.valid-world",
    () => validateSketchWorldPoint([10, 20, 30]).valid,
  );

  check(
    "point.coordinate-limit",
    () =>
      !validateSketchPoint([
        SKETCH_TYPE_LIMITS.maximumCoordinateMagnitude + 1,
        0,
      ]).valid,
  );

  check("point.immutable-factory", () =>
    Object.isFrozen(createSketchPoint(1, 2)),
  );

  /* ------------------------------------------------------------------------
   * Construction planes
   * ------------------------------------------------------------------------ */

  for (const plane of SKETCH_CONSTRUCTION_PLANES) {
    check(
      `plane.${plane}.valid`,
      () =>
        validateSketchConstructionPlane(
          createSketchConstructionPlane({
            type: plane,
          }),
        ).valid,
    );

    check(`plane.${plane}.right-handed`, () =>
      validateCanonicalPlaneBasis(getSketchPlaneDefinition(plane)),
    );
  }

  check(
    "plane.default-xz",
    () => createSketchConstructionPlane().type === "XZ",
  );

  check(
    "plane.unknown-rejected",
    () =>
      !tryCreateSketchConstructionPlane({
        type: "CUSTOM",
      }).ok,
  );

  check(
    "plane.modified-basis-rejected",
    () =>
      !validateSketchConstructionPlane({
        ...createSketchConstructionPlane(),

        normal: [0, -1, 0],
      }).valid,
  );

  /* ------------------------------------------------------------------------
   * All primitive defaults
   * ------------------------------------------------------------------------ */

  for (const type of SKETCH_ENTITY_TYPES) {
    check(
      `primitive.${type}.defaults`,
      () =>
        validateSketchPrimitiveParameters(
          type,
          getSketchPrimitiveDefaults(type),
        ).valid,
    );

    check(
      `primitive.${type}.factory`,
      () => tryCreateSketchEntity(createEntityFixture(type)).ok,
    );
  }

  /* ------------------------------------------------------------------------
   * Line
   * ------------------------------------------------------------------------ */

  check(
    "line.zero-length-rejected",
    () =>
      !validateSketchPrimitiveParameters("line", {
        start: [0, 0],
        end: [0, 0],
      }).valid,
  );

  check(
    "line.missing-end-rejected",
    () =>
      !validateSketchPrimitiveParameters("line", {
        start: [0, 0],
      }).valid,
  );

  check(
    "line.unknown-parameter-rejected",
    () =>
      !validateSketchPrimitiveParameters("line", {
        start: [0, 0],
        end: [10, 0],
        execute: true,
      }).valid,
  );

  /* ------------------------------------------------------------------------
   * Polyline
   * ------------------------------------------------------------------------ */

  check(
    "polyline.valid-closed",
    () =>
      validateSketchPrimitiveParameters("polyline", {
        points: [
          [0, 0],
          [10, 0],
          [10, 10],
        ],

        closed: true,
      }).valid,
  );

  check(
    "polyline.closed-two-points-rejected",
    () =>
      !validateSketchPrimitiveParameters("polyline", {
        points: [
          [0, 0],
          [10, 0],
        ],

        closed: true,
      }).valid,
  );

  check(
    "polyline.duplicate-point-rejected",
    () =>
      !validateSketchPrimitiveParameters("polyline", {
        points: [
          [0, 0],
          [10, 0],
          [0, 0],
        ],

        closed: false,
      }).valid,
  );

  /* ------------------------------------------------------------------------
   * Circle
   * ------------------------------------------------------------------------ */

  check(
    "circle.zero-radius-rejected",
    () =>
      !validateSketchPrimitiveParameters("circle", {
        center: [0, 0],
        radius: 0,
      }).valid,
  );

  check(
    "circle.negative-radius-rejected",
    () =>
      !validateSketchPrimitiveParameters("circle", {
        center: [0, 0],
        radius: -5,
      }).valid,
  );

  /* ------------------------------------------------------------------------
   * Arc
   * ------------------------------------------------------------------------ */

  check(
    "arc.clockwise-valid",
    () =>
      validateSketchPrimitiveParameters("arc", {
        center: [0, 0],
        radius: 5,
        startAngle: 0,
        sweepAngle: Math.PI / 2,
        direction: "clockwise",
      }).valid,
  );

  check(
    "arc.zero-sweep-rejected",
    () =>
      !validateSketchPrimitiveParameters("arc", {
        ...SKETCH_PRIMITIVE_DEFAULTS.arc,
        sweepAngle: 0,
      }).valid,
  );

  check(
    "arc.full-circle-rejected",
    () =>
      !validateSketchPrimitiveParameters("arc", {
        ...SKETCH_PRIMITIVE_DEFAULTS.arc,
        sweepAngle: FULL_CIRCLE,
      }).valid,
  );

  check(
    "arc.invalid-direction-rejected",
    () =>
      !validateSketchPrimitiveParameters("arc", {
        ...SKETCH_PRIMITIVE_DEFAULTS.arc,
        direction: "unknown",
      }).valid,
  );

  /* ------------------------------------------------------------------------
   * Ellipse
   * ------------------------------------------------------------------------ */

  check(
    "ellipse.invalid-radius-order",
    () =>
      !validateSketchPrimitiveParameters("ellipse", {
        center: [0, 0],
        majorRadius: 3,
        minorRadius: 5,
        rotation: 0,
      }).valid,
  );

  check(
    "ellipse.equal-radii-allowed",
    () =>
      validateSketchPrimitiveParameters("ellipse", {
        center: [0, 0],
        majorRadius: 5,
        minorRadius: 5,
        rotation: 0,
      }).valid,
  );

  /* ------------------------------------------------------------------------
   * Spline
   * ------------------------------------------------------------------------ */

  check(
    "spline.insufficient-control-points",
    () =>
      !validateSketchPrimitiveParameters("spline", {
        ...SKETCH_PRIMITIVE_DEFAULTS.spline,

        points: [
          [0, 0],
          [10, 10],
        ],

        degree: 3,
      }).valid,
  );

  check(
    "spline.invalid-degree",
    () =>
      !validateSketchPrimitiveParameters("spline", {
        ...SKETCH_PRIMITIVE_DEFAULTS.spline,
        degree: 100,
      }).valid,
  );

  check(
    "spline.invalid-tension",
    () =>
      !validateSketchPrimitiveParameters("spline", {
        ...SKETCH_PRIMITIVE_DEFAULTS.spline,
        tension: 2,
      }).valid,
  );

  /* ------------------------------------------------------------------------
   * Metadata
   * ------------------------------------------------------------------------ */

  check(
    "metadata.defaults",
    () => validateSketchMetadata(createSketchMetadata()).valid,
  );

  check(
    "metadata.invalid-timestamp",
    () =>
      !tryCreate(createSketchMetadata, {
        createdAt: "yesterday",
      }).ok,
  );

  check(
    "metadata.timestamp-order",
    () =>
      !tryCreate(createSketchMetadata, {
        createdAt: "2026-12-17T10:00:00.000Z",

        updatedAt: "2026-12-16T10:00:00.000Z",
      }).ok,
  );

  /* ------------------------------------------------------------------------
   * Entity contracts
   * ------------------------------------------------------------------------ */

  check("entity.immutable", () => {
    const entity = createLineFixture();

    return (
      Object.isFrozen(entity) &&
      Object.isFrozen(entity.parameters) &&
      Object.isFrozen(entity.parameters.start)
    );
  });

  check("entity.source-not-mutated", () => {
    const input = createEntityFixture("line");

    const before = JSON.stringify(input);

    createSketchEntity(input);

    return JSON.stringify(input) === before && !Object.isFrozen(input);
  });

  check(
    "entity.execution-rejected",
    () =>
      !validateSketchEntity({
        ...createLineFixture(),
        executionEnabled: true,
      }).valid,
  );

  check(
    "entity.invalid-revision",
    () =>
      !validateSketchEntity({
        ...createLineFixture(),
        revision: -1,
      }).valid,
  );

  check(
    "entity.invalid-version",
    () =>
      !validateSketchEntity({
        ...createLineFixture(),
        contractVersion: 999,
      }).valid,
  );

  /* ------------------------------------------------------------------------
   * References
   * ------------------------------------------------------------------------ */

  check("reference.line-start", () => {
    const entity = createLineFixture();

    const reference = createSketchReference({
      entityId: entity.id,
      type: "point",
      role: "start",
    });

    return validateSketchEntityReference(reference, entity).valid;
  });

  check("reference.line-center-rejected", () => {
    const entity = createLineFixture();

    const reference = createSketchReference({
      entityId: entity.id,
      type: "point",
      role: "center",
    });

    return !validateSketchEntityReference(reference, entity).valid;
  });

  check(
    "reference.invalid-point-index",
    () =>
      !tryCreate(createSketchReference, {
        entityId: "entity-001",
        type: "point",
        role: "vertex",
        index: -1,
      }).ok,
  );

  /* ------------------------------------------------------------------------
   * Constraints
   * ------------------------------------------------------------------------ */

  check(
    "constraint.radius-valid",
    () =>
      tryCreateSketchConstraint({
        id: "constraint-001",
        sketchId: "sketch-fixture-001",
        type: "radius",

        references: [
          createSketchReference({
            entityId: "circle-001",
          }),
        ],

        value: 5,
      }).ok,
  );

  check(
    "constraint.solver-rejected",
    () =>
      !tryCreateSketchConstraint({
        id: "constraint-001",
        sketchId: "sketch-fixture-001",
        type: "fixed",

        references: [
          createSketchReference({
            entityId: "entity-001",
          }),
        ],

        solverEnabled: true,
      }).ok,
  );

  check("constraint.duplicate-reference", () => {
    const reference = createSketchReference({
      entityId: "entity-001",
      type: "point",
      role: "start",
    });

    return !tryCreateSketchConstraint({
      id: "constraint-001",
      sketchId: "sketch-fixture-001",
      type: "coincident",

      references: [reference, reference],
    }).ok;
  });

  /* ------------------------------------------------------------------------
   * Dimensions
   * ------------------------------------------------------------------------ */

  check(
    "dimension.radius-valid",
    () =>
      tryCreateSketchDimension({
        id: "dimension-001",
        entityId: "circle-001",
        type: "radius",
        value: 5,
      }).ok,
  );

  check(
    "dimension.angle-unit-rejected",
    () =>
      !tryCreateSketchDimension({
        id: "dimension-001",
        entityId: "arc-001",
        type: "angle",
        value: 1,
        unit: "degrees",
      }).ok,
  );

  /* ------------------------------------------------------------------------
   * Preview descriptors
   * ------------------------------------------------------------------------ */

  check(
    "preview.empty-valid",
    () =>
      tryCreateSketchPreviewDescriptor({
        id: "preview-001",
        entityId: "entity-line-001",
        entityRevision: 0,
        planeId: "plane-xz",
      }).ok,
  );

  check(
    "preview.defined-line",
    () =>
      tryCreateSketchPreviewDescriptor({
        id: "preview-001",
        entityId: "entity-line-001",
        entityRevision: 0,
        planeId: "plane-xz",
        status: "defined",

        points: [
          [0, 0],
          [10, 0],
        ],
      }).ok,
  );

  check(
    "preview.execution-rejected",
    () =>
      !tryCreateSketchPreviewDescriptor({
        id: "preview-001",
        entityId: "entity-line-001",
        entityRevision: 0,
        planeId: "plane-xz",
        executionEnabled: true,
      }).ok,
  );

  check("preview.stale-revision", () => {
    const entity = createLineFixture();

    const preview = createSketchPreviewDescriptor({
      id: "preview-001",
      entityId: entity.id,
      entityRevision: 1,
      planeId: entity.planeId,
    });

    return containsIssue(
      validateSketchPreviewCompatibility(preview, entity),

      SKETCH_VALIDATION_CODE.INVALID_REVISION,
    );
  });

  /* ------------------------------------------------------------------------
   * Sketch documents
   * ------------------------------------------------------------------------ */

  check(
    "document.valid",
    () => validateSketchDocument(createDocumentFixture()).valid,
  );

  check("document.immutable", () => {
    const document = createDocumentFixture();

    return (
      Object.isFrozen(document) &&
      Object.isFrozen(document.entities) &&
      Object.isFrozen(document.entities[0])
    );
  });

  check("document.duplicate-entity", () => {
    const entity = createLineFixture();

    return !tryCreateSketchDocument({
      id: "sketch-fixture-001",

      entities: [entity, entity],
    }).ok;
  });

  check(
    "document.plane-mismatch",
    () =>
      !tryCreateSketchDocument({
        id: "sketch-fixture-001",

        entities: [
          createLineFixture({
            planeId: "plane-xy",
          }),
        ],
      }).ok,
  );

  check(
    "document.missing-entity-reference",
    () =>
      !tryCreateSketchDocument({
        id: "sketch-fixture-001",

        constraints: [
          createSketchConstraint({
            id: "constraint-001",
            sketchId: "sketch-fixture-001",
            type: "fixed",

            references: [
              createSketchReference({
                entityId: "missing-entity",
              }),
            ],
          }),
        ],
      }).ok,
  );

  check(
    "document.persistence-rejected",
    () =>
      !validateSketchDocument({
        ...createDocumentFixture(),
        persistenceEnabled: true,
      }).valid,
  );

  /* ------------------------------------------------------------------------
   * Accessors and restrictions
   * ------------------------------------------------------------------------ */

  check(
    "accessor.entity-by-id",
    () =>
      getSketchEntityById(createDocumentFixture(), "entity-line-001")?.type ===
      "line",
  );

  check(
    "accessor.unknown-entity",
    () => getSketchEntityById(createDocumentFixture(), "missing") === null,
  );

  check("profile.circle-intent", () => {
    const entity = createSketchCircle(createEntityFixture("circle"));

    const profile = getSketchEntityProfileIntent(entity);

    return (
      profile.closed === true &&
      profile.intendedProfileCandidate === true &&
      profile.topologyVerified === false
    );
  });

  check("profile.construction-excluded", () => {
    const entity = createSketchCircle(
      createEntityFixture("circle", {
        construction: true,
      }),
    );

    return (
      getSketchEntityProfileIntent(entity).intendedProfileCandidate === false
    );
  });

  check(
    "restrictions.execution-disabled",
    () =>
      isSketchExecutionEnabled() === false &&
      SKETCH_ENTITY_TYPES.every(
        (type) => isSketchPrimitiveExecutionEnabled(type) === false,
      ),
  );

  check(
    "restrictions.command-execution-disabled",
    () => COMMAND_VALIDATION_EXECUTION_ENABLED === false,
  );

  return createDiagnosticReport(checks, "isolated-sketch-types-self-checks");
}

/* ==========================================================================
 * 57. Diagnostic report utilities
 * ========================================================================== */

export function filterSketchDiagnosticChecks(report, status) {
  if (!Array.isArray(report?.checks)) {
    return EMPTY_ARRAY;
  }

  return Object.freeze(
    report.checks.filter(
      (check) =>
        status === null ||
        status === undefined ||
        check.status === status,
    ),
  );
}

export function serializeSketchDiagnosticReport(report, pretty = true) {
  const validation = validateSketchSerializableData(report);

  if (!validation.valid) {
    return null;
  }

  try {
    return JSON.stringify(report, null, pretty ? 2 : 0);
  } catch {
    return null;
  }
}

export function printSketchTypesReport(report, logger = console) {
  if (!report || typeof logger?.log !== "function") {
    return false;
  }

  logger.log("JewelCAD Studio — Sketch Types");

  logger.log("Version:", SKETCH_TYPES_VERSION);

  logger.log("Phase:", SKETCH_TYPES_PHASE);

  logger.log("Status:", report.status);

  logger.log(
    "Summary:",
    report.summary ?? {
      valid: report.valid,
      issueCount: report.issueCount,
    },
  );

  if (typeof logger.table === "function") {
    logger.table(report.checks ?? report.issues ?? EMPTY_ARRAY);
  }

  return true;
}

/* ==========================================================================
 * 58. Centralized sketch types service
 * ========================================================================== */

export const sketchTypesService = Object.freeze({
  version: SKETCH_TYPES_VERSION,

  phase: SKETCH_TYPES_PHASE,

  contractVersion: SKETCH_CONTRACT_VERSION,

  metadata: SKETCH_TYPES_METADATA,

  limits: SKETCH_TYPE_LIMITS,

  coordinates: SKETCH_COORDINATE_CONTRACT,

  entityTypes: SKETCH_ENTITY_TYPE,

  entityDefinitions: SKETCH_ENTITY_DEFINITIONS,

  entityStatuses: SKETCH_ENTITY_STATUS,

  documentStatuses: SKETCH_DOCUMENT_STATUS,

  operationTypes: SKETCH_OPERATION_TYPE,

  pointRoles: SKETCH_POINT_ROLE,

  constructionPlanes: SKETCH_CONSTRUCTION_PLANE,

  planeDefinitions: SKETCH_PLANE_DEFINITIONS,

  primitiveDefaults: SKETCH_PRIMITIVE_DEFAULTS,

  arcDirections: SKETCH_ARC_DIRECTION,

  splineRepresentations: SKETCH_SPLINE_REPRESENTATION,

  splineBases: SKETCH_SPLINE_BASIS,

  constraintTypes: SKETCH_CONSTRAINT_TYPE,

  constraintDefinitions: SKETCH_CONSTRAINT_DEFINITIONS,

  dimensionTypes: SKETCH_DIMENSION_TYPE,

  referenceTypes: SKETCH_REFERENCE_TYPE,

  previewTypes: SKETCH_PREVIEW_TYPE,

  previewStatuses: SKETCH_PREVIEW_STATUS,

  validationCodes: SKETCH_VALIDATION_CODE,

  restrictedCapabilities: SKETCH_RESTRICTED_CAPABILITIES,

  executionEnabled: false,

  isIdentifier: isSketchIdentifier,

  isKnownEntityType: isKnownSketchEntityType,

  isKnownPlane: isKnownSketchConstructionPlane,

  getEntityDefinition: getSketchEntityDefinition,

  getEntityDefinitions: getSketchEntityDefinitions,

  getPlaneDefinition: getSketchPlaneDefinition,

  getPrimitiveDefaults: getSketchPrimitiveDefaults,

  getConstraintDefinition: getSketchConstraintDefinition,

  validateSerializable: validateSketchSerializableData,

  validatePoint: validateSketchPoint,

  validateWorldPoint: validateSketchWorldPoint,

  validatePlane: validateSketchConstructionPlane,

  validateParameters: validateSketchPrimitiveParameters,

  validateMetadata: validateSketchMetadata,

  validateEntity: validateSketchEntity,

  validateReference: validateSketchReference,

  validateEntityReference: validateSketchEntityReference,

  validateConstraint: validateSketchConstraint,

  validateDimension: validateSketchDimension,

  validatePreview: validateSketchPreviewDescriptor,

  validatePreviewCompatibility: validateSketchPreviewCompatibility,

  validateDocument: validateSketchDocument,

  createPoint: createSketchPoint,

  createWorldPoint: createSketchWorldPoint,

  createPlane: createSketchConstructionPlane,

  tryCreatePlane: tryCreateSketchConstructionPlane,

  createMetadata: createSketchMetadata,

  createEntity: createSketchEntity,

  tryCreateEntity: tryCreateSketchEntity,

  createLine: createSketchLine,

  createPolyline: createSketchPolyline,

  createCircle: createSketchCircle,

  createArc: createSketchArc,

  createEllipse: createSketchEllipse,

  createSpline: createSketchSpline,

  tryCreateLine: tryCreateSketchLine,

  tryCreatePolyline: tryCreateSketchPolyline,

  tryCreateCircle: tryCreateSketchCircle,

  tryCreateArc: tryCreateSketchArc,

  tryCreateEllipse: tryCreateSketchEllipse,

  tryCreateSpline: tryCreateSketchSpline,

  createReference: createSketchReference,

  createConstraint: createSketchConstraint,

  tryCreateConstraint: tryCreateSketchConstraint,

  createDimension: createSketchDimension,

  tryCreateDimension: tryCreateSketchDimension,

  createPreview: createSketchPreviewDescriptor,

  tryCreatePreview: tryCreateSketchPreviewDescriptor,

  createDocument: createSketchDocument,

  tryCreateDocument: tryCreateSketchDocument,

  getEntityById: getSketchEntityById,

  getEntitiesByType: getSketchEntitiesByType,

  getEntityParameters: getSketchEntityParameters,

  getProfileIntent: getSketchEntityProfileIntent,

  isExecutionEnabled: isSketchExecutionEnabled,

  isPrimitiveExecutionEnabled: isSketchPrimitiveExecutionEnabled,

  inspectRestrictions: inspectSketchRestrictions,

  inspectCoordinates: inspectSketchCoordinateCompatibility,

  inspectDependencies: inspectSketchTypesDependencies,

  runDiagnostics: runSketchTypesDiagnostics,

  runSelfChecks: runSketchTypesSelfChecks,

  filterDiagnosticChecks: filterSketchDiagnosticChecks,

  serializeReport: serializeSketchDiagnosticReport,

  printReport: printSketchTypesReport,
});

export default sketchTypesService;

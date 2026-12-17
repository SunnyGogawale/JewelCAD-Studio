import {
  BASIC_TOOLS_DEFAULT_CONFIG,
  BASIC_TOOLS_COORDINATES,
  BASIC_TOOLS_RESTRICTED_CAPABILITIES,
} from "../config/basicToolsConfig.js";

import { BASIC_SNAP_MODE as SNAP_MODE } from "../constants/basicToolsConstants.js";

import {
  validateBasicSerializablePayload as validateSerializablePayload,
  validateBasicResourceBudget as validateResourceBudget,
} from "../utils/basicToolsUtils.js";

import {
  validateSketchEntity,
  validateSketchConstructionPlane,
} from "../sketch/sketchTypes.js";

import * as snapConfigModule from "./snapConfig.js";
import * as snapUtilsModule from "./snapUtils.js";

// ============================================================
// 1. ENGINE METADATA
// ============================================================

export const SNAP_ENGINE_VERSION = "1.0.0";
export const SNAP_ENGINE_PHASE = "5.5.3";
export const SNAP_ENGINE_CONTRACT_VERSION = 1;

export const SNAP_ENGINE_MODE = "preview-only";

export const SNAP_ENGINE_EXECUTION_ENABLED = false;
export const SNAP_ENGINE_APPLICATION_ENABLED = false;
export const SNAP_ENGINE_AUTO_SELECTION_ENABLED = false;

export const SNAP_ENGINE_STATUS = Object.freeze({
  READY: "ready",
  EMPTY: "empty",
  INVALID: "invalid",
  BLOCKED: "blocked",
  CANCELLED: "cancelled",
  TIMED_OUT: "timed-out",
});

export const SNAP_ENGINE_PROVIDER = Object.freeze({
  GRID: "grid-provider",
  ENDPOINT: "endpoint-provider",
  MIDPOINT: "midpoint-provider",
  CENTER: "center-provider",
  INTERSECTION: "intersection-provider",
  NEAREST: "nearest-provider",
  PERPENDICULAR: "perpendicular-provider",
  ANGLE: "angle-provider",
  TANGENT: "tangent-provider",
});

export const SNAP_ENGINE_SUPPORTED_MODES = Object.freeze([
  SNAP_MODE.GRID,
  SNAP_MODE.ENDPOINT,
  SNAP_MODE.MIDPOINT,
  SNAP_MODE.CENTER,
  SNAP_MODE.INTERSECTION,
  SNAP_MODE.NEAREST,
  SNAP_MODE.PERPENDICULAR,
]);

export const SNAP_ENGINE_BLOCKED_MODES = Object.freeze([
  SNAP_MODE.ANGLE,
  SNAP_MODE.TANGENT,
]);

export const SNAP_ENGINE_COORDINATES = Object.freeze({
  handedness: "right",
  upAxis: "Y",
  lengthUnit: "mm",
  angleUnit: "rad",
  coordinateSpace: "world",
  localSpace: "construction-plane",
});

const config = BASIC_TOOLS_DEFAULT_CONFIG;

export const SNAP_ENGINE_LIMITS = Object.freeze({
  maximumReferences: Math.min(config.snapping.maximumCandidates, 1000),
  maximumCandidates: Math.min(config.snapping.maximumCandidates, 1000),
  maximumSegments: 2000,
  maximumIntersectionPairs: 10000,
  maximumDuplicateComparisons: 500000,
  maximumOperations: 600000,
  maximumCoordinate: config.numeric.maximumCoordinateMagnitude,
  maximumPayloadBytes: config.commands.maximumPayloadBytes,
  maximumIssues: 250,
  maximumDurationMs: config.commands.executionTimeoutMs,
  minimumWorldTolerance: config.snapping.minimumWorldTolerance,
  maximumWorldTolerance: config.snapping.maximumWorldTolerance,
  minimumPixelTolerance: config.snapping.minimumPixelTolerance,
  maximumPixelTolerance: config.snapping.maximumPixelTolerance,
  pointTolerance: config.tolerances.pointEquality,
  intersectionTolerance: config.tolerances.intersection,
  minimumSegmentLength: config.tolerances.minimumSegmentLength,
});

export const SNAP_ENGINE_PRIORITY = Object.freeze([
  SNAP_MODE.ENDPOINT,
  SNAP_MODE.INTERSECTION,
  SNAP_MODE.MIDPOINT,
  SNAP_MODE.CENTER,
  SNAP_MODE.PERPENDICULAR,
  SNAP_MODE.NEAREST,
  SNAP_MODE.GRID,
]);

export const SNAP_ENGINE_PROVIDER_CONTRACTS = Object.freeze(
  Object.fromEntries(
    Object.entries(SNAP_ENGINE_PROVIDER).map(([key, id]) => {
      const mode = key.toLowerCase();

      return [
        id,
        Object.freeze({
          id,
          mode,
          supported: SNAP_ENGINE_SUPPORTED_MODES.includes(mode),
          suppliedReferencesOnly: true,
          automaticSearchEnabled: false,
          executionEnabled: false,
          applicationEnabled: false,
        }),
      ];
    }),
  ),
);

export const SNAP_ENGINE_ERROR = Object.freeze({
  INVALID_REQUEST: "invalid-request",
  INVALID_SNAPSHOT: "invalid-snapshot",
  INVALID_REFERENCE: "invalid-reference",
  INVALID_COORDINATE: "invalid-coordinate",
  INVALID_CONFIGURATION: "invalid-configuration",
  INVALID_CANDIDATE: "invalid-candidate",
  INVALID_RESULT: "invalid-result",
  DUPLICATE_IDENTIFIER: "duplicate-identifier",
  STALE_REVISION: "stale-revision",
  UNSUPPORTED_MODE: "unsupported-mode",
  UNSUPPORTED_GEOMETRY: "unsupported-geometry",
  UNSUPPORTED_TRANSFORM: "unsupported-transform",
  RESOURCE_LIMIT: "resource-limit",
  NON_SERIALIZABLE: "non-serializable",
  CANCELLED: "cancelled",
  TIMED_OUT: "timed-out",
  EXECUTION_DISABLED: "execution-disabled",
  INTEGRATION_UNVERIFIED: "integration-unverified",
});

// ============================================================
// 2. GENERAL UTILITIES
// ============================================================

const LIMITS = SNAP_ENGINE_LIMITS;

const TWO_PI = Math.PI * 2;

const IDENTIFIER_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/;

const RESERVED_IDENTIFIERS = new Set(["__proto__", "constructor", "prototype"]);

function isPlainObject(value) {
  if (value === null || typeof value !== "object") {
    return false;
  }

  const prototype = Object.getPrototypeOf(value);

  return prototype === Object.prototype || prototype === null;
}

function isFiniteNumber(value) {
  return typeof value === "number" && Number.isFinite(value);
}

function isRevision(value) {
  return Number.isSafeInteger(value) && value >= 0;
}

function isIdentifier(value) {
  return (
    typeof value === "string" &&
    IDENTIFIER_PATTERN.test(value) &&
    !RESERVED_IDENTIFIERS.has(value)
  );
}

function isBoundedNumber(value, minimum, maximum) {
  return isFiniteNumber(value) && value >= minimum && value <= maximum;
}

function isPoint2(value) {
  return (
    Array.isArray(value) &&
    value.length === 2 &&
    value.every((coordinate) =>
      isBoundedNumber(
        coordinate,
        -LIMITS.maximumCoordinate,
        LIMITS.maximumCoordinate,
      ),
    )
  );
}

function isPoint3(value) {
  return (
    Array.isArray(value) &&
    value.length === 3 &&
    value.every((coordinate) =>
      isBoundedNumber(
        coordinate,
        -LIMITS.maximumCoordinate,
        LIMITS.maximumCoordinate,
      ),
    )
  );
}

function cleanZero(value) {
  return Object.is(value, -0) ? 0 : value;
}

function freezeDeep(value) {
  if (value && typeof value === "object" && !Object.isFrozen(value)) {
    Object.values(value).forEach(freezeDeep);
    Object.freeze(value);
  }

  return value;
}

function cloneData(value) {
  return JSON.parse(JSON.stringify(value));
}

function immutableData(value) {
  return freezeDeep(cloneData(value));
}

function compareText(first, second) {
  if (first === second) return 0;

  return first < second ? -1 : 1;
}

function compareNumber(first, second) {
  if (first === second) return 0;

  return first < second ? -1 : 1;
}

function canonicalize(value) {
  if (Array.isArray(value)) {
    return value.map(canonicalize);
  }

  if (isPlainObject(value)) {
    return Object.fromEntries(
      Object.keys(value)
        .sort(compareText)
        .map((key) => [key, canonicalize(value[key])]),
    );
  }

  return value;
}

function canonicalString(value) {
  return JSON.stringify(canonicalize(value));
}

function sameData(first, second) {
  return canonicalString(first) === canonicalString(second);
}

export function createSnapEngineIssue(code, path, message) {
  return Object.freeze({
    code,
    path,
    message,
    severity: "error",
  });
}

function report(issues = [], details = {}) {
  const boundedIssues = issues.slice(0, LIMITS.maximumIssues);

  return freezeDeep({
    ...details,
    valid: issues.length === 0,
    issueCount: issues.length,
    issues: boundedIssues,
    executionEnabled: false,
    applicationEnabled: false,
    runtimeVerified: false,
  });
}

function issue(issues, code, path, message) {
  if (issues.length < LIMITS.maximumIssues) {
    issues.push(createSnapEngineIssue(code, path, message));
  }
}

export class SnapEngineError extends Error {
  constructor(message, validationReport) {
    super(message);

    this.name = "SnapEngineError";
    this.report = validationReport;
    this.issues = validationReport?.issues ?? [];
  }
}

export function validateSnapEngineSerializableData(value) {
  try {
    const result = validateSerializablePayload(value);

    if (!result.valid) {
      return report([
        createSnapEngineIssue(
          SNAP_ENGINE_ERROR.NON_SERIALIZABLE,
          "data",
          "Data must satisfy the shared serializable payload contract.",
        ),
      ]);
    }

    const serialized = JSON.stringify(value);

    if (typeof serialized !== "string") {
      throw new Error("Invalid serialized data.");
    }

    const byteLength =
      typeof TextEncoder !== "undefined"
        ? new TextEncoder().encode(serialized).length
        : serialized.length * 3;

    if (byteLength > LIMITS.maximumPayloadBytes) {
      return report([
        createSnapEngineIssue(
          SNAP_ENGINE_ERROR.RESOURCE_LIMIT,
          "data",
          "Serialized payload exceeds the engine limit.",
        ),
      ]);
    }

    return report([], { byteLength });
  } catch {
    return report([
      createSnapEngineIssue(
        SNAP_ENGINE_ERROR.NON_SERIALIZABLE,
        "data",
        "Unable to validate serializable data.",
      ),
    ]);
  }
}

// ============================================================
// 3. PURE MATHEMATICAL ADAPTER
// ============================================================
//
// The functions below are local engine adapters.
// No unverified snapUtils named exports are assumed.
// They must be reconciled during integration acceptance.
//
// ============================================================

export function calculateSnapEngineDistance(first, second) {
  if (!isPoint2(first) || !isPoint2(second)) {
    return null;
  }

  return Math.hypot(first[0] - second[0], first[1] - second[1]);
}

export function calculateSnapEngineMidpoint(first, second) {
  if (!isPoint2(first) || !isPoint2(second)) {
    return null;
  }

  return Object.freeze([
    cleanZero((first[0] + second[0]) / 2),
    cleanZero((first[1] + second[1]) / 2),
  ]);
}

export function roundSnapEngineGrid(value, increment) {
  if (
    !isBoundedNumber(
      value,
      -LIMITS.maximumCoordinate,
      LIMITS.maximumCoordinate,
    ) ||
    !isBoundedNumber(
      increment,
      config.snapping.grid.minimumIncrement,
      config.snapping.grid.maximumIncrement,
    )
  ) {
    return null;
  }

  // Symmetric rounding: halfway values round away from zero.
  const quotient = Math.abs(value / increment);

  const rounded = Math.sign(value) * Math.floor(quotient + 0.5) * increment;

  const normalized = cleanZero(Number(rounded.toPrecision(15)));

  return isBoundedNumber(
    normalized,
    -LIMITS.maximumCoordinate,
    LIMITS.maximumCoordinate,
  )
    ? normalized
    : null;
}

export function calculateSnapEngineGridPoint(point, increment) {
  if (!isPoint2(point)) return null;

  const u = roundSnapEngineGrid(point[0], increment);

  const v = roundSnapEngineGrid(point[1], increment);

  if (u === null || v === null) {
    return null;
  }

  return Object.freeze([u, v]);
}

export function projectSnapEnginePointToSegment(point, start, end) {
  if (!isPoint2(point) || !isPoint2(start) || !isPoint2(end)) {
    return null;
  }

  const dx = end[0] - start[0];
  const dy = end[1] - start[1];

  const lengthSquared = dx * dx + dy * dy;

  if (lengthSquared < LIMITS.minimumSegmentLength ** 2) {
    return null;
  }

  const parameter =
    ((point[0] - start[0]) * dx + (point[1] - start[1]) * dy) / lengthSquared;

  const clampedParameter = Math.min(1, Math.max(0, parameter));

  const projectedPoint = [
    cleanZero(start[0] + clampedParameter * dx),
    cleanZero(start[1] + clampedParameter * dy),
  ];

  if (!isPoint2(projectedPoint)) {
    return null;
  }

  return freezeDeep({
    point: projectedPoint,
    parameter,
    clampedParameter,
    withinSegment: parameter >= 0 && parameter <= 1,
    interior: parameter > 0 && parameter < 1,
    distance: calculateSnapEngineDistance(point, projectedPoint),
  });
}

function cross2(first, second) {
  return first[0] * second[1] - first[1] * second[0];
}

export function intersectSnapEngineSegments(
  firstStart,
  firstEnd,
  secondStart,
  secondEnd,
) {
  if (![firstStart, firstEnd, secondStart, secondEnd].every(isPoint2)) {
    return null;
  }

  const r = [firstEnd[0] - firstStart[0], firstEnd[1] - firstStart[1]];

  const s = [secondEnd[0] - secondStart[0], secondEnd[1] - secondStart[1]];

  const firstLength = Math.hypot(...r);
  const secondLength = Math.hypot(...s);

  if (
    firstLength < LIMITS.minimumSegmentLength ||
    secondLength < LIMITS.minimumSegmentLength
  ) {
    return null;
  }

  const denominator = cross2(r, s);

  const normalizedCross = Math.abs(denominator) / (firstLength * secondLength);

  // Parallel and collinear overlaps are intentionally blocked.
  if (normalizedCross <= config.tolerances.angular) {
    return null;
  }

  const difference = [
    secondStart[0] - firstStart[0],
    secondStart[1] - firstStart[1],
  ];

  const t = cross2(difference, s) / denominator;

  const u = cross2(difference, r) / denominator;

  if (t < 0 || t > 1 || u < 0 || u > 1) {
    return null;
  }

  const point = [
    cleanZero(firstStart[0] + t * r[0]),
    cleanZero(firstStart[1] + t * r[1]),
  ];

  if (!isPoint2(point)) {
    return null;
  }

  return freezeDeep({
    point,
    firstParameter: t,
    secondParameter: u,
    finiteIntersection: true,
    exactGeometryVerified: false,
  });
}

// ============================================================
// 4. CONSTRUCTION PLANE CONVERSION
// ============================================================

export function snapEnginePlaneToWorld(point, plane) {
  if (!isPoint2(point) || !validateSketchConstructionPlane(plane).valid) {
    return null;
  }

  const world = plane.origin.map((coordinate, index) =>
    cleanZero(
      coordinate + point[0] * plane.u[index] + point[1] * plane.v[index],
    ),
  );

  return isPoint3(world) ? Object.freeze(world) : null;
}

export function snapEngineWorldToPlane(point, plane) {
  if (!isPoint3(point) || !validateSketchConstructionPlane(plane).valid) {
    return null;
  }

  const relative = point.map(
    (coordinate, index) => coordinate - plane.origin[index],
  );

  const dot = (first, second) =>
    first.reduce(
      (sum, coordinate, index) => sum + coordinate * second[index],
      0,
    );

  const localPoint = [
    cleanZero(dot(relative, plane.u)),
    cleanZero(dot(relative, plane.v)),
  ];

  const normalDistance = dot(relative, plane.normal);

  if (!isPoint2(localPoint)) {
    return null;
  }

  return freezeDeep({
    point: localPoint,
    normalDistance,
    coplanar: Math.abs(normalDistance) <= LIMITS.pointTolerance,
  });
}

// ============================================================
// 5. ENGINE CONFIGURATION SNAPSHOT
// ============================================================

export function validateSnapEngineConfiguration(configuration) {
  const issues = [];

  if (!isPlainObject(configuration)) {
    return report([
      createSnapEngineIssue(
        SNAP_ENGINE_ERROR.INVALID_CONFIGURATION,
        "configuration",
        "Configuration must be a plain object.",
      ),
    ]);
  }

  if (!isIdentifier(configuration.id) || !isRevision(configuration.revision)) {
    issue(
      issues,
      SNAP_ENGINE_ERROR.INVALID_CONFIGURATION,
      "configuration",
      "Configuration ID or revision is invalid.",
    );
  }

  if (
    !isBoundedNumber(
      configuration.worldTolerance,
      LIMITS.minimumWorldTolerance,
      LIMITS.maximumWorldTolerance,
    )
  ) {
    issue(
      issues,
      SNAP_ENGINE_ERROR.INVALID_CONFIGURATION,
      "configuration.worldTolerance",
      "World tolerance is outside supported bounds.",
    );
  }

  if (
    !isBoundedNumber(
      configuration.pixelTolerance,
      LIMITS.minimumPixelTolerance,
      LIMITS.maximumPixelTolerance,
    )
  ) {
    issue(
      issues,
      SNAP_ENGINE_ERROR.INVALID_CONFIGURATION,
      "configuration.pixelTolerance",
      "Pixel tolerance is outside supported bounds.",
    );
  }

  if (
    !isBoundedNumber(
      configuration.gridIncrement,
      config.snapping.grid.minimumIncrement,
      config.snapping.grid.maximumIncrement,
    )
  ) {
    issue(
      issues,
      SNAP_ENGINE_ERROR.INVALID_CONFIGURATION,
      "configuration.gridIncrement",
      "Grid increment is invalid.",
    );
  }

  if (
    !isBoundedNumber(
      configuration.angleIncrement,
      config.snapping.angle.minimumIncrement,
      config.snapping.angle.maximumIncrement,
    )
  ) {
    issue(
      issues,
      SNAP_ENGINE_ERROR.INVALID_CONFIGURATION,
      "configuration.angleIncrement",
      "Angular increment is invalid.",
    );
  }

  if (
    configuration.ignoreHiddenObjects !== true ||
    typeof configuration.includeLockedObjects !== "boolean"
  ) {
    issue(
      issues,
      SNAP_ENGINE_ERROR.INVALID_CONFIGURATION,
      "configuration.objectPolicy",
      "Hidden objects must be excluded and locked-object policy must be explicit.",
    );
  }

  if (
    configuration.executionEnabled !== false ||
    configuration.applicationEnabled !== false ||
    configuration.automaticSearchEnabled !== false
  ) {
    issue(
      issues,
      SNAP_ENGINE_ERROR.EXECUTION_DISABLED,
      "configuration.capabilities",
      "Active snapping capabilities must remain disabled.",
    );
  }

  return report(issues);
}

export function createSnapEngineConfiguration({
  id = "snap-engine-config",
  revision = 0,
  worldTolerance = config.snapping.worldTolerance,
  pixelTolerance = config.snapping.pixelTolerance,
  gridIncrement = config.snapping.grid.defaultIncrement,
  angleIncrement = config.snapping.angle.defaultIncrement,
  includeLockedObjects = config.snapping.includeLockedObjects,
} = {}) {
  const configuration = {
    id,
    revision,
    worldTolerance,
    pixelTolerance,
    gridIncrement,
    angleIncrement,
    ignoreHiddenObjects: true,
    includeLockedObjects,
    executionEnabled: false,
    applicationEnabled: false,
    automaticSearchEnabled: false,
  };

  const validation = validateSnapEngineConfiguration(configuration);

  if (!validation.valid) {
    throw new SnapEngineError("Invalid snapping configuration.", validation);
  }

  return immutableData(configuration);
}

// ============================================================
// 6. SUPPLIED REFERENCE VALIDATION
// ============================================================

export function validateSnapEngineReference(reference, plane, sketchId) {
  const issues = [];

  if (!isPlainObject(reference)) {
    return report([
      createSnapEngineIssue(
        SNAP_ENGINE_ERROR.INVALID_REFERENCE,
        "reference",
        "Reference must be a plain object.",
      ),
    ]);
  }

  if (
    !isIdentifier(reference.id) ||
    !isIdentifier(reference.objectId) ||
    !isRevision(reference.objectRevision)
  ) {
    issue(
      issues,
      SNAP_ENGINE_ERROR.INVALID_REFERENCE,
      "reference.identity",
      "Reference identity or revision is invalid.",
    );
  }

  if (
    typeof reference.visible !== "boolean" ||
    typeof reference.locked !== "boolean"
  ) {
    issue(
      issues,
      SNAP_ENGINE_ERROR.INVALID_REFERENCE,
      "reference.objectPolicy",
      "Visibility and locking must be explicit.",
    );
  }

  if (
    reference.coordinateSpace !== "construction-plane" ||
    reference.transformMode !== "identity" ||
    reference.parentId !== null ||
    reference.reflectionParity !== 1
  ) {
    issue(
      issues,
      SNAP_ENGINE_ERROR.UNSUPPORTED_TRANSFORM,
      "reference.transform",
      "Only identity, unparented, non-reflected plane references are supported.",
    );
  }

  const entityValidation = validateSketchEntity(reference.entity);

  if (!entityValidation.valid) {
    issue(
      issues,
      SNAP_ENGINE_ERROR.INVALID_REFERENCE,
      "reference.entity",
      "Canonical sketch entity validation failed.",
    );
  } else {
    if (
      reference.entity.planeId !== plane?.id ||
      reference.entity.sketchId !== sketchId
    ) {
      issue(
        issues,
        SNAP_ENGINE_ERROR.INVALID_REFERENCE,
        "reference.entity",
        "Entity must belong to the supplied sketch and plane.",
      );
    }

    if (reference.entityRevision !== reference.entity.revision) {
      issue(
        issues,
        SNAP_ENGINE_ERROR.STALE_REVISION,
        "reference.entityRevision",
        "Entity revision does not match.",
      );
    }

    if (reference.entity.status !== "defined") {
      issue(
        issues,
        SNAP_ENGINE_ERROR.INVALID_REFERENCE,
        "reference.entity.status",
        "Only defined sketch entities are supported.",
      );
    }
  }

  return report(issues);
}

// ============================================================
// 7. SNAPSHOT VALIDATION
// ============================================================

export function validateSnapEngineSnapshot(snapshot) {
  const serializable = validateSnapEngineSerializableData(snapshot);

  if (!serializable.valid) {
    return serializable;
  }

  const issues = [];

  if (!isPlainObject(snapshot)) {
    return report([
      createSnapEngineIssue(
        SNAP_ENGINE_ERROR.INVALID_SNAPSHOT,
        "snapshot",
        "Snapshot must be a plain object.",
      ),
    ]);
  }

  const identitySections = ["workspace", "sketch", "viewport"];

  identitySections.forEach((section) => {
    const value = snapshot[section];

    if (
      !isPlainObject(value) ||
      !isIdentifier(value.id) ||
      !isRevision(value.revision)
    ) {
      issue(
        issues,
        SNAP_ENGINE_ERROR.INVALID_SNAPSHOT,
        `snapshot.${section}`,
        "Snapshot identity or revision is invalid.",
      );
    }
  });

  if (
    !validateSketchConstructionPlane(snapshot.plane).valid ||
    !isRevision(snapshot.planeRevision)
  ) {
    issue(
      issues,
      SNAP_ENGINE_ERROR.INVALID_SNAPSHOT,
      "snapshot.plane",
      "Construction plane or revision is invalid.",
    );
  }

  if (!sameData(snapshot.coordinates, SNAP_ENGINE_COORDINATES)) {
    issue(
      issues,
      SNAP_ENGINE_ERROR.INVALID_COORDINATE,
      "snapshot.coordinates",
      "Coordinate contract is incompatible.",
    );
  }

  if (
    snapshot.viewport?.projection !== "orthographic-plane-aligned" ||
    !isBoundedNumber(snapshot.viewport?.pixelsPerMillimeter, 0.000001, 1000000)
  ) {
    issue(
      issues,
      SNAP_ENGINE_ERROR.INVALID_SNAPSHOT,
      "snapshot.viewport",
      "Only a plane-aligned orthographic pixel metric is supported.",
    );
  }

  const configurationValidation = validateSnapEngineConfiguration(
    snapshot.configuration,
  );

  issues.push(...configurationValidation.issues);

  if (
    !Array.isArray(snapshot.references) ||
    snapshot.references.length > LIMITS.maximumReferences
  ) {
    issue(
      issues,
      SNAP_ENGINE_ERROR.RESOURCE_LIMIT,
      "snapshot.references",
      "Reference collection exceeds supported bounds.",
    );

    return report(issues);
  }

  if (issues.length > 0) {
    return report(issues);
  }

  const referenceIds = new Set();
  const entityIds = new Set();
  const objectRevisions = new Map();

  snapshot.references.forEach((reference, index) => {
    if (issues.length >= LIMITS.maximumIssues) {
      return;
    }

    const validation = validateSnapEngineReference(
      reference,
      snapshot.plane,
      snapshot.sketch.id,
    );

    if (!validation.valid) {
      validation.issues.forEach((entry) => {
        issue(
          issues,
          entry.code,
          `snapshot.references.${index}.${entry.path}`,
          entry.message,
        );
      });

      return;
    }

    if (referenceIds.has(reference.id) || entityIds.has(reference.entity.id)) {
      issue(
        issues,
        SNAP_ENGINE_ERROR.DUPLICATE_IDENTIFIER,
        `snapshot.references.${index}`,
        "Duplicate reference or entity identifier.",
      );
    }

    referenceIds.add(reference.id);
    entityIds.add(reference.entity.id);

    const previousObject = objectRevisions.get(reference.objectId);

    const objectState = {
      revision: reference.objectRevision,
      visible: reference.visible,
      locked: reference.locked,
    };

    if (previousObject && !sameData(previousObject, objectState)) {
      issue(
        issues,
        SNAP_ENGINE_ERROR.STALE_REVISION,
        `snapshot.references.${index}`,
        "Conflicting source object snapshots.",
      );
    }

    objectRevisions.set(reference.objectId, objectState);
  });

  return report(issues, {
    referenceCount: snapshot.references.length,
  });
}

export function createSnapEngineSnapshot(input) {
  const validation = validateSnapEngineSnapshot(input);

  if (!validation.valid) {
    throw new SnapEngineError("Invalid snapping snapshot.", validation);
  }

  return immutableData(input);
}

// ============================================================
// 8. REVISION PROTECTION
// ============================================================

export function createSnapEngineRevisionToken(snapshot) {
  const validation = validateSnapEngineSnapshot(snapshot);

  if (!validation.valid) {
    throw new SnapEngineError("Cannot create revision token.", validation);
  }

  return immutableData({
    workspaceId: snapshot.workspace.id,
    workspaceRevision: snapshot.workspace.revision,
    sketchId: snapshot.sketch.id,
    sketchRevision: snapshot.sketch.revision,
    planeId: snapshot.plane.id,
    planeRevision: snapshot.planeRevision,
    viewportId: snapshot.viewport.id,
    viewportRevision: snapshot.viewport.revision,
    configurationId: snapshot.configuration.id,
    configurationRevision: snapshot.configuration.revision,
    references: snapshot.references
      .map((reference) => ({
        referenceId: reference.id,
        objectId: reference.objectId,
        objectRevision: reference.objectRevision,
        entityId: reference.entity.id,
        entityRevision: reference.entityRevision,
      }))
      .sort((first, second) =>
        compareText(first.referenceId, second.referenceId),
      ),
  });
}

export function validateSnapEngineRevisionToken(token, snapshot) {
  try {
    const expected = createSnapEngineRevisionToken(snapshot);

    return sameData(token, expected)
      ? report()
      : report([
          createSnapEngineIssue(
            SNAP_ENGINE_ERROR.STALE_REVISION,
            "revisionToken",
            "One or more snapshot revisions changed.",
          ),
        ]);
  } catch {
    return report([
      createSnapEngineIssue(
        SNAP_ENGINE_ERROR.INVALID_SNAPSHOT,
        "snapshot",
        "Revision compatibility could not be established.",
      ),
    ]);
  }
}

// ============================================================
// 9. ANGULAR PROPOSAL CONTRACT
// ============================================================

export function createSnapEngineAngularContract({
  angle,
  increment,
  referenceDirection,
}) {
  if (
    !isBoundedNumber(angle, -TWO_PI, TWO_PI) ||
    !isBoundedNumber(
      increment,
      config.snapping.angle.minimumIncrement,
      config.snapping.angle.maximumIncrement,
    ) ||
    !isPoint2(referenceDirection) ||
    Math.hypot(...referenceDirection) <= LIMITS.pointTolerance
  ) {
    throw new SnapEngineError(
      "Invalid angular proposal contract.",
      report([
        createSnapEngineIssue(
          SNAP_ENGINE_ERROR.INVALID_REQUEST,
          "angular",
          "Angular parameters are invalid.",
        ),
      ]),
    );
  }

  return immutableData({
    angle,
    increment,
    referenceDirection,
    proposedAngle: null,
    status: SNAP_ENGINE_STATUS.BLOCKED,
    eligibilityVerified: false,
    executionEnabled: false,
    applicationEnabled: false,
    reason: "Angular interaction eligibility is unverified.",
  });
}

// ============================================================
// 10. SNAPPING REQUEST CONTRACT
// ============================================================

export function validateSnapEngineRequest(request, snapshot) {
  const serializable = validateSnapEngineSerializableData(request);

  if (!serializable.valid) {
    return serializable;
  }

  const snapshotValidation = validateSnapEngineSnapshot(snapshot);

  if (!snapshotValidation.valid) {
    return snapshotValidation;
  }

  const issues = [];

  if (
    !isPlainObject(request) ||
    !isIdentifier(request.id) ||
    request.contractVersion !== SNAP_ENGINE_CONTRACT_VERSION ||
    request.mode !== SNAP_ENGINE_MODE
  ) {
    return report([
      createSnapEngineIssue(
        SNAP_ENGINE_ERROR.INVALID_REQUEST,
        "request",
        "Request identity or contract is invalid.",
      ),
    ]);
  }

  if (
    request.executionEnabled !== false ||
    request.applicationEnabled !== false ||
    request.autoSelectionEnabled !== false
  ) {
    issue(
      issues,
      SNAP_ENGINE_ERROR.EXECUTION_DISABLED,
      "request.capabilities",
      "Active snapping is disabled.",
    );
  }

  if (!isPoint2(request.pointerLocal) || !isPoint3(request.pointerWorld)) {
    issue(
      issues,
      SNAP_ENGINE_ERROR.INVALID_COORDINATE,
      "request.pointer",
      "Pointer coordinates are invalid.",
    );
  } else {
    const converted = snapEnginePlaneToWorld(
      request.pointerLocal,
      snapshot.plane,
    );

    if (
      !converted ||
      Math.hypot(
        ...converted.map(
          (coordinate, index) => coordinate - request.pointerWorld[index],
        ),
      ) > LIMITS.pointTolerance
    ) {
      issue(
        issues,
        SNAP_ENGINE_ERROR.INVALID_COORDINATE,
        "request.pointer",
        "Local and world coordinates disagree.",
      );
    }
  }

  const knownModes = [
    ...SNAP_ENGINE_SUPPORTED_MODES,
    ...SNAP_ENGINE_BLOCKED_MODES,
  ];

  if (
    !Array.isArray(request.modes) ||
    request.modes.length === 0 ||
    request.modes.length > knownModes.length ||
    new Set(request.modes).size !== request.modes.length ||
    request.modes.some((mode) => !knownModes.includes(mode))
  ) {
    issue(
      issues,
      SNAP_ENGINE_ERROR.UNSUPPORTED_MODE,
      "request.modes",
      "Requested modes are invalid or duplicated.",
    );
  }

  if (
    !Number.isSafeInteger(request.maximumCandidates) ||
    request.maximumCandidates < 1 ||
    request.maximumCandidates > LIMITS.maximumCandidates
  ) {
    issue(
      issues,
      SNAP_ENGINE_ERROR.RESOURCE_LIMIT,
      "request.maximumCandidates",
      "Candidate limit is invalid.",
    );
  }

  if (!isBoundedNumber(request.timeoutMs, 1, LIMITS.maximumDurationMs)) {
    issue(
      issues,
      SNAP_ENGINE_ERROR.INVALID_REQUEST,
      "request.timeoutMs",
      "Timeout is outside supported bounds.",
    );
  }

  if (request.angular !== null) {
    try {
      const expected = createSnapEngineAngularContract(request.angular);

      if (!sameData(request.angular, expected)) {
        throw new Error("Contract mismatch.");
      }
    } catch {
      issue(
        issues,
        SNAP_ENGINE_ERROR.INVALID_REQUEST,
        "request.angular",
        "Angular proposal contract is invalid.",
      );
    }
  }

  const revisionValidation = validateSnapEngineRevisionToken(
    request.revisionToken,
    snapshot,
  );

  issues.push(...revisionValidation.issues);

  return report(issues);
}

export function createSnapEngineRequest({
  id,
  snapshot,
  pointerLocal,
  pointerWorld,
  modes = SNAP_ENGINE_SUPPORTED_MODES,
  maximumCandidates = LIMITS.maximumCandidates,
  timeoutMs = LIMITS.maximumDurationMs,
  angular = null,
}) {
  const snapshotValidation = validateSnapEngineSnapshot(snapshot);

  if (!snapshotValidation.valid) {
    throw new SnapEngineError("Invalid request snapshot.", snapshotValidation);
  }

  const request = {
    id,
    contractVersion: SNAP_ENGINE_CONTRACT_VERSION,
    mode: SNAP_ENGINE_MODE,
    pointerLocal,
    pointerWorld:
      pointerWorld ?? snapEnginePlaneToWorld(pointerLocal, snapshot.plane),
    modes,
    maximumCandidates,
    timeoutMs,
    angular: angular === null ? null : createSnapEngineAngularContract(angular),
    revisionToken: createSnapEngineRevisionToken(snapshot),
    executionEnabled: false,
    applicationEnabled: false,
    autoSelectionEnabled: false,
  };

  const validation = validateSnapEngineRequest(request, snapshot);

  if (!validation.valid) {
    throw new SnapEngineError("Invalid snapping request.", validation);
  }

  return immutableData(request);
}

export function tryCreateSnapEngineRequest(input) {
  try {
    return freezeDeep({
      ok: true,
      value: createSnapEngineRequest(input),
      issues: [],
    });
  } catch (error) {
    return freezeDeep({
      ok: false,
      value: null,
      issues: error.issues ?? [
        createSnapEngineIssue(
          SNAP_ENGINE_ERROR.INVALID_REQUEST,
          "request",
          error.message,
        ),
      ],
    });
  }
}

// ============================================================
// 11. RESOURCE BUDGET AND CANCELLATION
// ============================================================

class EvaluationStop extends Error {
  constructor(status, code, message) {
    super(message);

    this.status = status;
    this.code = code;
  }
}

function createEvaluationContext(request, options) {
  const now =
    options.now ??
    (() =>
      typeof performance !== "undefined" ? performance.now() : Date.now());

  const start = now();

  if (!isFiniteNumber(start)) {
    throw new EvaluationStop(
      SNAP_ENGINE_STATUS.INVALID,
      SNAP_ENGINE_ERROR.INVALID_REQUEST,
      "Invalid evaluation clock.",
    );
  }

  let operations = 0;
  let lastTime = start;

  const statistics = {
    referencesEvaluated: 0,
    referencesExcluded: 0,
    segmentsEvaluated: 0,
    intersectionPairs: 0,
    duplicateComparisons: 0,
    duplicateCandidates: 0,
    toleranceRejected: 0,
    candidatesGenerated: 0,
  };

  function checkpoint(cost = 1) {
    operations += cost;

    if (options.signal?.aborted === true) {
      throw new EvaluationStop(
        SNAP_ENGINE_STATUS.CANCELLED,
        SNAP_ENGINE_ERROR.CANCELLED,
        "Snapping evaluation was cancelled.",
      );
    }

    if (operations > LIMITS.maximumOperations) {
      throw new EvaluationStop(
        SNAP_ENGINE_STATUS.INVALID,
        SNAP_ENGINE_ERROR.RESOURCE_LIMIT,
        "Evaluation operation budget exceeded.",
      );
    }

    const current = now();

    if (!isFiniteNumber(current) || current < lastTime) {
      throw new EvaluationStop(
        SNAP_ENGINE_STATUS.INVALID,
        SNAP_ENGINE_ERROR.INVALID_REQUEST,
        "Evaluation clock is invalid.",
      );
    }

    lastTime = current;

    if (current - start >= request.timeoutMs) {
      throw new EvaluationStop(
        SNAP_ENGINE_STATUS.TIMED_OUT,
        SNAP_ENGINE_ERROR.TIMED_OUT,
        "Snapping evaluation timed out.",
      );
    }
  }

  return {
    checkpoint,
    statistics,
    getOperations: () => operations,
  };
}

export function validateSnapEngineResourceBudget({
  references = 0,
  segments = 0,
  candidates = 0,
  intersectionPairs = 0,
  duplicateComparisons = 0,
  operations = 0,
} = {}) {
  const issues = [];

  const counts = {
    references: [references, LIMITS.maximumReferences],
    segments: [segments, LIMITS.maximumSegments],
    candidates: [candidates, LIMITS.maximumCandidates],
    intersectionPairs: [intersectionPairs, LIMITS.maximumIntersectionPairs],
    duplicateComparisons: [
      duplicateComparisons,
      LIMITS.maximumDuplicateComparisons,
    ],
    operations: [operations, LIMITS.maximumOperations],
  };

  Object.entries(counts).forEach(([key, [value, maximum]]) => {
    if (!Number.isSafeInteger(value) || value < 0 || value > maximum) {
      issue(
        issues,
        SNAP_ENGINE_ERROR.RESOURCE_LIMIT,
        key,
        `${key} exceeds the supported budget.`,
      );
    }
  });

  const sharedBudget = validateResourceBudget(
    {
      sketchEntities: references,
    },
    {
      sketchEntities: config.sketch.maximumEntities,
    },
  );

  if (!sharedBudget.valid) {
    issue(
      issues,
      SNAP_ENGINE_ERROR.RESOURCE_LIMIT,
      "references",
      "Shared CAD resource budget failed.",
    );
  }

  return report(issues);
}

// ============================================================
// 12. REFERENCE ELIGIBILITY
// ============================================================

export function isSnapEngineReferenceEligible(reference, configuration) {
  return Boolean(
    reference &&
    reference.entity &&
    reference.visible === true &&
    reference.entity.visible === true &&
    reference.entity.status === "defined" &&
    (configuration.includeLockedObjects ||
      (reference.locked === false && reference.entity.locked === false)) &&
    reference.coordinateSpace === "construction-plane" &&
    reference.transformMode === "identity" &&
    reference.parentId === null &&
    reference.reflectionParity === 1,
  );
}

function createSource(reference, feature) {
  return {
    referenceId: reference.id,
    objectId: reference.objectId,
    objectRevision: reference.objectRevision,
    entityId: reference.entity.id,
    entityRevision: reference.entityRevision,
    feature,
  };
}

// ============================================================
// 13. SUPPLIED GEOMETRY EXTRACTION
// ============================================================

export function extractSnapEngineEntityFeatures(entity) {
  if (!validateSketchEntity(entity).valid) {
    return null;
  }

  const parameters = entity.parameters;

  const endpoints = [];
  const centers = [];
  const segments = [];
  const unsupported = [];

  function addEndpoint(point, feature) {
    if (!isPoint2(point)) {
      throw new Error("Invalid canonical endpoint.");
    }

    endpoints.push({
      point: [...point],
      feature,
    });
  }

  function addCenter(point, feature) {
    if (!isPoint2(point)) {
      throw new Error("Invalid canonical center.");
    }

    centers.push({
      point: [...point],
      feature,
    });
  }

  function addSegment(start, end, feature) {
    const length = calculateSnapEngineDistance(start, end);

    if (length === null || length < LIMITS.minimumSegmentLength) {
      throw new Error("Degenerate source segment.");
    }

    segments.push({
      start: [...start],
      end: [...end],
      feature,
    });
  }

  try {
    switch (entity.type) {
      case "line": {
        addEndpoint(parameters.start, "start");

        addEndpoint(parameters.end, "end");

        addSegment(parameters.start, parameters.end, "segment:0");

        break;
      }

      case "polyline": {
        parameters.points.forEach((point, index) => {
          addEndpoint(point, `vertex:${index}`);
        });

        for (let index = 1; index < parameters.points.length; index += 1) {
          addSegment(
            parameters.points[index - 1],
            parameters.points[index],
            `segment:${index - 1}`,
          );
        }

        if (parameters.closed) {
          addSegment(
            parameters.points[parameters.points.length - 1],
            parameters.points[0],
            `segment:${parameters.points.length - 1}`,
          );
        }

        break;
      }

      case "circle": {
        addCenter(parameters.center, "center");

        unsupported.push(
          "curve-intersection",
          "curve-nearest",
          "curve-perpendicular",
          "tangent",
        );

        break;
      }

      case "arc": {
        const { center, radius, startAngle, sweepAngle, direction } =
          parameters;

        const sign = direction === "clockwise" ? -1 : 1;

        const endAngle = startAngle + sign * sweepAngle;

        const pointAt = (angle) => [
          center[0] + radius * Math.cos(angle),
          center[1] + radius * Math.sin(angle),
        ];

        addEndpoint(pointAt(startAngle), "arc-start");

        addEndpoint(pointAt(endAngle), "arc-end");

        addCenter(center, "center");

        unsupported.push(
          "curve-intersection",
          "curve-midpoint",
          "curve-nearest",
          "curve-perpendicular",
          "tangent",
        );

        break;
      }

      case "ellipse": {
        addCenter(parameters.center, "center");

        unsupported.push(
          "curve-intersection",
          "curve-nearest",
          "curve-perpendicular",
          "tangent",
        );

        break;
      }

      case "spline": {
        // Control points are not automatically
        // treated as points on the spline.
        unsupported.push(
          "spline-endpoint",
          "curve-intersection",
          "curve-midpoint",
          "curve-nearest",
          "curve-perpendicular",
          "tangent",
        );

        break;
      }

      default:
        return null;
    }

    return freezeDeep({
      entityId: entity.id,
      entityRevision: entity.revision,
      endpoints,
      centers,
      segments,
      unsupported,
      exactGeometryVerified: false,
      geometryGenerated: false,
    });
  } catch {
    return null;
  }
}

// ============================================================
// 14. DETERMINISTIC CANDIDATE IDENTIFIERS
// ============================================================

function createCandidateIdentifier(mode, sources, feature) {
  // Length-prefixed fields avoid delimiter collisions.
  // No random values, timestamps or hash collisions.
  const fields = [
    mode,
    feature,
    ...sources.flatMap((source) => [
      source.referenceId,
      source.entityId,
      source.feature,
    ]),
  ];

  return `snap:${fields.map((field) => `${field.length}:${field}`).join("|")}`;
}

function getPriority(mode) {
  const index = SNAP_ENGINE_PRIORITY.indexOf(mode);

  return index === -1 ? Number.MAX_SAFE_INTEGER : index;
}

// ============================================================
// 15. CANDIDATE FACTORY
// ============================================================

function buildCandidate({ mode, point, sources, feature, request, snapshot }) {
  if (
    !SNAP_ENGINE_SUPPORTED_MODES.includes(mode) ||
    !request.modes.includes(mode) ||
    !isPoint2(point)
  ) {
    return null;
  }

  const worldPoint = snapEnginePlaneToWorld(point, snapshot.plane);

  if (!worldPoint) {
    return null;
  }

  const worldDistance = calculateSnapEngineDistance(
    request.pointerLocal,
    point,
  );

  const pixelDistance = worldDistance * snapshot.viewport.pixelsPerMillimeter;

  if (
    !isFiniteNumber(worldDistance) ||
    !isFiniteNumber(pixelDistance) ||
    worldDistance > snapshot.configuration.worldTolerance ||
    pixelDistance > snapshot.configuration.pixelTolerance
  ) {
    return null;
  }

  const sortedSources = [...sources].sort((first, second) =>
    compareText(canonicalString(first), canonicalString(second)),
  );

  return freezeDeep({
    id: createCandidateIdentifier(mode, sortedSources, feature),
    contractVersion: SNAP_ENGINE_CONTRACT_VERSION,
    requestId: request.id,
    mode,
    providerId: SNAP_ENGINE_PROVIDER[mode.toUpperCase()],
    feature,
    planeId: snapshot.plane.id,
    planeRevision: snapshot.planeRevision,
    viewportId: snapshot.viewport.id,
    viewportRevision: snapshot.viewport.revision,
    configurationRevision: snapshot.configuration.revision,
    localPoint: [...point],
    worldPoint: [...worldPoint],
    worldDistance,
    pixelDistance,
    priority: getPriority(mode),
    sources: sortedSources,
    eligible: true,
    selected: false,
    applied: false,
    executionEnabled: false,
    applicationEnabled: false,
    exactGeometryVerified: false,
  });
}

// ============================================================
// 16. DETERMINISTIC CANDIDATE RANKING
// ============================================================

export function compareSnapEngineCandidates(first, second) {
  return (
    compareNumber(first.priority, second.priority) ||
    compareNumber(first.pixelDistance, second.pixelDistance) ||
    compareNumber(first.worldDistance, second.worldDistance) ||
    compareNumber(first.localPoint[0], second.localPoint[0]) ||
    compareNumber(first.localPoint[1], second.localPoint[1]) ||
    compareText(first.id, second.id)
  );
}

export function areSnapEngineCandidatesDuplicate(first, second) {
  if (
    !first ||
    !second ||
    first.mode !== second.mode ||
    first.planeId !== second.planeId
  ) {
    return false;
  }

  const distance = calculateSnapEngineDistance(
    first.localPoint,
    second.localPoint,
  );

  return distance !== null && distance <= LIMITS.pointTolerance;
}

function deduplicateCandidates(candidates, context) {
  const sorted = [...candidates].sort(compareSnapEngineCandidates);

  const unique = [];

  for (const candidate of sorted) {
    let duplicate = false;

    for (const existing of unique) {
      context.checkpoint();

      context.statistics.duplicateComparisons += 1;

      if (
        context.statistics.duplicateComparisons >
        LIMITS.maximumDuplicateComparisons
      ) {
        throw new EvaluationStop(
          SNAP_ENGINE_STATUS.INVALID,
          SNAP_ENGINE_ERROR.RESOURCE_LIMIT,
          "Duplicate comparison budget exceeded.",
        );
      }

      if (areSnapEngineCandidatesDuplicate(candidate, existing)) {
        duplicate = true;
        break;
      }
    }

    if (duplicate) {
      context.statistics.duplicateCandidates += 1;
    } else {
      unique.push(candidate);
    }
  }

  return unique;
}

// ============================================================
// 17. SUPPLIED REFERENCE PROVIDER EVALUATION
// ============================================================

function evaluateSuppliedReferences(request, snapshot, context) {
  const candidates = [];
  const candidateIds = new Set();
  const segments = [];
  const unsupported = new Set();

  const enabledModes = new Set(
    request.modes.filter((mode) => SNAP_ENGINE_SUPPORTED_MODES.includes(mode)),
  );

  function propose(mode, point, sources, feature) {
    if (!enabledModes.has(mode)) {
      return;
    }

    context.checkpoint();

    const candidate = buildCandidate({
      mode,
      point,
      sources,
      feature,
      request,
      snapshot,
    });

    if (!candidate) {
      context.statistics.toleranceRejected += 1;

      return;
    }

    if (candidateIds.has(candidate.id)) {
      throw new EvaluationStop(
        SNAP_ENGINE_STATUS.INVALID,
        SNAP_ENGINE_ERROR.DUPLICATE_IDENTIFIER,
        "Duplicate candidate identifier.",
      );
    }

    if (candidates.length >= request.maximumCandidates) {
      throw new EvaluationStop(
        SNAP_ENGINE_STATUS.INVALID,
        SNAP_ENGINE_ERROR.RESOURCE_LIMIT,
        "Candidate budget exceeded.",
      );
    }

    candidateIds.add(candidate.id);
    candidates.push(candidate);

    context.statistics.candidatesGenerated += 1;
  }

  // Grid provider.
  if (enabledModes.has(SNAP_MODE.GRID)) {
    const gridPoint = calculateSnapEngineGridPoint(
      request.pointerLocal,
      snapshot.configuration.gridIncrement,
    );

    if (gridPoint) {
      propose(SNAP_MODE.GRID, gridPoint, [], "grid");
    }
  }

  const requiresReferences = [...enabledModes].some(
    (mode) => mode !== SNAP_MODE.GRID,
  );

  const requiresSegments = [
    SNAP_MODE.MIDPOINT,
    SNAP_MODE.INTERSECTION,
    SNAP_MODE.NEAREST,
    SNAP_MODE.PERPENDICULAR,
  ].some((mode) => enabledModes.has(mode));

  const references = requiresReferences
    ? [...snapshot.references].sort((first, second) =>
        compareText(first.id, second.id),
      )
    : [];

  for (const reference of references) {
    context.checkpoint();

    if (!isSnapEngineReferenceEligible(reference, snapshot.configuration)) {
      context.statistics.referencesExcluded += 1;

      continue;
    }

    context.statistics.referencesEvaluated += 1;

    const features = extractSnapEngineEntityFeatures(reference.entity);

    if (!features) {
      throw new EvaluationStop(
        SNAP_ENGINE_STATUS.INVALID,
        SNAP_ENGINE_ERROR.INVALID_REFERENCE,
        "Source geometry semantics could not be validated.",
      );
    }

    features.unsupported.forEach((feature) => unsupported.add(feature));

    // Endpoint provider.
    for (const endpoint of features.endpoints) {
      context.checkpoint();

      propose(
        SNAP_MODE.ENDPOINT,
        endpoint.point,
        [createSource(reference, endpoint.feature)],
        endpoint.feature,
      );
    }

    // Center provider.
    for (const center of features.centers) {
      context.checkpoint();

      propose(
        SNAP_MODE.CENTER,
        center.point,
        [createSource(reference, center.feature)],
        center.feature,
      );
    }

    if (!requiresSegments) {
      continue;
    }

    for (const segment of features.segments) {
      context.checkpoint();

      if (segments.length >= LIMITS.maximumSegments) {
        throw new EvaluationStop(
          SNAP_ENGINE_STATUS.INVALID,
          SNAP_ENGINE_ERROR.RESOURCE_LIMIT,
          "Source segment budget exceeded.",
        );
      }

      const source = createSource(reference, segment.feature);

      segments.push({
        ...segment,
        source,
      });

      context.statistics.segmentsEvaluated += 1;

      // Midpoint provider.
      propose(
        SNAP_MODE.MIDPOINT,
        calculateSnapEngineMidpoint(segment.start, segment.end),
        [source],
        segment.feature,
      );

      const projection = projectSnapEnginePointToSegment(
        request.pointerLocal,
        segment.start,
        segment.end,
      );

      if (!projection) {
        continue;
      }

      // Nearest provider.
      propose(SNAP_MODE.NEAREST, projection.point, [source], segment.feature);

      // Perpendicular provider.
      if (projection.withinSegment) {
        propose(
          SNAP_MODE.PERPENDICULAR,
          projection.point,
          [source],
          segment.feature,
        );
      }
    }
  }

  // Finite line intersection provider.
  if (enabledModes.has(SNAP_MODE.INTERSECTION)) {
    const pairCount = (segments.length * (segments.length - 1)) / 2;

    if (pairCount > LIMITS.maximumIntersectionPairs) {
      throw new EvaluationStop(
        SNAP_ENGINE_STATUS.INVALID,
        SNAP_ENGINE_ERROR.RESOURCE_LIMIT,
        "Intersection pair budget exceeded.",
      );
    }

    for (let firstIndex = 0; firstIndex < segments.length; firstIndex += 1) {
      for (
        let secondIndex = firstIndex + 1;
        secondIndex < segments.length;
        secondIndex += 1
      ) {
        context.checkpoint();

        context.statistics.intersectionPairs += 1;

        const first = segments[firstIndex];
        const second = segments[secondIndex];

        // Self-intersections are not supported
        // in this foundation.
        if (first.source.entityId === second.source.entityId) {
          continue;
        }

        const intersection = intersectSnapEngineSegments(
          first.start,
          first.end,
          second.start,
          second.end,
        );

        if (!intersection) {
          continue;
        }

        propose(
          SNAP_MODE.INTERSECTION,
          intersection.point,
          [first.source, second.source],
          "finite-segment-intersection",
        );
      }
    }
  }

  return {
    candidates: deduplicateCandidates(candidates, context),
    unsupported: [...unsupported].sort(compareText),
  };
}

// ============================================================
// 18. RESULT DESCRIPTOR
// ============================================================

function createResult({
  requestId = null,
  revisionToken = null,
  status,
  candidates = [],
  blockedModes = [],
  unsupported = [],
  angular = null,
  statistics = {},
  issues = [],
}) {
  const valid = [SNAP_ENGINE_STATUS.READY, SNAP_ENGINE_STATUS.EMPTY].includes(
    status,
  );

  const safeCandidates = valid ? candidates : [];

  return immutableData({
    version: SNAP_ENGINE_VERSION,
    contractVersion: SNAP_ENGINE_CONTRACT_VERSION,
    mode: SNAP_ENGINE_MODE,
    requestId,
    revisionToken,
    status,
    valid,
    atomic: true,
    complete: valid,
    candidateCount: safeCandidates.length,
    candidates: safeCandidates,
    blockedModes,
    unsupported,
    angular,
    statistics,
    issues,
    selectedCandidateId: null,
    appliedCandidateId: null,
    executionEnabled: false,
    applicationEnabled: false,
    autoSelectionEnabled: false,
    automaticSearchEnabled: false,
    workspaceMutated: false,
    geometryGenerated: false,
    constraintsSolved: false,
    persistenceEnabled: false,
    exactGeometryVerified: false,
    runtimeVerified: false,
  });
}

// ============================================================
// 19. PURE ENGINE EVALUATION
// ============================================================

export function evaluateSnapEngine(request, snapshot, options = {}) {
  let context = null;
  let validatedRequest = null;

  try {
    if (options.signal?.aborted === true) {
      return createResult({
        status: SNAP_ENGINE_STATUS.CANCELLED,
        issues: [
          createSnapEngineIssue(
            SNAP_ENGINE_ERROR.CANCELLED,
            "evaluation",
            "Evaluation cancelled before starting.",
          ),
        ],
      });
    }

    const validation = validateSnapEngineRequest(request, snapshot);

    if (!validation.valid) {
      return createResult({
        status: SNAP_ENGINE_STATUS.INVALID,
        issues: validation.issues,
      });
    }

    // Immutable copies prevent changes to ordinary
    // caller-owned data during provider evaluation.
    validatedRequest = immutableData(request);

    const validatedSnapshot = immutableData(snapshot);

    context = createEvaluationContext(validatedRequest, options);

    context.checkpoint();

    const blockedModes = validatedRequest.modes.filter((mode) =>
      SNAP_ENGINE_BLOCKED_MODES.includes(mode),
    );

    const supportedModes = validatedRequest.modes.filter((mode) =>
      SNAP_ENGINE_SUPPORTED_MODES.includes(mode),
    );

    if (supportedModes.length === 0) {
      return createResult({
        requestId: validatedRequest.id,
        revisionToken: validatedRequest.revisionToken,
        status: SNAP_ENGINE_STATUS.BLOCKED,
        blockedModes,
        angular: validatedRequest.angular,
        issues: [
          createSnapEngineIssue(
            SNAP_ENGINE_ERROR.UNSUPPORTED_MODE,
            "request.modes",
            "All requested modes are blocked.",
          ),
        ],
      });
    }

    const evaluation = evaluateSuppliedReferences(
      validatedRequest,
      validatedSnapshot,
      context,
    );

    context.checkpoint();

    const statistics = {
      ...context.statistics,
      operations: context.getOperations(),
    };

    const budget = validateSnapEngineResourceBudget({
      references: validatedSnapshot.references.length,
      segments: statistics.segmentsEvaluated,
      candidates: evaluation.candidates.length,
      intersectionPairs: statistics.intersectionPairs,
      duplicateComparisons: statistics.duplicateComparisons,
      operations: statistics.operations,
    });

    if (!budget.valid) {
      return createResult({
        requestId: validatedRequest.id,
        revisionToken: validatedRequest.revisionToken,
        status: SNAP_ENGINE_STATUS.INVALID,
        statistics,
        issues: budget.issues,
      });
    }

    const result = createResult({
      requestId: validatedRequest.id,
      revisionToken: validatedRequest.revisionToken,
      status:
        evaluation.candidates.length > 0
          ? SNAP_ENGINE_STATUS.READY
          : SNAP_ENGINE_STATUS.EMPTY,
      candidates: evaluation.candidates,
      blockedModes,
      unsupported: evaluation.unsupported,
      angular: validatedRequest.angular,
      statistics,
    });

    const serializable = validateSnapEngineSerializableData(result);

    if (!serializable.valid) {
      return createResult({
        requestId: validatedRequest.id,
        revisionToken: validatedRequest.revisionToken,
        status: SNAP_ENGINE_STATUS.INVALID,
        issues: serializable.issues,
      });
    }

    context.checkpoint();

    return result;
  } catch (error) {
    return createResult({
      requestId: validatedRequest?.id ?? null,
      revisionToken: validatedRequest?.revisionToken ?? null,
      status:
        error instanceof EvaluationStop
          ? error.status
          : SNAP_ENGINE_STATUS.INVALID,
      statistics: context
        ? {
            ...context.statistics,
            operations: context.getOperations(),
          }
        : {},
      issues: [
        createSnapEngineIssue(
          error instanceof EvaluationStop
            ? error.code
            : SNAP_ENGINE_ERROR.INVALID_RESULT,
          "evaluation",
          error instanceof EvaluationStop
            ? error.message
            : "Snapping evaluation failed safely.",
        ),
      ],
    });
  }
}

// ============================================================
// 20. CANDIDATE ELIGIBILITY VALIDATION
// ============================================================

export function validateSnapEngineCandidate(candidate, request, snapshot) {
  const serializable = validateSnapEngineSerializableData(candidate);

  if (!serializable.valid) {
    return serializable;
  }

  const requestValidation = validateSnapEngineRequest(request, snapshot);

  if (!requestValidation.valid) {
    return requestValidation;
  }

  if (
    !isPlainObject(candidate) ||
    !isPoint2(candidate.localPoint) ||
    !isPoint3(candidate.worldPoint) ||
    !Array.isArray(candidate.sources) ||
    candidate.sources.length > 2
  ) {
    return report([
      createSnapEngineIssue(
        SNAP_ENGINE_ERROR.INVALID_CANDIDATE,
        "candidate",
        "Candidate descriptor is invalid.",
      ),
    ]);
  }

  // Re-evaluation verifies source semantics,
  // coordinates, tolerances, IDs and ranking.
  // It never applies the candidate.
  const expected = evaluateSnapEngine(request, snapshot, { now: () => 0 });

  if (!expected.valid) {
    return report(expected.issues);
  }

  const matchingCandidate = expected.candidates.find(
    (entry) => entry.id === candidate.id,
  );

  if (!matchingCandidate || !sameData(matchingCandidate, candidate)) {
    return report([
      createSnapEngineIssue(
        SNAP_ENGINE_ERROR.INVALID_CANDIDATE,
        "candidate",
        "Candidate does not match a deterministic eligible proposal.",
      ),
    ]);
  }

  return report([], {
    eligible: true,
    semanticValidationPassed: true,
  });
}

// ============================================================
// 21. ATOMIC RESULT VALIDATION
// ============================================================

export function validateSnapEngineResult(result, request, snapshot) {
  const serializable = validateSnapEngineSerializableData(result);

  if (!serializable.valid) {
    return serializable;
  }

  if (
    !isPlainObject(result) ||
    !Array.isArray(result.candidates) ||
    result.candidates.length > LIMITS.maximumCandidates
  ) {
    return report([
      createSnapEngineIssue(
        SNAP_ENGINE_ERROR.INVALID_RESULT,
        "result",
        "Result descriptor is invalid.",
      ),
    ]);
  }

  const requestValidation = validateSnapEngineRequest(request, snapshot);

  if (!requestValidation.valid) {
    return requestValidation;
  }

  if (!result.valid || !result.complete || !result.atomic) {
    return report([
      createSnapEngineIssue(
        SNAP_ENGINE_ERROR.INVALID_RESULT,
        "result",
        "Only complete, successful proposal results are eligible.",
      ),
    ]);
  }

  const expected = evaluateSnapEngine(request, snapshot, { now: () => 0 });

  if (!expected.valid || !sameData(expected, result)) {
    return report([
      createSnapEngineIssue(
        SNAP_ENGINE_ERROR.INVALID_RESULT,
        "result",
        "Result differs from deterministic re-evaluation.",
      ),
    ]);
  }

  return report([], {
    candidateCount: result.candidates.length,
    atomic: true,
    deterministic: true,
    revisionsVerified: true,
  });
}

// ============================================================
// 22. SAFE PUBLIC FACTORIES
// ============================================================

export function tryCreateSnapEngineSnapshot(input) {
  try {
    return freezeDeep({
      ok: true,
      value: createSnapEngineSnapshot(input),
      issues: [],
    });
  } catch (error) {
    return freezeDeep({
      ok: false,
      value: null,
      issues: error.issues ?? [
        createSnapEngineIssue(
          SNAP_ENGINE_ERROR.INVALID_SNAPSHOT,
          "snapshot",
          error.message,
        ),
      ],
    });
  }
}

export function createSnapEngineCandidate(candidate, request, snapshot) {
  const validation = validateSnapEngineCandidate(candidate, request, snapshot);

  if (!validation.valid) {
    throw new SnapEngineError("Invalid snapping candidate.", validation);
  }

  return immutableData(candidate);
}

export function tryCreateSnapEngineCandidate(candidate, request, snapshot) {
  try {
    return freezeDeep({
      ok: true,
      value: createSnapEngineCandidate(candidate, request, snapshot),
      issues: [],
    });
  } catch (error) {
    return freezeDeep({
      ok: false,
      value: null,
      issues: error.issues ?? [
        createSnapEngineIssue(
          SNAP_ENGINE_ERROR.INVALID_CANDIDATE,
          "candidate",
          error.message,
        ),
      ],
    });
  }
}

// ============================================================
// 23. DISABLED ACTIVE OPERATIONS
// ============================================================

export function isSnapEngineExecutionEnabled() {
  return false;
}

export function isSnapEngineApplicationEnabled() {
  return false;
}

export function isSnapEngineAutoSelectionEnabled() {
  return false;
}

export function getSnapEngineExecutionStatus() {
  return freezeDeep({
    mode: SNAP_ENGINE_MODE,
    previewEvaluationSupported: true,
    executionEnabled: false,
    applicationEnabled: false,
    autoSelectionEnabled: false,
    automaticSearchEnabled: false,
    pointerIntegrationEnabled: false,
    objectLocalTransformsEnabled: false,
    curveIntersectionsEnabled: false,
    tangentCalculationEnabled: false,
    angularEligibilityVerified: false,
    workspaceIntegrationVerified: false,
    runtimeVerified: false,
  });
}

function blockedOperation(operation) {
  return freezeDeep({
    operation,
    status: SNAP_ENGINE_STATUS.BLOCKED,
    valid: false,
    executed: false,
    applied: false,
    workspaceMutated: false,
    issues: [
      createSnapEngineIssue(
        SNAP_ENGINE_ERROR.EXECUTION_DISABLED,
        operation,
        "Active snapping is disabled in Step 5.5.3.",
      ),
    ],
  });
}

export function executeSnapping() {
  return blockedOperation("execute-snapping");
}

export function applySnapCandidate() {
  return blockedOperation("apply-snap-candidate");
}

export function selectSnapCandidate() {
  return blockedOperation("select-snap-candidate");
}

// ============================================================
// 24. COMPATIBILITY DIAGNOSTICS
// ============================================================

export function inspectSnapEngineDependencies() {
  return freezeDeep({
    basicToolsConfigAvailable: Boolean(BASIC_TOOLS_DEFAULT_CONFIG),
    basicToolsConstantsAvailable: Boolean(SNAP_MODE),
    sharedSerializableValidatorAvailable:
      typeof validateSerializablePayload === "function",
    sharedResourceValidatorAvailable:
      typeof validateResourceBudget === "function",
    sketchEntityValidatorAvailable: typeof validateSketchEntity === "function",
    sketchPlaneValidatorAvailable:
      typeof validateSketchConstructionPlane === "function",

    snapConfigExports: Object.keys(snapConfigModule).sort(compareText),

    snapUtilsExports: Object.keys(snapUtilsModule).sort(compareText),

    snapConfigSemanticCompatibilityVerified: false,

    snapUtilsSemanticCompatibilityVerified: false,

    sketchUtilsIntegrationVerified: false,
    primitiveModuleIntegrationVerified: false,
    workspaceStoreIntegrationVerified: false,
    transformIntegrationVerified: false,

    localMathematicalAdapterUsed: true,
    runtimeVerified: false,
  });
}

export function inspectSnapEngineRestrictions() {
  const restrictedCapabilities = BASIC_TOOLS_RESTRICTED_CAPABILITIES.map(
    (capability) => ({
      capability,
      enabled: config.features[capability] === true,
      explicitlyDisabled: config.features[capability] === false,
    }),
  );

  return freezeDeep({
    valid:
      restrictedCapabilities.every((entry) => entry.explicitlyDisabled) &&
      SNAP_ENGINE_EXECUTION_ENABLED === false &&
      SNAP_ENGINE_APPLICATION_ENABLED === false &&
      SNAP_ENGINE_AUTO_SELECTION_ENABLED === false,

    restrictedCapabilities,

    activeSnappingEnabled: false,
    constraintSolvingEnabled: false,
    commandRegistrationEnabled: false,
    geometryGenerationEnabled: false,
    workerExecutionEnabled: false,
    projectPersistenceEnabled: false,
  });
}

export function createSnapEngineDiagnostics() {
  const dependencies = inspectSnapEngineDependencies();

  const restrictions = inspectSnapEngineRestrictions();

  const coordinateCompatible =
    BASIC_TOOLS_COORDINATES.handedness === "right" &&
    BASIC_TOOLS_COORDINATES.upAxis === "Y" &&
    BASIC_TOOLS_COORDINATES.lengthUnit === "mm" &&
    BASIC_TOOLS_COORDINATES.angleUnit === "rad";

  return freezeDeep({
    version: SNAP_ENGINE_VERSION,
    phase: SNAP_ENGINE_PHASE,
    contractVersion: SNAP_ENGINE_CONTRACT_VERSION,
    mode: SNAP_ENGINE_MODE,
    status: "integration-unverified",

    coordinates: SNAP_ENGINE_COORDINATES,

    coordinateCompatible,

    supportedModes: SNAP_ENGINE_SUPPORTED_MODES,

    blockedModes: SNAP_ENGINE_BLOCKED_MODES,

    providerContracts: SNAP_ENGINE_PROVIDER_CONTRACTS,

    limits: SNAP_ENGINE_LIMITS,

    dependencies,
    restrictions,

    technicalAcceptancePassed: false,
    runtimeVerified: false,
    executionEnabled: false,
    applicationEnabled: false,
  });
}

// ============================================================
// 25. ISOLATED SELF-CHECK FIXTURES
// ============================================================

function createFixtureEntity({
  id,
  type = "line",
  parameters,
  visible = true,
  locked = false,
}) {
  return {
    id,
    sketchId: "fixture-sketch",
    planeId: "fixture-plane",
    type,
    contractVersion: 1,
    revision: 0,
    status: "defined",
    parameters,
    metadata: {
      name: "Fixture entity",
      description: "",
      createdAt: null,
      updatedAt: null,
      createdBy: null,
      source: "fixture",
    },
    constraintIds: [],
    construction: false,
    visible,
    locked,
    lengthUnit: "mm",
    angleUnit: "rad",
    executionEnabled: false,
  };
}

function createFixtureReference(id, entity, options = {}) {
  return {
    id,
    objectId: `object-${id}`,
    objectRevision: 0,
    entityRevision: entity.revision,
    coordinateSpace: "construction-plane",
    transformMode: "identity",
    parentId: null,
    reflectionParity: 1,
    visible: true,
    locked: false,
    entity,
    ...options,
  };
}

function createFixtureSnapshot() {
  return {
    workspace: {
      id: "fixture-workspace",
      revision: 0,
    },

    sketch: {
      id: "fixture-sketch",
      revision: 0,
    },

    plane: {
      id: "fixture-plane",
      type: "XZ",
      origin: [0, 0, 0],
      u: [1, 0, 0],
      v: [0, 0, -1],
      normal: [0, 1, 0],
      lengthUnit: "mm",
      handedness: "right",
      upAxis: "Y",
    },

    planeRevision: 0,

    viewport: {
      id: "fixture-viewport",
      revision: 0,
      projection: "orthographic-plane-aligned",
      pixelsPerMillimeter: 10,
    },

    coordinates: {
      ...SNAP_ENGINE_COORDINATES,
    },

    configuration: createSnapEngineConfiguration({
      worldTolerance: 1,
      pixelTolerance: 12,
      gridIncrement: 1,
      includeLockedObjects: false,
    }),

    references: [
      createFixtureReference(
        "reference-a",
        createFixtureEntity({
          id: "line-a",
          parameters: {
            start: [0, 0],
            end: [10, 0],
          },
        }),
      ),

      createFixtureReference(
        "reference-b",
        createFixtureEntity({
          id: "line-b",
          parameters: {
            start: [5, -5],
            end: [5, 5],
          },
        }),
      ),

      createFixtureReference(
        "reference-c",
        createFixtureEntity({
          id: "circle-a",
          type: "circle",
          parameters: {
            center: [5, 0],
            radius: 2,
          },
        }),
      ),
    ],
  };
}

// ============================================================
// 26. ISOLATED PURE-FUNCTION SELF-CHECKS
// ============================================================

export function runSnapEngineSelfChecks() {
  const checks = [];

  function check(name, callback) {
    try {
      const passed = callback() === true;

      checks.push({
        name,
        passed,
        status: passed ? "passed" : "failed",
      });
    } catch (error) {
      checks.push({
        name,
        passed: false,
        status: "failed",
        message: error.message,
      });
    }
  }

  function fixture(modes = SNAP_ENGINE_SUPPORTED_MODES, pointerLocal = [5, 0]) {
    const snapshot = createFixtureSnapshot();

    const request = createSnapEngineRequest({
      id: "fixture-request",
      snapshot,
      pointerLocal,
      modes,
    });

    return { snapshot, request };
  }

  function evaluate(modes, pointerLocal) {
    const { snapshot, request } = fixture(modes, pointerLocal);

    return evaluateSnapEngine(request, snapshot, { now: () => 0 });
  }

  check("Positive grid rounding", () => roundSnapEngineGrid(2.6, 1) === 3);

  check("Negative grid rounding", () => roundSnapEngineGrid(-2.6, 1) === -3);

  check(
    "Negative halfway grid rounding",
    () => roundSnapEngineGrid(-1.5, 1) === -2,
  );

  check(
    "Positive halfway grid rounding",
    () => roundSnapEngineGrid(1.5, 1) === 2,
  );

  check("Negative zero normalization", () =>
    Object.is(roundSnapEngineGrid(-0.1, 1), 0),
  );

  check(
    "Invalid grid increment rejected",
    () => roundSnapEngineGrid(1, 0) === null,
  );

  check(
    "Non-finite coordinate rejected",
    () => calculateSnapEngineDistance([Infinity, 0], [0, 0]) === null,
  );

  check(
    "Point distance",
    () => calculateSnapEngineDistance([0, 0], [3, 4]) === 5,
  );

  check("Segment midpoint", () =>
    sameData(calculateSnapEngineMidpoint([0, 0], [10, 0]), [5, 0]),
  );

  check("Interior perpendicular projection", () => {
    const result = projectSnapEnginePointToSegment([5, 3], [0, 0], [10, 0]);

    return result.interior && sameData(result.point, [5, 0]);
  });

  check("Nearest projection clamps to endpoint", () => {
    const result = projectSnapEnginePointToSegment([15, 3], [0, 0], [10, 0]);

    return !result.withinSegment && sameData(result.point, [10, 0]);
  });

  check(
    "Degenerate segment rejected",
    () => projectSnapEnginePointToSegment([1, 1], [0, 0], [0, 0]) === null,
  );

  check("Finite segment intersection", () =>
    sameData(
      intersectSnapEngineSegments([0, 0], [10, 0], [5, -5], [5, 5])?.point,
      [5, 0],
    ),
  );

  check(
    "Parallel intersection rejected",
    () =>
      intersectSnapEngineSegments([0, 0], [10, 0], [0, 1], [10, 1]) === null,
  );

  check(
    "Collinear overlap rejected",
    () =>
      intersectSnapEngineSegments([0, 0], [10, 0], [5, 0], [15, 0]) === null,
  );

  check(
    "Infinite-line-only intersection rejected",
    () => intersectSnapEngineSegments([0, 0], [2, 0], [5, -5], [5, 5]) === null,
  );

  check("Right-handed XZ plane conversion", () =>
    sameData(
      snapEnginePlaneToWorld([2, 3], createFixtureSnapshot().plane),
      [2, 0, -3],
    ),
  );

  check("Plane coordinate round trip", () => {
    const plane = createFixtureSnapshot().plane;

    const world = snapEnginePlaneToWorld([2, 3], plane);

    const local = snapEngineWorldToPlane(world, plane);

    return local.coplanar && sameData(local.point, [2, 3]);
  });

  check(
    "Off-plane world point detected",
    () =>
      snapEngineWorldToPlane([2, 1, -3], createFixtureSnapshot().plane)
        ?.coplanar === false,
  );

  check(
    "Canonical snapshot validation",
    () => validateSnapEngineSnapshot(createFixtureSnapshot()).valid,
  );

  check("Grid candidate proposal", () => {
    const result = evaluate([SNAP_MODE.GRID], [5.1, 0.1]);

    return (
      result.valid &&
      result.candidateCount === 1 &&
      sameData(result.candidates[0].localPoint, [5, 0])
    );
  });

  check("Endpoint candidate proposal", () =>
    evaluate([SNAP_MODE.ENDPOINT], [0, 0]).candidates.some(
      (candidate) => candidate.mode === SNAP_MODE.ENDPOINT,
    ),
  );

  check("Midpoint candidate proposal", () =>
    evaluate([SNAP_MODE.MIDPOINT]).candidates.some(
      (candidate) => candidate.mode === SNAP_MODE.MIDPOINT,
    ),
  );

  check("Center candidate proposal", () =>
    evaluate([SNAP_MODE.CENTER]).candidates.some(
      (candidate) => candidate.mode === SNAP_MODE.CENTER,
    ),
  );

  check("Intersection candidate proposal", () =>
    evaluate([SNAP_MODE.INTERSECTION]).candidates.some(
      (candidate) => candidate.mode === SNAP_MODE.INTERSECTION,
    ),
  );

  check("Nearest candidate proposal", () =>
    evaluate([SNAP_MODE.NEAREST], [5, 0.2]).candidates.some(
      (candidate) => candidate.mode === SNAP_MODE.NEAREST,
    ),
  );

  check("Perpendicular candidate proposal", () =>
    evaluate([SNAP_MODE.PERPENDICULAR], [5, 0.2]).candidates.some(
      (candidate) => candidate.mode === SNAP_MODE.PERPENDICULAR,
    ),
  );

  check(
    "World tolerance filtering",
    () =>
      evaluate([SNAP_MODE.CENTER], [20, 20]).status ===
      SNAP_ENGINE_STATUS.EMPTY,
  );

  check("Pixel tolerance filtering", () => {
    const snapshot = createFixtureSnapshot();

    snapshot.viewport.pixelsPerMillimeter = 100;

    const request = createSnapEngineRequest({
      id: "pixel-fixture",
      snapshot,
      pointerLocal: [5, 0.5],
      modes: [SNAP_MODE.CENTER],
    });

    return (
      evaluateSnapEngine(request, snapshot, { now: () => 0 }).candidateCount ===
      0
    );
  });

  check("Hidden reference excluded", () => {
    const { snapshot, request } = fixture([SNAP_MODE.CENTER]);

    snapshot.references[2].visible = false;

    return (
      evaluateSnapEngine(request, snapshot, { now: () => 0 }).candidateCount ===
      0
    );
  });

  check("Locked reference excluded by policy", () => {
    const { snapshot, request } = fixture([SNAP_MODE.CENTER]);

    snapshot.references[2].locked = true;

    return (
      evaluateSnapEngine(request, snapshot, { now: () => 0 }).candidateCount ===
      0
    );
  });

  check("Duplicate reference identifier rejected", () => {
    const snapshot = createFixtureSnapshot();

    snapshot.references.push(cloneData(snapshot.references[0]));

    return !validateSnapEngineSnapshot(snapshot).valid;
  });

  check("Object-local transforms rejected", () => {
    const snapshot = createFixtureSnapshot();

    snapshot.references[0].transformMode = "object-local";

    return !validateSnapEngineSnapshot(snapshot).valid;
  });

  check("Reflected source rejected", () => {
    const snapshot = createFixtureSnapshot();

    snapshot.references[0].reflectionParity = -1;

    return !validateSnapEngineSnapshot(snapshot).valid;
  });

  check("Stale workspace revision rejected", () => {
    const { snapshot, request } = fixture();

    snapshot.workspace.revision += 1;

    return !validateSnapEngineRequest(request, snapshot).valid;
  });

  check("Stale sketch revision rejected", () => {
    const { snapshot, request } = fixture();

    snapshot.sketch.revision += 1;

    return !validateSnapEngineRequest(request, snapshot).valid;
  });

  check("Stale plane revision rejected", () => {
    const { snapshot, request } = fixture();

    snapshot.planeRevision += 1;

    return !validateSnapEngineRequest(request, snapshot).valid;
  });

  check("Stale viewport revision rejected", () => {
    const { snapshot, request } = fixture();

    snapshot.viewport.revision += 1;

    return !validateSnapEngineRequest(request, snapshot).valid;
  });

  check("Stale configuration revision rejected", () => {
    const { snapshot, request } = fixture();

    snapshot.configuration = {
      ...snapshot.configuration,
      revision: 1,
    };

    return !validateSnapEngineRequest(request, snapshot).valid;
  });

  check("Stale entity revision rejected", () => {
    const { snapshot, request } = fixture();

    snapshot.references[0].entity.revision = 1;

    snapshot.references[0].entityRevision = 1;

    return !validateSnapEngineRequest(request, snapshot).valid;
  });

  check("Coordinate mismatch rejected", () => {
    const { snapshot, request } = fixture();

    const modified = {
      ...request,
      pointerWorld: [50, 0, 0],
    };

    return !validateSnapEngineRequest(modified, snapshot).valid;
  });

  check(
    "Angular mode remains blocked",
    () => evaluate([SNAP_MODE.ANGLE]).status === SNAP_ENGINE_STATUS.BLOCKED,
  );

  check(
    "Tangent mode remains blocked",
    () => evaluate([SNAP_MODE.TANGENT]).status === SNAP_ENGINE_STATUS.BLOCKED,
  );

  check("Deterministic result generation", () =>
    sameData(evaluate(), evaluate()),
  );

  check("Reference ordering independence", () => {
    const { snapshot, request } = fixture();

    const first = evaluateSnapEngine(request, snapshot, { now: () => 0 });

    snapshot.references.reverse();

    const second = evaluateSnapEngine(request, snapshot, { now: () => 0 });

    return first.valid && second.valid && sameData(first, second);
  });

  check("Immutable request", () => {
    const { request } = fixture();

    return Object.isFrozen(request) && Object.isFrozen(request.pointerLocal);
  });

  check("Immutable candidate result", () => {
    const result = evaluate();

    return (
      result.valid &&
      result.candidateCount > 0 &&
      Object.isFrozen(result) &&
      Object.isFrozen(result.candidates) &&
      Object.isFrozen(result.candidates[0])
    );
  });

  check("No automatic candidate selection", () => {
    const result = evaluate();

    return (
      result.valid &&
      result.selectedCandidateId === null &&
      result.candidates.every((candidate) => candidate.selected === false)
    );
  });

  check("No candidate application", () => {
    const result = evaluate();

    return (
      result.valid &&
      result.appliedCandidateId === null &&
      result.workspaceMutated === false
    );
  });

  check("Cancellation produces no partial result", () => {
    const { snapshot, request } = fixture();

    const result = evaluateSnapEngine(request, snapshot, {
      signal: { aborted: true },
      now: () => 0,
    });

    return (
      result.status === SNAP_ENGINE_STATUS.CANCELLED &&
      result.candidateCount === 0
    );
  });

  check("Timeout produces no partial result", () => {
    const { snapshot, request } = fixture();

    let time = 0;

    const result = evaluateSnapEngine(request, snapshot, {
      now: () => {
        time += LIMITS.maximumDurationMs;

        return time;
      },
    });

    return (
      result.status === SNAP_ENGINE_STATUS.TIMED_OUT &&
      result.candidateCount === 0
    );
  });

  check(
    "Resource overflow rejected",
    () =>
      !validateSnapEngineResourceBudget({
        candidates: LIMITS.maximumCandidates + 1,
      }).valid,
  );

  check("Atomic result validation", () => {
    const { snapshot, request } = fixture();

    const result = evaluateSnapEngine(request, snapshot, { now: () => 0 });

    return validateSnapEngineResult(result, request, snapshot).valid;
  });

  check("Tampered result rejected", () => {
    const { snapshot, request } = fixture();

    const result = cloneData(
      evaluateSnapEngine(request, snapshot, { now: () => 0 }),
    );

    result.selectedCandidateId = "unauthorized-selection";

    return !validateSnapEngineResult(result, request, snapshot).valid;
  });

  check(
    "Active snapping execution blocked",
    () => executeSnapping().status === SNAP_ENGINE_STATUS.BLOCKED,
  );

  check(
    "Candidate application blocked",
    () => applySnapCandidate().status === SNAP_ENGINE_STATUS.BLOCKED,
  );

  check(
    "Restricted capabilities disabled",
    () => inspectSnapEngineRestrictions().valid,
  );

  const passed = checks.filter((entry) => entry.passed).length;

  const failed = checks.length - passed;

  return freezeDeep({
    version: SNAP_ENGINE_VERSION,
    phase: SNAP_ENGINE_PHASE,
    passed: failed === 0,
    summary: {
      total: checks.length,
      passed,
      failed,
      percentage:
        checks.length === 0
          ? 0
          : Number(((passed / checks.length) * 100).toFixed(2)),
    },
    checks,
    isolatedChecksExecuted: true,
    applicationRuntimeVerified: false,
    technicalAcceptancePassed: false,
    executionEnabled: false,
    applicationEnabled: false,
  });
}

// ============================================================
// 27. DIAGNOSTIC REPORT HELPERS
// ============================================================

export function getSnapEngineFailedChecks(selfCheckReport) {
  return freezeDeep(
    (selfCheckReport?.checks ?? []).filter((entry) => entry.passed === false),
  );
}

export function serializeSnapEngineReport(diagnosticReport) {
  return JSON.stringify(diagnosticReport, null, 2);
}

export function printSnapEngineReport(
  diagnosticReport = runSnapEngineSelfChecks(),
) {
  console.table(diagnosticReport.checks ?? []);

  console.log(diagnosticReport.summary ?? diagnosticReport);

  return diagnosticReport;
}

// ============================================================
// 28. DEFAULT SERVICE EXPORT
// ============================================================

const snapEngineService = Object.freeze({
  version: SNAP_ENGINE_VERSION,
  phase: SNAP_ENGINE_PHASE,
  mode: SNAP_ENGINE_MODE,

  supportedModes: SNAP_ENGINE_SUPPORTED_MODES,

  blockedModes: SNAP_ENGINE_BLOCKED_MODES,

  limits: SNAP_ENGINE_LIMITS,

  createConfiguration: createSnapEngineConfiguration,

  validateConfiguration: validateSnapEngineConfiguration,

  createSnapshot: createSnapEngineSnapshot,

  tryCreateSnapshot: tryCreateSnapEngineSnapshot,

  validateSnapshot: validateSnapEngineSnapshot,

  createRevisionToken: createSnapEngineRevisionToken,

  validateRevisionToken: validateSnapEngineRevisionToken,

  createRequest: createSnapEngineRequest,

  tryCreateRequest: tryCreateSnapEngineRequest,

  validateRequest: validateSnapEngineRequest,

  createAngularContract: createSnapEngineAngularContract,

  evaluate: evaluateSnapEngine,

  createCandidate: createSnapEngineCandidate,

  tryCreateCandidate: tryCreateSnapEngineCandidate,

  validateCandidate: validateSnapEngineCandidate,

  validateResult: validateSnapEngineResult,

  compareCandidates: compareSnapEngineCandidates,

  areCandidatesDuplicate: areSnapEngineCandidatesDuplicate,

  validateResourceBudget: validateSnapEngineResourceBudget,

  getExecutionStatus: getSnapEngineExecutionStatus,

  execute: executeSnapping,
  applyCandidate: applySnapCandidate,
  selectCandidate: selectSnapCandidate,

  inspectDependencies: inspectSnapEngineDependencies,

  inspectRestrictions: inspectSnapEngineRestrictions,

  diagnostics: createSnapEngineDiagnostics,

  selfChecks: runSnapEngineSelfChecks,

  getFailedChecks: getSnapEngineFailedChecks,

  serializeReport: serializeSnapEngineReport,

  printReport: printSnapEngineReport,
});

export default snapEngineService;

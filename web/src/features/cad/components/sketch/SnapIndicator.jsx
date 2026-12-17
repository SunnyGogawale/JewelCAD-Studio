import { memo, useMemo } from "react";

import { Box, Typography, useTheme } from "@mui/material";

import { alpha } from "@mui/material/styles";

import {
  BASIC_TOOLS_DEFAULT_CONFIG,
  BASIC_TOOLS_COORDINATES,
  BASIC_TOOLS_RESTRICTED_CAPABILITIES,
} from "../../config/basicToolsConfig.js";

import { BASIC_SNAP_MODE as SNAP_MODE } from "../../constants/basicToolsConstants.js";

import { validateBasicSerializablePayload as validateSerializablePayload } from "../../utils/basicToolsUtils.js";

import {
  getConstructionPlaneBasis,
  planeToWorldCoordinates,
} from "../../utils/workspaceUtils.js";

import { isSketchIdentifier } from "../../sketch/sketchTypes.js";

import * as snapConfigModule from "../../snapping/snapConfig.js";

import * as snapUtilsModule from "../../snapping/snapUtils.js";

import * as snapEngineModule from "../../snapping/snapEngine.js";

// ============================================================
// 1. MODULE METADATA
// ============================================================

export const SNAP_INDICATOR_VERSION = "1.0.0";

export const SNAP_INDICATOR_PHASE = "5.5.6";

export const SNAP_INDICATOR_CONTRACT_VERSION = 1;

export const SNAP_INDICATOR_MODE = "presentation-only";

export const SNAP_INDICATOR_EXECUTION_ENABLED = false;

export const SNAP_INDICATOR_APPLICATION_ENABLED = false;

const config = BASIC_TOOLS_DEFAULT_CONFIG;
const EMPTY_PROJECTIONS = Object.freeze([]);

// ============================================================
// 2. PRESENTATION CONSTANTS
// ============================================================

export const SNAP_INDICATOR_STATUS = Object.freeze({
  DISABLED: "disabled",
  EMPTY: "empty",
  READY: "ready",
  INVALID: "invalid",
  STALE: "stale",
  BLOCKED: "blocked",
  CLIPPED: "clipped",
});

export const SNAP_INDICATOR_CODES = Object.freeze({
  OK: "ok",
  INVALID_PROPS: "invalid-props",
  INVALID_IDENTIFIER: "invalid-identifier",
  INVALID_CANDIDATE: "invalid-candidate",
  INVALID_RESULT: "invalid-result",
  INVALID_VIEWPORT: "invalid-viewport",
  INVALID_PROJECTION: "invalid-projection",
  INVALID_REVISION: "invalid-revision",
  INVALID_DISTANCE: "invalid-distance",
  INVALID_COORDINATES: "invalid-coordinates",
  INVALID_CONFIGURATION: "invalid-configuration",
  NON_SERIALIZABLE: "non-serializable",
  DUPLICATE_IDENTIFIER: "duplicate-identifier",
  DUPLICATE_PROJECTION: "duplicate-projection",
  MISSING_PROJECTION: "missing-projection",
  STALE_CANDIDATE: "stale-candidate",
  STALE_RESULT: "stale-result",
  STALE_PROJECTION: "stale-projection",
  UNSUPPORTED_MODE: "unsupported-mode",
  RESOURCE_LIMIT: "resource-limit",
  RESTRICTED_CAPABILITY: "restricted-capability",
  INTEGRATION_UNVERIFIED: "integration-unverified",
});

const CODE = SNAP_INDICATOR_CODES;

const STATUS = SNAP_INDICATOR_STATUS;

export const SNAP_INDICATOR_SUPPORTED_MODES = Object.freeze([
  SNAP_MODE.GRID,
  SNAP_MODE.ENDPOINT,
  SNAP_MODE.MIDPOINT,
  SNAP_MODE.CENTER,
  SNAP_MODE.INTERSECTION,
  SNAP_MODE.NEAREST,
  SNAP_MODE.PERPENDICULAR,
]);

export const SNAP_INDICATOR_BLOCKED_MODES = Object.freeze([
  SNAP_MODE.TANGENT,
  SNAP_MODE.ANGLE,
]);

export const SNAP_INDICATOR_LABELS = Object.freeze({
  [SNAP_MODE.GRID]: "Grid",
  [SNAP_MODE.ENDPOINT]: "Endpoint",
  [SNAP_MODE.MIDPOINT]: "Midpoint",
  [SNAP_MODE.CENTER]: "Center",
  [SNAP_MODE.INTERSECTION]: "Intersection",
  [SNAP_MODE.NEAREST]: "Nearest",
  [SNAP_MODE.PERPENDICULAR]: "Perpendicular",
  [SNAP_MODE.TANGENT]: "Tangent",
  [SNAP_MODE.ANGLE]: "Angular",
});

// ============================================================
// 3. CENTRALIZED PRESENTATION LIMITS
// ============================================================

export const SNAP_INDICATOR_LIMITS = Object.freeze({
  maximumCandidates: config.snapping.maximumCandidates,

  maximumVisibleCandidates: 32,

  defaultVisibleCandidates: 8,

  minimumMarkerSize: 12,

  maximumMarkerSize: 40,

  defaultMarkerSize: 20,

  minimumViewportDimension: 1,

  maximumViewportDimension: 32768,

  maximumProjectionMagnitude: 1000000,

  maximumCoordinateMagnitude: config.numeric.maximumCoordinateMagnitude,

  minimumWorldTolerance: config.snapping.minimumWorldTolerance ?? 0.000001,

  maximumWorldTolerance: config.snapping.maximumWorldTolerance ?? 10,

  minimumPixelTolerance: config.snapping.minimumPixelTolerance ?? 2,

  maximumPixelTolerance: config.snapping.maximumPixelTolerance ?? 50,

  defaultWorldTolerance: config.snapping.worldTolerance,

  defaultPixelTolerance: config.snapping.pixelTolerance,

  maximumPriority: 1000,

  maximumIssues: 250,

  coordinateTolerance: config.tolerances.linear,

  maximumPayloadBytes: config.commands.maximumPayloadBytes,
});

const LIMITS = SNAP_INDICATOR_LIMITS;

export const SNAP_INDICATOR_DEFAULT_OPTIONS = Object.freeze({
  markerSize: LIMITS.defaultMarkerSize,

  maximumVisibleCandidates: LIMITS.defaultVisibleCandidates,

  worldTolerance: LIMITS.defaultWorldTolerance,

  pixelTolerance: LIMITS.defaultPixelTolerance,

  showLabels: true,

  showPriority: true,

  showWorldDistance: true,

  showPixelDistance: true,

  showStatus: false,

  announceStatus: true,

  responsiveMarkers: true,
});

// ============================================================
// 4. GENERAL DATA UTILITIES
// ============================================================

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

function isNumberInRange(value, minimum, maximum) {
  return isFiniteNumber(value) && value >= minimum && value <= maximum;
}

function isRevision(value) {
  return Number.isSafeInteger(value) && value >= 0;
}

function isIdentifier(value) {
  return isSketchIdentifier(value);
}

function compareText(first, second) {
  if (first === second) {
    return 0;
  }

  return first < second ? -1 : 1;
}

function freezeDeep(value) {
  if (value !== null && typeof value === "object") {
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

  return Object.is(value, -0) ? 0 : value;
}

function canonicalString(value) {
  return JSON.stringify(canonicalize(value));
}

function sameData(first, second) {
  return canonicalString(first) === canonicalString(second);
}

function hasExactKeys(value, keys) {
  return (
    isPlainObject(value) &&
    Object.keys(value).length === keys.length &&
    keys.every((key) => Object.prototype.hasOwnProperty.call(value, key))
  );
}

function clamp(value, minimum, maximum) {
  return Math.min(maximum, Math.max(minimum, value));
}

// ============================================================
// 5. VALIDATION REPORT FOUNDATION
// ============================================================

export function createSnapIndicatorIssue(code, path, message) {
  return Object.freeze({
    code,
    path,
    message,
    severity: "error",
  });
}

function createIssueCollector() {
  const issues = [];

  let truncated = false;

  return {
    add(code, path, message) {
      if (issues.length >= LIMITS.maximumIssues) {
        truncated = true;
        return;
      }

      issues.push(createSnapIndicatorIssue(code, path, message));
    },

    append(report, prefix = "") {
      if (!report || report.valid !== true) {
        if (!Array.isArray(report?.issues) || report.issues.length === 0) {
          this.add(
            CODE.INVALID_PROPS,
            prefix || "validation",
            "Upstream validation failed.",
          );

          return;
        }

        for (const issue of report.issues) {
          this.add(
            issue.code ?? CODE.INVALID_PROPS,

            prefix
              ? `${prefix}.${issue.path ?? "value"}`
              : (issue.path ?? "value"),

            issue.message ?? "Validation failed.",
          );
        }
      }

      if (report?.issuesTruncated === true || report?.complete === false) {
        truncated = true;
      }
    },

    get valid() {
      return issues.length === 0 && !truncated;
    },

    get issues() {
      return issues;
    },

    get truncated() {
      return truncated;
    },
  };
}

function createReport(collector, details = {}) {
  return freezeDeep({
    ...details,

    version: SNAP_INDICATOR_VERSION,

    contractVersion: SNAP_INDICATOR_CONTRACT_VERSION,

    valid: collector.valid,

    code: collector.valid
      ? CODE.OK
      : (collector.issues[0]?.code ?? CODE.RESOURCE_LIMIT),

    issueCount: collector.issues.length,

    issues: [...collector.issues],

    issuesTruncated: collector.truncated,

    presentationOnly: true,

    executionEnabled: false,

    applicationEnabled: false,

    workspaceMutated: false,

    geometryGenerated: false,

    technicalAcceptancePassed: false,
  });
}

function failure(code, path, message) {
  const collector = createIssueCollector();

  collector.add(code, path, message);

  return createReport(collector);
}

export class SnapIndicatorError extends Error {
  constructor(message, report) {
    super(message);

    this.name = "SnapIndicatorError";

    this.report = report;

    this.issues = report?.issues ?? [];
  }
}

function requireValid(report, message) {
  if (!report.valid) {
    throw new SnapIndicatorError(message, report);
  }
}

// ============================================================
// 6. SERIALIZATION VALIDATION
// ============================================================

export function validateSnapIndicatorData(value) {
  try {
    const report = validateSerializablePayload(value);

    if (report.valid !== true || report.complete === false) {
      return failure(
        CODE.NON_SERIALIZABLE,
        "data",
        "Data violates the shared serialization contract.",
      );
    }

    const serialized = JSON.stringify(value);

    if (typeof serialized !== "string") {
      return failure(CODE.NON_SERIALIZABLE, "data", "Invalid serialized data.");
    }

    const byteLength =
      typeof TextEncoder !== "undefined"
        ? new TextEncoder().encode(serialized).length
        : serialized.length * 3;

    if (byteLength > LIMITS.maximumPayloadBytes) {
      return failure(
        CODE.RESOURCE_LIMIT,
        "data",
        "Presentation payload exceeds its byte budget.",
      );
    }

    return createReport(createIssueCollector(), { byteLength });
  } catch {
    return failure(
      CODE.NON_SERIALIZABLE,
      "data",
      "Presentation data could not be validated.",
    );
  }
}

// ============================================================
// 7. SNAP MODE SUPPORT
// ============================================================

export function isKnownSnapIndicatorMode(mode) {
  return Object.prototype.hasOwnProperty.call(SNAP_INDICATOR_LABELS, mode);
}

export function isSnapIndicatorModeSupported(mode) {
  return SNAP_INDICATOR_SUPPORTED_MODES.includes(mode);
}

export function isSnapIndicatorModeBlocked(mode) {
  return SNAP_INDICATOR_BLOCKED_MODES.includes(mode);
}

export function getSnapIndicatorLabel(mode) {
  return isKnownSnapIndicatorMode(mode)
    ? SNAP_INDICATOR_LABELS[mode]
    : "Unsupported snap";
}

// ============================================================
// 8. PRESENTATION OPTIONS VALIDATION
// ============================================================

export function validateSnapIndicatorOptions(options) {
  const serialization = validateSnapIndicatorData(options);

  if (!serialization.valid) {
    return serialization;
  }

  const collector = createIssueCollector();

  if (!hasExactKeys(options, Object.keys(SNAP_INDICATOR_DEFAULT_OPTIONS))) {
    return failure(
      CODE.INVALID_CONFIGURATION,
      "options",
      "Unexpected or missing presentation options.",
    );
  }

  if (
    !isNumberInRange(
      options.markerSize,
      LIMITS.minimumMarkerSize,
      LIMITS.maximumMarkerSize,
    )
  ) {
    collector.add(
      CODE.INVALID_CONFIGURATION,
      "options.markerSize",
      "Marker size exceeds its supported range.",
    );
  }

  if (
    !Number.isSafeInteger(options.maximumVisibleCandidates) ||
    options.maximumVisibleCandidates < 1 ||
    options.maximumVisibleCandidates > LIMITS.maximumVisibleCandidates
  ) {
    collector.add(
      CODE.RESOURCE_LIMIT,
      "options.maximumVisibleCandidates",
      "Visible candidate budget exceeded.",
    );
  }

  if (
    !isNumberInRange(
      options.worldTolerance,
      LIMITS.minimumWorldTolerance,
      LIMITS.maximumWorldTolerance,
    )
  ) {
    collector.add(
      CODE.INVALID_CONFIGURATION,
      "options.worldTolerance",
      "Invalid world-space tolerance.",
    );
  }

  if (
    !isNumberInRange(
      options.pixelTolerance,
      LIMITS.minimumPixelTolerance,
      LIMITS.maximumPixelTolerance,
    )
  ) {
    collector.add(
      CODE.INVALID_CONFIGURATION,
      "options.pixelTolerance",
      "Invalid pixel-space tolerance.",
    );
  }

  for (const field of [
    "showLabels",
    "showPriority",
    "showWorldDistance",
    "showPixelDistance",
    "showStatus",
    "announceStatus",
    "responsiveMarkers",
  ]) {
    if (typeof options[field] !== "boolean") {
      collector.add(
        CODE.INVALID_CONFIGURATION,
        `options.${field}`,
        "Presentation option must be boolean.",
      );
    }
  }

  return createReport(collector);
}

export function createSnapIndicatorOptions(overrides = {}) {
  requireValid(
    validateSnapIndicatorData(overrides),
    "Invalid presentation option overrides.",
  );

  if (!isPlainObject(overrides)) {
    throw new SnapIndicatorError(
      "Options must be a plain object.",
      failure(CODE.INVALID_CONFIGURATION, "options", "Invalid options object."),
    );
  }

  const options = {
    ...SNAP_INDICATOR_DEFAULT_OPTIONS,
    ...overrides,
  };

  requireValid(
    validateSnapIndicatorOptions(options),
    "Invalid presentation options.",
  );

  return immutableData(options);
}

// ============================================================
// 9. VIEWPORT DESCRIPTOR CONTRACT
// ============================================================
//
// All projection coordinates are relative to the
// viewport's top-left corner, in CSS pixels.
//
// Device-pixel-ratio conversion must be completed
// by the external projection provider.
//
// ============================================================

export function validateSnapIndicatorViewport(viewport) {
  const serialization = validateSnapIndicatorData(viewport);

  if (!serialization.valid) {
    return serialization;
  }

  if (
    !hasExactKeys(viewport, [
      "id",
      "revision",
      "width",
      "height",
      "coordinateSpace",
    ])
  ) {
    return failure(
      CODE.INVALID_VIEWPORT,
      "viewport",
      "Invalid viewport descriptor structure.",
    );
  }

  const collector = createIssueCollector();

  if (!isIdentifier(viewport.id)) {
    collector.add(
      CODE.INVALID_IDENTIFIER,
      "viewport.id",
      "Invalid viewport identifier.",
    );
  }

  if (!isRevision(viewport.revision)) {
    collector.add(
      CODE.INVALID_REVISION,
      "viewport.revision",
      "Invalid viewport revision.",
    );
  }

  for (const dimension of ["width", "height"]) {
    if (
      !isNumberInRange(
        viewport[dimension],
        LIMITS.minimumViewportDimension,
        LIMITS.maximumViewportDimension,
      )
    ) {
      collector.add(
        CODE.INVALID_VIEWPORT,
        `viewport.${dimension}`,
        "Viewport dimension is outside its supported range.",
      );
    }
  }

  if (viewport.coordinateSpace !== "viewport-css-pixels") {
    collector.add(
      CODE.INVALID_COORDINATES,
      "viewport.coordinateSpace",
      "Only viewport-relative CSS pixels are supported.",
    );
  }

  return createReport(collector);
}

export function createSnapIndicatorViewport(input) {
  requireValid(
    validateSnapIndicatorViewport(input),
    "Invalid viewport descriptor.",
  );

  return immutableData(input);
}

// ============================================================
// 10. REVISION CONTEXT CONTRACT
// ============================================================
//
// This is a presentation adapter contract.
// It is not a replacement for workspaceStore.js
// or the upstream snapping request contract.
//
// ============================================================

const REVISION_KEYS = Object.freeze([
  "requestId",
  "revisionToken",
  "workspaceId",
  "workspaceRevision",
  "sketchId",
  "sketchRevision",
  "planeId",
  "planeRevision",
  "viewportId",
  "viewportRevision",
  "configurationRevision",
  "entityRevisions",
]);

export function validateSnapIndicatorRevisionContext(context) {
  const serialization = validateSnapIndicatorData(context);

  if (!serialization.valid) {
    return serialization;
  }

  if (!hasExactKeys(context, REVISION_KEYS)) {
    return failure(
      CODE.INVALID_REVISION,
      "revisionContext",
      "Invalid revision context structure.",
    );
  }

  const collector = createIssueCollector();

  for (const field of [
    "requestId",
    "workspaceId",
    "sketchId",
    "planeId",
    "viewportId",
  ]) {
    if (!isIdentifier(context[field])) {
      collector.add(
        CODE.INVALID_IDENTIFIER,
        `revisionContext.${field}`,
        "Invalid revision context identifier.",
      );
    }
  }

  for (const field of [
    "workspaceRevision",
    "sketchRevision",
    "planeRevision",
    "viewportRevision",
    "configurationRevision",
  ]) {
    if (!isRevision(context[field])) {
      collector.add(
        CODE.INVALID_REVISION,
        `revisionContext.${field}`,
        "Invalid revision value.",
      );
    }
  }

  if (
    context.revisionToken === null ||
    (typeof context.revisionToken !== "string" &&
      !isPlainObject(context.revisionToken)) ||
    context.revisionToken === ""
  ) {
    collector.add(
      CODE.INVALID_REVISION,
      "revisionContext.revisionToken",
      "Missing or unsupported revision token.",
    );
  }

  if (
    !Array.isArray(context.entityRevisions) ||
    context.entityRevisions.length > config.sketch.maximumEntitiesPerSketch
  ) {
    collector.add(
      CODE.RESOURCE_LIMIT,
      "revisionContext.entityRevisions",
      "Entity revision budget exceeded.",
    );

    return createReport(collector);
  }

  const identifiers = new Set();

  for (const entry of context.entityRevisions) {
    if (
      !hasExactKeys(entry, ["entityId", "revision"]) ||
      !isIdentifier(entry.entityId) ||
      !isRevision(entry.revision)
    ) {
      collector.add(
        CODE.INVALID_REVISION,
        "revisionContext.entityRevisions",
        "Invalid entity revision entry.",
      );

      continue;
    }

    if (identifiers.has(entry.entityId)) {
      collector.add(
        CODE.DUPLICATE_IDENTIFIER,
        "revisionContext.entityRevisions",
        "Duplicate entity revision identifier.",
      );
    }

    identifiers.add(entry.entityId);
  }

  return createReport(collector);
}

export function createSnapIndicatorRevisionContext(context) {
  requireValid(
    validateSnapIndicatorRevisionContext(context),
    "Invalid revision context.",
  );

  const normalized = cloneData(context);

  normalized.entityRevisions.sort((first, second) =>
    compareText(first.entityId, second.entityId),
  );

  return immutableData(normalized);
}

export function validateSnapIndicatorFreshness(
  candidateContext,
  currentContext,
) {
  const collector = createIssueCollector();

  collector.append(
    validateSnapIndicatorRevisionContext(candidateContext),
    "candidateContext",
  );

  collector.append(
    validateSnapIndicatorRevisionContext(currentContext),
    "currentContext",
  );

  if (!collector.valid) {
    return createReport(collector);
  }

  const first = createSnapIndicatorRevisionContext(candidateContext);

  const second = createSnapIndicatorRevisionContext(currentContext);

  if (!sameData(first, second)) {
    collector.add(
      CODE.STALE_RESULT,
      "revisionContext",
      "Workspace, sketch, entity, plane, viewport or configuration revision changed.",
    );
  }

  return createReport(collector, {
    freshnessVerified: collector.valid,
  });
}

// ============================================================
// 11. CONSTRUCTION PLANE CONTRACT
// ============================================================

function isCoordinateArray(value, dimension) {
  return (
    Array.isArray(value) &&
    value.length === dimension &&
    value.every((coordinate) =>
      isNumberInRange(
        coordinate,
        -LIMITS.maximumCoordinateMagnitude,
        LIMITS.maximumCoordinateMagnitude,
      ),
    )
  );
}

export function validateSnapIndicatorPlane(plane) {
  const serialization = validateSnapIndicatorData(plane);

  if (!serialization.valid) {
    return serialization;
  }

  if (
    !hasExactKeys(plane, [
      "id",
      "revision",
      "type",
      "origin",
      "lengthUnit",
      "angleUnit",
      "handedness",
      "upAxis",
    ])
  ) {
    return failure(
      CODE.INVALID_COORDINATES,
      "plane",
      "Invalid construction plane adapter.",
    );
  }

  const collector = createIssueCollector();

  if (!isIdentifier(plane.id) || !isRevision(plane.revision)) {
    collector.add(
      CODE.INVALID_REVISION,
      "plane",
      "Invalid construction plane identity.",
    );
  }

  if (
    !BASIC_TOOLS_COORDINATES.supportedPlanes.includes(plane.type) ||
    !getConstructionPlaneBasis(plane.type.toLowerCase())
  ) {
    collector.add(
      CODE.INVALID_COORDINATES,
      "plane.type",
      "Unsupported construction plane.",
    );
  }

  if (!isCoordinateArray(plane.origin, 3)) {
    collector.add(
      CODE.INVALID_COORDINATES,
      "plane.origin",
      "Invalid construction plane origin.",
    );
  }

  if (
    plane.lengthUnit !== "mm" ||
    plane.angleUnit !== "rad" ||
    plane.handedness !== "right" ||
    plane.upAxis !== "Y"
  ) {
    collector.add(
      CODE.INVALID_COORDINATES,
      "plane",
      "Construction plane coordinate contract mismatch.",
    );
  }

  return createReport(collector);
}

// ============================================================
// 12. LOCAL AND WORLD POINT COMPATIBILITY
// ============================================================

export function validateSnapIndicatorCoordinates(
  localPoint,
  worldPoint,
  plane,
) {
  const collector = createIssueCollector();

  collector.append(validateSnapIndicatorPlane(plane));

  if (!isCoordinateArray(localPoint, 2)) {
    collector.add(
      CODE.INVALID_COORDINATES,
      "localPoint",
      "Invalid construction-plane coordinates.",
    );
  }

  if (!isCoordinateArray(worldPoint, 3)) {
    collector.add(
      CODE.INVALID_COORDINATES,
      "worldPoint",
      "Invalid world-space coordinates.",
    );
  }

  if (!collector.valid) {
    return createReport(collector);
  }

  const expected = planeToWorldCoordinates({
    u: localPoint[0],
    v: localPoint[1],
    plane: plane.type.toLowerCase(),
    origin: plane.origin,
  });

  if (
    !expected ||
    ![expected.x, expected.y, expected.z].every(isFiniteNumber)
  ) {
    return failure(
      CODE.INVALID_COORDINATES,
      "worldPoint",
      "Construction plane conversion failed.",
    );
  }

  const difference = Math.hypot(
    expected.x - worldPoint[0],
    expected.y - worldPoint[1],
    expected.z - worldPoint[2],
  );

  if (difference > LIMITS.coordinateTolerance) {
    collector.add(
      CODE.INVALID_COORDINATES,
      "worldPoint",
      "Local and world coordinates are inconsistent.",
    );
  }

  return createReport(collector, {
    coordinateDifference: difference,

    coordinateCompatibilityVerified: collector.valid,
  });
}

// ============================================================
// 13. CANDIDATE ADAPTER CONTRACT
// ============================================================
//
// Only presentation-safe fields are copied.
//
// Source geometry, native handles, Three.js
// instances and command execution payloads
// are never retained by this component.
//
// ============================================================

const CANDIDATE_KEYS = Object.freeze([
  "id",
  "contractVersion",
  "requestId",
  "mode",
  "planeId",
  "planeRevision",
  "viewportId",
  "viewportRevision",
  "configurationRevision",
  "localPoint",
  "worldPoint",
  "worldDistance",
  "pixelDistance",
  "priority",
  "eligible",
  "selected",
  "applied",
  "executionEnabled",
  "applicationEnabled",
  "exactGeometryVerified",
]);

export function validateSnapIndicatorCandidate(candidate) {
  const serialization = validateSnapIndicatorData(candidate);

  if (!serialization.valid) {
    return serialization;
  }

  if (!hasExactKeys(candidate, CANDIDATE_KEYS)) {
    return failure(
      CODE.INVALID_CANDIDATE,
      "candidate",
      "Invalid presentation candidate structure.",
    );
  }

  const collector = createIssueCollector();

  for (const field of ["id", "requestId", "planeId", "viewportId"]) {
    if (!isIdentifier(candidate[field])) {
      collector.add(
        CODE.INVALID_IDENTIFIER,
        `candidate.${field}`,
        "Invalid candidate identifier.",
      );
    }
  }

  if (candidate.contractVersion !== SNAP_INDICATOR_CONTRACT_VERSION) {
    collector.add(
      CODE.INVALID_CANDIDATE,
      "candidate.contractVersion",
      "Unsupported presentation candidate version.",
    );
  }

  if (!isSnapIndicatorModeSupported(candidate.mode)) {
    collector.add(
      CODE.UNSUPPORTED_MODE,
      "candidate.mode",
      "Candidate mode is unsupported or blocked.",
    );
  }

  for (const field of [
    "planeRevision",
    "viewportRevision",
    "configurationRevision",
  ]) {
    if (!isRevision(candidate[field])) {
      collector.add(
        CODE.INVALID_REVISION,
        `candidate.${field}`,
        "Invalid candidate revision.",
      );
    }
  }

  if (!isCoordinateArray(candidate.localPoint, 2)) {
    collector.add(
      CODE.INVALID_COORDINATES,
      "candidate.localPoint",
      "Invalid local snap coordinates.",
    );
  }

  if (!isCoordinateArray(candidate.worldPoint, 3)) {
    collector.add(
      CODE.INVALID_COORDINATES,
      "candidate.worldPoint",
      "Invalid world snap coordinates.",
    );
  }

  if (
    !isNumberInRange(candidate.worldDistance, 0, LIMITS.maximumWorldTolerance)
  ) {
    collector.add(
      CODE.INVALID_DISTANCE,
      "candidate.worldDistance",
      "Invalid world-space distance.",
    );
  }

  if (
    !isNumberInRange(candidate.pixelDistance, 0, LIMITS.maximumPixelTolerance)
  ) {
    collector.add(
      CODE.INVALID_DISTANCE,
      "candidate.pixelDistance",
      "Invalid pixel-space distance.",
    );
  }

  if (
    !Number.isSafeInteger(candidate.priority) ||
    candidate.priority < 0 ||
    candidate.priority > LIMITS.maximumPriority
  ) {
    collector.add(
      CODE.INVALID_CANDIDATE,
      "candidate.priority",
      "Invalid candidate priority.",
    );
  }

  if (candidate.eligible !== true) {
    collector.add(
      CODE.INVALID_CANDIDATE,
      "candidate.eligible",
      "Ineligible candidates cannot be displayed.",
    );
  }

  for (const field of [
    "selected",
    "applied",
    "executionEnabled",
    "applicationEnabled",
    "exactGeometryVerified",
  ]) {
    if (candidate[field] !== false) {
      collector.add(
        CODE.RESTRICTED_CAPABILITY,
        `candidate.${field}`,
        "Active or exact geometry capabilities are not permitted.",
      );
    }
  }

  return createReport(collector);
}

export function createSnapIndicatorCandidate(sourceCandidate) {
  requireValid(
    validateSnapIndicatorData(sourceCandidate),
    "Invalid source candidate.",
  );

  if (!isPlainObject(sourceCandidate)) {
    throw new SnapIndicatorError(
      "Invalid source candidate.",
      failure(
        CODE.INVALID_CANDIDATE,
        "candidate",
        "Source candidate must be a plain object.",
      ),
    );
  }

  const candidate = Object.fromEntries(
    CANDIDATE_KEYS.map((key) => [key, sourceCandidate[key]]),
  );

  requireValid(
    validateSnapIndicatorCandidate(candidate),
    "Invalid presentation candidate.",
  );

  return immutableData(candidate);
}

export function tryCreateSnapIndicatorCandidate(sourceCandidate) {
  try {
    return freezeDeep({
      ok: true,

      value: createSnapIndicatorCandidate(sourceCandidate),

      issues: [],

      executionEnabled: false,
    });
  } catch (error) {
    return freezeDeep({
      ok: false,

      value: null,

      issues: error.issues ?? [
        createSnapIndicatorIssue(
          CODE.INVALID_CANDIDATE,
          "candidate",
          "Candidate factory rejected the input.",
        ),
      ],

      executionEnabled: false,
    });
  }
}

// ============================================================
// 14. CANDIDATE REVISION VALIDATION
// ============================================================

export function validateSnapIndicatorCandidateRevision(candidate, context) {
  const collector = createIssueCollector();

  collector.append(validateSnapIndicatorCandidate(candidate));

  collector.append(validateSnapIndicatorRevisionContext(context));

  if (!collector.valid) {
    return createReport(collector);
  }

  for (const field of [
    "requestId",
    "planeId",
    "planeRevision",
    "viewportId",
    "viewportRevision",
    "configurationRevision",
  ]) {
    if (candidate[field] !== context[field]) {
      collector.add(
        CODE.STALE_CANDIDATE,
        `candidate.${field}`,
        "Candidate revision does not match the current context.",
      );
    }
  }

  return createReport(collector);
}

// ============================================================
// 15. PRESENTATION BATCH CONTRACT
// ============================================================
//
// The batch must be created from an externally
// validated engine result.
//
// No engine evaluation is performed here.
//
// ============================================================

export function validateSnapIndicatorBatch(batch) {
  const serialization = validateSnapIndicatorData(batch);

  if (!serialization.valid) {
    return serialization;
  }

  if (
    !hasExactKeys(batch, [
      "contractVersion",
      "mode",
      "revisionContext",
      "candidates",
      "upstreamValidationVerified",
      "executionEnabled",
      "applicationEnabled",
    ])
  ) {
    return failure(
      CODE.INVALID_RESULT,
      "batch",
      "Invalid presentation batch structure.",
    );
  }

  const collector = createIssueCollector();

  if (
    batch.contractVersion !== SNAP_INDICATOR_CONTRACT_VERSION ||
    batch.mode !== SNAP_INDICATOR_MODE
  ) {
    collector.add(
      CODE.INVALID_RESULT,
      "batch",
      "Unsupported presentation batch contract.",
    );
  }

  if (batch.executionEnabled !== false || batch.applicationEnabled !== false) {
    collector.add(
      CODE.RESTRICTED_CAPABILITY,
      "batch",
      "Active batch capabilities are disabled.",
    );
  }

  if (batch.upstreamValidationVerified !== true) {
    collector.add(
      CODE.INTEGRATION_UNVERIFIED,
      "batch.upstreamValidationVerified",
      "Upstream engine result validation is required.",
    );
  }

  collector.append(validateSnapIndicatorRevisionContext(batch.revisionContext));

  if (
    !Array.isArray(batch.candidates) ||
    batch.candidates.length > LIMITS.maximumCandidates
  ) {
    collector.add(
      CODE.RESOURCE_LIMIT,
      "batch.candidates",
      "Candidate batch budget exceeded.",
    );

    return createReport(collector);
  }

  const identifiers = new Set();

  for (const candidate of batch.candidates) {
    const validation = validateSnapIndicatorCandidateRevision(
      candidate,
      batch.revisionContext,
    );

    collector.append(validation);

    if (!validation.valid) {
      continue;
    }

    if (identifiers.has(candidate.id)) {
      collector.add(
        CODE.DUPLICATE_IDENTIFIER,
        "batch.candidates",
        "Duplicate candidate identifier.",
      );
    }

    identifiers.add(candidate.id);
  }

  return createReport(collector, {
    candidateCount: batch.candidates.length,
  });
}

export function createSnapIndicatorBatch({
  engineResult,
  revisionContext,
  validateEngineResult,
}) {
  requireValid(
    validateSnapIndicatorData(engineResult),
    "Invalid engine result.",
  );

  requireValid(
    validateSnapIndicatorRevisionContext(revisionContext),
    "Invalid revision context.",
  );

  if (typeof validateEngineResult !== "function") {
    throw new SnapIndicatorError(
      "Engine result validation adapter is required.",
      failure(
        CODE.INTEGRATION_UNVERIFIED,
        "validateEngineResult",
        "No confirmed upstream validation adapter was supplied.",
      ),
    );
  }

  const immutableResult = immutableData(engineResult);

  const immutableContext = createSnapIndicatorRevisionContext(revisionContext);

  const upstreamValidation = validateEngineResult(
    immutableResult,
    immutableContext,
  );

  if (
    !isPlainObject(upstreamValidation) ||
    upstreamValidation.valid !== true ||
    upstreamValidation.complete === false
  ) {
    throw new SnapIndicatorError(
      "Engine result validation failed.",
      failure(
        CODE.INVALID_RESULT,
        "engineResult",
        "The supplied engine result was not validated.",
      ),
    );
  }

  if (
    immutableResult.valid !== true ||
    immutableResult.atomic !== true ||
    immutableResult.requestId !== immutableContext.requestId ||
    !sameData(immutableResult.revisionToken, immutableContext.revisionToken) ||
    !Array.isArray(immutableResult.candidates) ||
    immutableResult.candidates.length > LIMITS.maximumCandidates
  ) {
    throw new SnapIndicatorError(
      "Invalid or stale engine result.",
      failure(
        CODE.INVALID_RESULT,
        "engineResult",
        "Engine result is incompatible with the presentation context.",
      ),
    );
  }

  const batch = {
    contractVersion: SNAP_INDICATOR_CONTRACT_VERSION,

    mode: SNAP_INDICATOR_MODE,

    revisionContext: immutableContext,

    candidates: immutableResult.candidates.map(createSnapIndicatorCandidate),

    upstreamValidationVerified: true,

    executionEnabled: false,

    applicationEnabled: false,
  };

  requireValid(
    validateSnapIndicatorBatch(batch),
    "Invalid presentation batch.",
  );

  return immutableData(batch);
}

// ============================================================
// 16. EXTERNAL PROJECTION CONTRACT
// ============================================================
//
// No camera, renderer, raycaster, matrix or
// Three.js object is accepted by this module.
//
// ============================================================

const PROJECTION_KEYS = Object.freeze([
  "candidateId",
  "requestId",
  "viewportId",
  "viewportRevision",
  "x",
  "y",
  "depth",
  "visible",
  "coordinateSpace",
]);

export function validateSnapIndicatorProjection(projection) {
  const serialization = validateSnapIndicatorData(projection);

  if (!serialization.valid) {
    return serialization;
  }

  if (!hasExactKeys(projection, PROJECTION_KEYS)) {
    return failure(
      CODE.INVALID_PROJECTION,
      "projection",
      "Invalid projection descriptor structure.",
    );
  }

  const collector = createIssueCollector();

  for (const field of ["candidateId", "requestId", "viewportId"]) {
    if (!isIdentifier(projection[field])) {
      collector.add(
        CODE.INVALID_IDENTIFIER,
        `projection.${field}`,
        "Invalid projection identifier.",
      );
    }
  }

  if (!isRevision(projection.viewportRevision)) {
    collector.add(
      CODE.INVALID_REVISION,
      "projection.viewportRevision",
      "Invalid projection viewport revision.",
    );
  }

  for (const axis of ["x", "y"]) {
    if (
      !isNumberInRange(
        projection[axis],
        -LIMITS.maximumProjectionMagnitude,
        LIMITS.maximumProjectionMagnitude,
      )
    ) {
      collector.add(
        CODE.INVALID_PROJECTION,
        `projection.${axis}`,
        "Invalid projected coordinate.",
      );
    }
  }

  if (!isNumberInRange(projection.depth, -1, 1)) {
    collector.add(
      CODE.INVALID_PROJECTION,
      "projection.depth",
      "Projection depth must be normalized to [-1, 1].",
    );
  }

  if (typeof projection.visible !== "boolean") {
    collector.add(
      CODE.INVALID_PROJECTION,
      "projection.visible",
      "Projection visibility must be boolean.",
    );
  }

  if (projection.coordinateSpace !== "viewport-css-pixels") {
    collector.add(
      CODE.INVALID_COORDINATES,
      "projection.coordinateSpace",
      "Unsupported projection coordinate space.",
    );
  }

  return createReport(collector);
}

export function createSnapIndicatorProjection(projection) {
  requireValid(
    validateSnapIndicatorProjection(projection),
    "Invalid projection descriptor.",
  );

  return immutableData(projection);
}

export function validateSnapIndicatorProjectionCompatibility(
  projection,
  candidate,
  viewport,
) {
  const collector = createIssueCollector();

  collector.append(validateSnapIndicatorProjection(projection));

  collector.append(validateSnapIndicatorCandidate(candidate));

  collector.append(validateSnapIndicatorViewport(viewport));

  if (!collector.valid) {
    return createReport(collector);
  }

  if (
    projection.candidateId !== candidate.id ||
    projection.requestId !== candidate.requestId ||
    projection.viewportId !== viewport.id ||
    projection.viewportId !== candidate.viewportId ||
    projection.viewportRevision !== viewport.revision ||
    projection.viewportRevision !== candidate.viewportRevision
  ) {
    collector.add(
      CODE.STALE_PROJECTION,
      "projection",
      "Projection does not match the current candidate and viewport.",
    );
  }

  return createReport(collector);
}

// ============================================================
// 17. VIEWPORT BOUNDARY CLIPPING
// ============================================================

export function isSnapProjectionInsideViewport(projection, viewport) {
  if (
    !validateSnapIndicatorProjection(projection).valid ||
    !validateSnapIndicatorViewport(viewport).valid
  ) {
    return false;
  }

  return (
    projection.visible === true &&
    projection.x >= 0 &&
    projection.y >= 0 &&
    projection.x < viewport.width &&
    projection.y < viewport.height
  );
}

export function getResponsiveSnapMarkerSize(
  requestedSize,
  viewportWidth,
  responsive = true,
) {
  if (!isFiniteNumber(requestedSize) || !isFiniteNumber(viewportWidth)) {
    return LIMITS.defaultMarkerSize;
  }

  const multiplier = responsive && viewportWidth < 600 ? 0.85 : 1;

  return clamp(
    Math.round(requestedSize * multiplier),
    LIMITS.minimumMarkerSize,
    LIMITS.maximumMarkerSize,
  );
}

export function getSnapIndicatorLabelPlacement(
  projection,
  viewport,
  markerSize,
) {
  const gap = markerSize / 2 + 6;

  const horizontal = projection.x > viewport.width / 2 ? "left" : "right";

  const vertical = projection.y > viewport.height / 2 ? "above" : "below";

  const availableWidth =
    horizontal === "right"
      ? viewport.width - projection.x - gap
      : projection.x - gap;

  const availableHeight =
    vertical === "below"
      ? viewport.height - projection.y - gap
      : projection.y - gap;

  return Object.freeze({
    horizontal,

    vertical,

    gap,

    maximumWidth: Math.max(0, Math.min(220, availableWidth)),

    visible: availableWidth >= 72 && availableHeight >= 56,
  });
}

// ============================================================
// 18. DISTANCE AND PRIORITY PRESENTATION
// ============================================================

export function formatSnapWorldDistance(value) {
  if (!isFiniteNumber(value) || value < 0) {
    return "—";
  }

  if (value > 0 && value < 0.001) {
    return "< 0.001 mm";
  }

  return `${value.toFixed(3)} mm`;
}

export function formatSnapPixelDistance(value) {
  if (!isFiniteNumber(value) || value < 0) {
    return "—";
  }

  return `${value.toFixed(1)} px`;
}

export function formatSnapPriority(priority) {
  return Number.isSafeInteger(priority) && priority >= 0
    ? `P${priority}`
    : "P—";
}

export function isSnapCandidateWithinTolerance(candidate, options) {
  return (
    candidate.worldDistance <= options.worldTolerance &&
    candidate.pixelDistance <= options.pixelTolerance
  );
}

// ============================================================
// 19. RESOURCE BUDGET VALIDATION
// ============================================================

export function validateSnapIndicatorBudget({
  candidates = 0,
  projections = 0,
  visibleCandidates = 0,
} = {}) {
  const collector = createIssueCollector();

  const resources = [
    ["candidates", candidates, LIMITS.maximumCandidates],
    ["projections", projections, LIMITS.maximumCandidates],
    ["visibleCandidates", visibleCandidates, LIMITS.maximumVisibleCandidates],
  ];

  for (const [field, count, maximum] of resources) {
    if (!Number.isSafeInteger(count) || count < 0 || count > maximum) {
      collector.add(
        CODE.RESOURCE_LIMIT,
        field,
        "Presentation resource budget exceeded.",
      );
    }
  }

  return createReport(collector);
}

// ============================================================
// 20. PRESENTATION MODEL
// ============================================================

function createPresentationModel(status, collector, details = {}) {
  return createReport(collector, {
    status,

    markers: collector.valid ? (details.markers ?? []) : [],

    candidateCount: details.candidateCount ?? 0,

    visibleCount: collector.valid ? (details.markers?.length ?? 0) : 0,

    clippedCount: details.clippedCount ?? 0,

    filteredCount: details.filteredCount ?? 0,

    truncatedCount: details.truncatedCount ?? 0,

    selectedCandidateId: null,

    appliedCandidateId: null,

    automaticSelectionEnabled: false,

    pointerInteractionEnabled: false,

    atomic: true,

    runtimeVerified: false,
  });
}

// ============================================================
// 21. PURE PRESENTATION MODEL BUILDER
// ============================================================
//
// Candidate order is preserved from the upstream
// engine. No ranking, automatic selection or
// nearest-candidate search occurs here.
//
// ============================================================

export function buildSnapIndicatorPresentation({
  enabled = false,
  batch = null,
  currentContext = null,
  viewport = null,
  plane = null,
  projections = [],
  options = SNAP_INDICATOR_DEFAULT_OPTIONS,
} = {}) {
  const collector = createIssueCollector();

  if (typeof enabled !== "boolean") {
    collector.add(CODE.INVALID_PROPS, "enabled", "Enabled must be a boolean.");

    return createPresentationModel(STATUS.INVALID, collector);
  }

  if (!enabled) {
    return createPresentationModel(STATUS.DISABLED, collector);
  }

  try {
    collector.append(inspectSnapIndicatorRestrictions());

    if (!collector.valid) {
      return createPresentationModel(STATUS.BLOCKED, collector);
    }

    collector.append(validateSnapIndicatorOptions(options));

    collector.append(validateSnapIndicatorViewport(viewport));

    collector.append(validateSnapIndicatorPlane(plane));

    collector.append(validateSnapIndicatorRevisionContext(currentContext));

    if (!collector.valid) {
      return createPresentationModel(STATUS.INVALID, collector);
    }

    if (
      viewport.id !== currentContext.viewportId ||
      viewport.revision !== currentContext.viewportRevision ||
      plane.id !== currentContext.planeId ||
      plane.revision !== currentContext.planeRevision
    ) {
      collector.add(
        CODE.STALE_RESULT,
        "context",
        "Viewport or construction plane context is stale.",
      );

      return createPresentationModel(STATUS.STALE, collector);
    }

    if (batch === null) {
      return createPresentationModel(STATUS.EMPTY, collector);
    }

    collector.append(validateSnapIndicatorBatch(batch));

    if (!collector.valid) {
      return createPresentationModel(STATUS.INVALID, collector);
    }

    collector.append(
      validateSnapIndicatorFreshness(batch.revisionContext, currentContext),
    );

    if (!collector.valid) {
      return createPresentationModel(STATUS.STALE, collector);
    }

    if (!Array.isArray(projections)) {
      collector.add(
        CODE.INVALID_PROJECTION,
        "projections",
        "Projections must be an array.",
      );

      return createPresentationModel(STATUS.INVALID, collector);
    }

    collector.append(
      validateSnapIndicatorBudget({
        candidates: batch.candidates.length,
        projections: projections.length,
      }),
    );

    if (!collector.valid) {
      return createPresentationModel(STATUS.INVALID, collector);
    }

    collector.append(validateSnapIndicatorData(projections));

    if (!collector.valid) {
      return createPresentationModel(STATUS.INVALID, collector);
    }

    const candidateMap = new Map(
      batch.candidates.map((candidate) => [candidate.id, candidate]),
    );

    const projectionMap = new Map();

    for (const projection of projections) {
      const validation = validateSnapIndicatorProjection(projection);

      collector.append(validation);

      if (!validation.valid) {
        continue;
      }

      if (projectionMap.has(projection.candidateId)) {
        collector.add(
          CODE.DUPLICATE_PROJECTION,
          "projections",
          "Duplicate candidate projection.",
        );

        continue;
      }

      const candidate = candidateMap.get(projection.candidateId);

      if (!candidate) {
        collector.add(
          CODE.INVALID_PROJECTION,
          "projections",
          "Projection references an unknown candidate.",
        );

        continue;
      }

      collector.append(
        validateSnapIndicatorProjectionCompatibility(
          projection,
          candidate,
          viewport,
        ),
      );

      projectionMap.set(projection.candidateId, projection);
    }

    if (!collector.valid) {
      return createPresentationModel(STATUS.INVALID, collector);
    }

    const markerSize = getResponsiveSnapMarkerSize(
      options.markerSize,
      viewport.width,
      options.responsiveMarkers,
    );

    const markers = [];

    let clippedCount = 0;

    let filteredCount = 0;

    let truncatedCount = 0;

    for (const candidate of batch.candidates) {
      collector.append(
        validateSnapIndicatorCoordinates(
          candidate.localPoint,
          candidate.worldPoint,
          plane,
        ),
      );

      const projection = projectionMap.get(candidate.id);

      if (!projection) {
        collector.add(
          CODE.MISSING_PROJECTION,
          "projections",
          "Candidate projection is missing.",
        );

        continue;
      }

      if (!isSnapCandidateWithinTolerance(candidate, options)) {
        filteredCount += 1;
        continue;
      }

      if (!isSnapProjectionInsideViewport(projection, viewport)) {
        clippedCount += 1;
        continue;
      }

      if (markers.length >= options.maximumVisibleCandidates) {
        truncatedCount += 1;
        continue;
      }

      const placement = getSnapIndicatorLabelPlacement(
        projection,
        viewport,
        markerSize,
      );

      markers.push({
        id: candidate.id,

        mode: candidate.mode,

        label: getSnapIndicatorLabel(candidate.mode),

        x: projection.x,

        y: projection.y,

        size: markerSize,

        priority: candidate.priority,

        priorityLabel: formatSnapPriority(candidate.priority),

        worldDistance: candidate.worldDistance,

        worldDistanceLabel: formatSnapWorldDistance(candidate.worldDistance),

        pixelDistance: candidate.pixelDistance,

        pixelDistanceLabel: formatSnapPixelDistance(candidate.pixelDistance),

        placement,

        showLabel: options.showLabels && placement.visible,

        showPriority: options.showPriority,

        showWorldDistance: options.showWorldDistance,

        showPixelDistance: options.showPixelDistance,

        selected: false,

        applied: false,

        executionEnabled: false,
      });
    }

    if (!collector.valid) {
      return createPresentationModel(STATUS.INVALID, collector, {
        candidateCount: batch.candidates.length,
      });
    }

    collector.append(
      validateSnapIndicatorBudget({
        candidates: batch.candidates.length,

        projections: projections.length,

        visibleCandidates: markers.length,
      }),
    );

    const status =
      markers.length > 0
        ? STATUS.READY
        : clippedCount > 0
          ? STATUS.CLIPPED
          : STATUS.EMPTY;

    return createPresentationModel(
      collector.valid ? status : STATUS.INVALID,
      collector,
      {
        markers,

        candidateCount: batch.candidates.length,

        clippedCount,

        filteredCount,

        truncatedCount,
      },
    );
  } catch {
    collector.add(
      CODE.INVALID_PROPS,
      "presentation",
      "Presentation model creation failed safely.",
    );

    return createPresentationModel(STATUS.INVALID, collector);
  }
}

// ============================================================
// 22. ACCESSIBLE STATUS MESSAGES
// ============================================================

export function getSnapIndicatorStatusMessage(model) {
  switch (model.status) {
    case STATUS.DISABLED:
      return "Snap indicators disabled.";

    case STATUS.EMPTY:
      return "No eligible snap candidates.";

    case STATUS.STALE:
      return "Snap indicators cleared because the viewport or source data changed.";

    case STATUS.BLOCKED:
      return "Snap indicator presentation is blocked.";

    case STATUS.CLIPPED:
      return "Snap candidates are outside the visible viewport.";

    case STATUS.INVALID:
      return "Snap indicators unavailable. Invalid presentation data.";

    case STATUS.READY: {
      const modes = [...new Set(model.markers.map((marker) => marker.label))];

      return (
        `${model.visibleCount} snap ` +
        `${model.visibleCount === 1 ? "candidate" : "candidates"} visible. ` +
        `${modes.join(", ")}. ` +
        "Presentation only."
      );
    }

    default:
      return "Snap indicator status unavailable.";
  }
}

// ============================================================
// 23. CENTRALIZED MATERIAL UI STYLE TOKENS
// ============================================================
//
// Theme colors are resolved from the active
// Material UI theme.
//
// No independent application palette is created.
//
// ============================================================

export function getSnapIndicatorThemeTokens(theme) {
  const darkMode = theme.palette.mode === "dark";

  return Object.freeze({
    markerColor: darkMode
      ? theme.palette.primary.light
      : theme.palette.primary.dark,

    secondaryMarkerColor: darkMode
      ? theme.palette.info.light
      : theme.palette.info.dark,

    blockedMarkerColor: theme.palette.text.disabled,

    labelBackground: alpha(theme.palette.background.paper, 0.96),

    labelBorder: alpha(theme.palette.primary.main, 0.35),

    labelText: theme.palette.text.primary,

    secondaryText: theme.palette.text.secondary,

    markerShadow: alpha(theme.palette.common.black, darkMode ? 0.65 : 0.3),

    statusBackground: alpha(theme.palette.background.paper, 0.94),

    borderRadius: theme.shape.borderRadius,

    fontFamily: theme.typography.fontFamily,

    markerStrokeWidth: 1.8,

    labelZIndex: 1,

    overlayZIndex: 2,
  });
}

// ============================================================
// 24. MARKER SVG PRESENTATION
// ============================================================
//
// These are static UI symbols, not CAD geometry.
//
// Tangent and angular symbols are reserved.
// Unsupported candidates are blocked before
// reaching the viewport renderer.
//
// ============================================================

export const SnapMarkerGlyph = memo(function SnapMarkerGlyph({
  mode,
  size = LIMITS.defaultMarkerSize,
  color = "currentColor",
  strokeWidth = 1.8,
}) {
  let shape = null;

  switch (mode) {
    case SNAP_MODE.GRID:
      shape = (
        <>
          <path d="M12 2V22M2 12H22" />
          <circle cx="12" cy="12" r="3" />
        </>
      );
      break;

    case SNAP_MODE.ENDPOINT:
      shape = <rect x="4" y="4" width="16" height="16" />;
      break;

    case SNAP_MODE.MIDPOINT:
      shape = <path d="M12 3L21 20H3Z" />;
      break;

    case SNAP_MODE.CENTER:
      shape = (
        <>
          <circle cx="12" cy="12" r="9" />
          <path d="M8 12H16M12 8V16" />
        </>
      );
      break;

    case SNAP_MODE.INTERSECTION:
      shape = <path d="M4 4L20 20M20 4L4 20" />;
      break;

    case SNAP_MODE.NEAREST:
      shape = <path d="M12 2L22 12L12 22L2 12Z" />;
      break;

    case SNAP_MODE.PERPENDICULAR:
      shape = <path d="M4 3V20H21M4 12H12V20" />;
      break;

    case SNAP_MODE.TANGENT:
      shape = (
        <>
          <circle cx="12" cy="14" r="7" />
          <path d="M2 7H22" strokeDasharray="3 2" />
        </>
      );
      break;

    case SNAP_MODE.ANGLE:
      shape = (
        <>
          <path d="M3 21H22M3 21L18 3" />
          <path d="M11 21A8 8 0 0 0 8 15" />
        </>
      );
      break;

    default:
      return null;
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      style={{
        display: "block",
        pointerEvents: "none",
        overflow: "hidden",
      }}
    >
      {shape}
    </svg>
  );
});

// ============================================================
// 25. INDIVIDUAL MARKER COMPONENT
// ============================================================

const SnapIndicatorMarker = memo(function SnapIndicatorMarker({
  marker,
  tokens,
}) {
  const labelPosition = {
    ...(marker.placement.horizontal === "right"
      ? {
          left: marker.placement.gap,
        }
      : {
          right: marker.placement.gap,
        }),

    ...(marker.placement.vertical === "below"
      ? {
          top: marker.placement.gap,
        }
      : {
          bottom: marker.placement.gap,
        }),
  };

  const color =
    marker.mode === SNAP_MODE.GRID
      ? tokens.secondaryMarkerColor
      : tokens.markerColor;

  return (
    <Box
      aria-hidden="true"
      data-snap-mode={marker.mode}
      data-snap-candidate-id={marker.id}
      sx={{
        position: "absolute",

        left: marker.x,

        top: marker.y,

        width: 0,

        height: 0,

        pointerEvents: "none",

        userSelect: "none",
      }}
    >
      <Box
        sx={{
          position: "absolute",

          left: 0,

          top: 0,

          transform: "translate(-50%, -50%)",

          width: marker.size,

          height: marker.size,

          display: "flex",

          alignItems: "center",

          justifyContent: "center",

          pointerEvents: "none",

          filter: `drop-shadow(0 1px 2px ${tokens.markerShadow})`,
        }}
      >
        <SnapMarkerGlyph
          mode={marker.mode}
          size={marker.size}
          color={color}
          strokeWidth={tokens.markerStrokeWidth}
        />
      </Box>

      {marker.showLabel && (
        <Box
          sx={{
            position: "absolute",

            ...labelPosition,

            zIndex: tokens.labelZIndex,

            minWidth: 0,

            width: "max-content",

            maxWidth: marker.placement.maximumWidth,

            overflow: "hidden",

            border: "1px solid",

            borderColor: tokens.labelBorder,

            borderRadius: 1,

            backgroundColor: tokens.labelBackground,

            color: tokens.labelText,

            px: 0.75,

            py: 0.5,

            pointerEvents: "none",

            userSelect: "none",

            boxShadow: 1,
          }}
        >
          <Box
            sx={{
              display: "flex",

              alignItems: "center",

              gap: 0.75,

              minWidth: 0,
            }}
          >
            <Typography
              variant="caption"
              noWrap
              sx={{
                color,

                fontWeight: 600,

                lineHeight: 1.3,
              }}
            >
              {marker.label}
            </Typography>

            {marker.showPriority && (
              <Typography
                variant="caption"
                sx={{
                  color: tokens.secondaryText,

                  fontSize: "0.625rem",

                  fontVariantNumeric: "tabular-nums",
                }}
              >
                {marker.priorityLabel}
              </Typography>
            )}
          </Box>

          {(marker.showWorldDistance || marker.showPixelDistance) && (
            <Box
              sx={{
                display: "flex",

                flexWrap: "wrap",

                alignItems: "center",

                columnGap: 0.75,

                rowGap: 0,

                minWidth: 0,
              }}
            >
              {marker.showWorldDistance && (
                <Typography
                  variant="caption"
                  noWrap
                  sx={{
                    fontSize: "0.625rem",

                    color: tokens.secondaryText,

                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  {marker.worldDistanceLabel}
                </Typography>
              )}

              {marker.showPixelDistance && (
                <Typography
                  variant="caption"
                  noWrap
                  sx={{
                    fontSize: "0.625rem",

                    color: tokens.secondaryText,

                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  {marker.pixelDistanceLabel}
                </Typography>
              )}
            </Box>
          )}
        </Box>
      )}
    </Box>
  );
});

// ============================================================
// 26. ACCESSIBLE STATUS COMPONENT
// ============================================================

const visuallyHiddenStyles = Object.freeze({
  position: "absolute",

  width: "1px",

  height: "1px",

  padding: 0,

  margin: "-1px",

  overflow: "hidden",

  clip: "rect(0, 0, 0, 0)",

  clipPath: "inset(50%)",

  whiteSpace: "nowrap",

  border: 0,
});

const SnapIndicatorAnnouncement = memo(function SnapIndicatorAnnouncement({
  message,
  enabled,
}) {
  if (!enabled) {
    return null;
  }

  return (
    <Box
      role="status"
      aria-live="polite"
      aria-atomic="true"
      sx={visuallyHiddenStyles}
    >
      {message}
    </Box>
  );
});

// ============================================================
// 27. OPTIONAL VISIBLE STATUS COMPONENT
// ============================================================

const SnapIndicatorVisibleStatus = memo(function SnapIndicatorVisibleStatus({
  model,
  tokens,
}) {
  const message =
    model.status === STATUS.READY
      ? `${model.visibleCount} snap candidates`
      : getSnapIndicatorStatusMessage(model);

  return (
    <Box
      aria-hidden="true"
      sx={{
        position: "absolute",

        left: 8,

        bottom: 8,

        maxWidth: "calc(100% - 16px)",

        minWidth: 0,

        overflow: "hidden",

        px: 1,

        py: 0.5,

        borderRadius: 1,

        border: "1px solid",

        borderColor: tokens.labelBorder,

        backgroundColor: tokens.statusBackground,

        pointerEvents: "none",

        userSelect: "none",
      }}
    >
      <Typography
        variant="caption"
        noWrap
        sx={{
          color: tokens.secondaryText,

          display: "block",

          fontSize: "0.6875rem",
        }}
      >
        {message}
      </Typography>
    </Box>
  );
});

// ============================================================
// 28. MAIN SNAP INDICATOR COMPONENT
// ============================================================
//
// Parent requirements:
//
// 1. Parent must be positioned relative or absolute.
// 2. Parent bounds must match the supplied viewport.
// 3. Inputs must be immutable and replaced on changes.
// 4. Projections must use viewport-relative CSS pixels.
// 5. Revision context must represent current source data.
//
// No effects, subscriptions, pointer listeners,
// command handlers or workspace mutations.
//
// ============================================================

export const SnapIndicator = memo(function SnapIndicator({
  enabled = false,

  batch = null,

  currentContext = null,

  viewport = null,

  plane = null,

  projections = EMPTY_PROJECTIONS,

  options = SNAP_INDICATOR_DEFAULT_OPTIONS,
}) {
  const theme = useTheme();

  const tokens = useMemo(() => getSnapIndicatorThemeTokens(theme), [theme]);

  const model = useMemo(
    () =>
      buildSnapIndicatorPresentation({
        enabled,
        batch,
        currentContext,
        viewport,
        plane,
        projections,
        options,
      }),
    [enabled, batch, currentContext, viewport, plane, projections, options],
  );

  const statusMessage = useMemo(
    () => getSnapIndicatorStatusMessage(model),
    [model],
  );

  const announceStatus = options?.announceStatus === true;

  const showStatus = options?.showStatus === true;

  return (
    <Box
      data-testid="cad-snap-indicator"
      data-snap-indicator-status={model.status}
      data-presentation-only="true"
      sx={{
        position: "absolute",

        inset: 0,

        zIndex: tokens.overlayZIndex,

        width: "100%",

        height: "100%",

        minWidth: 0,

        minHeight: 0,

        maxWidth: "100%",

        maxHeight: "100%",

        overflow: "hidden",

        pointerEvents: "none",

        userSelect: "none",

        isolation: "isolate",

        contain: "layout paint",

        scrollbarWidth: "none",

        msOverflowStyle: "none",

        "&::-webkit-scrollbar": {
          display: "none",
        },

        "& *": {
          pointerEvents: "none",
        },
      }}
    >
      {model.status === STATUS.READY &&
        model.markers.map((marker) => (
          <SnapIndicatorMarker
            key={marker.id}
            marker={marker}
            tokens={tokens}
          />
        ))}

      {showStatus && (
        <SnapIndicatorVisibleStatus model={model} tokens={tokens} />
      )}

      <SnapIndicatorAnnouncement
        message={statusMessage}
        enabled={announceStatus}
      />
    </Box>
  );
});

// ============================================================
// 29. RESTRICTED CAPABILITY PROTECTION
// ============================================================

export function inspectSnapIndicatorRestrictions() {
  const collector = createIssueCollector();

  const restricted = [
    ...new Set([
      ...BASIC_TOOLS_RESTRICTED_CAPABILITIES,

      "snappingExecution",

      "constraintSolving",

      "commandExecution",

      "previewGeometryExecution",

      "geometryWorkerExecution",
    ]),
  ];

  const capabilities = restricted.map((capability) => ({
    capability,

    disabled: config.features[capability] === false,
  }));

  for (const entry of capabilities) {
    if (!entry.disabled) {
      collector.add(
        CODE.RESTRICTED_CAPABILITY,
        `features.${entry.capability}`,
        "Restricted capability must remain disabled.",
      );
    }
  }

  if (config.constraints.solverEnabled !== false) {
    collector.add(
      CODE.RESTRICTED_CAPABILITY,
      "constraints.solverEnabled",
      "Constraint solver must remain disabled.",
    );
  }

  return createReport(collector, {
    capabilities,

    snappingExecutionEnabled: false,

    automaticSelectionEnabled: false,

    automaticApplicationEnabled: false,

    commandRegistrationEnabled: false,

    pointerListenersEnabled: false,

    workspaceMutationEnabled: false,

    geometryGenerationEnabled: false,

    workerExecutionEnabled: false,

    persistenceEnabled: false,
  });
}

// ============================================================
// 30. EXECUTION STATUS
// ============================================================

export function getSnapIndicatorExecutionStatus() {
  return freezeDeep({
    mode: SNAP_INDICATOR_MODE,

    presentationSupported: true,

    staticMarkerRenderingSupported: true,

    externalProjectionSupported: true,

    activeSnappingEnabled: false,

    automaticCandidateSelectionEnabled: false,

    candidateApplicationEnabled: false,

    constraintSolverEnabled: false,

    commandExecutionEnabled: false,

    geometryGenerationEnabled: false,

    workspaceMutationEnabled: false,

    workerExecutionEnabled: false,

    projectPersistenceEnabled: false,
  });
}

export function isSnapIndicatorExecutionEnabled() {
  return false;
}

export function isSnapIndicatorApplicationEnabled() {
  return false;
}

// ============================================================
// 31. COMPATIBILITY DIAGNOSTICS
// ============================================================

export function validateSnapIndicatorCompatibility() {
  const collector = createIssueCollector();

  const expectedCoordinates = {
    handedness: "right",
    upAxis: "Y",
    lengthUnit: "mm",
    angleUnit: "rad",
  };

  for (const [key, value] of Object.entries(expectedCoordinates)) {
    if (BASIC_TOOLS_COORDINATES[key] !== value) {
      collector.add(
        CODE.INVALID_COORDINATES,
        `coordinates.${key}`,
        "Shared coordinate contract mismatch.",
      );
    }
  }

  const upstreamEngineExports = [
    "createSnapEngineRequest",
    "validateSnapEngineRequest",
    "validateSnapEngineCandidate",
    "validateSnapEngineResult",
    "getSnapEngineExecutionStatus",
  ];

  const exportChecks = upstreamEngineExports.map((name) => ({
    name,

    available: typeof snapEngineModule[name] === "function",
  }));

  for (const entry of exportChecks) {
    if (!entry.available) {
      collector.add(
        CODE.INTEGRATION_UNVERIFIED,
        `snapEngine.${entry.name}`,
        "Expected upstream engine export is unavailable.",
      );
    }
  }

  if (
    snapEngineModule.SNAP_ENGINE_CONTRACT_VERSION !==
    SNAP_INDICATOR_CONTRACT_VERSION
  ) {
    collector.add(
      CODE.INTEGRATION_UNVERIFIED,
      "snapEngine.contractVersion",
      "Upstream engine contract version mismatch.",
    );
  }

  const engineSupportedModes = snapEngineModule.SNAP_ENGINE_SUPPORTED_MODES;

  const engineBlockedModes = snapEngineModule.SNAP_ENGINE_BLOCKED_MODES;

  if (!Array.isArray(engineSupportedModes)) {
    collector.add(
      CODE.INTEGRATION_UNVERIFIED,
      "snapEngine.supportedModes",
      "Upstream supported mode contract is unavailable.",
    );
  } else {
    for (const mode of SNAP_INDICATOR_SUPPORTED_MODES) {
      if (!engineSupportedModes.includes(mode)) {
        collector.add(
          CODE.INTEGRATION_UNVERIFIED,
          `snapEngine.supportedModes.${mode}`,
          "Presentation mode is not supported by the engine.",
        );
      }
    }
  }

  if (!Array.isArray(engineBlockedModes)) {
    collector.add(
      CODE.INTEGRATION_UNVERIFIED,
      "snapEngine.blockedModes",
      "Upstream blocked mode contract is unavailable.",
    );
  } else {
    for (const mode of SNAP_INDICATOR_BLOCKED_MODES) {
      if (!engineBlockedModes.includes(mode)) {
        collector.add(
          CODE.INTEGRATION_UNVERIFIED,
          `snapEngine.blockedModes.${mode}`,
          "Blocked presentation mode differs from engine policy.",
        );
      }
    }
  }

  collector.append(
    validateSnapIndicatorOptions(SNAP_INDICATOR_DEFAULT_OPTIONS),
  );

  collector.append(inspectSnapIndicatorRestrictions());

  return createReport(collector, {
    coordinates: expectedCoordinates,

    upstreamEngineExports: exportChecks,

    snapConfigModuleAvailable: Object.keys(snapConfigModule).length > 0,

    snapUtilsModuleAvailable: Object.keys(snapUtilsModule).length > 0,

    upstreamEngineVersion: snapEngineModule.SNAP_ENGINE_VERSION ?? null,

    engineValidationSignatureVerified: false,

    projectionProviderVerified: false,

    workspaceStoreIntegrationVerified: false,

    sketchStoreIntegrationVerified: false,

    constraintIntegrationVerified: false,

    workspaceTokensIntegrationVerified: false,

    materialUiThemeRuntimeVerified: false,

    applicationRuntimeVerified: false,
  });
}

export function createSnapIndicatorDiagnostics() {
  return freezeDeep({
    version: SNAP_INDICATOR_VERSION,

    phase: SNAP_INDICATOR_PHASE,

    mode: SNAP_INDICATOR_MODE,

    supportedModes: SNAP_INDICATOR_SUPPORTED_MODES,

    blockedModes: SNAP_INDICATOR_BLOCKED_MODES,

    limits: LIMITS,

    defaultOptions: SNAP_INDICATOR_DEFAULT_OPTIONS,

    compatibility: validateSnapIndicatorCompatibility(),

    restrictions: inspectSnapIndicatorRestrictions(),

    execution: getSnapIndicatorExecutionStatus(),

    runtimeVerified: false,

    technicalAcceptancePassed: false,
  });
}

// ============================================================
// 32. ISOLATED FIXTURE FOUNDATION
// ============================================================

function fixtureRevisionContext() {
  return {
    requestId: "snap-request-1",

    revisionToken: "fixture-revision-1",

    workspaceId: "workspace-1",

    workspaceRevision: 1,

    sketchId: "sketch-1",

    sketchRevision: 1,

    planeId: "plane-1",

    planeRevision: 1,

    viewportId: "viewport-1",

    viewportRevision: 1,

    configurationRevision: 1,

    entityRevisions: [
      {
        entityId: "line-1",
        revision: 1,
      },
    ],
  };
}

function fixtureViewport() {
  return {
    id: "viewport-1",

    revision: 1,

    width: 800,

    height: 600,

    coordinateSpace: "viewport-css-pixels",
  };
}

function fixturePlane() {
  return {
    id: "plane-1",

    revision: 1,

    type: "XZ",

    origin: [0, 0, 0],

    lengthUnit: "mm",

    angleUnit: "rad",

    handedness: "right",

    upAxis: "Y",
  };
}

function fixtureCandidate(overrides = {}) {
  return {
    id: "candidate-1",

    contractVersion: 1,

    requestId: "snap-request-1",

    mode: SNAP_MODE.ENDPOINT,

    planeId: "plane-1",

    planeRevision: 1,

    viewportId: "viewport-1",

    viewportRevision: 1,

    configurationRevision: 1,

    localPoint: [10, 5],

    worldPoint: [10, 0, -5],

    worldDistance: 0.05,

    pixelDistance: 3,

    priority: 1,

    eligible: true,

    selected: false,

    applied: false,

    executionEnabled: false,

    applicationEnabled: false,

    exactGeometryVerified: false,

    ...overrides,
  };
}

function fixtureProjection(overrides = {}) {
  return {
    candidateId: "candidate-1",

    requestId: "snap-request-1",

    viewportId: "viewport-1",

    viewportRevision: 1,

    x: 400,

    y: 300,

    depth: 0,

    visible: true,

    coordinateSpace: "viewport-css-pixels",

    ...overrides,
  };
}

function fixtureBatch(candidates = [fixtureCandidate()]) {
  return {
    contractVersion: 1,

    mode: SNAP_INDICATOR_MODE,

    revisionContext: fixtureRevisionContext(),

    candidates,

    upstreamValidationVerified: true,

    executionEnabled: false,

    applicationEnabled: false,
  };
}

function fixturePresentation(overrides = {}) {
  return {
    enabled: true,

    batch: fixtureBatch(),

    currentContext: fixtureRevisionContext(),

    viewport: fixtureViewport(),

    plane: fixturePlane(),

    projections: [fixtureProjection()],

    options: SNAP_INDICATOR_DEFAULT_OPTIONS,

    ...overrides,
  };
}

// ============================================================
// 33. ISOLATED PURE-FUNCTION SELF-CHECKS
// ============================================================

export function runSnapIndicatorSelfChecks() {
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

  check(
    "Default options accepted",
    () => validateSnapIndicatorOptions(SNAP_INDICATOR_DEFAULT_OPTIONS).valid,
  );

  check("Options factory creates immutable data", () =>
    Object.isFrozen(createSnapIndicatorOptions()),
  );

  check(
    "Oversized marker rejected",
    () =>
      !validateSnapIndicatorOptions({
        ...SNAP_INDICATOR_DEFAULT_OPTIONS,
        markerSize: 100,
      }).valid,
  );

  check(
    "Invalid world tolerance rejected",
    () =>
      !validateSnapIndicatorOptions({
        ...SNAP_INDICATOR_DEFAULT_OPTIONS,
        worldTolerance: -1,
      }).valid,
  );

  check(
    "Invalid pixel tolerance rejected",
    () =>
      !validateSnapIndicatorOptions({
        ...SNAP_INDICATOR_DEFAULT_OPTIONS,
        pixelTolerance: Infinity,
      }).valid,
  );

  check(
    "Canonical viewport accepted",
    () => validateSnapIndicatorViewport(fixtureViewport()).valid,
  );

  check(
    "Invalid viewport dimensions rejected",
    () =>
      !validateSnapIndicatorViewport({
        ...fixtureViewport(),
        width: 0,
      }).valid,
  );

  check(
    "Device-pixel coordinate space rejected",
    () =>
      !validateSnapIndicatorViewport({
        ...fixtureViewport(),
        coordinateSpace: "device-pixels",
      }).valid,
  );

  check(
    "Canonical revision context accepted",
    () => validateSnapIndicatorRevisionContext(fixtureRevisionContext()).valid,
  );

  check("Duplicate entity revision rejected", () => {
    const context = fixtureRevisionContext();

    context.entityRevisions.push(context.entityRevisions[0]);

    return !validateSnapIndicatorRevisionContext(context).valid;
  });

  check(
    "Stale workspace revision rejected",
    () =>
      !validateSnapIndicatorFreshness(fixtureRevisionContext(), {
        ...fixtureRevisionContext(),
        workspaceRevision: 2,
      }).valid,
  );

  check(
    "Stale sketch revision rejected",
    () =>
      !validateSnapIndicatorFreshness(fixtureRevisionContext(), {
        ...fixtureRevisionContext(),
        sketchRevision: 2,
      }).valid,
  );

  check("Stale entity revision rejected", () => {
    const context = fixtureRevisionContext();

    context.entityRevisions[0].revision = 2;

    return !validateSnapIndicatorFreshness(fixtureRevisionContext(), context)
      .valid;
  });

  check(
    "Stale configuration revision rejected",
    () =>
      !validateSnapIndicatorFreshness(fixtureRevisionContext(), {
        ...fixtureRevisionContext(),
        configurationRevision: 2,
      }).valid,
  );

  check(
    "Canonical construction plane accepted",
    () => validateSnapIndicatorPlane(fixturePlane()).valid,
  );

  check(
    "Right-handed XZ coordinate conversion",
    () =>
      validateSnapIndicatorCoordinates([10, 5], [10, 0, -5], fixturePlane())
        .valid,
  );

  check(
    "Inconsistent world coordinates rejected",
    () =>
      !validateSnapIndicatorCoordinates([10, 5], [10, 0, 5], fixturePlane())
        .valid,
  );

  check(
    "Canonical candidate accepted",
    () => validateSnapIndicatorCandidate(fixtureCandidate()).valid,
  );

  check("Candidate factory deeply immutable", () => {
    const candidate = createSnapIndicatorCandidate(fixtureCandidate());

    return (
      Object.isFrozen(candidate) &&
      Object.isFrozen(candidate.localPoint) &&
      Object.isFrozen(candidate.worldPoint)
    );
  });

  check("All supported marker modes accepted", () =>
    SNAP_INDICATOR_SUPPORTED_MODES.every(
      (mode) =>
        validateSnapIndicatorCandidate(fixtureCandidate({ mode })).valid,
    ),
  );

  check(
    "Tangent candidate blocked",
    () =>
      !validateSnapIndicatorCandidate(
        fixtureCandidate({
          mode: SNAP_MODE.TANGENT,
        }),
      ).valid,
  );

  check(
    "Angular candidate blocked",
    () =>
      !validateSnapIndicatorCandidate(
        fixtureCandidate({
          mode: SNAP_MODE.ANGLE,
        }),
      ).valid,
  );

  check(
    "Unknown candidate mode rejected",
    () =>
      !validateSnapIndicatorCandidate(
        fixtureCandidate({
          mode: "unsupported",
        }),
      ).valid,
  );

  check(
    "Ineligible candidate rejected",
    () =>
      !validateSnapIndicatorCandidate(
        fixtureCandidate({
          eligible: false,
        }),
      ).valid,
  );

  check(
    "Selected candidate rejected",
    () =>
      !validateSnapIndicatorCandidate(
        fixtureCandidate({
          selected: true,
        }),
      ).valid,
  );

  check(
    "Applied candidate rejected",
    () =>
      !validateSnapIndicatorCandidate(
        fixtureCandidate({
          applied: true,
        }),
      ).valid,
  );

  check(
    "Active execution flag rejected",
    () =>
      !validateSnapIndicatorCandidate(
        fixtureCandidate({
          executionEnabled: true,
        }),
      ).valid,
  );

  check(
    "Negative distance rejected",
    () =>
      !validateSnapIndicatorCandidate(
        fixtureCandidate({
          worldDistance: -1,
        }),
      ).valid,
  );

  check(
    "Non-finite coordinate rejected",
    () =>
      !validateSnapIndicatorCandidate(
        fixtureCandidate({
          worldPoint: [NaN, 0, 0],
        }),
      ).valid,
  );

  check(
    "Duplicate candidate identifier rejected",
    () =>
      !validateSnapIndicatorBatch(
        fixtureBatch([fixtureCandidate(), fixtureCandidate()]),
      ).valid,
  );

  check(
    "Unverified engine batch rejected",
    () =>
      !validateSnapIndicatorBatch({
        ...fixtureBatch(),
        upstreamValidationVerified: false,
      }).valid,
  );

  check(
    "Canonical projection accepted",
    () => validateSnapIndicatorProjection(fixtureProjection()).valid,
  );

  check(
    "Invalid projection depth rejected",
    () =>
      !validateSnapIndicatorProjection(
        fixtureProjection({
          depth: 2,
        }),
      ).valid,
  );

  check(
    "Stale projection rejected",
    () =>
      !validateSnapIndicatorProjectionCompatibility(
        fixtureProjection({
          viewportRevision: 2,
        }),
        fixtureCandidate(),
        fixtureViewport(),
      ).valid,
  );

  check("Viewport interior projection accepted", () =>
    isSnapProjectionInsideViewport(fixtureProjection(), fixtureViewport()),
  );

  check(
    "Negative screen coordinate clipped",
    () =>
      !isSnapProjectionInsideViewport(
        fixtureProjection({
          x: -1,
        }),
        fixtureViewport(),
      ),
  );

  check(
    "Right viewport boundary clipped",
    () =>
      !isSnapProjectionInsideViewport(
        fixtureProjection({
          x: 800,
        }),
        fixtureViewport(),
      ),
  );

  check(
    "Invisible projection clipped",
    () =>
      !isSnapProjectionInsideViewport(
        fixtureProjection({
          visible: false,
        }),
        fixtureViewport(),
      ),
  );

  check(
    "Responsive marker size reduced",
    () => getResponsiveSnapMarkerSize(20, 375, true) < 20,
  );

  check(
    "World distance formatting",
    () => formatSnapWorldDistance(0.05) === "0.050 mm",
  );

  check(
    "Pixel distance formatting",
    () => formatSnapPixelDistance(3) === "3.0 px",
  );

  check("Priority formatting", () => formatSnapPriority(2) === "P2");

  check(
    "Candidate budget enforced",
    () =>
      !validateSnapIndicatorBudget({
        candidates: LIMITS.maximumCandidates + 1,
      }).valid,
  );

  check(
    "Visible candidate budget enforced",
    () =>
      !validateSnapIndicatorBudget({
        visibleCandidates: LIMITS.maximumVisibleCandidates + 1,
      }).valid,
  );

  check("Disabled presentation produces no markers", () => {
    const result = buildSnapIndicatorPresentation({
      enabled: false,
    });

    return result.status === STATUS.DISABLED && result.markers.length === 0;
  });

  check("Empty presentation produces no markers", () => {
    const result = buildSnapIndicatorPresentation(
      fixturePresentation({
        batch: null,
        projections: [],
      }),
    );

    return result.status === STATUS.EMPTY && result.markers.length === 0;
  });

  check("Canonical presentation model accepted", () => {
    const result = buildSnapIndicatorPresentation(fixturePresentation());

    return (
      result.valid &&
      result.status === STATUS.READY &&
      result.visibleCount === 1
    );
  });

  check("Missing projection rejects batch", () => {
    const result = buildSnapIndicatorPresentation(
      fixturePresentation({
        projections: [],
      }),
    );

    return !result.valid && result.markers.length === 0;
  });

  check("Duplicate projection rejects batch", () => {
    const result = buildSnapIndicatorPresentation(
      fixturePresentation({
        projections: [fixtureProjection(), fixtureProjection()],
      }),
    );

    return !result.valid && result.markers.length === 0;
  });

  check("Off-screen candidate not rendered", () => {
    const result = buildSnapIndicatorPresentation(
      fixturePresentation({
        projections: [
          fixtureProjection({
            x: -10,
          }),
        ],
      }),
    );

    return (
      result.valid &&
      result.status === STATUS.CLIPPED &&
      result.visibleCount === 0
    );
  });

  check("World tolerance filtering", () => {
    const result = buildSnapIndicatorPresentation(
      fixturePresentation({
        options: createSnapIndicatorOptions({
          worldTolerance: 0.01,
        }),
      }),
    );

    return (
      result.valid && result.filteredCount === 1 && result.visibleCount === 0
    );
  });

  check("Pixel tolerance filtering", () => {
    const result = buildSnapIndicatorPresentation(
      fixturePresentation({
        options: createSnapIndicatorOptions({
          pixelTolerance: 2,
        }),
      }),
    );

    return (
      result.valid && result.filteredCount === 1 && result.visibleCount === 0
    );
  });

  check("Visible marker limit enforced", () => {
    const result = buildSnapIndicatorPresentation(
      fixturePresentation({
        batch: fixtureBatch([
          fixtureCandidate(),
          fixtureCandidate({
            id: "candidate-2",
          }),
        ]),

        projections: [
          fixtureProjection(),
          fixtureProjection({
            candidateId: "candidate-2",
            x: 450,
          }),
        ],

        options: createSnapIndicatorOptions({
          maximumVisibleCandidates: 1,
        }),
      }),
    );

    return (
      result.valid && result.visibleCount === 1 && result.truncatedCount === 1
    );
  });

  check("Upstream candidate order preserved", () => {
    const result = buildSnapIndicatorPresentation(
      fixturePresentation({
        batch: fixtureBatch([
          fixtureCandidate({
            id: "candidate-2",
            priority: 5,
          }),
          fixtureCandidate({
            priority: 1,
          }),
        ]),

        projections: [
          fixtureProjection({
            candidateId: "candidate-2",
            x: 450,
          }),
          fixtureProjection(),
        ],
      }),
    );

    return result.valid && result.markers[0].id === "candidate-2";
  });

  check("Stale batch produces no markers", () => {
    const result = buildSnapIndicatorPresentation(
      fixturePresentation({
        currentContext: {
          ...fixtureRevisionContext(),
          workspaceRevision: 2,
        },
      }),
    );

    return result.status === STATUS.STALE && result.markers.length === 0;
  });

  check("Presentation model deeply immutable", () => {
    const result = buildSnapIndicatorPresentation(fixturePresentation());

    return (
      Object.isFrozen(result) &&
      Object.isFrozen(result.markers) &&
      Object.isFrozen(result.markers[0])
    );
  });

  check("Source inputs remain unchanged", () => {
    const input = fixturePresentation();

    const before = canonicalString(input);

    buildSnapIndicatorPresentation(input);

    return canonicalString(input) === before && !Object.isFrozen(input);
  });

  check("Deterministic presentation model", () => {
    const input = fixturePresentation();

    return sameData(
      buildSnapIndicatorPresentation(input),
      buildSnapIndicatorPresentation(input),
    );
  });

  check("Atomic failure clears all markers", () => {
    const result = buildSnapIndicatorPresentation(
      fixturePresentation({
        batch: fixtureBatch([
          fixtureCandidate(),
          fixtureCandidate({
            id: "candidate-2",
            worldPoint: [0, 0, 0],
          }),
        ]),

        projections: [
          fixtureProjection(),
          fixtureProjection({
            candidateId: "candidate-2",
          }),
        ],
      }),
    );

    return !result.valid && result.markers.length === 0;
  });

  check("Automatic candidate selection disabled", () => {
    const result = buildSnapIndicatorPresentation(fixturePresentation());

    return (
      result.selectedCandidateId === null &&
      result.automaticSelectionEnabled === false
    );
  });

  check(
    "Candidate application disabled",
    () => isSnapIndicatorApplicationEnabled() === false,
  );

  check(
    "Snapping execution disabled",
    () => isSnapIndicatorExecutionEnabled() === false,
  );

  check(
    "Restricted capabilities disabled",
    () => inspectSnapIndicatorRestrictions().valid,
  );

  check("Accessible ready status generated", () => {
    const result = buildSnapIndicatorPresentation(fixturePresentation());

    return getSnapIndicatorStatusMessage(result).includes(
      "1 snap candidate visible",
    );
  });

  check(
    "Upstream compatibility verification",
    () => validateSnapIndicatorCompatibility().valid,
  );

  const passed = checks.filter((entry) => entry.passed).length;

  const failed = checks.length - passed;

  return freezeDeep({
    version: SNAP_INDICATOR_VERSION,

    phase: SNAP_INDICATOR_PHASE,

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

    domRenderingVerified: false,

    runtimeVerified: false,

    technicalAcceptancePassed: false,
  });
}

// ============================================================
// 34. REPORT HELPERS
// ============================================================

export function getSnapIndicatorFailedChecks(report) {
  return immutableData(
    (report?.checks ?? []).filter((entry) => entry.passed === false),
  );
}

export function serializeSnapIndicatorReport(report) {
  return JSON.stringify(report, null, 2);
}

export function printSnapIndicatorReport(
  report = runSnapIndicatorSelfChecks(),
) {
  console.table(report.checks ?? []);

  console.log(report.summary ?? report);

  return report;
}

// ============================================================
// 35. PRESENTATION SERVICE EXPORT
// ============================================================

export const snapIndicatorService = Object.freeze({
  version: SNAP_INDICATOR_VERSION,

  phase: SNAP_INDICATOR_PHASE,

  mode: SNAP_INDICATOR_MODE,

  limits: LIMITS,

  statuses: STATUS,

  codes: CODE,

  supportedModes: SNAP_INDICATOR_SUPPORTED_MODES,

  blockedModes: SNAP_INDICATOR_BLOCKED_MODES,

  createOptions: createSnapIndicatorOptions,

  validateOptions: validateSnapIndicatorOptions,

  createViewport: createSnapIndicatorViewport,

  validateViewport: validateSnapIndicatorViewport,

  createRevisionContext: createSnapIndicatorRevisionContext,

  validateRevisionContext: validateSnapIndicatorRevisionContext,

  validateFreshness: validateSnapIndicatorFreshness,

  validatePlane: validateSnapIndicatorPlane,

  validateCoordinates: validateSnapIndicatorCoordinates,

  createCandidate: createSnapIndicatorCandidate,

  tryCreateCandidate: tryCreateSnapIndicatorCandidate,

  validateCandidate: validateSnapIndicatorCandidate,

  validateCandidateRevision: validateSnapIndicatorCandidateRevision,

  createBatch: createSnapIndicatorBatch,

  validateBatch: validateSnapIndicatorBatch,

  createProjection: createSnapIndicatorProjection,

  validateProjection: validateSnapIndicatorProjection,

  validateProjectionCompatibility: validateSnapIndicatorProjectionCompatibility,

  isProjectionInsideViewport: isSnapProjectionInsideViewport,

  validateBudget: validateSnapIndicatorBudget,

  buildPresentation: buildSnapIndicatorPresentation,

  getStatusMessage: getSnapIndicatorStatusMessage,

  getExecutionStatus: getSnapIndicatorExecutionStatus,

  inspectRestrictions: inspectSnapIndicatorRestrictions,

  validateCompatibility: validateSnapIndicatorCompatibility,

  diagnostics: createSnapIndicatorDiagnostics,

  selfChecks: runSnapIndicatorSelfChecks,

  getFailedChecks: getSnapIndicatorFailedChecks,

  serializeReport: serializeSnapIndicatorReport,

  printReport: printSnapIndicatorReport,
});

// ============================================================
// 36. DEFAULT COMPONENT EXPORT
// ============================================================

export default SnapIndicator;

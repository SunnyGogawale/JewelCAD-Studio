import { memo, useCallback, useEffect, useMemo, useState } from "react";

import {
  Alert,
  Box,
  Chip,
  Divider,
  Paper,
  Stack,
  Typography,
} from "@mui/material";

import { alpha, useTheme } from "@mui/material/styles";

import { useStore } from "zustand";

import { useThree } from "@react-three/fiber";

import * as THREE from "three";

import {
  BASIC_TOOLS_COORDINATES,
  BASIC_TOOLS_FEATURES,
  BASIC_TOOLS_PREVIEW_CONFIG,
  BASIC_TOOLS_RESTRICTED_CAPABILITIES,
} from "../../config/basicToolsConfig.js";

import { CONSTRUCTION_PLANE } from "../../constants/basicToolsConstants.js";

import {
  isPlainObject,
  validateSerializablePayload,
  validatePreviewBudget,
  planeToWorld,
} from "../../utils/basicToolsUtils.js";

import {
  SKETCH_EXECUTION_ENABLED,
  SKETCH_PREVIEW_TYPE,
  SKETCH_PREVIEW_STATUS,
  SKETCH_PREVIEW_MODE,
  SKETCH_TYPE_LIMITS,
  isSketchIdentifier,
  validateSketchEntity,
  validateSketchConstructionPlane,
  validateSketchPreviewDescriptor,
  validateSketchPreviewCompatibility,
} from "../../sketch/sketchTypes.js";

/* =========================================================
 * 01. COMPONENT METADATA
 * ========================================================= */

export const SKETCH_PREVIEW_VERSION = "1.0.0";

export const SKETCH_PREVIEW_PHASE = "5.3.6";

export const SKETCH_PREVIEW_CONTRACT_VERSION = 1;

export const SKETCH_PREVIEW_EXECUTION_ENABLED = false;

export const SKETCH_PREVIEW_RENDERING_DEFAULT = false;

export const SKETCH_PREVIEW_METADATA = Object.freeze({
  name: "JewelCAD Studio Sketch Preview",

  version: SKETCH_PREVIEW_VERSION,

  phase: 5,

  step: SKETCH_PREVIEW_PHASE,

  contractVersion: SKETCH_PREVIEW_CONTRACT_VERSION,

  geometryMode: "preview",

  renderingEnabledByDefault: false,

  descriptorOnly: true,

  coordinateSystem: "right-handed",

  upAxis: "Y",

  lengthUnit: "mm",

  angleUnit: "rad",

  primitiveGenerationEnabled: false,

  interactiveExecutionEnabled: false,

  commandExecutionEnabled: false,

  exactGeometryEnabled: false,

  constraintSolvingEnabled: false,

  geometryWorkerEnabled: false,

  workspaceMutationEnabled: false,

  persistenceEnabled: false,

  backendIntegrationEnabled: false,

  phase4TechnicalAcceptance: "pending",

  phase51TechnicalAcceptance: "pending",

  phase52TechnicalAcceptance: "pending",

  phase53TechnicalAcceptance: "pending",

  deferredPhase3Steps: 5,

  runtimeVerified: false,
});

/* =========================================================
 * 02. STATUS CONSTANTS
 * ========================================================= */

export const SKETCH_PREVIEW_RENDER_STATUS = Object.freeze({
  DISABLED: "disabled",

  EMPTY: "empty",

  READY: "ready",

  INVALID: "invalid",

  BLOCKED: "blocked",

  UNVERIFIED: "unverified",
});

export const SKETCH_PREVIEW_SOURCE = Object.freeze({
  ENTITY: "entity",

  DRAFT: "draft",
});

export const SKETCH_PREVIEW_STYLE = Object.freeze({
  DEFAULT: "default",

  SELECTED: "selected",

  CONSTRUCTION: "construction",

  LOCKED: "locked",

  DRAFT: "draft",
});

export const SKETCH_PREVIEW_DIAGNOSTIC_STATUS = Object.freeze({
  PASSED: "passed",

  FAILED: "failed",

  WARNING: "warning",

  UNVERIFIED: "unverified",
});

export const SKETCH_PREVIEW_ERROR = Object.freeze({
  INVALID_SNAPSHOT: "invalid-snapshot",

  INVALID_DESCRIPTOR: "invalid-descriptor",

  INVALID_ENTITY: "invalid-entity",

  INVALID_PLANE: "invalid-plane",

  INVALID_REVISION: "invalid-revision",

  INVALID_ADAPTER: "invalid-adapter",

  DUPLICATE_IDENTIFIER: "duplicate-identifier",

  STALE_DESCRIPTOR: "stale-descriptor",

  PLANE_MISMATCH: "plane-mismatch",

  ENTITY_MISMATCH: "entity-mismatch",

  RESOURCE_LIMIT_EXCEEDED: "resource-limit-exceeded",

  COORDINATE_CONVERSION_FAILED: "coordinate-conversion-failed",

  RESTRICTED_CAPABILITY: "restricted-capability",

  RENDERING_DISABLED: "rendering-disabled",

  UNVERIFIED_INTEGRATION: "unverified-integration",
});

/* =========================================================
 * 03. RESOURCE LIMITS
 * ========================================================= */

export const SKETCH_PREVIEW_LIMITS = Object.freeze({
  maximumPreviewObjects: BASIC_TOOLS_PREVIEW_CONFIG.maximumPreviewObjects,

  maximumPreviewVertices: BASIC_TOOLS_PREVIEW_CONFIG.maximumPreviewVertices,

  maximumVerticesPerEntity: Math.min(
    BASIC_TOOLS_PREVIEW_CONFIG.maximumVerticesPerEntity,

    SKETCH_TYPE_LIMITS.maximumPreviewVertices,
  ),

  maximumSegmentsPerEntity: Math.min(
    BASIC_TOOLS_PREVIEW_CONFIG.maximumPreviewSegments,

    SKETCH_TYPE_LIMITS.maximumPreviewSegments,
  ),

  /*
   * Additional conservative renderer limits.
   * These do not modify the shared configuration.
   */

  maximumRenderedObjects: 512,

  maximumRenderedVertices: 100000,

  maximumRenderedSegments: 100000,

  maximumSnapshotBytes: 1048576,

  maximumDiagnosticIssues: 250,

  maximumCoordinateMagnitude: SKETCH_TYPE_LIMITS.maximumCoordinateMagnitude,

  maximumWorldCoordinateMagnitude:
    SKETCH_TYPE_LIMITS.maximumCoordinateMagnitude * 2,

  minimumPointSize: 2,

  maximumPointSize: 12,

  defaultPointSize: 4,

  selectedPointSize: 6,

  draftPointSize: 5,
});

export const SKETCH_PREVIEW_RESTRICTED_CAPABILITIES = Object.freeze([
  ...new Set([
    ...BASIC_TOOLS_RESTRICTED_CAPABILITIES,

    "sketchPrimitiveExecution",

    "sketchInteraction",

    "commandExecution",

    "constraintSolving",

    "previewGeometryExecution",

    "workspaceIntegration",
  ]),
]);

const PREVIEW_TYPES = Object.freeze(Object.values(SKETCH_PREVIEW_TYPE));

const PREVIEW_SOURCES = Object.freeze(Object.values(SKETCH_PREVIEW_SOURCE));

/* =========================================================
 * 04. GENERAL UTILITIES
 * ========================================================= */

function hasOwn(value, key) {
  return Object.prototype.hasOwnProperty.call(value, key);
}

function isFiniteNumber(value) {
  return typeof value === "number" && Number.isFinite(value);
}

function isRevision(value) {
  return Number.isSafeInteger(value) && value >= 0;
}

function isBoolean(value) {
  return typeof value === "boolean";
}

function isNullableIdentifier(value) {
  return value === null || isSketchIdentifier(value);
}

function cloneSerializable(value) {
  return JSON.parse(JSON.stringify(value));
}

function freezeSerializable(value) {
  if (value !== null && typeof value === "object") {
    for (const child of Object.values(value)) {
      freezeSerializable(child);
    }

    Object.freeze(value);
  }

  return value;
}

function cloneAndFreeze(value) {
  return freezeSerializable(cloneSerializable(value));
}

function createIssue(code, path, message) {
  return Object.freeze({
    code,

    path,

    message,
  });
}

function createValidationReport(issues = [], complete = true) {
  return Object.freeze({
    valid: complete && issues.length === 0,

    complete,

    issueCount: issues.length,

    issues: Object.freeze([...issues]),

    executionEnabled: false,

    geometryGeneratedFromParameters: false,
  });
}

function validateBoundedSerializable(
  value,
  maximumBytes = SKETCH_PREVIEW_LIMITS.maximumSnapshotBytes,
) {
  const report = validateSerializablePayload(value);

  return (
    report.valid === true &&
    report.complete !== false &&
    Number.isSafeInteger(report.byteLength) &&
    report.byteLength <= maximumBytes
  );
}

function hasExactKeys(value, keys) {
  if (!isPlainObject(value)) {
    return false;
  }

  const actualKeys = Object.keys(value);

  return (
    actualKeys.length === keys.length && keys.every((key) => hasOwn(value, key))
  );
}

function createEmptyResourceSummary() {
  return Object.freeze({
    objects: 0,

    vertices: 0,

    segments: 0,

    visibleObjects: 0,

    hiddenObjects: 0,

    selectedObjects: 0,

    constructionObjects: 0,

    lockedObjects: 0,

    draftObjects: 0,
  });
}

function createInvalidRenderData(
  issues,
  status = SKETCH_PREVIEW_RENDER_STATUS.INVALID,
) {
  return Object.freeze({
    valid: false,

    status,

    entries: Object.freeze([]),

    resources: createEmptyResourceSummary(),

    issues: Object.freeze([...issues]),

    executionEnabled: false,
  });
}

/* =========================================================
 * 05. DEFAULT PREVIEW SNAPSHOT
 * ========================================================= */

/*
 * This is a proposed read-only adapter contract.
 *
 * It does not claim to be the existing sketchStore
 * state structure.
 *
 * Entries contain existing canonical descriptors
 * and their associated canonical sketch entities.
 *
 * Draft entries require an already existing,
 * canonically valid descriptor supplied by the
 * verified integration layer.
 */

export const DEFAULT_SKETCH_PREVIEW_SNAPSHOT = freezeSerializable({
  contractVersion: SKETCH_PREVIEW_CONTRACT_VERSION,

  sketchId: null,

  revision: 0,

  activePlaneId: null,

  entries: [],

  selectedEntityIds: [],

  renderingPermitted: false,

  interactionExecutionEnabled: false,

  commandExecutionEnabled: false,

  primitiveGenerationEnabled: false,

  geometryWorkerEnabled: false,

  constraintSolvingEnabled: false,

  persistenceEnabled: false,

  workspaceMutationEnabled: false,
});

const FALLBACK_PREVIEW_STORE = Object.freeze({
  getState: () => DEFAULT_SKETCH_PREVIEW_SNAPSHOT,

  getInitialState: () => DEFAULT_SKETCH_PREVIEW_SNAPSHOT,

  subscribe: () => () => {},
});

/* =========================================================
 * 06. RENDER ENTRY CONTRACT
 * ========================================================= */

/*
 * Render entry:
 *
 * {
 *   source: "entity" | "draft",
 *   sketchRevision: number,
 *   entity: CanonicalSketchEntity,
 *   plane: CanonicalSketchConstructionPlane,
 *   preview: CanonicalSketchPreviewDescriptor
 * }
 *
 * Selection, construction, visibility and locking
 * are derived from canonical entity information.
 *
 * No Three.js objects are accepted.
 */

const RENDER_ENTRY_KEYS = Object.freeze([
  "source",

  "sketchRevision",

  "entity",

  "plane",

  "preview",
]);

export function validateSketchPreviewEntry(
  entry,
  {
    sketchId = null,

    revision = null,
  } = {},
) {
  const issues = [];

  if (!hasExactKeys(entry, RENDER_ENTRY_KEYS)) {
    return createValidationReport([
      createIssue(
        SKETCH_PREVIEW_ERROR.INVALID_DESCRIPTOR,

        "entry",

        "Unsupported preview entry contract.",
      ),
    ]);
  }

  if (!validateBoundedSerializable(entry)) {
    return createValidationReport([
      createIssue(
        SKETCH_PREVIEW_ERROR.INVALID_DESCRIPTOR,

        "entry",

        "Preview entry contains unsupported data.",
      ),
    ]);
  }

  if (!PREVIEW_SOURCES.includes(entry.source)) {
    issues.push(
      createIssue(
        SKETCH_PREVIEW_ERROR.INVALID_DESCRIPTOR,

        "entry.source",

        "Unsupported preview source.",
      ),
    );
  }

  if (!isRevision(entry.sketchRevision)) {
    issues.push(
      createIssue(
        SKETCH_PREVIEW_ERROR.INVALID_REVISION,

        "entry.sketchRevision",

        "Invalid sketch revision.",
      ),
    );
  }

  if (revision !== null && entry.sketchRevision !== revision) {
    issues.push(
      createIssue(
        SKETCH_PREVIEW_ERROR.STALE_DESCRIPTOR,

        "entry.sketchRevision",

        "Preview belongs to an outdated sketch revision.",
      ),
    );
  }

  const entityReport = validateSketchEntity(entry.entity);

  const planeReport = validateSketchConstructionPlane(entry.plane);

  const previewReport = validateSketchPreviewDescriptor(entry.preview);

  if (!entityReport.valid) {
    issues.push(
      createIssue(
        SKETCH_PREVIEW_ERROR.INVALID_ENTITY,

        "entry.entity",

        "Invalid canonical sketch entity.",
      ),
    );
  }

  if (!planeReport.valid) {
    issues.push(
      createIssue(
        SKETCH_PREVIEW_ERROR.INVALID_PLANE,

        "entry.plane",

        "Invalid canonical construction plane.",
      ),
    );
  }

  if (!previewReport.valid) {
    issues.push(
      createIssue(
        SKETCH_PREVIEW_ERROR.INVALID_DESCRIPTOR,

        "entry.preview",

        "Invalid canonical preview descriptor.",
      ),
    );
  }

  if (issues.length > 0) {
    return createValidationReport(issues);
  }

  if (sketchId !== null && entry.entity.sketchId !== sketchId) {
    issues.push(
      createIssue(
        SKETCH_PREVIEW_ERROR.ENTITY_MISMATCH,

        "entry.entity.sketchId",

        "Preview belongs to another sketch.",
      ),
    );
  }

  if (
    entry.entity.planeId !== entry.plane.id ||
    entry.preview.planeId !== entry.plane.id
  ) {
    issues.push(
      createIssue(
        SKETCH_PREVIEW_ERROR.PLANE_MISMATCH,

        "entry.plane",

        "Entity and preview plane identifiers do not match.",
      ),
    );
  }

  if (
    entry.preview.entityId !== entry.entity.id ||
    entry.preview.entityRevision !== entry.entity.revision
  ) {
    issues.push(
      createIssue(
        SKETCH_PREVIEW_ERROR.STALE_DESCRIPTOR,

        "entry.preview.entityRevision",

        "Preview entity identifier or revision is stale.",
      ),
    );
  }

  const compatibility = validateSketchPreviewCompatibility(
    entry.preview,
    entry.entity,
  );

  if (!compatibility.valid) {
    issues.push(
      createIssue(
        SKETCH_PREVIEW_ERROR.STALE_DESCRIPTOR,

        "entry.preview",

        "Preview and entity contracts are incompatible.",
      ),
    );
  }

  if (
    entry.preview.mode !== SKETCH_PREVIEW_MODE.DESCRIPTOR_ONLY ||
    entry.preview.executionEnabled !== false ||
    entry.preview.exactGeometry !== false
  ) {
    issues.push(
      createIssue(
        SKETCH_PREVIEW_ERROR.RESTRICTED_CAPABILITY,

        "entry.preview.mode",

        "Only non-executable preview descriptors are supported.",
      ),
    );
  }

  if (entry.preview.status === SKETCH_PREVIEW_STATUS.INVALID) {
    issues.push(
      createIssue(
        SKETCH_PREVIEW_ERROR.INVALID_DESCRIPTOR,

        "entry.preview.status",

        "Invalid preview descriptors cannot be rendered.",
      ),
    );
  }

  if (entry.entity.status === "invalid" || entry.entity.status === "archived") {
    issues.push(
      createIssue(
        SKETCH_PREVIEW_ERROR.INVALID_ENTITY,

        "entry.entity.status",

        "Invalid or archived entities cannot be rendered.",
      ),
    );
  }

  if (
    entry.source === SKETCH_PREVIEW_SOURCE.DRAFT &&
    entry.entity.status !== "draft"
  ) {
    issues.push(
      createIssue(
        SKETCH_PREVIEW_ERROR.INVALID_ENTITY,

        "entry.entity.status",

        "Draft preview requires an existing draft entity descriptor.",
      ),
    );
  }

  if (
    entry.source === SKETCH_PREVIEW_SOURCE.ENTITY &&
    entry.entity.status !== "defined"
  ) {
    issues.push(
      createIssue(
        SKETCH_PREVIEW_ERROR.INVALID_ENTITY,

        "entry.entity.status",

        "Entity preview requires a defined entity.",
      ),
    );
  }

  return createValidationReport(issues);
}

/* =========================================================
 * 07. PREVIEW SEGMENT COUNT
 * ========================================================= */

export function getSketchPreviewSegmentCount(preview) {
  if (!preview || !Array.isArray(preview.points)) {
    return null;
  }

  const count = preview.points.length;

  switch (preview.type) {
    case SKETCH_PREVIEW_TYPE.POINTS:
      return 0;

    case SKETCH_PREVIEW_TYPE.LINE_STRIP:
      return Math.max(0, count - 1);

    case SKETCH_PREVIEW_TYPE.LINE_LOOP:
      return count >= 3 ? count : 0;

    default:
      return null;
  }
}

/* =========================================================
 * 08. DESCRIPTOR RESOURCE VALIDATION
 * ========================================================= */

export function validateSketchPreviewResources(preview) {
  const report = validateSketchPreviewDescriptor(preview);

  if (!report.valid) {
    return createValidationReport([
      createIssue(
        SKETCH_PREVIEW_ERROR.INVALID_DESCRIPTOR,

        "preview",

        "Invalid preview descriptor.",
      ),
    ]);
  }

  const vertices = preview.points.length;

  const segments = getSketchPreviewSegmentCount(preview);

  const issues = [];

  if (vertices > SKETCH_PREVIEW_LIMITS.maximumVerticesPerEntity) {
    issues.push(
      createIssue(
        SKETCH_PREVIEW_ERROR.RESOURCE_LIMIT_EXCEEDED,

        "preview.points",

        "Preview vertex limit exceeded.",
      ),
    );
  }

  if (
    segments === null ||
    segments > SKETCH_PREVIEW_LIMITS.maximumSegmentsPerEntity
  ) {
    issues.push(
      createIssue(
        SKETCH_PREVIEW_ERROR.RESOURCE_LIMIT_EXCEEDED,

        "preview.segments",

        "Preview segment limit exceeded.",
      ),
    );
  }

  const sharedBudget = validatePreviewBudget({
    objects: 1,

    vertices,

    verticesPerEntity: vertices,

    segments,
  });

  if (!sharedBudget.valid) {
    issues.push(
      createIssue(
        SKETCH_PREVIEW_ERROR.RESOURCE_LIMIT_EXCEEDED,

        "preview",

        "Shared preview resource budget exceeded.",
      ),
    );
  }

  return Object.freeze({
    ...createValidationReport(issues),

    vertices,

    segments,
  });
}

/* =========================================================
 * 09. SNAPSHOT VALIDATION
 * ========================================================= */

export function validateSketchPreviewSnapshot(snapshot) {
  const issues = [];

  const allowedKeys = Object.keys(DEFAULT_SKETCH_PREVIEW_SNAPSHOT);

  if (!hasExactKeys(snapshot, allowedKeys)) {
    return createValidationReport([
      createIssue(
        SKETCH_PREVIEW_ERROR.INVALID_SNAPSHOT,

        "snapshot",

        "Unsupported preview snapshot contract.",
      ),
    ]);
  }

  if (!validateBoundedSerializable(snapshot)) {
    return createValidationReport([
      createIssue(
        SKETCH_PREVIEW_ERROR.INVALID_SNAPSHOT,

        "snapshot",

        "Snapshot is oversized or contains unsupported data.",
      ),
    ]);
  }

  if (snapshot.contractVersion !== SKETCH_PREVIEW_CONTRACT_VERSION) {
    issues.push(
      createIssue(
        SKETCH_PREVIEW_ERROR.INVALID_SNAPSHOT,

        "contractVersion",

        "Unsupported preview contract version.",
      ),
    );
  }

  if (!isNullableIdentifier(snapshot.sketchId)) {
    issues.push(
      createIssue(
        SKETCH_PREVIEW_ERROR.INVALID_SNAPSHOT,

        "sketchId",

        "Invalid sketch identifier.",
      ),
    );
  }

  if (!isRevision(snapshot.revision)) {
    issues.push(
      createIssue(
        SKETCH_PREVIEW_ERROR.INVALID_REVISION,

        "revision",

        "Invalid sketch revision.",
      ),
    );
  }

  if (!isNullableIdentifier(snapshot.activePlaneId)) {
    issues.push(
      createIssue(
        SKETCH_PREVIEW_ERROR.INVALID_PLANE,

        "activePlaneId",

        "Invalid active plane identifier.",
      ),
    );
  }

  if (
    !Array.isArray(snapshot.entries) ||
    snapshot.entries.length > SKETCH_PREVIEW_LIMITS.maximumPreviewObjects
  ) {
    issues.push(
      createIssue(
        SKETCH_PREVIEW_ERROR.RESOURCE_LIMIT_EXCEEDED,

        "entries",

        "Preview entry collection is invalid or oversized.",
      ),
    );
  }

  if (
    !Array.isArray(snapshot.selectedEntityIds) ||
    snapshot.selectedEntityIds.length >
      SKETCH_PREVIEW_LIMITS.maximumPreviewObjects
  ) {
    issues.push(
      createIssue(
        SKETCH_PREVIEW_ERROR.INVALID_SNAPSHOT,

        "selectedEntityIds",

        "Invalid selected entity collection.",
      ),
    );
  }

  if (!isBoolean(snapshot.renderingPermitted)) {
    issues.push(
      createIssue(
        SKETCH_PREVIEW_ERROR.INVALID_SNAPSHOT,

        "renderingPermitted",

        "Rendering permission must be boolean.",
      ),
    );
  }

  const restrictedFields = [
    "interactionExecutionEnabled",

    "commandExecutionEnabled",

    "primitiveGenerationEnabled",

    "geometryWorkerEnabled",

    "constraintSolvingEnabled",

    "persistenceEnabled",

    "workspaceMutationEnabled",
  ];

  for (const field of restrictedFields) {
    if (snapshot[field] !== false) {
      issues.push(
        createIssue(
          SKETCH_PREVIEW_ERROR.RESTRICTED_CAPABILITY,

          field,

          "Restricted capability must remain disabled.",
        ),
      );
    }
  }

  if (issues.length > 0) {
    return createValidationReport(issues);
  }

  if (
    snapshot.sketchId === null &&
    (snapshot.entries.length > 0 ||
      snapshot.selectedEntityIds.length > 0 ||
      snapshot.activePlaneId !== null ||
      snapshot.renderingPermitted)
  ) {
    return createValidationReport([
      createIssue(
        SKETCH_PREVIEW_ERROR.INVALID_SNAPSHOT,

        "sketchId",

        "An active sketch is required.",
      ),
    ]);
  }

  const entityIds = new Set();

  const previewIds = new Set();

  const planeRegistry = new Map();

  let draftCount = 0;

  for (let index = 0; index < snapshot.entries.length; index += 1) {
    if (issues.length >= SKETCH_PREVIEW_LIMITS.maximumDiagnosticIssues) {
      return createValidationReport(
        issues.slice(0, SKETCH_PREVIEW_LIMITS.maximumDiagnosticIssues),

        false,
      );
    }

    const entry = snapshot.entries[index];

    const report = validateSketchPreviewEntry(
      entry,

      {
        sketchId: snapshot.sketchId,

        revision: snapshot.revision,
      },
    );

    if (!report.valid) {
      issues.push(
        ...report.issues.map((issue) =>
          createIssue(
            issue.code,

            `entries.${index}.${issue.path}`,

            issue.message,
          ),
        ),
      );

      continue;
    }

    if (entityIds.has(entry.entity.id)) {
      issues.push(
        createIssue(
          SKETCH_PREVIEW_ERROR.DUPLICATE_IDENTIFIER,

          `entries.${index}.entity.id`,

          "Duplicate entity preview.",
        ),
      );
    }

    if (previewIds.has(entry.preview.id)) {
      issues.push(
        createIssue(
          SKETCH_PREVIEW_ERROR.DUPLICATE_IDENTIFIER,

          `entries.${index}.preview.id`,

          "Duplicate preview identifier.",
        ),
      );
    }

    entityIds.add(entry.entity.id);

    previewIds.add(entry.preview.id);

    const planeFingerprint = JSON.stringify([
      entry.plane.type,

      entry.plane.origin,

      entry.plane.u,

      entry.plane.v,

      entry.plane.normal,
    ]);

    if (
      planeRegistry.has(entry.plane.id) &&
      planeRegistry.get(entry.plane.id) !== planeFingerprint
    ) {
      issues.push(
        createIssue(
          SKETCH_PREVIEW_ERROR.PLANE_MISMATCH,

          `entries.${index}.plane`,

          "Conflicting definitions for the same construction plane.",
        ),
      );
    }

    planeRegistry.set(
      entry.plane.id,

      planeFingerprint,
    );

    if (entry.source === SKETCH_PREVIEW_SOURCE.DRAFT) {
      draftCount += 1;
    }
  }

  if (draftCount > 1) {
    issues.push(
      createIssue(
        SKETCH_PREVIEW_ERROR.INVALID_SNAPSHOT,

        "entries",

        "Only one active draft preview is supported.",
      ),
    );
  }

  const selectedIds = new Set();

  for (const id of snapshot.selectedEntityIds) {
    if (!isSketchIdentifier(id) || selectedIds.has(id)) {
      issues.push(
        createIssue(
          SKETCH_PREVIEW_ERROR.INVALID_SNAPSHOT,

          "selectedEntityIds",

          "Invalid or duplicate selected entity identifier.",
        ),
      );
    }

    /*
     * Selected entities may have no preview.
     * Selection is intersected with available
     * preview entries during derivation.
     */

    selectedIds.add(id);
  }

  const maximumIssues = SKETCH_PREVIEW_LIMITS.maximumDiagnosticIssues;

  return createValidationReport(
    issues.slice(0, maximumIssues),

    issues.length <= maximumIssues,
  );
}

/* =========================================================
 * 10. CONSTRUCTION-PLANE CONVERSION
 * ========================================================= */

/*
 * Converts an existing local preview point into
 * world coordinates.
 *
 * No primitive generation, tessellation, curve
 * sampling or CAD kernel operation is performed.
 */

function convertValidatedPointToWorld(point, plane) {
  if (
    !Array.isArray(point) ||
    point.length !== 2 ||
    !point.every(isFiniteNumber)
  ) {
    return null;
  }

  const limit = SKETCH_PREVIEW_LIMITS.maximumCoordinateMagnitude;

  if (Math.abs(point[0]) > limit || Math.abs(point[1]) > limit) {
    return null;
  }

  const world = planeToWorld(
    {
      u: point[0],

      v: point[1],

      distance: 0,
    },

    plane.type,

    {
      x: plane.origin[0],

      y: plane.origin[1],

      z: plane.origin[2],
    },
  );

  if (!world) {
    return null;
  }

  const coordinates = [world.x, world.y, world.z];

  if (
    !coordinates.every(
      (coordinate) =>
        isFiniteNumber(coordinate) &&
        Math.abs(coordinate) <=
          SKETCH_PREVIEW_LIMITS.maximumWorldCoordinateMagnitude,
    )
  ) {
    return null;
  }

  return Object.freeze(coordinates);
}

export function convertSketchPreviewPointToWorld(point, plane) {
  if (
    !validateBoundedSerializable(plane) ||
    !validateSketchConstructionPlane(plane).valid
  ) {
    return null;
  }

  if (
    !validateBoundedSerializable(
      point,

      1024,
    )
  ) {
    return null;
  }

  return convertValidatedPointToWorld(
    point,

    plane,
  );
}

export function convertSketchPreviewPointsToWorld(points, plane) {
  if (
    !Array.isArray(points) ||
    points.length > SKETCH_PREVIEW_LIMITS.maximumVerticesPerEntity ||
    !validateBoundedSerializable(points) ||
    !validateBoundedSerializable(plane) ||
    !validateSketchConstructionPlane(plane).valid
  ) {
    return null;
  }

  const result = [];

  for (const point of points) {
    const world = convertValidatedPointToWorld(
      point,

      plane,
    );

    if (!world) {
      return null;
    }

    result.push(world);
  }

  return Object.freeze(result);
}

/* =========================================================
 * 11. PREVIEW STYLE CLASSIFICATION
 * ========================================================= */

export function getSketchPreviewStyle({
  selected = false,

  construction = false,

  locked = false,

  draft = false,
} = {}) {
  /*
   * Primary color precedence:
   *
   * Selected > Draft > Construction >
   * Locked > Default.
   *
   * Construction and locking flags remain
   * independent visual properties.
   */

  if (selected) {
    return SKETCH_PREVIEW_STYLE.SELECTED;
  }

  if (draft) {
    return SKETCH_PREVIEW_STYLE.DRAFT;
  }

  if (construction) {
    return SKETCH_PREVIEW_STYLE.CONSTRUCTION;
  }

  if (locked) {
    return SKETCH_PREVIEW_STYLE.LOCKED;
  }

  return SKETCH_PREVIEW_STYLE.DEFAULT;
}

/* =========================================================
 * 12. PURE RENDER DATA DERIVATION
 * ========================================================= */

/*
 * Output contains serializable world coordinates.
 *
 * No Three.js objects are created here.
 *
 * Entire snapshot is rejected when a descriptor
 * or resource budget is invalid.
 *
 * No silent truncation of geometric previews.
 */

export function deriveSketchPreviewRenderData(
  snapshot = DEFAULT_SKETCH_PREVIEW_SNAPSHOT,
  {
    activePlaneOnly = false,

    showConstruction = true,

    showDraft = true,
  } = {},
) {
  const validation = validateSketchPreviewSnapshot(snapshot);

  if (!validation.valid) {
    return createInvalidRenderData(validation.issues);
  }

  const selectedIds = new Set(snapshot.selectedEntityIds);

  const resources = {
    ...createEmptyResourceSummary(),
  };

  const candidates = [];

  /*
   * Validate all descriptor budgets before
   * allocating world-coordinate render data.
   */

  for (const entry of snapshot.entries) {
    const budget = validateSketchPreviewResources(entry.preview);

    if (!budget.valid) {
      return createInvalidRenderData(budget.issues);
    }

    const isDraft = entry.source === SKETCH_PREVIEW_SOURCE.DRAFT;

    const visible =
      entry.entity.visible === true &&
      (!activePlaneOnly || entry.plane.id === snapshot.activePlaneId) &&
      (showConstruction || !entry.entity.construction) &&
      (showDraft || !isDraft);

    if (!visible) {
      resources.hiddenObjects += 1;

      continue;
    }

    if (
      entry.preview.status !== SKETCH_PREVIEW_STATUS.DEFINED ||
      entry.preview.points.length === 0
    ) {
      continue;
    }

    resources.objects += 1;

    resources.visibleObjects += 1;

    resources.vertices += budget.vertices;

    resources.segments += budget.segments;

    if (
      resources.objects > SKETCH_PREVIEW_LIMITS.maximumRenderedObjects ||
      resources.vertices > SKETCH_PREVIEW_LIMITS.maximumRenderedVertices ||
      resources.segments > SKETCH_PREVIEW_LIMITS.maximumRenderedSegments
    ) {
      return createInvalidRenderData([
        createIssue(
          SKETCH_PREVIEW_ERROR.RESOURCE_LIMIT_EXCEEDED,

          "entries",

          "Aggregate renderer resource budget exceeded.",
        ),
      ]);
    }

    candidates.push(entry);
  }

  const sharedBudget = validatePreviewBudget({
    objects: resources.objects,

    vertices: resources.vertices,
  });

  if (!sharedBudget.valid) {
    return createInvalidRenderData([
      createIssue(
        SKETCH_PREVIEW_ERROR.RESOURCE_LIMIT_EXCEEDED,

        "entries",

        "Shared aggregate preview budget exceeded.",
      ),
    ]);
  }

  const entries = [];

  for (const entry of candidates) {
    const worldPoints = convertSketchPreviewPointsToWorld(
      entry.preview.points,

      entry.plane,
    );

    if (!worldPoints) {
      return createInvalidRenderData([
        createIssue(
          SKETCH_PREVIEW_ERROR.COORDINATE_CONVERSION_FAILED,

          entry.preview.id,

          "Unable to convert preview coordinates.",
        ),
      ]);
    }

    const selected = selectedIds.has(entry.entity.id);

    const construction = entry.entity.construction === true;

    const locked = entry.entity.locked === true;

    const draft = entry.source === SKETCH_PREVIEW_SOURCE.DRAFT;

    if (selected) {
      resources.selectedObjects += 1;
    }

    if (construction) {
      resources.constructionObjects += 1;
    }

    if (locked) {
      resources.lockedObjects += 1;
    }

    if (draft) {
      resources.draftObjects += 1;
    }

    entries.push(
      Object.freeze({
        id: entry.preview.id,

        entityId: entry.entity.id,

        entityRevision: entry.entity.revision,

        sketchRevision: entry.sketchRevision,

        planeId: entry.plane.id,

        type: entry.preview.type,

        source: entry.source,

        points: worldPoints,

        closed: entry.preview.closed,

        selected,

        construction,

        locked,

        draft,

        style: getSketchPreviewStyle({
          selected,

          construction,

          locked,

          draft,
        }),

        lengthUnit: "mm",

        executionEnabled: false,

        exactGeometry: false,
      }),
    );
  }

  return Object.freeze({
    valid: true,

    status:
      entries.length > 0
        ? SKETCH_PREVIEW_RENDER_STATUS.READY
        : SKETCH_PREVIEW_RENDER_STATUS.EMPTY,

    entries: Object.freeze(entries),

    resources: Object.freeze(resources),

    issues: Object.freeze([]),

    executionEnabled: false,
  });
}

/* =========================================================
 * 13. READ-ONLY ZUSTAND ADAPTER
 * ========================================================= */

/*
 * Proposed adapter contract:
 *
 * {
 *   contractVersion: 1,
 *   verified: true,
 *   descriptorContractVerified: true,
 *   store: ZustandStoreApi,
 *   selectSnapshot: (state) => PreviewSnapshot
 * }
 *
 * No dispatch method is needed.
 *
 * The component never invokes store.setState().
 */

export function validateSketchPreviewAdapter(adapter) {
  const issues = [];

  if (!isPlainObject(adapter)) {
    return createValidationReport([
      createIssue(
        SKETCH_PREVIEW_ERROR.INVALID_ADAPTER,

        "adapter",

        "A verified read-only adapter is required.",
      ),
    ]);
  }

  if (adapter.contractVersion !== SKETCH_PREVIEW_CONTRACT_VERSION) {
    issues.push(
      createIssue(
        SKETCH_PREVIEW_ERROR.INVALID_ADAPTER,

        "adapter.contractVersion",

        "Unsupported adapter contract version.",
      ),
    );
  }

  if (
    adapter.verified !== true ||
    adapter.descriptorContractVerified !== true
  ) {
    issues.push(
      createIssue(
        SKETCH_PREVIEW_ERROR.UNVERIFIED_INTEGRATION,

        "adapter",

        "Store and descriptor contracts are unverified.",
      ),
    );
  }

  for (const method of ["getState", "getInitialState", "subscribe"]) {
    if (typeof adapter.store?.[method] !== "function") {
      issues.push(
        createIssue(
          SKETCH_PREVIEW_ERROR.INVALID_ADAPTER,

          `adapter.store.${method}`,

          "Required Zustand store method is missing.",
        ),
      );
    }
  }

  if (typeof adapter.selectSnapshot !== "function") {
    issues.push(
      createIssue(
        SKETCH_PREVIEW_ERROR.INVALID_ADAPTER,

        "adapter.selectSnapshot",

        "Read-only snapshot selector is required.",
      ),
    );
  }

  return createValidationReport(issues);
}

/* =========================================================
 * 14. STABLE SNAPSHOT SELECTOR
 * ========================================================= */

export function createSketchPreviewSelector(adapter = null) {
  const initialResult = Object.freeze({
    snapshot: DEFAULT_SKETCH_PREVIEW_SNAPSHOT,

    valid: adapter === null,
  });

  let previousState;

  let hasPreviousState = false;

  let previousFingerprint = null;

  let previousResult = initialResult;

  const invalidResult = Object.freeze({
    snapshot: DEFAULT_SKETCH_PREVIEW_SNAPSHOT,

    valid: false,
  });

  return function selectPreviewSnapshot(state) {
    if (!adapter) {
      return initialResult;
    }

    if (hasPreviousState && state === previousState) {
      return previousResult;
    }

    previousState = state;

    hasPreviousState = true;

    try {
      const candidate = adapter.selectSnapshot(state);

      const validation = validateSketchPreviewSnapshot(candidate);

      if (!validation.valid) {
        previousFingerprint = null;

        previousResult = invalidResult;

        return previousResult;
      }

      const fingerprint = JSON.stringify(candidate);

      if (previousResult.valid && fingerprint === previousFingerprint) {
        return previousResult;
      }

      previousFingerprint = fingerprint;

      previousResult = Object.freeze({
        snapshot: cloneAndFreeze(candidate),

        valid: true,
      });

      return previousResult;
    } catch {
      previousFingerprint = null;

      previousResult = invalidResult;

      return previousResult;
    }
  };
}

/* =========================================================
 * 15. VIEWPORT INTEGRATION CONTRACT
 * ========================================================= */

/*
 * Proposed integration contract:
 *
 * {
 *   contractVersion: 1,
 *   verified: true,
 *   renderer: "react-three-fiber",
 *   coordinateSystem: "right-handed",
 *   upAxis: "Y",
 *   lengthUnit: "mm",
 *   angleUnit: "rad",
 *   readOnly: true
 * }
 *
 * This object is an integration attestation.
 * It cannot independently prove that the actual
 * viewport is correctly configured.
 */

export function validateSketchPreviewViewport(viewport) {
  if (!isPlainObject(viewport)) {
    return createValidationReport([
      createIssue(
        SKETCH_PREVIEW_ERROR.UNVERIFIED_INTEGRATION,

        "viewport",

        "Verified viewport integration is required.",
      ),
    ]);
  }

  if (
    viewport.contractVersion !== SKETCH_PREVIEW_CONTRACT_VERSION ||
    viewport.verified !== true ||
    viewport.renderer !== "react-three-fiber" ||
    viewport.coordinateSystem !== "right-handed" ||
    viewport.upAxis !== "Y" ||
    viewport.lengthUnit !== "mm" ||
    viewport.angleUnit !== "rad" ||
    viewport.readOnly !== true
  ) {
    return createValidationReport([
      createIssue(
        SKETCH_PREVIEW_ERROR.UNVERIFIED_INTEGRATION,

        "viewport",

        "Viewport integration contract is incompatible.",
      ),
    ]);
  }

  return createValidationReport();
}

/* =========================================================
 * 16. RESTRICTED CAPABILITY VALIDATION
 * ========================================================= */

export function validateSketchPreviewRestrictions() {
  const issues = [];

  if (
    SKETCH_EXECUTION_ENABLED !== false ||
    SKETCH_PREVIEW_EXECUTION_ENABLED !== false
  ) {
    issues.push(
      createIssue(
        SKETCH_PREVIEW_ERROR.RESTRICTED_CAPABILITY,

        "execution",

        "Sketch execution must remain disabled.",
      ),
    );
  }

  for (const capability of SKETCH_PREVIEW_RESTRICTED_CAPABILITIES) {
    if (BASIC_TOOLS_FEATURES[capability] !== false) {
      issues.push(
        createIssue(
          SKETCH_PREVIEW_ERROR.RESTRICTED_CAPABILITY,

          capability,

          "Restricted capability is enabled or unverified.",
        ),
      );
    }
  }

  const forbiddenStorageFlags = [
    "storeGeometryInZustand",

    "storeMaterialsInZustand",

    "storeTexturesInZustand",

    "storeNativeHandlesInZustand",
  ];

  for (const flag of forbiddenStorageFlags) {
    if (BASIC_TOOLS_PREVIEW_CONFIG[flag] !== false) {
      issues.push(
        createIssue(
          SKETCH_PREVIEW_ERROR.RESTRICTED_CAPABILITY,

          flag,

          "Rendering resources must not be stored in Zustand.",
        ),
      );
    }
  }

  return createValidationReport(issues);
}

/* =========================================================
 * 17. RENDERING GATE
 * ========================================================= */

export function deriveSketchPreviewGate({
  enabled = false,

  disabled = false,

  adapterVerified = false,

  viewportVerified = false,

  snapshotValid = false,

  snapshot = DEFAULT_SKETCH_PREVIEW_SNAPSHOT,
} = {}) {
  const blocked = (
    status,

    reason,
  ) =>
    Object.freeze({
      allowed: false,

      status,

      reason,

      executionEnabled: false,
    });

  if (enabled !== true || disabled !== false) {
    return blocked(
      SKETCH_PREVIEW_RENDER_STATUS.DISABLED,

      "Sketch preview rendering is disabled.",
    );
  }

  if (adapterVerified !== true || viewportVerified !== true) {
    return blocked(
      SKETCH_PREVIEW_RENDER_STATUS.UNVERIFIED,

      "Store, descriptor or viewport integration is unverified.",
    );
  }

  if (
    snapshotValid !== true ||
    !validateSketchPreviewSnapshot(snapshot).valid
  ) {
    return blocked(
      SKETCH_PREVIEW_RENDER_STATUS.INVALID,

      "Invalid preview snapshot.",
    );
  }

  if (!validateSketchPreviewRestrictions().valid) {
    return blocked(
      SKETCH_PREVIEW_RENDER_STATUS.BLOCKED,

      "Execution restrictions are incompatible.",
    );
  }

  if (snapshot.sketchId === null || snapshot.renderingPermitted !== true) {
    return blocked(
      SKETCH_PREVIEW_RENDER_STATUS.BLOCKED,

      "Active sketch rendering permission is unavailable.",
    );
  }

  return Object.freeze({
    allowed: true,

    status: SKETCH_PREVIEW_RENDER_STATUS.READY,

    reason: "",

    executionEnabled: false,
  });
}

/* =========================================================
 * 18. CENTRALIZED MATERIAL UI THEME
 * ========================================================= */

export function createSketchPreviewThemeTokens(theme) {
  const palette = theme.palette;

  const dark = palette.mode === "dark";

  return Object.freeze({
    mode: palette.mode,

    background: palette.background.paper,

    border: palette.divider,

    text: palette.text.primary,

    textSecondary: palette.text.secondary,

    defaultColor: palette.primary.main,

    selectedColor: palette.secondary.main,

    constructionColor: palette.info.main,

    lockedColor: palette.text.secondary,

    draftColor: palette.warning.main,

    errorColor: palette.error.main,

    selectedBackground: alpha(
      palette.secondary.main,

      dark ? 0.18 : 0.09,
    ),

    defaultOpacity: 1,

    selectedOpacity: 1,

    constructionOpacity: dark ? 0.8 : 0.7,

    lockedOpacity: 0.55,

    draftOpacity: 0.85,

    dashSize: 0.8,

    gapSize: 0.4,

    pointSize: SKETCH_PREVIEW_LIMITS.defaultPointSize,

    selectedPointSize: SKETCH_PREVIEW_LIMITS.selectedPointSize,

    draftPointSize: SKETCH_PREVIEW_LIMITS.draftPointSize,
  });
}

/* =========================================================
 * 19. RENDER MATERIAL PROPERTIES
 * ========================================================= */

export function getSketchPreviewMaterialProperties(entry, tokens) {
  let color = tokens.defaultColor;

  let opacity = tokens.defaultOpacity;

  let pointSize = tokens.pointSize;

  switch (entry.style) {
    case SKETCH_PREVIEW_STYLE.SELECTED:
      color = tokens.selectedColor;

      opacity = tokens.selectedOpacity;

      pointSize = tokens.selectedPointSize;

      break;

    case SKETCH_PREVIEW_STYLE.DRAFT:
      color = tokens.draftColor;

      opacity = tokens.draftOpacity;

      pointSize = tokens.draftPointSize;

      break;

    case SKETCH_PREVIEW_STYLE.CONSTRUCTION:
      color = tokens.constructionColor;

      opacity = tokens.constructionOpacity;

      break;

    case SKETCH_PREVIEW_STYLE.LOCKED:
      color = tokens.lockedColor;

      opacity = tokens.lockedOpacity;

      break;

    default:
      break;
  }

  if (entry.locked) {
    opacity = Math.min(
      opacity,

      tokens.lockedOpacity,
    );
  }

  const dashed =
    entry.type !== SKETCH_PREVIEW_TYPE.POINTS &&
    (entry.construction || entry.draft);

  return Object.freeze({
    color,

    opacity,

    transparent: opacity < 1,

    dashed,

    pointSize: Math.max(
      SKETCH_PREVIEW_LIMITS.minimumPointSize,

      Math.min(
        SKETCH_PREVIEW_LIMITS.maximumPointSize,

        pointSize,
      ),
    ),

    dashSize: tokens.dashSize,

    gapSize: tokens.gapSize,

    depthTest: true,

    depthWrite: opacity === 1,

    toneMapped: false,
  });
}

/* =========================================================
 * 20. RENDER ENTRY VALIDATION
 * ========================================================= */

export function validateDerivedPreviewEntry(entry) {
  const issues = [];

  if (!isPlainObject(entry) || !validateBoundedSerializable(entry)) {
    return createValidationReport([
      createIssue(
        SKETCH_PREVIEW_ERROR.INVALID_DESCRIPTOR,

        "entry",

        "Invalid derived render entry.",
      ),
    ]);
  }

  if (
    !isSketchIdentifier(entry.id) ||
    !isSketchIdentifier(entry.entityId) ||
    !isSketchIdentifier(entry.planeId) ||
    !isRevision(entry.entityRevision) ||
    !isRevision(entry.sketchRevision) ||
    !PREVIEW_TYPES.includes(entry.type) ||
    !PREVIEW_SOURCES.includes(entry.source)
  ) {
    issues.push(
      createIssue(
        SKETCH_PREVIEW_ERROR.INVALID_DESCRIPTOR,

        "entry",

        "Derived render identity is invalid.",
      ),
    );
  }

  if (
    !Array.isArray(entry.points) ||
    entry.points.length === 0 ||
    entry.points.length > SKETCH_PREVIEW_LIMITS.maximumVerticesPerEntity
  ) {
    issues.push(
      createIssue(
        SKETCH_PREVIEW_ERROR.RESOURCE_LIMIT_EXCEEDED,

        "entry.points",

        "Invalid derived vertex collection.",
      ),
    );
  } else {
    for (const point of entry.points) {
      if (
        !Array.isArray(point) ||
        point.length !== 3 ||
        !point.every(
          (coordinate) =>
            isFiniteNumber(coordinate) &&
            Math.abs(coordinate) <=
              SKETCH_PREVIEW_LIMITS.maximumWorldCoordinateMagnitude,
        )
      ) {
        issues.push(
          createIssue(
            SKETCH_PREVIEW_ERROR.INVALID_DESCRIPTOR,

            "entry.points",

            "Invalid world coordinate.",
          ),
        );

        break;
      }
    }
  }

  if (
    entry.type === SKETCH_PREVIEW_TYPE.LINE_STRIP &&
    entry.points?.length < 2
  ) {
    issues.push(
      createIssue(
        SKETCH_PREVIEW_ERROR.INVALID_DESCRIPTOR,

        "entry.points",

        "Line strip requires at least two vertices.",
      ),
    );
  }

  if (
    entry.type === SKETCH_PREVIEW_TYPE.LINE_LOOP &&
    entry.points?.length < 3
  ) {
    issues.push(
      createIssue(
        SKETCH_PREVIEW_ERROR.INVALID_DESCRIPTOR,

        "entry.points",

        "Line loop requires at least three vertices.",
      ),
    );
  }

  if (entry.closed !== (entry.type === SKETCH_PREVIEW_TYPE.LINE_LOOP)) {
    issues.push(
      createIssue(
        SKETCH_PREVIEW_ERROR.INVALID_DESCRIPTOR,

        "entry.closed",

        "Closed preview flag does not match its rendering type.",
      ),
    );
  }

  const flags = ["selected", "construction", "locked", "draft"];

  for (const flag of flags) {
    if (!isBoolean(entry[flag])) {
      issues.push(
        createIssue(
          SKETCH_PREVIEW_ERROR.INVALID_DESCRIPTOR,

          `entry.${flag}`,

          "Expected boolean render flag.",
        ),
      );
    }
  }

  if (entry.style !== getSketchPreviewStyle(entry)) {
    issues.push(
      createIssue(
        SKETCH_PREVIEW_ERROR.INVALID_DESCRIPTOR,

        "entry.style",

        "Invalid render style classification.",
      ),
    );
  }

  if (
    entry.executionEnabled !== false ||
    entry.exactGeometry !== false ||
    entry.lengthUnit !== "mm"
  ) {
    issues.push(
      createIssue(
        SKETCH_PREVIEW_ERROR.RESTRICTED_CAPABILITY,

        "entry",

        "Only non-executable millimeter previews are supported.",
      ),
    );
  }

  const segmentCount = getSketchPreviewSegmentCount(entry);

  if (
    segmentCount === null ||
    segmentCount > SKETCH_PREVIEW_LIMITS.maximumSegmentsPerEntity
  ) {
    issues.push(
      createIssue(
        SKETCH_PREVIEW_ERROR.RESOURCE_LIMIT_EXCEEDED,

        "entry.segments",

        "Derived segment limit exceeded.",
      ),
    );
  }

  return createValidationReport(issues);
}

/* =========================================================
 * 21. DISPLAY BUFFER PREPARATION
 * ========================================================= */

/*
 * This function prepares rendering positions
 * from already existing world-coordinate points.
 *
 * It does not calculate primitive geometry.
 *
 * Dashed closed loops explicitly repeat their
 * first point in the display buffer so that
 * Three.js can calculate closing-segment
 * line distances correctly.
 *
 * The canonical descriptor remains unchanged.
 */

export function prepareSketchPreviewPositions(entry, { dashed = false } = {}) {
  if (!validateDerivedPreviewEntry(entry).valid) {
    return null;
  }

  const points = entry.points;

  const repeatEndpoint = dashed && entry.type === SKETCH_PREVIEW_TYPE.LINE_LOOP;

  const vertexCount = points.length + (repeatEndpoint ? 1 : 0);

  if (
    vertexCount > SKETCH_PREVIEW_LIMITS.maximumVerticesPerEntity ||
    vertexCount > SKETCH_PREVIEW_LIMITS.maximumRenderedVertices
  ) {
    return null;
  }

  const positions = new Float32Array(vertexCount * 3);

  let offset = 0;

  for (const point of points) {
    positions[offset] = point[0];

    positions[offset + 1] = point[1];

    positions[offset + 2] = point[2];

    offset += 3;
  }

  if (repeatEndpoint) {
    positions[offset] = points[0][0];

    positions[offset + 1] = points[0][1];

    positions[offset + 2] = points[0][2];
  }

  return {
    positions,

    vertexCount,

    repeatEndpoint,

    byteLength: positions.byteLength,
  };
}

/* =========================================================
 * 22. DISPLAY BUFFER BUDGET
 * ========================================================= */

export function validateSketchPreviewDisplayBudget(entries) {
  if (
    !Array.isArray(entries) ||
    entries.length > SKETCH_PREVIEW_LIMITS.maximumRenderedObjects
  ) {
    return createValidationReport([
      createIssue(
        SKETCH_PREVIEW_ERROR.RESOURCE_LIMIT_EXCEEDED,

        "entries",

        "Display object budget exceeded.",
      ),
    ]);
  }

  let totalVertices = 0;

  let totalSegments = 0;

  for (const entry of entries) {
    const validation = validateDerivedPreviewEntry(entry);

    if (!validation.valid) {
      return validation;
    }

    const extraEndpoint =
      entry.type === SKETCH_PREVIEW_TYPE.LINE_LOOP &&
      (entry.construction || entry.draft)
        ? 1
        : 0;

    const vertices = entry.points.length + extraEndpoint;

    if (vertices > SKETCH_PREVIEW_LIMITS.maximumVerticesPerEntity) {
      return createValidationReport([
        createIssue(
          SKETCH_PREVIEW_ERROR.RESOURCE_LIMIT_EXCEEDED,

          entry.id,

          "Display vertex limit exceeded.",
        ),
      ]);
    }

    totalVertices += vertices;

    totalSegments += getSketchPreviewSegmentCount(entry);

    if (
      totalVertices > SKETCH_PREVIEW_LIMITS.maximumRenderedVertices ||
      totalSegments > SKETCH_PREVIEW_LIMITS.maximumRenderedSegments
    ) {
      return createValidationReport([
        createIssue(
          SKETCH_PREVIEW_ERROR.RESOURCE_LIMIT_EXCEEDED,

          "entries",

          "Aggregate display buffer budget exceeded.",
        ),
      ]);
    }
  }

  return Object.freeze({
    ...createValidationReport(),

    objects: entries.length,

    vertices: totalVertices,

    segments: totalSegments,

    positionBytes: totalVertices * 3 * Float32Array.BYTES_PER_ELEMENT,
  });
}

/* =========================================================
 * 23. THREE.JS RESOURCE CREATION
 * ========================================================= */

/*
 * Private renderer-owned resource factory.
 *
 * Called only from a committed React effect.
 *
 * Native Three.js instances never enter Zustand.
 */

function createOwnedPreviewObject(entry, materialProperties) {
  const prepared = prepareSketchPreviewPositions(
    entry,

    {
      dashed: materialProperties.dashed,
    },
  );

  if (!prepared) {
    throw new Error("Unable to prepare preview positions.");
  }

  let geometry = null;

  let material = null;

  let object = null;

  try {
    geometry = new THREE.BufferGeometry();

    geometry.setAttribute(
      "position",

      new THREE.BufferAttribute(
        prepared.positions,

        3,
      ),
    );

    geometry.computeBoundingSphere();

    const commonMaterial = {
      color: materialProperties.color,

      opacity: materialProperties.opacity,

      transparent: materialProperties.transparent,

      depthTest: materialProperties.depthTest,

      depthWrite: materialProperties.depthWrite,

      toneMapped: materialProperties.toneMapped,
    };

    if (entry.type === SKETCH_PREVIEW_TYPE.POINTS) {
      material = new THREE.PointsMaterial({
        ...commonMaterial,

        size: materialProperties.pointSize,

        sizeAttenuation: false,
      });

      object = new THREE.Points(
        geometry,

        material,
      );
    } else {
      material = materialProperties.dashed
        ? new THREE.LineDashedMaterial({
            ...commonMaterial,

            dashSize: materialProperties.dashSize,

            gapSize: materialProperties.gapSize,

            scale: 1,
          })
        : new THREE.LineBasicMaterial(commonMaterial);

      if (
        entry.type === SKETCH_PREVIEW_TYPE.LINE_LOOP &&
        !prepared.repeatEndpoint
      ) {
        object = new THREE.LineLoop(
          geometry,

          material,
        );
      } else {
        object = new THREE.Line(
          geometry,

          material,
        );
      }

      if (materialProperties.dashed) {
        object.computeLineDistances();
      }
    }

    object.name = `sketch-preview:${entry.id}`;

    /*
     * Read-only preview objects do not participate
     * in viewport raycast selection.
     */

    object.raycast = () => {};

    object.frustumCulled = true;

    object.renderOrder = entry.selected ? 3 : entry.draft ? 2 : 1;

    object.userData = {
      sketchPreview: true,

      previewId: entry.id,

      entityId: entry.entityId,

      entityRevision: entry.entityRevision,

      sketchRevision: entry.sketchRevision,

      planeId: entry.planeId,

      selected: entry.selected,

      construction: entry.construction,

      locked: entry.locked,

      draft: entry.draft,

      readOnly: true,

      executionEnabled: false,
    };

    let disposed = false;

    return {
      object,

      geometry,

      material,

      dispose() {
        if (disposed) {
          return;
        }

        disposed = true;

        object.removeFromParent();

        geometry.dispose();

        material.dispose();
      },
    };
  } catch (error) {
    object?.removeFromParent();

    geometry?.dispose();

    material?.dispose();

    throw error;
  }
}

/* =========================================================
 * 24. PRIVATE RENDER OBJECT COMPONENT
 * ========================================================= */

/*
 * Resources are allocated in useEffect, not during
 * speculative React rendering.
 *
 * Cleanup is idempotent and handles:
 *
 * - Component unmount
 * - Descriptor revision changes
 * - Theme changes
 * - Selection changes
 * - React StrictMode effect replay
 *
 * R3F automatic disposal is disabled because
 * ownership belongs to this component.
 */

const SketchPreviewRenderObject = memo(function SketchPreviewRenderObject({
  entry,

  tokens,

  onResourceError,
}) {
  const invalidate = useThree((state) => state.invalidate);

  const materialProperties = useMemo(
    () =>
      getSketchPreviewMaterialProperties(
        entry,

        tokens,
      ),

    [entry, tokens],
  );

  const [resource, setResource] = useState(null);

  useEffect(() => {
    let owned = null;

    try {
      owned = createOwnedPreviewObject(
        entry,

        materialProperties,
      );

      setResource({
        owner: owned,

        entry,

        materialProperties,
      });

      invalidate();
    } catch {
      setResource(null);

      onResourceError?.(
        entry.id,

        "Preview rendering resource creation failed.",
      );
    }

    return () => {
      owned?.dispose();

      invalidate();
    };
  }, [entry, materialProperties, invalidate, onResourceError]);

  /*
   * Do not render resources belonging to an
   * earlier descriptor or material revision.
   */

  if (
    !resource ||
    resource.entry !== entry ||
    resource.materialProperties !== materialProperties
  ) {
    return null;
  }

  return <primitive object={resource.owner.object} dispose={null} />;
});

/* =========================================================
 * 25. PRIVATE SCENE RENDERER
 * ========================================================= */

const SketchPreviewScene = memo(function SketchPreviewScene({
  renderData,

  tokens,
}) {
  const [failedPreviewId, setFailedPreviewId] = useState(null);

  const handleResourceError = useCallback((previewId) => {
    setFailedPreviewId(previewId);
  }, []);

  /*
   * Fail closed for the entire preview batch
   * if any resource allocation fails.
   */

  if (failedPreviewId !== null || !renderData.valid) {
    return null;
  }

  return (
    <group name="jewelcad-sketch-preview" dispose={null}>
      {renderData.entries.map((entry) => (
        <SketchPreviewRenderObject
          key={entry.id}
          entry={entry}
          tokens={tokens}
          onResourceError={handleResourceError}
        />
      ))}
    </group>
  );
});

/* =========================================================
 * 26. READ-ONLY PREVIEW STATE HOOK
 * ========================================================= */

export function useSketchPreviewState({
  adapter = null,

  viewport = null,

  enabled = SKETCH_PREVIEW_RENDERING_DEFAULT,

  disabled = false,

  activePlaneOnly = false,

  showConstruction = true,

  showDraft = true,
} = {}) {
  const adapterValidation = useMemo(
    () => validateSketchPreviewAdapter(adapter),

    [adapter],
  );

  const viewportValidation = useMemo(
    () => validateSketchPreviewViewport(viewport),

    [viewport],
  );

  const verifiedAdapter = adapterValidation.valid ? adapter : null;

  const selector = useMemo(
    () => createSketchPreviewSelector(verifiedAdapter),

    [verifiedAdapter],
  );

  const store = verifiedAdapter?.store || FALLBACK_PREVIEW_STORE;

  const selectedState = useStore(
    store,

    selector,
  );

  const snapshot = selectedState.snapshot;

  const gate = useMemo(
    () =>
      deriveSketchPreviewGate({
        enabled,

        disabled,

        adapterVerified: adapterValidation.valid,

        viewportVerified: viewportValidation.valid,

        snapshotValid: selectedState.valid,

        snapshot,
      }),

    [
      enabled,

      disabled,

      adapterValidation.valid,

      viewportValidation.valid,

      selectedState.valid,

      snapshot,
    ],
  );

  const renderData = useMemo(() => {
    /*
     * No world-coordinate render data is prepared
     * while the rendering gate is closed.
     */

    if (!gate.allowed) {
      return createInvalidRenderData(
        [],

        gate.status,
      );
    }

    return deriveSketchPreviewRenderData(
      snapshot,

      {
        activePlaneOnly,

        showConstruction,

        showDraft,
      },
    );
  }, [gate, snapshot, activePlaneOnly, showConstruction, showDraft]);

  const displayBudget = useMemo(
    () =>
      renderData.valid
        ? validateSketchPreviewDisplayBudget(renderData.entries)
        : createValidationReport(
            [],

            false,
          ),

    [renderData],
  );

  const canRender =
    gate.allowed &&
    renderData.valid &&
    displayBudget.valid &&
    renderData.entries.length > 0;

  const status = !gate.allowed
    ? gate.status
    : !renderData.valid || !displayBudget.valid
      ? SKETCH_PREVIEW_RENDER_STATUS.INVALID
      : renderData.status;

  return useMemo(
    () =>
      Object.freeze({
        snapshot,

        gate,

        renderData,

        displayBudget,

        canRender,

        status,

        adapterVerified: adapterValidation.valid,

        viewportVerified: viewportValidation.valid,

        executionEnabled: false,
      }),

    [
      snapshot,

      gate,

      renderData,

      displayBudget,

      canRender,

      status,

      adapterValidation.valid,

      viewportValidation.valid,
    ],
  );
}

/* =========================================================
 * 27. MAIN SKETCH PREVIEW COMPONENT
 * ========================================================= */

/*
 * IMPORTANT:
 *
 * SketchPreview is an R3F scene component.
 *
 * Mount inside an existing <Canvas>.
 *
 * It does not create another Canvas, camera,
 * renderer, viewport or animation loop.
 *
 * Material UI DOM components must not be mounted
 * inside the Three.js scene.
 */

export const SketchPreview = memo(function SketchPreview({
  adapter = null,

  viewport = null,

  enabled = SKETCH_PREVIEW_RENDERING_DEFAULT,

  disabled = false,

  activePlaneOnly = false,

  showConstruction = true,

  showDraft = true,

  themeTokens = null,
}) {
  const theme = useTheme();

  const tokens = useMemo(
    () => themeTokens || createSketchPreviewThemeTokens(theme),

    [theme, themeTokens],
  );

  const state = useSketchPreviewState({
    adapter,

    viewport,

    enabled,

    disabled,

    activePlaneOnly,

    showConstruction,

    showDraft,
  });

  /*
   * Changing the validated render batch resets
   * any previous resource allocation failure.
   */

  const sceneKey = useMemo(
    () =>
      JSON.stringify([
        state.snapshot.sketchId,

        state.snapshot.revision,

        state.renderData.entries.map((entry) => [
          entry.id,

          entry.entityRevision,

          entry.selected,

          entry.construction,

          entry.locked,

          entry.draft,
        ]),

        tokens.mode,

        activePlaneOnly,

        showConstruction,

        showDraft,
      ]),

    [
      state.snapshot.sketchId,

      state.snapshot.revision,

      state.renderData.entries,

      tokens.mode,

      activePlaneOnly,

      showConstruction,

      showDraft,
    ],
  );

  if (!state.canRender) {
    return null;
  }

  return (
    <SketchPreviewScene
      key={sceneKey}
      renderData={state.renderData}
      tokens={tokens}
    />
  );
});

/* =========================================================
 * 28. ACCESSIBLE STATUS DESCRIPTION
 * ========================================================= */

export function getSketchPreviewStatusDescription(state) {
  if (!state) {
    return "Sketch preview is unavailable.";
  }

  switch (state.status) {
    case SKETCH_PREVIEW_RENDER_STATUS.DISABLED:
      return "Sketch preview rendering is disabled.";

    case SKETCH_PREVIEW_RENDER_STATUS.UNVERIFIED:
      return "Sketch preview integration requires verification.";

    case SKETCH_PREVIEW_RENDER_STATUS.BLOCKED:
      return state.gate?.reason || "Sketch preview rendering is blocked.";

    case SKETCH_PREVIEW_RENDER_STATUS.INVALID:
      return "Sketch preview descriptors or resource limits are invalid.";

    case SKETCH_PREVIEW_RENDER_STATUS.EMPTY:
      return "No visible sketch preview descriptors are available.";

    case SKETCH_PREVIEW_RENDER_STATUS.READY: {
      const resources = state.renderData.resources;

      return (
        `${resources.visibleObjects} visible previews, ` +
        `${resources.selectedObjects} selected, ` +
        `${resources.constructionObjects} construction, ` +
        `${resources.lockedObjects} locked, ` +
        `${resources.draftObjects} draft.`
      );
    }

    default:
      return "Sketch preview is unavailable.";
  }
}

/* =========================================================
 * 29. STATUS INFORMATION ROW
 * ========================================================= */

const PreviewStatusRow = memo(function PreviewStatusRow({
  label,

  value,
}) {
  return (
    <Stack
      direction="row"
      justifyContent="space-between"
      alignItems="flex-start"
      gap={1}
      sx={{
        minWidth: 0,
      }}
    >
      <Typography
        variant="caption"
        color="text.secondary"
        sx={{
          overflowWrap: "anywhere",
        }}
      >
        {label}
      </Typography>

      <Typography
        variant="caption"
        fontWeight={600}
        textAlign="right"
        sx={{
          fontVariantNumeric: "tabular-nums",

          overflowWrap: "anywhere",
        }}
      >
        {value}
      </Typography>
    </Stack>
  );
});

/* =========================================================
 * 30. PREVIEW STYLE LEGEND
 * ========================================================= */

const SketchPreviewLegend = memo(function SketchPreviewLegend({ tokens }) {
  const items = useMemo(
    () => [
      {
        id: "default",

        label: "Standard",

        color: tokens.defaultColor,

        dashed: false,
      },

      {
        id: "selected",

        label: "Selected",

        color: tokens.selectedColor,

        dashed: false,
      },

      {
        id: "construction",

        label: "Construction",

        color: tokens.constructionColor,

        dashed: true,
      },

      {
        id: "locked",

        label: "Locked",

        color: tokens.lockedColor,

        dashed: false,
      },

      {
        id: "draft",

        label: "Draft",

        color: tokens.draftColor,

        dashed: true,
      },
    ],

    [tokens],
  );

  return (
    <Box
      aria-label="Sketch preview style legend"
      sx={{
        display: "grid",

        gridTemplateColumns: {
          xs: "minmax(0, 1fr)",

          sm: "repeat(2, minmax(0, 1fr))",
        },

        gap: 1,
      }}
    >
      {items.map((item) => (
        <Stack key={item.id} direction="row" alignItems="center" spacing={1}>
          <Box
            aria-hidden="true"
            sx={{
              width: 24,

              flexShrink: 0,

              borderTop: 2,

              borderTopStyle: item.dashed ? "dashed" : "solid",

              borderColor: item.color,
            }}
          />

          <Typography variant="caption" color="text.secondary">
            {item.label}
          </Typography>
        </Stack>
      ))}
    </Box>
  );
});

/* =========================================================
 * 31. MATERIAL UI STATUS PANEL
 * ========================================================= */

/*
 * Mount outside the R3F Canvas.
 *
 * This panel contains DOM elements and provides
 * accessible textual status for the scene.
 *
 * It reports descriptor readiness, not confirmed
 * GPU rendering success.
 */

export const SketchPreviewStatus = memo(function SketchPreviewStatus({
  adapter = null,

  viewport = null,

  enabled = SKETCH_PREVIEW_RENDERING_DEFAULT,

  disabled = false,

  activePlaneOnly = false,

  showConstruction = true,

  showDraft = true,

  compact = false,

  showLegend = true,

  showDiagnostics = false,

  sx,
}) {
  const theme = useTheme();

  const tokens = useMemo(
    () => createSketchPreviewThemeTokens(theme),

    [theme],
  );

  const state = useSketchPreviewState({
    adapter,

    viewport,

    enabled,

    disabled,

    activePlaneOnly,

    showConstruction,

    showDraft,
  });

  const description = useMemo(
    () => getSketchPreviewStatusDescription(state),

    [state],
  );

  const diagnostics = useMemo(
    () =>
      showDiagnostics
        ? runSketchPreviewDiagnostics({
            adapter,

            viewport,

            snapshot: state.snapshot,
          })
        : null,

    [showDiagnostics, adapter, viewport, state.snapshot],
  );

  const resources = state.renderData.resources;

  return (
    <Paper
      component="section"
      aria-label="Sketch preview status"
      variant="outlined"
      elevation={0}
      sx={[
        {
          width: "100%",

          minWidth: 0,

          maxWidth: "100%",

          boxSizing: "border-box",

          p: compact ? 1 : 1.5,

          borderRadius: 2,

          borderColor: tokens.border,

          backgroundColor: tokens.background,

          overflow: "visible",
        },

        ...(Array.isArray(sx) ? sx : sx ? [sx] : []),
      ]}
    >
      <Stack spacing={compact ? 1 : 1.5}>
        <Stack
          direction="row"
          alignItems="center"
          justifyContent="space-between"
          useFlexGap
          flexWrap="wrap"
          gap={1}
        >
          <Typography variant="subtitle2" fontWeight={700}>
            Sketch Preview
          </Typography>

          <Chip
            size="small"
            variant="outlined"
            label={state.canRender ? "Descriptors ready" : state.status}
          />
        </Stack>

        <Typography
          variant="body2"
          color="text.secondary"
          role="status"
          aria-live="polite"
          aria-atomic="true"
        >
          {description}
        </Typography>

        {state.status === SKETCH_PREVIEW_RENDER_STATUS.INVALID && (
          <Alert severity="warning">
            {state.renderData.issues[0]?.message ||
              state.displayBudget.issues[0]?.message ||
              "Invalid preview state."}
          </Alert>
        )}

        <Divider />

        <Stack spacing={0.75}>
          <PreviewStatusRow
            label="Visible previews"
            value={resources.visibleObjects}
          />

          <PreviewStatusRow
            label="Hidden previews"
            value={resources.hiddenObjects}
          />

          <PreviewStatusRow
            label="Selected previews"
            value={resources.selectedObjects}
          />

          <PreviewStatusRow
            label="Construction previews"
            value={resources.constructionObjects}
          />

          <PreviewStatusRow
            label="Locked previews"
            value={resources.lockedObjects}
          />

          <PreviewStatusRow
            label="Draft previews"
            value={resources.draftObjects}
          />

          <PreviewStatusRow
            label="Descriptor vertices"
            value={resources.vertices}
          />

          <PreviewStatusRow
            label="Display vertices"
            value={state.displayBudget.vertices || 0}
          />

          <PreviewStatusRow label="Segments" value={resources.segments} />
        </Stack>

        {showLegend && (
          <>
            <Divider />

            <SketchPreviewLegend tokens={tokens} />
          </>
        )}

        <Divider />

        <Typography variant="caption" color="text.secondary">
          Right-handed · Y-up · mm · rad
        </Typography>

        <Typography variant="caption" color="text.secondary">
          Read-only descriptor rendering. CAD execution remains disabled.
        </Typography>

        {diagnostics && (
          <Alert severity={diagnostics.summary.failed > 0 ? "warning" : "info"}>
            <Typography variant="caption">
              Diagnostics: {diagnostics.summary.passed}
              {" passed · "}
              {diagnostics.summary.failed}
              {" failed · "}
              {diagnostics.summary.unverified}
              {" unverified"}
            </Typography>
          </Alert>
        )}
      </Stack>
    </Paper>
  );
});

/* =========================================================
 * 32. DIAGNOSTIC REPORT UTILITIES
 * ========================================================= */

function createDiagnosticCheck(
  id,

  status,

  message,
) {
  return Object.freeze({
    id,

    status,

    passed: status === SKETCH_PREVIEW_DIAGNOSTIC_STATUS.PASSED,

    message,
  });
}

function createDiagnosticReport(
  type,

  checks,
) {
  const summary = Object.freeze({
    total: checks.length,

    passed: checks.filter((check) => check.status === "passed").length,

    failed: checks.filter((check) => check.status === "failed").length,

    warning: checks.filter((check) => check.status === "warning").length,

    unverified: checks.filter((check) => check.status === "unverified").length,
  });

  return Object.freeze({
    version: SKETCH_PREVIEW_VERSION,

    phase: SKETCH_PREVIEW_PHASE,

    type,

    status:
      summary.failed > 0
        ? "failed"
        : summary.unverified > 0
          ? "unverified"
          : summary.warning > 0
            ? "warning"
            : "passed",

    passed:
      summary.failed === 0 && summary.unverified === 0 && summary.warning === 0,

    summary,

    checks: Object.freeze([...checks]),

    executionEnabled: false,

    runtimeVerified: false,

    integrationVerified: false,

    phase4TechnicalAcceptance: "pending",

    phase51TechnicalAcceptance: "pending",

    phase52TechnicalAcceptance: "pending",

    phase53TechnicalAcceptance: "pending",

    deferredPhase3Steps: 5,
  });
}

/* =========================================================
 * 33. DEPENDENCY DIAGNOSTICS
 * ========================================================= */

export function inspectSketchPreviewDependencies() {
  const checks = [];

  const add = (
    id,

    passed,

    message,
  ) => {
    checks.push(
      createDiagnosticCheck(
        id,

        passed ? "passed" : "failed",

        message,
      ),
    );
  };

  add(
    "three-buffer-geometry",

    typeof THREE.BufferGeometry === "function" &&
      typeof THREE.BufferAttribute === "function",

    "Three.js display buffer constructors.",
  );

  add(
    "three-line-renderers",

    typeof THREE.Line === "function" && typeof THREE.LineLoop === "function",

    "Line-strip and line-loop rendering support.",
  );

  add(
    "three-point-renderer",

    typeof THREE.Points === "function" &&
      typeof THREE.PointsMaterial === "function",

    "Point rendering support.",
  );

  add(
    "three-dashed-material",

    typeof THREE.LineDashedMaterial === "function",

    "Construction and draft line styling.",
  );

  add(
    "react-three-fiber",

    typeof useThree === "function",

    "Existing R3F viewport integration API.",
  );

  add(
    "zustand-read-only-subscription",

    typeof useStore === "function",

    "Read-only Zustand subscription API.",
  );

  add(
    "canonical-preview-validator",

    typeof validateSketchPreviewDescriptor === "function",

    "Canonical preview descriptor validation.",
  );

  add(
    "canonical-plane-validator",

    typeof validateSketchConstructionPlane === "function",

    "Canonical construction-plane validation.",
  );

  add(
    "preview-entity-compatibility",

    typeof validateSketchPreviewCompatibility === "function",

    "Canonical preview revision compatibility.",
  );

  add(
    "coordinate-conversion",

    typeof planeToWorld === "function",

    "Shared construction-plane conversion utility.",
  );

  add(
    "resource-budget-validator",

    typeof validatePreviewBudget === "function",

    "Shared preview resource budget validation.",
  );

  add(
    "coordinate-contract",

    BASIC_TOOLS_COORDINATES.handedness === "right" &&
      BASIC_TOOLS_COORDINATES.upAxis === "Y" &&
      BASIC_TOOLS_COORDINATES.lengthUnit === "mm" &&
      BASIC_TOOLS_COORDINATES.angleUnit === "rad",

    "Right-handed Y-up millimeter and radian contract.",
  );

  const unverifiedDependencies = [
    "sketchUtils.js",

    "line.js",

    "polyline.js",

    "circle.js",

    "arc.js",

    "ellipse.js",

    "spline.js",

    "sketchStore.js",

    "useSketch.js",

    "useSketchInteraction.js",

    "SketchToolbar.jsx",

    "SketchProperties.jsx",

    "workspaceTokens.js",

    "existing-viewport-components",
  ];

  for (const dependency of unverifiedDependencies) {
    checks.push(
      createDiagnosticCheck(
        dependency,

        "unverified",

        "Actual source integration requires inspection.",
      ),
    );
  }

  return Object.freeze(checks);
}

/* =========================================================
 * 34. RESTRICTION DIAGNOSTICS
 * ========================================================= */

export function inspectSketchPreviewRestrictions() {
  const checks = [];

  const restrictions = validateSketchPreviewRestrictions();

  checks.push(
    createDiagnosticCheck(
      "execution-restrictions",

      restrictions.valid ? "passed" : "failed",

      "Restricted execution and storage capabilities.",
    ),
  );

  checks.push(
    createDiagnosticCheck(
      "default-rendering-disabled",

      SKETCH_PREVIEW_RENDERING_DEFAULT === false ? "passed" : "failed",

      "Rendering remains disabled by default.",
    ),
  );

  checks.push(
    createDiagnosticCheck(
      "default-gate-blocked",

      deriveSketchPreviewGate().allowed === false ? "passed" : "failed",

      "Default rendering gate is closed.",
    ),
  );

  checks.push(
    createDiagnosticCheck(
      "resource-ownership",

      "unverified",

      "Resource allocation and disposal require mounted React lifecycle verification.",
    ),
  );

  checks.push(
    createDiagnosticCheck(
      "read-only-store-integration",

      "unverified",

      "External snapshot selector must be verified as pure and read-only.",
    ),
  );

  checks.push(
    createDiagnosticCheck(
      "gpu-resource-stability",

      "unverified",

      "Repeated mount and unmount resource measurements are required.",
    ),
  );

  return Object.freeze(checks);
}

/* =========================================================
 * 35. INTEGRATION DIAGNOSTICS
 * ========================================================= */

export function runSketchPreviewDiagnostics({
  adapter = null,

  viewport = null,

  snapshot = DEFAULT_SKETCH_PREVIEW_SNAPSHOT,
} = {}) {
  const checks = [
    ...inspectSketchPreviewDependencies(),

    ...inspectSketchPreviewRestrictions(),
  ];

  const snapshotValidation = validateSketchPreviewSnapshot(snapshot);

  const adapterValidation = validateSketchPreviewAdapter(adapter);

  const viewportValidation = validateSketchPreviewViewport(viewport);

  checks.push(
    createDiagnosticCheck(
      "snapshot-contract",

      snapshotValidation.valid ? "passed" : "failed",

      "Serializable preview snapshot validation.",
    ),
  );

  checks.push(
    createDiagnosticCheck(
      "adapter-contract",

      adapter === null
        ? "unverified"
        : adapterValidation.valid
          ? "passed"
          : "failed",

      "Read-only adapter structural contract.",
    ),
  );

  checks.push(
    createDiagnosticCheck(
      "viewport-contract",

      viewport === null
        ? "unverified"
        : viewportValidation.valid
          ? "passed"
          : "failed",

      "Viewport structural integration contract.",
    ),
  );

  const runtimeChecks = [
    ["canvas-mount", "Actual R3F Canvas integration."],

    ["theme-provider", "Centralized theme propagation into Canvas."],

    [
      "construction-plane-alignment",

      "Visual plane alignment in the existing viewport.",
    ],

    ["strict-mode-cleanup", "React StrictMode resource lifecycle."],

    ["float32-precision", "Visual precision at supported coordinate limits."],

    ["demand-frame-invalidation", "Demand-based viewport frame invalidation."],

    [
      "responsive-status-panel",

      "Responsive status panel and overflow behavior.",
    ],

    ["accessibility", "Screen-reader and keyboard accessibility."],

    ["render-performance", "Render performance and GPU resource profiling."],
  ];

  for (const [id, message] of runtimeChecks) {
    checks.push(
      createDiagnosticCheck(
        id,

        "unverified",

        message,
      ),
    );
  }

  return createDiagnosticReport(
    "integration",

    checks,
  );
}

/* =========================================================
 * 36. ISOLATED FIXTURE FACTORIES
 * ========================================================= */

/*
 * Fixtures are used only by explicit self-checks.
 *
 * They never create drafts or entities in the
 * application store.
 */

function createFixturePlane(
  type = CONSTRUCTION_PLANE.XZ,

  origin = [0, 0, 0],
) {
  const definition = BASIC_TOOLS_COORDINATES.planeDefinitions[type];

  if (!definition) {
    return null;
  }

  return {
    id: `fixture-plane-${type.toLowerCase()}`,

    type,

    origin: [...origin],

    u: [...definition.u],

    v: [...definition.v],

    normal: [...definition.normal],

    lengthUnit: "mm",

    handedness: "right",

    upAxis: "Y",
  };
}

function createFixtureEntity({
  id = "fixture-line",

  planeId = "fixture-plane-xz",

  revision = 1,

  status = "defined",

  construction = false,

  visible = true,

  locked = false,
} = {}) {
  return {
    id,

    sketchId: "fixture-sketch",

    planeId,

    type: "line",

    contractVersion: 1,

    revision,

    status,

    parameters: {
      start: [0, 0],

      end: [10, 0],
    },

    metadata: {
      name: "Fixture line",

      description: "",

      createdAt: null,

      updatedAt: null,

      createdBy: null,

      source: "fixture",
    },

    constraintIds: [],

    construction,

    visible,

    locked,

    lengthUnit: "mm",

    angleUnit: "rad",

    executionEnabled: false,
  };
}

function createFixtureEntry({
  id = "fixture-line",

  plane = createFixturePlane(),

  type = SKETCH_PREVIEW_TYPE.LINE_STRIP,

  points = [
    [0, 0],

    [10, 0],
  ],

  revision = 1,

  sketchRevision = 10,

  construction = false,

  visible = true,

  locked = false,

  draft = false,
} = {}) {
  const entity = createFixtureEntity({
    id,

    planeId: plane.id,

    revision,

    status: draft ? "draft" : "defined",

    construction,

    visible,

    locked,
  });

  return {
    source: draft ? SKETCH_PREVIEW_SOURCE.DRAFT : SKETCH_PREVIEW_SOURCE.ENTITY,

    sketchRevision,

    entity,

    plane,

    preview: {
      id: `preview-${id}`,

      entityId: id,

      entityRevision: revision,

      planeId: plane.id,

      type,

      status: SKETCH_PREVIEW_STATUS.DEFINED,

      mode: SKETCH_PREVIEW_MODE.DESCRIPTOR_ONLY,

      points,

      closed: type === SKETCH_PREVIEW_TYPE.LINE_LOOP,

      lengthUnit: "mm",

      executionEnabled: false,

      exactGeometry: false,
    },
  };
}

function createFixtureSnapshot(
  entries = [createFixtureEntry()],

  selectedEntityIds = [],
) {
  return {
    ...DEFAULT_SKETCH_PREVIEW_SNAPSHOT,

    sketchId: "fixture-sketch",

    revision: 10,

    activePlaneId: "fixture-plane-xz",

    entries,

    selectedEntityIds,

    renderingPermitted: true,
  };
}

function createFixtureViewport() {
  return {
    contractVersion: 1,

    verified: true,

    renderer: "react-three-fiber",

    coordinateSystem: "right-handed",

    upAxis: "Y",

    lengthUnit: "mm",

    angleUnit: "rad",

    readOnly: true,
  };
}

function areCoordinatesEqual(
  first,

  second,

  tolerance = 1e-9,
) {
  return (
    Array.isArray(first) &&
    Array.isArray(second) &&
    first.length === second.length &&
    first.every((value, index) => Math.abs(value - second[index]) <= tolerance)
  );
}

/* =========================================================
 * 37. ISOLATED PURE-FUNCTION SELF-CHECKS
 * ========================================================= */

/*
 * These checks do not mount React, create a Canvas,
 * allocate Three.js resources or mutate Zustand.
 *
 * Display buffer checks allocate only bounded
 * local Float32Array values.
 */

export function runSketchPreviewSelfChecks() {
  const checks = [];

  function check(id, assertion) {
    try {
      const passed = assertion() === true;

      checks.push(
        createDiagnosticCheck(
          id,

          passed ? "passed" : "failed",

          passed ? "Assertion passed." : "Assertion failed.",
        ),
      );
    } catch {
      checks.push(
        createDiagnosticCheck(
          id,

          "failed",

          "Assertion threw an exception.",
        ),
      );
    }
  }

  const fixture = createFixtureSnapshot();

  check(
    "default-snapshot-valid",

    () => validateSketchPreviewSnapshot(DEFAULT_SKETCH_PREVIEW_SNAPSHOT).valid,
  );

  check(
    "default-rendering-disabled",

    () => SKETCH_PREVIEW_RENDERING_DEFAULT === false,
  );

  check(
    "default-gate-closed",

    () => deriveSketchPreviewGate().allowed === false,
  );

  check(
    "fixture-snapshot-valid",

    () => validateSketchPreviewSnapshot(fixture).valid,
  );

  check(
    "fixture-entry-valid",

    () =>
      validateSketchPreviewEntry(
        fixture.entries[0],

        {
          sketchId: fixture.sketchId,

          revision: fixture.revision,
        },
      ).valid,
  );

  check(
    "unknown-snapshot-field-rejected",

    () =>
      !validateSketchPreviewSnapshot({
        ...fixture,

        unsupported: true,
      }).valid,
  );

  check(
    "negative-revision-rejected",

    () =>
      !validateSketchPreviewSnapshot({
        ...fixture,

        revision: -1,
      }).valid,
  );

  check(
    "execution-flag-rejected",

    () =>
      !validateSketchPreviewSnapshot({
        ...fixture,

        commandExecutionEnabled: true,
      }).valid,
  );

  check(
    "geometry-worker-flag-rejected",

    () =>
      !validateSketchPreviewSnapshot({
        ...fixture,

        geometryWorkerEnabled: true,
      }).valid,
  );

  check(
    "stale-sketch-revision-rejected",

    () =>
      !validateSketchPreviewSnapshot({
        ...fixture,

        revision: 11,
      }).valid,
  );

  check(
    "stale-entity-revision-rejected",

    () => {
      const entry = cloneSerializable(fixture.entries[0]);

      entry.preview.entityRevision = 2;

      return !validateSketchPreviewEntry(entry).valid;
    },
  );

  check(
    "entity-identifier-mismatch-rejected",

    () => {
      const entry = cloneSerializable(fixture.entries[0]);

      entry.preview.entityId = "another-entity";

      return !validateSketchPreviewEntry(entry).valid;
    },
  );

  check(
    "plane-mismatch-rejected",

    () => {
      const entry = cloneSerializable(fixture.entries[0]);

      entry.preview.planeId = "another-plane";

      return !validateSketchPreviewEntry(entry).valid;
    },
  );

  check(
    "duplicate-entity-preview-rejected",

    () =>
      !validateSketchPreviewSnapshot(
        createFixtureSnapshot([createFixtureEntry(), createFixtureEntry()]),
      ).valid,
  );

  check(
    "duplicate-selection-rejected",

    () =>
      !validateSketchPreviewSnapshot(
        createFixtureSnapshot(
          [createFixtureEntry()],

          ["fixture-line", "fixture-line"],
        ),
      ).valid,
  );

  check(
    "invalid-descriptor-status-rejected",

    () => {
      const entry = cloneSerializable(fixture.entries[0]);

      entry.preview.status = SKETCH_PREVIEW_STATUS.INVALID;

      return !validateSketchPreviewEntry(entry).valid;
    },
  );

  check(
    "exact-geometry-flag-rejected",

    () => {
      const entry = cloneSerializable(fixture.entries[0]);

      entry.preview.exactGeometry = true;

      return !validateSketchPreviewEntry(entry).valid;
    },
  );

  check(
    "non-finite-coordinate-rejected",

    () => {
      const entry = cloneSerializable(fixture.entries[0]);

      entry.preview.points[0][0] = Infinity;

      return !validateSketchPreviewEntry(entry).valid;
    },
  );

  check(
    "xy-plane-coordinate-conversion",

    () =>
      areCoordinatesEqual(
        convertSketchPreviewPointToWorld(
          [2, 3],

          createFixturePlane(CONSTRUCTION_PLANE.XY),
        ),

        [2, 3, 0],
      ),
  );

  check(
    "xz-plane-coordinate-conversion",

    () =>
      areCoordinatesEqual(
        convertSketchPreviewPointToWorld(
          [2, 3],

          createFixturePlane(CONSTRUCTION_PLANE.XZ),
        ),

        [2, 0, -3],
      ),
  );

  check(
    "yz-plane-coordinate-conversion",

    () =>
      areCoordinatesEqual(
        convertSketchPreviewPointToWorld(
          [2, 3],

          createFixturePlane(CONSTRUCTION_PLANE.YZ),
        ),

        [0, 2, 3],
      ),
  );

  check(
    "translated-plane-conversion",

    () =>
      areCoordinatesEqual(
        convertSketchPreviewPointToWorld(
          [2, 3],

          createFixturePlane(
            CONSTRUCTION_PLANE.XZ,

            [10, 20, 30],
          ),
        ),

        [12, 20, 27],
      ),
  );

  check(
    "invalid-local-coordinate-rejected",

    () =>
      convertSketchPreviewPointToWorld(
        [NaN, 0],

        createFixturePlane(),
      ) === null,
  );

  check(
    "line-strip-segment-count",

    () =>
      getSketchPreviewSegmentCount({
        type: SKETCH_PREVIEW_TYPE.LINE_STRIP,

        points: [
          [0, 0],

          [1, 0],

          [2, 0],
        ],
      }) === 2,
  );

  check(
    "line-loop-segment-count",

    () =>
      getSketchPreviewSegmentCount({
        type: SKETCH_PREVIEW_TYPE.LINE_LOOP,

        points: [
          [0, 0],

          [1, 0],

          [1, 1],
        ],
      }) === 3,
  );

  check(
    "point-preview-segment-count",

    () =>
      getSketchPreviewSegmentCount({
        type: SKETCH_PREVIEW_TYPE.POINTS,

        points: [
          [0, 0],

          [1, 0],
        ],
      }) === 0,
  );

  check(
    "valid-render-data-derived",

    () => {
      const result = deriveSketchPreviewRenderData(fixture);

      return (
        result.valid &&
        result.entries.length === 1 &&
        result.resources.vertices === 2 &&
        result.resources.segments === 1
      );
    },
  );

  check(
    "hidden-entity-not-rendered",

    () => {
      const result = deriveSketchPreviewRenderData(
        createFixtureSnapshot([
          createFixtureEntry({
            visible: false,
          }),
        ]),
      );

      return (
        result.valid &&
        result.entries.length === 0 &&
        result.resources.hiddenObjects === 1
      );
    },
  );

  check(
    "selected-style-derived",

    () => {
      const result = deriveSketchPreviewRenderData(
        createFixtureSnapshot(
          [createFixtureEntry()],

          ["fixture-line"],
        ),
      );

      return (
        result.valid &&
        result.entries[0].selected &&
        result.entries[0].style === SKETCH_PREVIEW_STYLE.SELECTED
      );
    },
  );

  check(
    "construction-style-derived",

    () => {
      const result = deriveSketchPreviewRenderData(
        createFixtureSnapshot([
          createFixtureEntry({
            construction: true,
          }),
        ]),
      );

      return (
        result.valid &&
        result.entries[0].style === SKETCH_PREVIEW_STYLE.CONSTRUCTION
      );
    },
  );

  check(
    "construction-filter-applied",

    () => {
      const result = deriveSketchPreviewRenderData(
        createFixtureSnapshot([
          createFixtureEntry({
            construction: true,
          }),
        ]),

        {
          showConstruction: false,
        },
      );

      return result.valid && result.entries.length === 0;
    },
  );

  check(
    "locked-style-derived",

    () => {
      const result = deriveSketchPreviewRenderData(
        createFixtureSnapshot([
          createFixtureEntry({
            locked: true,
          }),
        ]),
      );

      return (
        result.valid &&
        result.entries[0].locked &&
        result.entries[0].style === SKETCH_PREVIEW_STYLE.LOCKED
      );
    },
  );

  check(
    "draft-style-derived",

    () => {
      const result = deriveSketchPreviewRenderData(
        createFixtureSnapshot([
          createFixtureEntry({
            draft: true,
          }),
        ]),
      );

      return (
        result.valid &&
        result.entries[0].draft &&
        result.entries[0].style === SKETCH_PREVIEW_STYLE.DRAFT
      );
    },
  );

  check(
    "draft-filter-applied",

    () => {
      const result = deriveSketchPreviewRenderData(
        createFixtureSnapshot([
          createFixtureEntry({
            draft: true,
          }),
        ]),

        {
          showDraft: false,
        },
      );

      return result.valid && result.entries.length === 0;
    },
  );

  check(
    "active-plane-filter-applied",

    () => {
      const result = deriveSketchPreviewRenderData(
        createFixtureSnapshot([
          createFixtureEntry({
            plane: createFixturePlane(CONSTRUCTION_PLANE.XY),
          }),
        ]),

        {
          activePlaneOnly: true,
        },
      );

      return result.valid && result.entries.length === 0;
    },
  );

  check(
    "multiple-drafts-rejected",

    () =>
      !validateSketchPreviewSnapshot(
        createFixtureSnapshot([
          createFixtureEntry({
            id: "draft-one",

            draft: true,
          }),

          createFixtureEntry({
            id: "draft-two",

            draft: true,
          }),
        ]),
      ).valid,
  );

  check(
    "line-position-buffer-prepared",

    () => {
      const result = deriveSketchPreviewRenderData(fixture);

      const prepared = prepareSketchPreviewPositions(result.entries[0]);

      return (
        prepared !== null &&
        prepared.positions instanceof Float32Array &&
        prepared.positions.length === 6 &&
        prepared.vertexCount === 2
      );
    },
  );

  check(
    "closed-loop-display-buffer",

    () => {
      const result = deriveSketchPreviewRenderData(
        createFixtureSnapshot([
          createFixtureEntry({
            type: SKETCH_PREVIEW_TYPE.LINE_LOOP,

            points: [
              [0, 0],

              [10, 0],

              [10, 10],
            ],

            construction: true,
          }),
        ]),
      );

      const prepared = prepareSketchPreviewPositions(
        result.entries[0],

        {
          dashed: true,
        },
      );

      return (
        prepared !== null &&
        prepared.vertexCount === 4 &&
        prepared.repeatEndpoint &&
        prepared.positions[0] === prepared.positions[9] &&
        prepared.positions[1] === prepared.positions[10] &&
        prepared.positions[2] === prepared.positions[11]
      );
    },
  );

  check(
    "display-budget-valid",

    () => {
      const result = deriveSketchPreviewRenderData(fixture);

      return validateSketchPreviewDisplayBudget(result.entries).valid;
    },
  );

  check(
    "oversized-display-batch-rejected",

    () =>
      !validateSketchPreviewDisplayBudget(
        Array.from(
          {
            length: SKETCH_PREVIEW_LIMITS.maximumRenderedObjects + 1,
          },

          () => null,
        ),
      ).valid,
  );

  check(
    "descriptor-vertex-limit-rejected",

    () => {
      const entry = cloneSerializable(fixture.entries[0]);

      entry.preview.points = Array.from(
        {
          length: SKETCH_PREVIEW_LIMITS.maximumVerticesPerEntity + 1,
        },

        (_, index) => [index, 0],
      );

      return !validateSketchPreviewResources(entry.preview).valid;
    },
  );

  check(
    "invalid-derived-entry-rejected",

    () =>
      !validateDerivedPreviewEntry({
        id: "invalid",
      }).valid,
  );

  check(
    "source-snapshot-not-mutated",

    () => {
      const snapshot = cloneAndFreeze(fixture);

      const before = JSON.stringify(snapshot);

      const result = deriveSketchPreviewRenderData(snapshot);

      return result.valid && JSON.stringify(snapshot) === before;
    },
  );

  check(
    "derived-render-data-immutable",

    () => {
      const result = deriveSketchPreviewRenderData(fixture);

      return (
        result.valid &&
        Object.isFrozen(result) &&
        Object.isFrozen(result.entries) &&
        Object.isFrozen(result.entries[0].points) &&
        Object.isFrozen(result.entries[0].points[0])
      );
    },
  );

  check(
    "unverified-adapter-rejected",

    () => !validateSketchPreviewAdapter(null).valid,
  );

  check(
    "unverified-viewport-rejected",

    () => !validateSketchPreviewViewport(null).valid,
  );

  check(
    "viewport-contract-valid",

    () => validateSketchPreviewViewport(createFixtureViewport()).valid,
  );

  check(
    "incorrect-up-axis-rejected",

    () =>
      !validateSketchPreviewViewport({
        ...createFixtureViewport(),

        upAxis: "Z",
      }).valid,
  );

  check(
    "explicit-render-permission-required",

    () =>
      !deriveSketchPreviewGate({
        enabled: true,

        adapterVerified: true,

        viewportVerified: true,

        snapshotValid: true,

        snapshot: {
          ...fixture,

          renderingPermitted: false,
        },
      }).allowed,
  );

  check(
    "verified-read-only-render-gate",

    () =>
      deriveSketchPreviewGate({
        enabled: true,

        adapterVerified: true,

        viewportVerified: true,

        snapshotValid: true,

        snapshot: fixture,
      }).allowed,
  );

  check(
    "unverified-render-gate-blocked",

    () =>
      !deriveSketchPreviewGate({
        enabled: true,

        adapterVerified: false,

        viewportVerified: true,

        snapshotValid: true,

        snapshot: fixture,
      }).allowed,
  );

  check(
    "disabled-prop-overrides-permission",

    () =>
      !deriveSketchPreviewGate({
        enabled: true,

        disabled: true,

        adapterVerified: true,

        viewportVerified: true,

        snapshotValid: true,

        snapshot: fixture,
      }).allowed,
  );

  check(
    "fallback-selector-reference-stable",

    () => {
      const selector = createSketchPreviewSelector();

      return selector({}) === selector({});
    },
  );

  check(
    "equivalent-snapshot-reference-stable",

    () => {
      const selector = createSketchPreviewSelector({
        selectSnapshot: (state) => state,
      });

      return selector(fixture) === selector(cloneSerializable(fixture));
    },
  );

  check(
    "invalid-selector-fails-closed",

    () => {
      const selector = createSketchPreviewSelector({
        selectSnapshot: () => null,
      });

      return selector({}).valid === false;
    },
  );

  check(
    "throwing-selector-fails-closed",

    () => {
      const selector = createSketchPreviewSelector({
        selectSnapshot: () => {
          throw new Error("Fixture selector error.");
        },
      });

      return selector({}).valid === false;
    },
  );

  check(
    "execution-restrictions-preserved",

    () => validateSketchPreviewRestrictions().valid,
  );

  check(
    "technical-acceptance-preserved",

    () =>
      SKETCH_PREVIEW_METADATA.phase4TechnicalAcceptance === "pending" &&
      SKETCH_PREVIEW_METADATA.phase51TechnicalAcceptance === "pending" &&
      SKETCH_PREVIEW_METADATA.phase52TechnicalAcceptance === "pending" &&
      SKETCH_PREVIEW_METADATA.phase53TechnicalAcceptance === "pending" &&
      SKETCH_PREVIEW_METADATA.deferredPhase3Steps === 5,
  );

  return createDiagnosticReport(
    "pure-function-self-checks",

    checks,
  );
}

/* =========================================================
 * 38. DIAGNOSTIC REPORT HELPERS
 * ========================================================= */

export function filterSketchPreviewDiagnosticChecks(
  report,

  status,
) {
  if (!report || !Array.isArray(report.checks)) {
    return Object.freeze([]);
  }

  return Object.freeze(
    report.checks.filter((check) => check.status === status),
  );
}

export function serializeSketchPreviewDiagnostics(report) {
  if (!validateBoundedSerializable(report)) {
    return null;
  }

  return JSON.stringify(
    report,

    null,

    2,
  );
}

export function printSketchPreviewDiagnostics(
  report = runSketchPreviewDiagnostics(),
) {
  console.groupCollapsed(`[JewelCAD] Sketch Preview ${report.phase}`);

  console.table(report.checks);

  console.info(
    "Summary:",

    report.summary,
  );

  console.info(
    "Execution enabled:",

    report.executionEnabled,
  );

  console.info(
    "Runtime verified:",

    report.runtimeVerified,
  );

  console.info(
    "Integration verified:",

    report.integrationVerified,
  );

  console.groupEnd();

  return report;
}

/* =========================================================
 * 39. DEFAULT EXPORT
 * ========================================================= */

export default SketchPreview;

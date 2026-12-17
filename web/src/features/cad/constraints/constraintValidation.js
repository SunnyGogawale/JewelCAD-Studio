import {
  BASIC_TOOLS_DEFAULT_CONFIG,
  BASIC_TOOLS_COORDINATES,
  BASIC_TOOLS_RESTRICTED_CAPABILITIES,
} from "../config/basicToolsConfig.js";

import { BASIC_CONSTRAINT_TYPE as CONSTRAINT_TYPE } from "../constants/basicToolsConstants.js";

import {
  validateBasicSerializablePayload as validateSerializablePayload,
  validateBasicResourceBudget as validateResourceBudget,
} from "../utils/basicToolsUtils.js";

import { isSketchIdentifier } from "../sketch/sketchTypes.js";

import {
  CONSTRAINT_CONTRACT_VERSION,
  CONSTRAINT_COORDINATES,
  CONSTRAINT_LIMITS,
  CONSTRAINT_STATUS,
  validateConstraintCollection,
  validateConstraintSketchSnapshot,
  validateConstraintCollectionCompatibility,
  createConstraintRelationshipSignature,
  createConstraintSignature,
  createConstraintEntityReference,
  createConstraintPointReference,
  createConstraintDescriptor,
  inspectConstraintRestrictions,
  validateConstraintTypesCompatibility,
} from "./constraintTypes.js";

// ============================================================
// 1. MODULE METADATA
// ============================================================

export const CONSTRAINT_VALIDATION_VERSION = "1.0.0";

export const CONSTRAINT_VALIDATION_PHASE = "5.5.5";

export const CONSTRAINT_VALIDATION_CONTRACT_VERSION = 1;

export const CONSTRAINT_VALIDATION_MODE = "validation-only";

export const CONSTRAINT_VALIDATION_EXECUTION_ENABLED = false;

export const CONSTRAINT_VALIDATION_SOLVER_ENABLED = false;

export const CONSTRAINT_VALIDATION_APPLICATION_ENABLED = false;

const config = BASIC_TOOLS_DEFAULT_CONFIG;

const TWO_PI = Math.PI * 2;

// ============================================================
// 2. VALIDATION CONSTANTS
// ============================================================

export const CONSTRAINT_VALIDATION_STATUS = Object.freeze({
  VALID: "valid",
  INVALID: "invalid",
  BLOCKED: "blocked",
  UNVERIFIED: "unverified",
});

export const CONSTRAINT_VALIDATION_INTENT = Object.freeze({
  INSPECT: "inspect",
  PROPOSE: "propose",
});

export const CONSTRAINT_REFERENCE_INTEGRITY_MODE = Object.freeze({
  EXISTING: "existing",
  PROPOSED: "proposed",
});

export const CONSTRAINT_ISSUE_SEVERITY = Object.freeze({
  ERROR: "error",
  WARNING: "warning",
});

export const CONSTRAINT_GRAPH_NODE_TYPE = Object.freeze({
  ENTITY: "entity",
  CONSTRAINT: "constraint",
});

export const CONSTRAINT_GRAPH_EDGE_TYPE = Object.freeze({
  REFERENCE: "reference",
});

export const CONSTRAINT_VALIDATION_CODES = Object.freeze({
  OK: "ok",

  INVALID_REQUEST: "invalid-request",

  INVALID_RESULT: "invalid-result",

  INVALID_SNAPSHOT: "invalid-snapshot",

  INVALID_IDENTIFIER: "invalid-identifier",

  INVALID_REVISION: "invalid-revision",

  INVALID_INTENT: "invalid-intent",

  INVALID_REFERENCE: "invalid-reference",

  INVALID_COLLECTION: "invalid-collection",

  NON_SERIALIZABLE: "non-serializable",

  RESOURCE_LIMIT: "resource-limit",

  DUPLICATE_IDENTIFIER: "duplicate-identifier",

  DUPLICATE_REFERENCE: "duplicate-reference",

  DUPLICATE_RELATIONSHIP: "duplicate-relationship",

  MISSING_ENTITY: "missing-entity",

  MISSING_CONSTRAINT: "missing-constraint",

  MISSING_BACK_REFERENCE: "missing-back-reference",

  UNEXPECTED_BACK_REFERENCE: "unexpected-back-reference",

  ARCHIVED_BACK_REFERENCE: "archived-back-reference",

  STALE_REVISION: "stale-revision",

  SNAPSHOT_CHANGED: "snapshot-changed",

  COLLECTION_CHANGED: "collection-changed",

  SKETCH_MISMATCH: "sketch-mismatch",

  PLANE_MISMATCH: "plane-mismatch",

  HIDDEN_ENTITY: "hidden-entity",

  LOCKED_ENTITY: "locked-entity",

  UNSUPPORTED_CONSTRAINT: "unsupported-constraint",

  DIMENSION_CONFLICT: "dimension-conflict",

  GEOMETRIC_CONTRADICTION: "geometric-contradiction",

  GRAPH_LIMIT: "graph-limit",

  INVALID_GRAPH: "invalid-graph",

  RESTRICTED_CAPABILITY: "restricted-capability",

  EXECUTION_DISABLED: "execution-disabled",

  INTEGRATION_UNVERIFIED: "integration-unverified",
});

const CODE = CONSTRAINT_VALIDATION_CODES;

// ============================================================
// 3. RESOURCE LIMITS
// ============================================================

export const CONSTRAINT_VALIDATION_LIMITS = Object.freeze({
  maximumConstraints: CONSTRAINT_LIMITS.maximumConstraints,

  maximumEntities: CONSTRAINT_LIMITS.maximumEntities,

  maximumConstraintsPerEntity: CONSTRAINT_LIMITS.maximumConstraintsPerEntity,

  maximumReferencesPerConstraint:
    CONSTRAINT_LIMITS.maximumReferencesPerConstraint,

  maximumGraphNodes:
    CONSTRAINT_LIMITS.maximumEntities + CONSTRAINT_LIMITS.maximumConstraints,

  maximumGraphEdges:
    CONSTRAINT_LIMITS.maximumConstraints *
    CONSTRAINT_LIMITS.maximumReferencesPerConstraint,

  maximumComponents:
    CONSTRAINT_LIMITS.maximumEntities + CONSTRAINT_LIMITS.maximumConstraints,

  maximumConflictComparisons: 20000,

  maximumIssues: CONSTRAINT_LIMITS.maximumIssues,

  maximumPayloadBytes: config.commands.maximumPayloadBytes,

  maximumPayloadDepth: config.commands.maximumPayloadDepth,

  maximumPayloadNodes: config.commands.maximumPayloadNodes,

  linearTolerance: config.tolerances.linear,

  angularTolerance: config.tolerances.angular,
});

const LIMITS = CONSTRAINT_VALIDATION_LIMITS;

// ============================================================
// 4. IMMUTABLE DATA UTILITIES
// ============================================================

function isPlainObject(value) {
  if (value === null || typeof value !== "object") {
    return false;
  }

  const prototype = Object.getPrototypeOf(value);

  return prototype === Object.prototype || prototype === null;
}

function isRevision(value) {
  return Number.isSafeInteger(value) && value >= 0;
}

function compareText(first, second) {
  if (first === second) return 0;

  return first < second ? -1 : 1;
}

function hasExactKeys(value, keys) {
  return (
    isPlainObject(value) &&
    Object.keys(value).length === keys.length &&
    keys.every((key) => Object.hasOwn(value, key))
  );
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

function sortedUnique(values) {
  return [...new Set(values)].sort(compareText);
}

function angularDistance(first, second) {
  const difference = Math.abs(first - second) % TWO_PI;

  return Math.min(difference, TWO_PI - difference);
}

function normalizeAngle(value) {
  return ((value % TWO_PI) + TWO_PI) % TWO_PI;
}

// ============================================================
// 5. ISSUE AND REPORT FOUNDATION
// ============================================================

export function createConstraintValidationIssue(
  code,
  path,
  message,
  constraintIds = [],
) {
  return freezeDeep({
    code,
    path,
    message,

    constraintIds: sortedUnique(constraintIds),

    severity: CONSTRAINT_ISSUE_SEVERITY.ERROR,
  });
}

function createIssueCollector() {
  const issues = [];

  let truncated = false;

  return {
    add(code, path, message, constraintIds = []) {
      if (issues.length >= LIMITS.maximumIssues) {
        truncated = true;
        return;
      }

      issues.push(
        createConstraintValidationIssue(code, path, message, constraintIds),
      );
    },

    append(validation, prefix = "") {
      for (const entry of validation.issues ?? []) {
        this.add(
          entry.code,
          prefix ? `${prefix}.${entry.path}` : entry.path,
          entry.message,
          entry.constraintIds ?? [],
        );
      }

      if (validation.issuesTruncated === true) {
        truncated = true;
      }
    },

    get issues() {
      return issues;
    },

    get truncated() {
      return truncated;
    },

    get valid() {
      return issues.length === 0 && !truncated;
    },
  };
}

function createReport(collector, details = {}) {
  const issues = [...collector.issues].sort((first, second) =>
    compareText(canonicalString(first), canonicalString(second)),
  );

  return freezeDeep({
    ...details,

    version: CONSTRAINT_VALIDATION_VERSION,

    contractVersion: CONSTRAINT_VALIDATION_CONTRACT_VERSION,

    valid: collector.valid,

    status: collector.valid
      ? CONSTRAINT_VALIDATION_STATUS.VALID
      : CONSTRAINT_VALIDATION_STATUS.INVALID,

    code: collector.valid ? CODE.OK : (issues[0]?.code ?? CODE.RESOURCE_LIMIT),

    issueCount: issues.length,

    issues,

    issuesTruncated: collector.truncated,

    atomic: true,

    solverEnabled: false,

    executionEnabled: false,

    applicationEnabled: false,

    geometryModified: false,

    workspaceMutated: false,

    constraintsSolved: false,

    globalSolvabilityVerified: false,

    exactDegreesOfFreedom: null,

    overConstrained: null,

    underConstrained: null,

    technicalAcceptancePassed: false,
  });
}

function failure(code, path, message) {
  const collector = createIssueCollector();

  collector.add(code, path, message);

  return createReport(collector);
}

export class ConstraintValidationError extends Error {
  constructor(message, validationReport) {
    super(message);

    this.name = "ConstraintValidationError";

    this.report = validationReport;

    this.issues = validationReport?.issues ?? [];
  }
}

function requireValid(validation, message) {
  if (!validation.valid) {
    throw new ConstraintValidationError(message, validation);
  }
}

function safeFactory(callback) {
  try {
    return freezeDeep({
      ok: true,

      value: callback(),

      issues: [],

      executionEnabled: false,
    });
  } catch (error) {
    return freezeDeep({
      ok: false,

      value: null,

      issues: error.issues ?? [
        createConstraintValidationIssue(
          CODE.INVALID_REQUEST,
          "input",
          "Validation factory rejected the input.",
        ),
      ],

      executionEnabled: false,
    });
  }
}

// ============================================================
// 6. SERIALIZATION PROTECTION
// ============================================================

export function validateConstraintValidationData(value) {
  try {
    const validation = validateSerializablePayload(value);

    if (!validation.valid) {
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
        "Validation payload exceeds its byte budget.",
      );
    }

    return createReport(createIssueCollector(), { byteLength });
  } catch {
    return failure(
      CODE.NON_SERIALIZABLE,
      "data",
      "Serialization validation failed.",
    );
  }
}

// ============================================================
// 7. RESOURCE BUDGET VALIDATION
// ============================================================

export function validateConstraintAnalysisBudget(input = {}) {
  const serialization = validateConstraintValidationData(input);

  if (!serialization.valid) {
    return serialization;
  }

  const collector = createIssueCollector();

  const limits = {
    constraints: LIMITS.maximumConstraints,

    entities: LIMITS.maximumEntities,

    graphNodes: LIMITS.maximumGraphNodes,

    graphEdges: LIMITS.maximumGraphEdges,

    components: LIMITS.maximumComponents,

    comparisons: LIMITS.maximumConflictComparisons,
  };

  if (!isPlainObject(input)) {
    return failure(
      CODE.RESOURCE_LIMIT,
      "budget",
      "Resource budget must be a plain object.",
    );
  }

  for (const [key, value] of Object.entries(input)) {
    if (
      !Object.hasOwn(limits, key) ||
      !Number.isSafeInteger(value) ||
      value < 0 ||
      value > limits[key]
    ) {
      collector.add(
        CODE.RESOURCE_LIMIT,
        `budget.${key}`,
        "Invalid or exceeded resource budget.",
      );
    }
  }

  if (
    !validateResourceBudget(
      {
        entitiesPerSketch: input.entities ?? 0,
      },
      {
        entitiesPerSketch: config.sketch.maximumEntitiesPerSketch,
      },
    ).valid
  ) {
    collector.add(
      CODE.RESOURCE_LIMIT,
      "budget.entities",
      "Shared sketch resource budget failed.",
    );
  }

  return createReport(collector);
}

// ============================================================
// 8. SNAPSHOT AND COLLECTION IDENTITIES
// ============================================================
//
// Canonical strings are used instead of non-cryptographic
// hashes to avoid accidental hash collisions.
//
// They are bounded by the shared serialization budget.
// They are not authentication or security tokens.
//
// ============================================================

export function createConstraintSnapshotIdentity(snapshot) {
  requireValid(
    validateConstraintSketchSnapshot(snapshot),
    "Invalid sketch snapshot.",
  );

  return canonicalString(snapshot);
}

export function createConstraintCollectionIdentity(constraints) {
  requireValid(
    validateConstraintCollection(constraints),
    "Invalid constraint collection.",
  );

  return canonicalString(constraints);
}

export function createConstraintRevisionManifest(snapshot) {
  requireValid(
    validateConstraintSketchSnapshot(snapshot),
    "Invalid revision snapshot.",
  );

  return freezeDeep({
    sketchId: snapshot.sketchId,

    sketchRevision: snapshot.sketchRevision,

    planeId: snapshot.plane.id,

    planeRevision: snapshot.planeRevision,

    entityRevisions: snapshot.entities
      .map((entity) => ({
        entityId: entity.id,
        revision: entity.revision,
      }))
      .sort((first, second) => compareText(first.entityId, second.entityId)),
  });
}

// ============================================================
// 9. VALIDATION REQUEST CONTRACT
// ============================================================

const REQUEST_KEYS = Object.freeze([
  "requestId",
  "contractVersion",
  "mode",
  "intent",
  "integrityMode",
  "expectedCollectionRevision",
  "revisionManifest",
  "snapshotIdentity",
  "collectionIdentity",
  "solverEnabled",
  "executionEnabled",
  "applicationEnabled",
  "persistenceEnabled",
]);

export function validateConstraintValidationRequest(request) {
  const serialization = validateConstraintValidationData(request);

  if (!serialization.valid) {
    return serialization;
  }

  if (!hasExactKeys(request, REQUEST_KEYS)) {
    return failure(
      CODE.INVALID_REQUEST,
      "request",
      "Unexpected or missing request fields.",
    );
  }

  const collector = createIssueCollector();

  if (!isSketchIdentifier(request.requestId)) {
    collector.add(
      CODE.INVALID_IDENTIFIER,
      "requestId",
      "Invalid validation request identifier.",
    );
  }

  if (
    request.contractVersion !== CONSTRAINT_VALIDATION_CONTRACT_VERSION ||
    request.mode !== CONSTRAINT_VALIDATION_MODE
  ) {
    collector.add(
      CODE.INVALID_REQUEST,
      "contractVersion",
      "Unsupported validation request contract.",
    );
  }

  if (!Object.values(CONSTRAINT_VALIDATION_INTENT).includes(request.intent)) {
    collector.add(
      CODE.INVALID_INTENT,
      "intent",
      "Unsupported validation intent.",
    );
  }

  const expectedMode =
    request.intent === CONSTRAINT_VALIDATION_INTENT.PROPOSE
      ? CONSTRAINT_REFERENCE_INTEGRITY_MODE.PROPOSED
      : CONSTRAINT_REFERENCE_INTEGRITY_MODE.EXISTING;

  if (request.integrityMode !== expectedMode) {
    collector.add(
      CODE.INVALID_INTENT,
      "integrityMode",
      "Reference integrity mode is incompatible.",
    );
  }

  if (!isRevision(request.expectedCollectionRevision)) {
    collector.add(
      CODE.INVALID_REVISION,
      "expectedCollectionRevision",
      "Invalid constraint collection revision.",
    );
  }

  const manifest = request.revisionManifest;

  if (
    !hasExactKeys(manifest, [
      "sketchId",
      "sketchRevision",
      "planeId",
      "planeRevision",
      "entityRevisions",
    ])
  ) {
    collector.add(
      CODE.INVALID_REQUEST,
      "revisionManifest",
      "Invalid revision manifest.",
    );
  } else {
    if (
      !isSketchIdentifier(manifest.sketchId) ||
      !isSketchIdentifier(manifest.planeId) ||
      !isRevision(manifest.sketchRevision) ||
      !isRevision(manifest.planeRevision)
    ) {
      collector.add(
        CODE.INVALID_REVISION,
        "revisionManifest",
        "Invalid sketch or plane identity.",
      );
    }

    if (
      !Array.isArray(manifest.entityRevisions) ||
      manifest.entityRevisions.length > LIMITS.maximumEntities
    ) {
      collector.add(
        CODE.RESOURCE_LIMIT,
        "revisionManifest.entityRevisions",
        "Entity revision budget exceeded.",
      );
    } else {
      const identifiers = new Set();

      let previousId = null;

      manifest.entityRevisions.forEach((entry, index) => {
        if (
          !hasExactKeys(entry, ["entityId", "revision"]) ||
          !isSketchIdentifier(entry.entityId) ||
          !isRevision(entry.revision)
        ) {
          collector.add(
            CODE.INVALID_REVISION,
            `revisionManifest.entityRevisions.${index}`,
            "Invalid entity revision entry.",
          );

          return;
        }

        if (identifiers.has(entry.entityId)) {
          collector.add(
            CODE.DUPLICATE_IDENTIFIER,
            `revisionManifest.entityRevisions.${index}`,
            "Duplicate entity revision identifier.",
          );
        }

        if (
          previousId !== null &&
          compareText(previousId, entry.entityId) >= 0
        ) {
          collector.add(
            CODE.INVALID_REQUEST,
            "revisionManifest.entityRevisions",
            "Revision manifest must be canonically ordered.",
          );
        }

        identifiers.add(entry.entityId);

        previousId = entry.entityId;
      });
    }
  }

  for (const field of ["snapshotIdentity", "collectionIdentity"]) {
    if (
      typeof request[field] !== "string" ||
      request[field].length === 0 ||
      request[field].length > LIMITS.maximumPayloadBytes
    ) {
      collector.add(
        CODE.INVALID_REQUEST,
        field,
        "Invalid canonical data identity.",
      );
    }
  }

  for (const capability of [
    "solverEnabled",
    "executionEnabled",
    "applicationEnabled",
    "persistenceEnabled",
  ]) {
    if (request[capability] !== false) {
      collector.add(
        CODE.RESTRICTED_CAPABILITY,
        capability,
        "Active constraint capabilities are disabled.",
      );
    }
  }

  return createReport(collector);
}

// ============================================================
// 10. IMMUTABLE REQUEST FACTORY
// ============================================================

export function createConstraintValidationRequest(input) {
  requireValid(
    validateConstraintValidationData(input),
    "Invalid validation request input.",
  );

  if (
    !hasExactKeys(input, [
      "requestId",
      "intent",
      "collectionRevision",
      "snapshot",
      "constraints",
    ])
  ) {
    throw new ConstraintValidationError(
      "Invalid request input fields.",
      failure(
        CODE.INVALID_REQUEST,
        "input",
        "Unexpected request factory fields.",
      ),
    );
  }

  requireValid(
    validateConstraintSketchSnapshot(input.snapshot),
    "Invalid sketch snapshot.",
  );

  requireValid(
    validateConstraintCollection(input.constraints),
    "Invalid constraint collection.",
  );

  const request = {
    requestId: input.requestId,

    contractVersion: CONSTRAINT_VALIDATION_CONTRACT_VERSION,

    mode: CONSTRAINT_VALIDATION_MODE,

    intent: input.intent,

    integrityMode:
      input.intent === CONSTRAINT_VALIDATION_INTENT.PROPOSE
        ? CONSTRAINT_REFERENCE_INTEGRITY_MODE.PROPOSED
        : CONSTRAINT_REFERENCE_INTEGRITY_MODE.EXISTING,

    expectedCollectionRevision: input.collectionRevision,

    revisionManifest: createConstraintRevisionManifest(input.snapshot),

    snapshotIdentity: createConstraintSnapshotIdentity(input.snapshot),

    collectionIdentity: createConstraintCollectionIdentity(input.constraints),

    solverEnabled: false,

    executionEnabled: false,

    applicationEnabled: false,

    persistenceEnabled: false,
  };

  requireValid(
    validateConstraintValidationRequest(request),
    "Invalid validation request.",
  );

  return immutableData(request);
}

export function tryCreateConstraintValidationRequest(input) {
  return safeFactory(() => createConstraintValidationRequest(input));
}

// ============================================================
// 11. STALE SNAPSHOT PROTECTION
// ============================================================

export function validateConstraintRequestFreshness(
  request,
  snapshot,
  constraints,
  collectionRevision,
) {
  const collector = createIssueCollector();

  collector.append(validateConstraintValidationRequest(request));

  collector.append(validateConstraintSketchSnapshot(snapshot), "snapshot");

  collector.append(validateConstraintCollection(constraints), "constraints");

  if (!collector.valid) {
    return createReport(collector);
  }

  if (
    !isRevision(collectionRevision) ||
    request.expectedCollectionRevision !== collectionRevision
  ) {
    collector.add(
      CODE.STALE_REVISION,
      "collectionRevision",
      "Constraint collection revision changed.",
    );
  }

  if (
    !sameData(
      request.revisionManifest,
      createConstraintRevisionManifest(snapshot),
    )
  ) {
    collector.add(
      CODE.STALE_REVISION,
      "revisionManifest",
      "Sketch, plane or entity revision changed.",
    );
  }

  if (request.snapshotIdentity !== createConstraintSnapshotIdentity(snapshot)) {
    collector.add(
      CODE.SNAPSHOT_CHANGED,
      "snapshot",
      "Snapshot contents changed after request creation.",
    );
  }

  if (
    request.collectionIdentity !==
    createConstraintCollectionIdentity(constraints)
  ) {
    collector.add(
      CODE.COLLECTION_CHANGED,
      "constraints",
      "Constraint collection contents changed.",
    );
  }

  return createReport(collector, {
    freshnessVerified: collector.valid,
  });
}

// ============================================================
// 12. ACTIVE CONSTRAINT HELPERS
// ============================================================

function activeConstraints(constraints) {
  return constraints.filter(
    (constraint) => constraint.status === CONSTRAINT_STATUS.DEFINED,
  );
}

function referencedEntityIds(constraint) {
  return sortedUnique(
    constraint.references.map((entry) => entry.reference.entityId),
  );
}

function pointIdentity(reference) {
  return canonicalString(reference.reference);
}

function pairIdentity(first, second) {
  return canonicalString([first, second].sort(compareText));
}

function entityPairIdentity(constraint) {
  return canonicalString(referencedEntityIds(constraint));
}

function isPointPairConstraint(constraint) {
  return (
    constraint.references.length === 2 &&
    constraint.references.every((entry) => entry.reference.type === "point")
  );
}

// ============================================================
// 13. BIDIRECTIONAL REFERENCE INTEGRITY
// ============================================================
//
// Existing mode:
// Every active constraint must appear in the constraintIds
// array of each referenced entity.
//
// Proposed mode:
// Missing back-references are returned as immutable
// proposals. Nothing is applied to the entity.
//
// Dangling and unexpected references are rejected
// in both modes.
//
// ============================================================

export function validateBidirectionalConstraintReferences(
  constraints,
  snapshot,
  mode = CONSTRAINT_REFERENCE_INTEGRITY_MODE.EXISTING,
) {
  const collector = createIssueCollector();

  collector.append(validateConstraintCollection(constraints));

  collector.append(validateConstraintSketchSnapshot(snapshot));

  if (!Object.values(CONSTRAINT_REFERENCE_INTEGRITY_MODE).includes(mode)) {
    collector.add(
      CODE.INVALID_INTENT,
      "integrityMode",
      "Unsupported reference integrity mode.",
    );
  }

  if (!collector.valid) {
    return createReport(collector, {
      proposals: [],
    });
  }

  const constraintMap = new Map(
    constraints.map((constraint) => [constraint.id, constraint]),
  );

  const entityMap = new Map(
    snapshot.entities.map((entity) => [entity.id, entity]),
  );

  const expectedReferences = new Map(
    snapshot.entities.map((entity) => [entity.id, new Set()]),
  );

  for (const constraint of activeConstraints(constraints)) {
    for (const entityId of referencedEntityIds(constraint)) {
      if (!entityMap.has(entityId)) {
        collector.add(
          CODE.MISSING_ENTITY,
          `constraints.${constraint.id}`,
          "Referenced entity does not exist.",
          [constraint.id],
        );

        continue;
      }

      expectedReferences.get(entityId).add(constraint.id);
    }
  }

  const proposals = [];

  for (const entity of snapshot.entities) {
    const actual = new Set();

    const expected = expectedReferences.get(entity.id);

    for (const constraintId of entity.constraintIds) {
      if (actual.has(constraintId)) {
        collector.add(
          CODE.DUPLICATE_REFERENCE,
          `entities.${entity.id}.constraintIds`,
          "Duplicate entity constraint back-reference.",
          [constraintId],
        );
      }

      actual.add(constraintId);

      const constraint = constraintMap.get(constraintId);

      if (!constraint) {
        collector.add(
          CODE.MISSING_CONSTRAINT,
          `entities.${entity.id}.constraintIds`,
          "Entity references a missing constraint.",
          [constraintId],
        );

        continue;
      }

      if (constraint.status === CONSTRAINT_STATUS.ARCHIVED) {
        collector.add(
          CODE.ARCHIVED_BACK_REFERENCE,
          `entities.${entity.id}.constraintIds`,
          "Archived constraints cannot remain active back-references.",
          [constraintId],
        );

        continue;
      }

      if (!expected.has(constraintId)) {
        collector.add(
          CODE.UNEXPECTED_BACK_REFERENCE,
          `entities.${entity.id}.constraintIds`,
          "Constraint does not reference this entity.",
          [constraintId],
        );
      }
    }

    const missing = [...expected]
      .filter((id) => !actual.has(id))
      .sort(compareText);

    if (expected.size > LIMITS.maximumConstraintsPerEntity) {
      collector.add(
        CODE.RESOURCE_LIMIT,
        `entities.${entity.id}.constraintIds`,
        "Per-entity constraint budget exceeded.",
      );
    }

    if (missing.length === 0) {
      continue;
    }

    if (mode === CONSTRAINT_REFERENCE_INTEGRITY_MODE.EXISTING) {
      collector.add(
        CODE.MISSING_BACK_REFERENCE,
        `entities.${entity.id}.constraintIds`,
        "Entity is missing required constraint back-references.",
        missing,
      );

      continue;
    }

    if (entity.locked !== false || entity.visible !== true) {
      collector.add(
        entity.locked ? CODE.LOCKED_ENTITY : CODE.HIDDEN_ENTITY,
        `entities.${entity.id}`,
        "Protected entity cannot receive a reference proposal.",
        missing,
      );

      continue;
    }

    proposals.push({
      entityId: entity.id,

      expectedEntityRevision: entity.revision,

      before: [...entity.constraintIds],

      after: [...expected].sort(compareText),

      addedConstraintIds: missing,

      removedConstraintIds: [],

      committed: false,

      applicationEnabled: false,
    });
  }

  proposals.sort((first, second) =>
    compareText(first.entityId, second.entityId),
  );

  return createReport(collector, {
    integrityMode: mode,

    proposals: collector.valid ? proposals : [],

    existingIntegrityVerified: collector.valid && proposals.length === 0,

    proposedIntegrityVerified: collector.valid,

    committed: false,
  });
}

// ============================================================
// 14. DUPLICATE RELATIONSHIP VALIDATION
// ============================================================

export function validateConstraintRelationships(constraints) {
  const collector = createIssueCollector();

  collector.append(validateConstraintCollection(constraints));

  if (!collector.valid) {
    return createReport(collector);
  }

  const identifiers = new Set();

  const signatures = new Set();

  const relationships = new Set();

  for (const constraint of constraints) {
    if (identifiers.has(constraint.id)) {
      collector.add(
        CODE.DUPLICATE_IDENTIFIER,
        `constraints.${constraint.id}`,
        "Duplicate constraint identifier.",
        [constraint.id],
      );
    }

    identifiers.add(constraint.id);

    if (constraint.status === CONSTRAINT_STATUS.ARCHIVED) {
      continue;
    }

    const signature = createConstraintSignature(constraint);

    const relationship = createConstraintRelationshipSignature(constraint);

    if (signatures.has(signature) || relationships.has(relationship)) {
      collector.add(
        CODE.DUPLICATE_RELATIONSHIP,
        `constraints.${constraint.id}`,
        "Duplicate active constraint relationship.",
        [constraint.id],
      );
    }

    signatures.add(signature);

    relationships.add(relationship);
  }

  return createReport(collector, {
    identifierCount: identifiers.size,

    signatureCount: signatures.size,

    relationshipCount: relationships.size,
  });
}

// ============================================================
// 15. DIRECT CONFLICT ANALYSIS HELPERS
// ============================================================

function createConflict(code, first, second, reason) {
  return freezeDeep({
    code,

    constraintIds: sortedUnique([first.id, second.id]),

    reason,

    scope: "direct-relationship",

    solverRequired: false,

    globalConflictAnalysisVerified: false,
  });
}

function hasTypePair(first, second, typeA, typeB) {
  return (
    (first.type === typeA && second.type === typeB) ||
    (first.type === typeB && second.type === typeA)
  );
}

function samePointPair(first, second) {
  if (!isPointPairConstraint(first) || !isPointPairConstraint(second)) {
    return false;
  }

  return (
    pairIdentity(...first.references.map(pointIdentity)) ===
    pairIdentity(...second.references.map(pointIdentity))
  );
}

function sameEntityPair(first, second) {
  const a = referencedEntityIds(first);

  const b = referencedEntityIds(second);

  return (
    a.length === 2 &&
    b.length === 2 &&
    entityPairIdentity(first) === entityPairIdentity(second)
  );
}

function isParallelAngle(angle) {
  return (
    angularDistance(angle, 0) <= LIMITS.angularTolerance ||
    angularDistance(angle, Math.PI) <= LIMITS.angularTolerance
  );
}

function isPerpendicularAngle(angle) {
  return (
    angularDistance(angle, Math.PI / 2) <= LIMITS.angularTolerance ||
    angularDistance(angle, Math.PI * 1.5) <= LIMITS.angularTolerance
  );
}

function getFixedPosition(constraint) {
  return constraint.type === CONSTRAINT_TYPE.FIXED
    ? constraint.parameters.position
    : null;
}

// ============================================================
// 16. DIRECT PAIR CONTRADICTIONS
// ============================================================

function analyzeValidatedConstraintPair(first, second) {
  if (
    first.id === second.id ||
    first.sketchId !== second.sketchId ||
    first.planeId !== second.planeId ||
    first.status !== CONSTRAINT_STATUS.DEFINED ||
    second.status !== CONSTRAINT_STATUS.DEFINED
  ) {
    return null;
  }

  // Horizontal and vertical on the same
  // non-degenerate line.

  if (
    hasTypePair(
      first,
      second,
      CONSTRAINT_TYPE.HORIZONTAL,
      CONSTRAINT_TYPE.VERTICAL,
    ) &&
    first.references[0].reference.entityId ===
      second.references[0].reference.entityId
  ) {
    return createConflict(
      CODE.GEOMETRIC_CONTRADICTION,
      first,
      second,
      "A non-degenerate line cannot be both horizontal and vertical.",
    );
  }

  // Parallel and perpendicular on the same pair.

  if (
    hasTypePair(
      first,
      second,
      CONSTRAINT_TYPE.PARALLEL,
      CONSTRAINT_TYPE.PERPENDICULAR,
    ) &&
    sameEntityPair(first, second)
  ) {
    return createConflict(
      CODE.GEOMETRIC_CONTRADICTION,
      first,
      second,
      "The same line pair cannot be both parallel and perpendicular.",
    );
  }

  // Coincident points cannot have positive
  // separation beyond the numerical tolerance.

  if (
    hasTypePair(
      first,
      second,
      CONSTRAINT_TYPE.COINCIDENT,
      CONSTRAINT_TYPE.DISTANCE,
    ) &&
    samePointPair(first, second)
  ) {
    const distance = first.type === CONSTRAINT_TYPE.DISTANCE ? first : second;

    if (distance.parameters.value > LIMITS.linearTolerance) {
      return createConflict(
        CODE.DIMENSION_CONFLICT,
        first,
        second,
        "Coincident points cannot have a positive target separation.",
      );
    }
  }

  // Parallel relationship versus directed angle.

  if (
    hasTypePair(
      first,
      second,
      CONSTRAINT_TYPE.PARALLEL,
      CONSTRAINT_TYPE.ANGLE,
    ) &&
    sameEntityPair(first, second)
  ) {
    const angle = first.type === CONSTRAINT_TYPE.ANGLE ? first : second;

    if (!isParallelAngle(angle.parameters.value)) {
      return createConflict(
        CODE.DIMENSION_CONFLICT,
        first,
        second,
        "Directed angle target contradicts parallelism.",
      );
    }
  }

  // Perpendicular relationship versus angle.

  if (
    hasTypePair(
      first,
      second,
      CONSTRAINT_TYPE.PERPENDICULAR,
      CONSTRAINT_TYPE.ANGLE,
    ) &&
    sameEntityPair(first, second)
  ) {
    const angle = first.type === CONSTRAINT_TYPE.ANGLE ? first : second;

    if (!isPerpendicularAngle(angle.parameters.value)) {
      return createConflict(
        CODE.DIMENSION_CONFLICT,
        first,
        second,
        "Directed angle target contradicts perpendicularity.",
      );
    }
  }

  // Reversed directed angle references must
  // describe complementary full-circle angles.

  if (
    first.type === CONSTRAINT_TYPE.ANGLE &&
    second.type === CONSTRAINT_TYPE.ANGLE &&
    sameEntityPair(first, second)
  ) {
    const firstIds = first.references.map((entry) => entry.reference.entityId);

    const secondIds = second.references.map(
      (entry) => entry.reference.entityId,
    );

    const reversed =
      firstIds[0] === secondIds[1] && firstIds[1] === secondIds[0];

    const expected = reversed
      ? normalizeAngle(-first.parameters.value)
      : first.parameters.value;

    if (
      angularDistance(expected, second.parameters.value) >
      LIMITS.angularTolerance
    ) {
      return createConflict(
        CODE.DIMENSION_CONFLICT,
        first,
        second,
        "Directed angle targets are incompatible.",
      );
    }
  }

  return null;
}

export function analyzeDirectConstraintPair(first, second, snapshot) {
  const validation = validateConstraintCollectionCompatibility(
    [first, second],
    snapshot,
  );

  if (!validation.valid) {
    return createReport(
      (() => {
        const collector = createIssueCollector();

        collector.append(validation);

        return collector;
      })(),
      { conflict: null },
    );
  }

  const conflict = analyzeValidatedConstraintPair(first, second);

  const collector = createIssueCollector();

  if (conflict) {
    collector.add(
      conflict.code,
      "relationship",
      conflict.reason,
      conflict.constraintIds,
    );
  }

  return createReport(collector, {
    conflict,

    analysisScope: "direct-pair",
  });
}

// ============================================================
// 17. BOUNDED DIRECT CONFLICT DETECTION
// ============================================================

export function analyzeDirectConstraintConflicts(constraints, snapshot) {
  const collector = createIssueCollector();

  collector.append(
    validateConstraintCollectionCompatibility(constraints, snapshot),
  );

  if (!collector.valid) {
    return createReport(collector, {
      conflicts: [],
      comparisons: 0,
      analysisComplete: false,
    });
  }

  const active = activeConstraints(constraints).sort((first, second) =>
    compareText(first.id, second.id),
  );

  const entityBuckets = new Map();

  const fixedPoints = new Map();

  const radiusTargets = new Map();

  const conflicts = [];

  const conflictKeys = new Set();

  const comparedPairs = new Set();

  let comparisons = 0;

  let budgetExceeded = false;

  function consumeComparison() {
    if (comparisons >= LIMITS.maximumConflictComparisons) {
      budgetExceeded = true;
      return false;
    }

    comparisons += 1;

    return true;
  }

  function recordConflict(code, constraintIds, reason) {
    const ids = sortedUnique(constraintIds);

    const key = canonicalString({
      code,
      ids,
      reason,
    });

    if (conflictKeys.has(key)) {
      return;
    }

    conflictKeys.add(key);

    if (conflicts.length >= LIMITS.maximumIssues) {
      budgetExceeded = true;
      return;
    }

    conflicts.push({
      code,

      constraintIds: ids,

      reason,

      scope: "direct-relationship",

      globalConflictAnalysisVerified: false,
    });

    collector.add(code, "relationships", reason, ids);
  }

  for (const constraint of active) {
    for (const entityId of referencedEntityIds(constraint)) {
      if (!entityBuckets.has(entityId)) {
        entityBuckets.set(entityId, []);
      }

      entityBuckets.get(entityId).push(constraint);
    }

    if (constraint.type === CONSTRAINT_TYPE.FIXED) {
      fixedPoints.set(pointIdentity(constraint.references[0]), constraint);
    }

    if (constraint.type === CONSTRAINT_TYPE.RADIUS) {
      radiusTargets.set(
        constraint.references[0].reference.entityId,
        constraint,
      );
    }
  }

  // Compare constraints sharing at least one entity.

  outer: for (const bucket of entityBuckets.values()) {
    for (let i = 0; i < bucket.length; i += 1) {
      for (let j = i + 1; j < bucket.length; j += 1) {
        const first = bucket[i];

        const second = bucket[j];

        const key = pairIdentity(first.id, second.id);

        if (comparedPairs.has(key)) {
          continue;
        }

        if (!consumeComparison()) {
          break outer;
        }

        comparedPairs.add(key);

        const conflict = analyzeValidatedConstraintPair(first, second);

        if (conflict) {
          recordConflict(
            conflict.code,
            conflict.constraintIds,
            conflict.reason,
          );
        }

        if (budgetExceeded) {
          break outer;
        }
      }
    }
  }

  // Supported three-constraint contradictions.
  // This is not general graph-based solving.

  for (const constraint of active) {
    if (budgetExceeded) break;

    if (!consumeComparison()) break;

    if (
      constraint.type === CONSTRAINT_TYPE.COINCIDENT ||
      constraint.type === CONSTRAINT_TYPE.DISTANCE
    ) {
      const firstFixed = fixedPoints.get(
        pointIdentity(constraint.references[0]),
      );

      const secondFixed = fixedPoints.get(
        pointIdentity(constraint.references[1]),
      );

      if (!firstFixed || !secondFixed) {
        continue;
      }

      const firstPosition = getFixedPosition(firstFixed);

      const secondPosition = getFixedPosition(secondFixed);

      const actualDistance = Math.hypot(
        firstPosition[0] - secondPosition[0],
        firstPosition[1] - secondPosition[1],
      );

      const expectedDistance =
        constraint.type === CONSTRAINT_TYPE.COINCIDENT
          ? 0
          : constraint.parameters.value;

      if (
        Math.abs(actualDistance - expectedDistance) > LIMITS.linearTolerance
      ) {
        recordConflict(
          CODE.DIMENSION_CONFLICT,
          [constraint.id, firstFixed.id, secondFixed.id],
          "Fixed point targets contradict the requested point separation.",
        );
      }
    }

    // Equal circular radii with incompatible
    // explicit radius dimensions.

    if (constraint.type === CONSTRAINT_TYPE.EQUAL) {
      const [firstId, secondId] = referencedEntityIds(constraint);

      const firstRadius = radiusTargets.get(firstId);

      const secondRadius = radiusTargets.get(secondId);

      if (
        firstRadius &&
        secondRadius &&
        Math.abs(firstRadius.parameters.value - secondRadius.parameters.value) >
          LIMITS.linearTolerance
      ) {
        recordConflict(
          CODE.DIMENSION_CONFLICT,
          [constraint.id, firstRadius.id, secondRadius.id],
          "Equal circular radii have incompatible radius targets.",
        );
      }
    }

    // Horizontal or vertical line with both
    // endpoints fixed to incompatible positions.

    if (
      constraint.type === CONSTRAINT_TYPE.HORIZONTAL ||
      constraint.type === CONSTRAINT_TYPE.VERTICAL
    ) {
      const entityId = constraint.references[0].reference.entityId;

      const startKey = canonicalString({
        entityId,
        type: "point",
        role: "start",
        index: null,
      });

      const endKey = canonicalString({
        entityId,
        type: "point",
        role: "end",
        index: null,
      });

      const firstFixed = fixedPoints.get(startKey);

      const secondFixed = fixedPoints.get(endKey);

      if (!firstFixed || !secondFixed) {
        continue;
      }

      const a = getFixedPosition(firstFixed);

      const b = getFixedPosition(secondFixed);

      const coordinateIndex =
        constraint.type === CONSTRAINT_TYPE.HORIZONTAL ? 1 : 0;

      const degenerate =
        Math.hypot(a[0] - b[0], a[1] - b[1]) < config.numeric.minimumLength;

      if (
        degenerate ||
        Math.abs(a[coordinateIndex] - b[coordinateIndex]) >
          LIMITS.linearTolerance
      ) {
        recordConflict(
          CODE.GEOMETRIC_CONTRADICTION,
          [constraint.id, firstFixed.id, secondFixed.id],
          "Fixed endpoints contradict the line orientation or minimum length contract.",
        );
      }
    }
  }

  if (budgetExceeded) {
    collector.add(
      CODE.RESOURCE_LIMIT,
      "conflictAnalysis",
      "Direct conflict analysis exceeded its bounded budget.",
    );
  }

  conflicts.sort((first, second) =>
    compareText(canonicalString(first), canonicalString(second)),
  );

  return createReport(collector, {
    conflicts,

    conflictCount: conflicts.length,

    comparisons,

    analysisComplete: !budgetExceeded,

    analysisScope: "supported-direct-contradictions",

    noDirectConflictsDetected: !budgetExceeded && conflicts.length === 0,

    generalSolvabilityVerified: false,
  });
}

// ============================================================
// 18. DEPENDENCY GRAPH FOUNDATION
// ============================================================
//
// Bipartite graph:
//
// Entity node <-> Constraint node
//
// Edges represent declared references only.
// Graph connectivity does not prove solvability.
//
// ============================================================

function entityNodeId(entityId) {
  return `entity:${entityId}`;
}

function constraintNodeId(constraintId) {
  return `constraint:${constraintId}`;
}

function emptyGraph() {
  return freezeDeep({
    nodes: [],
    edges: [],
    nodeCount: 0,
    edgeCount: 0,
    graphType: "undirected-bipartite",
    complete: false,
    solverEnabled: false,
  });
}

export function createConstraintDependencyGraph(constraints, snapshot) {
  const collector = createIssueCollector();

  collector.append(
    validateConstraintCollectionCompatibility(constraints, snapshot),
  );

  if (!collector.valid) {
    return createReport(collector, {
      graph: emptyGraph(),
    });
  }

  const active = activeConstraints(constraints);

  const nodes = snapshot.entities.map((entity) => ({
    id: entityNodeId(entity.id),

    sourceId: entity.id,

    type: CONSTRAINT_GRAPH_NODE_TYPE.ENTITY,

    revision: entity.revision,
  }));

  const edges = [];

  for (const constraint of active) {
    nodes.push({
      id: constraintNodeId(constraint.id),

      sourceId: constraint.id,

      type: CONSTRAINT_GRAPH_NODE_TYPE.CONSTRAINT,

      revision: constraint.revision,
    });

    for (const entityId of referencedEntityIds(constraint)) {
      edges.push({
        id: canonicalString([constraint.id, entityId]),

        source: constraintNodeId(constraint.id),

        target: entityNodeId(entityId),

        type: CONSTRAINT_GRAPH_EDGE_TYPE.REFERENCE,
      });
    }
  }

  collector.append(
    validateConstraintAnalysisBudget({
      constraints: active.length,

      entities: snapshot.entities.length,

      graphNodes: nodes.length,

      graphEdges: edges.length,
    }),
  );

  if (!collector.valid) {
    return createReport(collector, {
      graph: emptyGraph(),
    });
  }

  nodes.sort((first, second) => compareText(first.id, second.id));

  edges.sort((first, second) => compareText(first.id, second.id));

  const graph = {
    nodes,

    edges,

    nodeCount: nodes.length,

    edgeCount: edges.length,

    graphType: "undirected-bipartite",

    complete: true,

    solverEnabled: false,
  };

  collector.append(validateConstraintDependencyGraph(graph));

  return createReport(collector, {
    graph: collector.valid ? graph : emptyGraph(),
  });
}

// ============================================================
// 19. GRAPH STRUCTURAL VALIDATION
// ============================================================

export function validateConstraintDependencyGraph(graph) {
  const serialization = validateConstraintValidationData(graph);

  if (!serialization.valid) {
    return serialization;
  }

  if (
    !hasExactKeys(graph, [
      "nodes",
      "edges",
      "nodeCount",
      "edgeCount",
      "graphType",
      "complete",
      "solverEnabled",
    ]) ||
    !Array.isArray(graph.nodes) ||
    !Array.isArray(graph.edges)
  ) {
    return failure(
      CODE.INVALID_GRAPH,
      "graph",
      "Invalid dependency graph structure.",
    );
  }

  const collector = createIssueCollector();

  collector.append(
    validateConstraintAnalysisBudget({
      graphNodes: graph.nodes.length,

      graphEdges: graph.edges.length,
    }),
  );

  if (
    graph.nodeCount !== graph.nodes.length ||
    graph.edgeCount !== graph.edges.length ||
    graph.graphType !== "undirected-bipartite" ||
    graph.complete !== true ||
    graph.solverEnabled !== false
  ) {
    collector.add(
      CODE.INVALID_GRAPH,
      "graph",
      "Graph metadata is inconsistent.",
    );
  }

  if (!collector.valid) {
    return createReport(collector);
  }

  const nodes = new Map();

  const edgeIds = new Set();

  const edgePairs = new Set();

  const degreeCounts = new Map();

  let entityCount = 0;

  let constraintCount = 0;

  for (const node of graph.nodes) {
    if (
      !hasExactKeys(node, ["id", "sourceId", "type", "revision"]) ||
      !isSketchIdentifier(node.sourceId) ||
      !isRevision(node.revision) ||
      !Object.values(CONSTRAINT_GRAPH_NODE_TYPE).includes(node.type)
    ) {
      collector.add(CODE.INVALID_GRAPH, "graph.nodes", "Invalid graph node.");

      continue;
    }

    const expectedId =
      node.type === CONSTRAINT_GRAPH_NODE_TYPE.ENTITY
        ? entityNodeId(node.sourceId)
        : constraintNodeId(node.sourceId);

    if (node.id !== expectedId || nodes.has(node.id)) {
      collector.add(
        CODE.DUPLICATE_IDENTIFIER,
        "graph.nodes",
        "Invalid or duplicate graph node identifier.",
      );

      continue;
    }

    nodes.set(node.id, node);

    degreeCounts.set(node.id, 0);

    if (node.type === CONSTRAINT_GRAPH_NODE_TYPE.ENTITY) {
      entityCount += 1;
    } else {
      constraintCount += 1;
    }
  }

  for (const edge of graph.edges) {
    if (
      !hasExactKeys(edge, ["id", "source", "target", "type"]) ||
      edge.type !== CONSTRAINT_GRAPH_EDGE_TYPE.REFERENCE
    ) {
      collector.add(CODE.INVALID_GRAPH, "graph.edges", "Invalid graph edge.");

      continue;
    }

    const source = nodes.get(edge.source);

    const target = nodes.get(edge.target);

    if (
      !source ||
      !target ||
      source.type !== CONSTRAINT_GRAPH_NODE_TYPE.CONSTRAINT ||
      target.type !== CONSTRAINT_GRAPH_NODE_TYPE.ENTITY
    ) {
      collector.add(
        CODE.INVALID_GRAPH,
        "graph.edges",
        "Graph edge violates the bipartite reference contract.",
      );

      continue;
    }

    const expectedId = canonicalString([source.sourceId, target.sourceId]);

    const pair = pairIdentity(source.id, target.id);

    if (edge.id !== expectedId || edgeIds.has(edge.id) || edgePairs.has(pair)) {
      collector.add(
        CODE.DUPLICATE_REFERENCE,
        "graph.edges",
        "Invalid or duplicate dependency edge.",
      );

      continue;
    }

    edgeIds.add(edge.id);

    edgePairs.add(pair);

    degreeCounts.set(source.id, degreeCounts.get(source.id) + 1);

    degreeCounts.set(target.id, degreeCounts.get(target.id) + 1);
  }

  collector.append(
    validateConstraintAnalysisBudget({
      entities: entityCount,

      constraints: constraintCount,
    }),
  );

  for (const node of nodes.values()) {
    const degree = degreeCounts.get(node.id);

    if (node.type === CONSTRAINT_GRAPH_NODE_TYPE.CONSTRAINT) {
      if (degree < 1 || degree > LIMITS.maximumReferencesPerConstraint) {
        collector.add(
          CODE.INVALID_GRAPH,
          "graph.nodes",
          "Constraint node reference degree is invalid.",
        );
      }
    } else if (degree > LIMITS.maximumConstraintsPerEntity) {
      collector.add(
        CODE.GRAPH_LIMIT,
        "graph.nodes",
        "Entity dependency degree exceeds its budget.",
      );
    }
  }

  return createReport(collector, {
    entityCount,

    constraintCount,

    structurallyValid: collector.valid,

    sourceCompatibilityVerified: false,
  });
}

// ============================================================
// 20. GRAPH SOURCE COMPATIBILITY
// ============================================================

export function validateConstraintGraphCompatibility(
  graph,
  constraints,
  snapshot,
) {
  const structuralValidation = validateConstraintDependencyGraph(graph);

  if (!structuralValidation.valid) {
    return structuralValidation;
  }

  const expected = createConstraintDependencyGraph(constraints, snapshot);

  if (!expected.valid) {
    return expected;
  }

  if (!sameData(graph, expected.graph)) {
    return failure(
      CODE.INVALID_GRAPH,
      "graph",
      "Dependency graph differs from its canonical source.",
    );
  }

  return createReport(createIssueCollector(), {
    sourceCompatibilityVerified: true,
  });
}

// ============================================================
// 21. CONNECTED COMPONENT ANALYSIS
// ============================================================
//
// Iterative breadth-first traversal avoids
// recursive graph traversal stack overflow.
//
// Complexity: O(V + E), excluding deterministic
// sorting and structural validation.
//
// ============================================================

export function analyzeConstraintConnectedComponents(graph) {
  const validation = validateConstraintDependencyGraph(graph);

  if (!validation.valid) {
    const collector = createIssueCollector();

    collector.append(validation);

    return createReport(collector, {
      components: [],
      componentCount: 0,
    });
  }

  const collector = createIssueCollector();

  const adjacency = new Map();

  const nodeMap = new Map();

  for (const node of graph.nodes) {
    adjacency.set(node.id, []);

    nodeMap.set(node.id, node);
  }

  for (const edge of graph.edges) {
    adjacency.get(edge.source).push(edge.target);

    adjacency.get(edge.target).push(edge.source);
  }

  for (const neighbors of adjacency.values()) {
    neighbors.sort(compareText);
  }

  const visited = new Set();

  const components = [];

  const orderedIds = [...nodeMap.keys()].sort(compareText);

  for (const rootId of orderedIds) {
    if (visited.has(rootId)) {
      continue;
    }

    if (components.length >= LIMITS.maximumComponents) {
      collector.add(
        CODE.GRAPH_LIMIT,
        "components",
        "Connected component budget exceeded.",
      );

      break;
    }

    const queue = [rootId];

    const memberIds = [];

    const entityIds = [];

    const constraintIds = [];

    let degreeSum = 0;

    let cursor = 0;

    visited.add(rootId);

    while (cursor < queue.length) {
      const currentId = queue[cursor];

      cursor += 1;

      const node = nodeMap.get(currentId);

      const neighbors = adjacency.get(currentId);

      memberIds.push(currentId);

      degreeSum += neighbors.length;

      if (node.type === CONSTRAINT_GRAPH_NODE_TYPE.ENTITY) {
        entityIds.push(node.sourceId);
      } else {
        constraintIds.push(node.sourceId);
      }

      for (const neighborId of neighbors) {
        if (!visited.has(neighborId)) {
          visited.add(neighborId);

          queue.push(neighborId);
        }
      }
    }

    memberIds.sort(compareText);

    entityIds.sort(compareText);

    constraintIds.sort(compareText);

    const edgeCount = degreeSum / 2;

    components.push({
      id: `component:${memberIds[0]}`,

      nodeIds: memberIds,

      entityIds,

      constraintIds,

      nodeCount: memberIds.length,

      entityCount: entityIds.length,

      constraintCount: constraintIds.length,

      edgeCount,

      isolated: memberIds.length === 1,

      hasGraphCycle: edgeCount >= memberIds.length,

      graphCycleRank: edgeCount - memberIds.length + 1,

      exactDegreesOfFreedom: null,

      solvabilityVerified: false,

      overConstrained: null,

      underConstrained: null,
    });
  }

  if (visited.size !== graph.nodeCount) {
    collector.add(
      CODE.INVALID_GRAPH,
      "components",
      "Connected component traversal is incomplete.",
    );
  }

  return createReport(collector, {
    components: collector.valid ? components : [],

    componentCount: collector.valid ? components.length : 0,

    visitedNodeCount: visited.size,

    analysisComplete: collector.valid,

    graphCyclesAreGeometricConflicts: false,

    geometricDegreesOfFreedomCalculated: false,
  });
}

// ============================================================
// 22. RESTRICTED CAPABILITY VALIDATION
// ============================================================

export function inspectConstraintValidationRestrictions() {
  const collector = createIssueCollector();

  const capabilities = BASIC_TOOLS_RESTRICTED_CAPABILITIES.map(
    (capability) => ({
      capability,

      disabled: config.features[capability] === false,
    }),
  );

  for (const capability of capabilities) {
    if (!capability.disabled) {
      collector.add(
        CODE.RESTRICTED_CAPABILITY,
        `features.${capability.capability}`,
        "Restricted capability must remain disabled.",
      );
    }
  }

  for (const capability of [
    "constraintSolving",
    "commandExecution",
    "snappingExecution",
    "geometryWorkerExecution",
    "previewGeometryExecution",
  ]) {
    if (config.features[capability] !== false) {
      collector.add(
        CODE.RESTRICTED_CAPABILITY,
        `features.${capability}`,
        "Active execution must remain disabled.",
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

  try {
    if (!inspectConstraintRestrictions().valid) {
      collector.add(
        CODE.RESTRICTED_CAPABILITY,
        "constraintTypes",
        "Upstream constraint restrictions are incompatible.",
      );
    }
  } catch {
    collector.add(
      CODE.INTEGRATION_UNVERIFIED,
      "constraintTypes",
      "Upstream restriction contract could not be verified.",
    );
  }

  return createReport(collector, {
    capabilities,

    activeSnappingEnabled: false,

    workerExecutionEnabled: false,

    commandRegistrationEnabled: false,

    projectPersistenceEnabled: false,

    backendIntegrationEnabled: false,
  });
}

// ============================================================
// 23. VALIDATION RESULT FOUNDATION
// ============================================================

function createValidationResult(requestId, collector, details = {}) {
  const valid = collector.valid;

  return createReport(collector, {
    requestId,

    mode: CONSTRAINT_VALIDATION_MODE,

    resultType: "constraint-validation-result",

    freshnessVerified: details.freshnessVerified === true,

    referenceIntegrityVerified:
      valid && details.referenceIntegrityVerified === true,

    directConflictAnalysisComplete:
      details.directConflictAnalysisComplete === true,

    graphAnalysisComplete: valid && details.graphAnalysisComplete === true,

    conflicts: details.conflicts ?? [],

    referenceProposals: valid ? (details.referenceProposals ?? []) : [],

    graph: valid ? (details.graph ?? emptyGraph()) : emptyGraph(),

    components: valid ? (details.components ?? []) : [],

    summary: {
      constraintCount: details.constraintCount ?? 0,

      entityCount: details.entityCount ?? 0,

      conflictCount: details.conflicts?.length ?? 0,

      proposalCount: valid ? (details.referenceProposals?.length ?? 0) : 0,

      componentCount: valid ? (details.components?.length ?? 0) : 0,

      comparisons: details.comparisons ?? 0,
    },

    committed: false,

    readyForAutomaticApplication: false,

    solverCompatibilityVerified: false,

    runtimeVerified: false,
  });
}

// ============================================================
// 24. CENTRAL VALIDATION PIPELINE
// ============================================================

export function runConstraintValidation(
  request,
  snapshot,
  constraints,
  collectionRevision,
) {
  const collector = createIssueCollector();

  let requestId = null;

  const details = {};

  try {
    const requestValidation = validateConstraintValidationRequest(request);

    collector.append(requestValidation);

    if (!collector.valid) {
      return createValidationResult(requestId, collector);
    }

    requestId = request.requestId;

    collector.append(inspectConstraintValidationRestrictions());

    if (!collector.valid) {
      return createValidationResult(requestId, collector);
    }

    const freshness = validateConstraintRequestFreshness(
      request,
      snapshot,
      constraints,
      collectionRevision,
    );

    collector.append(freshness);

    if (!collector.valid) {
      return createValidationResult(requestId, collector);
    }

    details.freshnessVerified = true;

    details.constraintCount = constraints.length;

    details.entityCount = snapshot.entities.length;

    collector.append(
      validateConstraintAnalysisBudget({
        constraints: constraints.length,

        entities: snapshot.entities.length,
      }),
    );

    collector.append(validateConstraintRelationships(constraints));

    collector.append(
      validateConstraintCollectionCompatibility(constraints, snapshot),
    );

    if (!collector.valid) {
      return createValidationResult(requestId, collector, details);
    }

    const referenceValidation = validateBidirectionalConstraintReferences(
      constraints,
      snapshot,
      request.integrityMode,
    );

    collector.append(referenceValidation);

    if (!collector.valid) {
      return createValidationResult(requestId, collector, details);
    }

    details.referenceIntegrityVerified =
      referenceValidation.existingIntegrityVerified;

    details.referenceProposals = referenceValidation.proposals;

    const conflictAnalysis = analyzeDirectConstraintConflicts(
      constraints,
      snapshot,
    );

    collector.append(conflictAnalysis);

    details.conflicts = conflictAnalysis.conflicts;

    details.comparisons = conflictAnalysis.comparisons;

    details.directConflictAnalysisComplete = conflictAnalysis.analysisComplete;

    if (!collector.valid) {
      return createValidationResult(requestId, collector, details);
    }

    const graphResult = createConstraintDependencyGraph(constraints, snapshot);

    collector.append(graphResult);

    if (!collector.valid) {
      return createValidationResult(requestId, collector, details);
    }

    const componentResult = analyzeConstraintConnectedComponents(
      graphResult.graph,
    );

    collector.append(componentResult);

    if (!collector.valid) {
      return createValidationResult(requestId, collector, details);
    }

    details.graph = graphResult.graph;

    details.components = componentResult.components;

    details.graphAnalysisComplete = true;

    const result = createValidationResult(requestId, collector, details);

    const serialization = validateConstraintValidationData(result);

    if (!serialization.valid) {
      collector.append(serialization);

      return createValidationResult(requestId, collector, {
        freshnessVerified: true,

        constraintCount: details.constraintCount,

        entityCount: details.entityCount,
      });
    }

    return result;
  } catch {
    collector.add(
      CODE.INVALID_REQUEST,
      "validation",
      "Constraint validation failed safely.",
    );

    return createValidationResult(requestId, collector);
  }
}

// ============================================================
// 25. ATOMIC RESULT VERIFICATION
// ============================================================

export function validateConstraintValidationResult(
  result,
  request,
  snapshot,
  constraints,
  collectionRevision,
) {
  const serialization = validateConstraintValidationData(result);

  if (!serialization.valid) {
    return serialization;
  }

  const expected = runConstraintValidation(
    request,
    snapshot,
    constraints,
    collectionRevision,
  );

  if (!sameData(result, expected)) {
    return failure(
      CODE.INVALID_RESULT,
      "result",
      "Validation result differs from deterministic recomputation.",
    );
  }

  return createReport(createIssueCollector(), {
    resultIntegrityVerified: true,

    resultAccepted: result.valid === true,

    atomicFailureVerified:
      result.valid === false
        ? result.referenceProposals.length === 0 &&
          result.graph.nodes.length === 0 &&
          result.graph.edges.length === 0 &&
          result.components.length === 0
        : null,

    committed: false,
  });
}

// ============================================================
// 26. EXECUTION PROTECTION
// ============================================================

export function isConstraintValidationSolverEnabled() {
  return false;
}

export function isConstraintValidationExecutionEnabled() {
  return false;
}

export function getConstraintValidationExecutionStatus() {
  return freezeDeep({
    mode: CONSTRAINT_VALIDATION_MODE,

    pureValidationSupported: true,

    dependencyAnalysisSupported: true,

    directConflictAnalysisSupported: true,

    solverEnabled: false,

    executionEnabled: false,

    applicationEnabled: false,

    commandRegistrationEnabled: false,

    geometryCorrectionEnabled: false,

    activeSnappingEnabled: false,

    workerExecutionEnabled: false,

    workspaceMutationEnabled: false,

    persistenceEnabled: false,

    globalSolvabilityVerified: false,

    exactDegreesOfFreedom: null,

    overConstrained: null,

    underConstrained: null,
  });
}

function blockedOperation(operation) {
  return freezeDeep({
    operation,

    status: CONSTRAINT_VALIDATION_STATUS.BLOCKED,

    valid: false,

    executed: false,

    committed: false,

    solverEnabled: false,

    geometryModified: false,

    workspaceMutated: false,

    issues: [
      createConstraintValidationIssue(
        CODE.EXECUTION_DISABLED,
        operation,
        "Active constraint operations are disabled.",
      ),
    ],
  });
}

export function executeValidatedConstraints() {
  return blockedOperation("execute-validated-constraints");
}

export function applyConstraintReferenceProposals() {
  return blockedOperation("apply-constraint-reference-proposals");
}

export function solveValidatedConstraints() {
  return blockedOperation("solve-validated-constraints");
}

// ============================================================
// 27. COMPATIBILITY DIAGNOSTICS
// ============================================================

export function validateConstraintValidationCompatibility() {
  const collector = createIssueCollector();

  if (CONSTRAINT_CONTRACT_VERSION !== 1) {
    collector.add(
      CODE.INTEGRATION_UNVERIFIED,
      "constraintContractVersion",
      "Unsupported upstream constraint contract version.",
    );
  }

  for (const key of ["handedness", "upAxis", "lengthUnit", "angleUnit"]) {
    if (BASIC_TOOLS_COORDINATES[key] !== CONSTRAINT_COORDINATES[key]) {
      collector.add(
        CODE.INTEGRATION_UNVERIFIED,
        `coordinates.${key}`,
        "Shared coordinate contract mismatch.",
      );
    }
  }

  if (
    !Number.isFinite(LIMITS.linearTolerance) ||
    LIMITS.linearTolerance <= 0 ||
    !Number.isFinite(LIMITS.angularTolerance) ||
    LIMITS.angularTolerance <= 0
  ) {
    collector.add(
      CODE.RESOURCE_LIMIT,
      "tolerances",
      "Invalid numerical tolerance configuration.",
    );
  }

  for (const key of [
    "maximumConstraints",
    "maximumEntities",
    "maximumGraphNodes",
    "maximumGraphEdges",
    "maximumConflictComparisons",
    "maximumIssues",
    "maximumPayloadBytes",
  ]) {
    if (!Number.isSafeInteger(LIMITS[key]) || LIMITS[key] < 1) {
      collector.add(
        CODE.RESOURCE_LIMIT,
        `limits.${key}`,
        "Invalid validation resource limit.",
      );
    }
  }

  try {
    collector.append(validateConstraintTypesCompatibility(), "constraintTypes");
  } catch {
    collector.add(
      CODE.INTEGRATION_UNVERIFIED,
      "constraintTypes",
      "Upstream compatibility verification failed.",
    );
  }

  collector.append(inspectConstraintValidationRestrictions());

  return createReport(collector, {
    coordinates: CONSTRAINT_COORDINATES,

    upstreamContractVersion: CONSTRAINT_CONTRACT_VERSION,

    sketchStoreIntegrationVerified: false,

    workspaceStoreIntegrationVerified: false,

    sketchPrimitiveIntegrationVerified: false,

    snappingIntegrationVerified: false,

    solverIntegrationVerified: false,

    applicationRuntimeVerified: false,
  });
}

export function createConstraintValidationDiagnostics() {
  return freezeDeep({
    version: CONSTRAINT_VALIDATION_VERSION,

    phase: CONSTRAINT_VALIDATION_PHASE,

    mode: CONSTRAINT_VALIDATION_MODE,

    status: "integration-unverified",

    coordinates: CONSTRAINT_COORDINATES,

    limits: LIMITS,

    compatibility: validateConstraintValidationCompatibility(),

    restrictions: inspectConstraintValidationRestrictions(),

    execution: getConstraintValidationExecutionStatus(),

    supportedAnalysis: {
      canonicalCollectionValidation: true,

      revisionManifestValidation: true,

      sameRevisionContentChangeDetection: true,

      bidirectionalReferenceIntegrity: true,

      duplicateRelationshipDetection: true,

      directDimensionalConflicts: true,

      supportedGeometricContradictions: true,

      dependencyGraphConstruction: true,

      connectedComponents: true,

      deterministicResultVerification: true,
    },

    unsupportedAnalysis: {
      globalSolvability: true,

      exactDegreesOfFreedom: true,

      generalOverConstraintDetection: true,

      generalUnderConstraintDetection: true,

      constraintSolving: true,

      geometryCorrection: true,
    },

    runtimeVerified: false,

    technicalAcceptancePassed: false,
  });
}

// ============================================================
// 28. ISOLATED FIXTURE FOUNDATION
// ============================================================

function fixtureEntity(id, parameters, overrides = {}) {
  return {
    id,

    sketchId: "fixture-sketch",

    planeId: "fixture-plane",

    type: "line",

    contractVersion: 1,

    revision: 0,

    status: "defined",

    parameters,

    metadata: {
      name: id,
      description: "",
      createdAt: null,
      updatedAt: null,
      createdBy: null,
      source: "fixture",
    },

    constraintIds: [],

    construction: false,

    visible: true,

    locked: false,

    lengthUnit: "mm",

    angleUnit: "rad",

    executionEnabled: false,

    ...overrides,
  };
}

function fixtureSnapshot() {
  return {
    sketchId: "fixture-sketch",

    sketchRevision: 0,

    planeRevision: 0,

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

    coordinates: {
      ...CONSTRAINT_COORDINATES,
    },

    entities: [
      fixtureEntity("line-a", {
        start: [0, 0],
        end: [10, 0],
      }),

      fixtureEntity("line-b", {
        start: [0, 0],
        end: [0, 10],
      }),

      fixtureEntity("line-c", {
        start: [20, 20],
        end: [30, 20],
      }),
    ],
  };
}

function fixtureEntityReference(entityId) {
  return createConstraintEntityReference({
    entityId,

    expectedEntityRevision: 0,
  });
}

function fixturePointReference(entityId, role) {
  return createConstraintPointReference({
    entityId,

    role,

    expectedEntityRevision: 0,
  });
}

function fixtureConstraint(
  id,
  type,
  references,
  parameters = {},
  overrides = {},
) {
  return createConstraintDescriptor({
    id,

    type,

    sketchId: "fixture-sketch",

    planeId: "fixture-plane",

    expectedSketchRevision: 0,

    expectedPlaneRevision: 0,

    references,

    parameters,

    ...overrides,
  });
}

function fixtureHorizontal() {
  return fixtureConstraint("horizontal-a", CONSTRAINT_TYPE.HORIZONTAL, [
    fixtureEntityReference("line-a"),
  ]);
}

function fixtureParallel() {
  return fixtureConstraint("parallel-ab", CONSTRAINT_TYPE.PARALLEL, [
    fixtureEntityReference("line-a"),
    fixtureEntityReference("line-b"),
  ]);
}

function fixtureRequest(
  snapshot,
  constraints,
  intent = CONSTRAINT_VALIDATION_INTENT.PROPOSE,
) {
  return createConstraintValidationRequest({
    requestId: "fixture-request",

    intent,

    collectionRevision: 0,

    snapshot,

    constraints,
  });
}

// ============================================================
// 29. ISOLATED PURE-FUNCTION SELF-CHECKS
// ============================================================

export function runConstraintValidationSelfChecks() {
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
    "Canonical fixture snapshot accepted",
    () => validateConstraintSketchSnapshot(fixtureSnapshot()).valid,
  );

  check(
    "Empty collection accepted",
    () => validateConstraintRelationships([]).valid,
  );

  check("Immutable validation request", () => {
    const request = fixtureRequest(fixtureSnapshot(), [fixtureHorizontal()]);

    return (
      Object.isFrozen(request) &&
      Object.isFrozen(request.revisionManifest) &&
      Object.isFrozen(request.revisionManifest.entityRevisions)
    );
  });

  check(
    "Canonical request validation",
    () =>
      validateConstraintValidationRequest(
        fixtureRequest(fixtureSnapshot(), [fixtureHorizontal()]),
      ).valid,
  );

  check("Invalid request identifier rejected", () => {
    const request = fixtureRequest(fixtureSnapshot(), []);

    return !validateConstraintValidationRequest({
      ...request,

      requestId: "",
    }).valid;
  });

  check("Invalid intent rejected", () => {
    const request = fixtureRequest(fixtureSnapshot(), []);

    return !validateConstraintValidationRequest({
      ...request,

      intent: "execute",
    }).valid;
  });

  check("Enabled solver flag rejected", () => {
    const request = fixtureRequest(fixtureSnapshot(), []);

    return !validateConstraintValidationRequest({
      ...request,

      solverEnabled: true,
    }).valid;
  });

  check("Unchanged request freshness accepted", () => {
    const snapshot = fixtureSnapshot();

    const constraints = [fixtureHorizontal()];

    const request = fixtureRequest(snapshot, constraints);

    return validateConstraintRequestFreshness(request, snapshot, constraints, 0)
      .valid;
  });

  check("Stale collection revision rejected", () => {
    const snapshot = fixtureSnapshot();

    const constraints = [fixtureHorizontal()];

    return !validateConstraintRequestFreshness(
      fixtureRequest(snapshot, constraints),
      snapshot,
      constraints,
      1,
    ).valid;
  });

  check("Stale sketch revision rejected", () => {
    const snapshot = fixtureSnapshot();

    const constraints = [fixtureHorizontal()];

    const request = fixtureRequest(snapshot, constraints);

    snapshot.sketchRevision = 1;

    return !validateConstraintRequestFreshness(
      request,
      snapshot,
      constraints,
      0,
    ).valid;
  });

  check("Stale plane revision rejected", () => {
    const snapshot = fixtureSnapshot();

    const constraints = [fixtureHorizontal()];

    const request = fixtureRequest(snapshot, constraints);

    snapshot.planeRevision = 1;

    return !validateConstraintRequestFreshness(
      request,
      snapshot,
      constraints,
      0,
    ).valid;
  });

  check("Stale entity revision rejected", () => {
    const snapshot = fixtureSnapshot();

    const constraints = [fixtureHorizontal()];

    const request = fixtureRequest(snapshot, constraints);

    snapshot.entities[0].revision = 1;

    return !validateConstraintRequestFreshness(
      request,
      snapshot,
      constraints,
      0,
    ).valid;
  });

  check("Same-revision geometry change rejected", () => {
    const snapshot = fixtureSnapshot();

    const constraints = [fixtureHorizontal()];

    const request = fixtureRequest(snapshot, constraints);

    snapshot.entities[0].parameters.end = [15, 0];

    return !validateConstraintRequestFreshness(
      request,
      snapshot,
      constraints,
      0,
    ).valid;
  });

  check("Same-revision collection change rejected", () => {
    const snapshot = fixtureSnapshot();

    const constraints = [fixtureHorizontal()];

    const request = fixtureRequest(snapshot, constraints);

    return !validateConstraintRequestFreshness(request, snapshot, [], 0).valid;
  });

  check("Duplicate constraint identifiers rejected", () => {
    const constraint = fixtureHorizontal();

    return !validateConstraintRelationships([constraint, constraint]).valid;
  });

  check("Duplicate relationship rejected", () => {
    const first = fixtureHorizontal();

    const second = fixtureConstraint(
      "horizontal-b",
      CONSTRAINT_TYPE.HORIZONTAL,
      [fixtureEntityReference("line-a")],
    );

    return !validateConstraintRelationships([first, second]).valid;
  });

  check(
    "Missing back-reference rejected in existing mode",
    () =>
      !validateBidirectionalConstraintReferences(
        [fixtureHorizontal()],
        fixtureSnapshot(),
        CONSTRAINT_REFERENCE_INTEGRITY_MODE.EXISTING,
      ).valid,
  );

  check("Missing back-reference proposed without mutation", () => {
    const snapshot = fixtureSnapshot();

    const result = validateBidirectionalConstraintReferences(
      [fixtureHorizontal()],
      snapshot,
      CONSTRAINT_REFERENCE_INTEGRITY_MODE.PROPOSED,
    );

    return (
      result.valid &&
      result.proposals.length === 1 &&
      result.proposals[0].after[0] === "horizontal-a" &&
      snapshot.entities[0].constraintIds.length === 0
    );
  });

  check("Existing bidirectional references accepted", () => {
    const snapshot = fixtureSnapshot();

    snapshot.entities[0].constraintIds = ["horizontal-a"];

    return validateBidirectionalConstraintReferences(
      [fixtureHorizontal()],
      snapshot,
    ).valid;
  });

  check("Dangling back-reference rejected", () => {
    const snapshot = fixtureSnapshot();

    snapshot.entities[0].constraintIds = ["missing-constraint"];

    return !validateBidirectionalConstraintReferences([], snapshot).valid;
  });

  check("Unexpected back-reference rejected", () => {
    const snapshot = fixtureSnapshot();

    snapshot.entities[1].constraintIds = ["horizontal-a"];

    return !validateBidirectionalConstraintReferences(
      [fixtureHorizontal()],
      snapshot,
      CONSTRAINT_REFERENCE_INTEGRITY_MODE.PROPOSED,
    ).valid;
  });

  check("Archived back-reference rejected", () => {
    const snapshot = fixtureSnapshot();

    const constraint = fixtureConstraint(
      "archived-a",
      CONSTRAINT_TYPE.HORIZONTAL,
      [fixtureEntityReference("line-a")],
      {},
      {
        status: CONSTRAINT_STATUS.ARCHIVED,
      },
    );

    snapshot.entities[0].constraintIds = [constraint.id];

    return !validateBidirectionalConstraintReferences([constraint], snapshot)
      .valid;
  });

  check("Locked entity proposal rejected", () => {
    const snapshot = fixtureSnapshot();

    snapshot.entities[0].locked = true;

    return !validateBidirectionalConstraintReferences(
      [fixtureHorizontal()],
      snapshot,
      CONSTRAINT_REFERENCE_INTEGRITY_MODE.PROPOSED,
    ).valid;
  });

  check("Hidden entity proposal rejected", () => {
    const snapshot = fixtureSnapshot();

    snapshot.entities[0].visible = false;

    return !validateBidirectionalConstraintReferences(
      [fixtureHorizontal()],
      snapshot,
      CONSTRAINT_REFERENCE_INTEGRITY_MODE.PROPOSED,
    ).valid;
  });

  check("Horizontal and vertical contradiction detected", () => {
    const vertical = fixtureConstraint("vertical-a", CONSTRAINT_TYPE.VERTICAL, [
      fixtureEntityReference("line-a"),
    ]);

    const result = analyzeDirectConstraintConflicts(
      [fixtureHorizontal(), vertical],
      fixtureSnapshot(),
    );

    return !result.valid && result.conflictCount === 1;
  });

  check("Parallel and perpendicular contradiction detected", () => {
    const perpendicular = fixtureConstraint(
      "perpendicular-ab",
      CONSTRAINT_TYPE.PERPENDICULAR,
      [fixtureEntityReference("line-a"), fixtureEntityReference("line-b")],
    );

    const result = analyzeDirectConstraintConflicts(
      [fixtureParallel(), perpendicular],
      fixtureSnapshot(),
    );

    return !result.valid && result.conflictCount === 1;
  });

  check("Coincident and positive distance contradiction", () => {
    const references = [
      fixturePointReference("line-a", "start"),

      fixturePointReference("line-b", "start"),
    ];

    const coincident = fixtureConstraint(
      "coincident-ab",
      CONSTRAINT_TYPE.COINCIDENT,
      references,
    );

    const distance = fixtureConstraint(
      "distance-ab",
      CONSTRAINT_TYPE.DISTANCE,
      references,
      {
        value: 5,
        unit: "mm",
      },
    );

    return !analyzeDirectConstraintConflicts(
      [coincident, distance],
      fixtureSnapshot(),
    ).valid;
  });

  check("Parallel and right-angle contradiction", () => {
    const angle = fixtureConstraint(
      "angle-ab",
      CONSTRAINT_TYPE.ANGLE,
      [fixtureEntityReference("line-a"), fixtureEntityReference("line-b")],
      {
        value: Math.PI / 2,
        unit: "rad",
      },
    );

    return !analyzeDirectConstraintConflicts(
      [fixtureParallel(), angle],
      fixtureSnapshot(),
    ).valid;
  });

  check("Compatible parallel angle accepted", () => {
    const angle = fixtureConstraint(
      "angle-ab",
      CONSTRAINT_TYPE.ANGLE,
      [fixtureEntityReference("line-a"), fixtureEntityReference("line-b")],
      {
        value: Math.PI,
        unit: "rad",
      },
    );

    return analyzeDirectConstraintConflicts(
      [fixtureParallel(), angle],
      fixtureSnapshot(),
    ).valid;
  });

  check("Reversed directed angles validated", () => {
    const references = [
      fixtureEntityReference("line-a"),
      fixtureEntityReference("line-b"),
    ];

    const first = fixtureConstraint(
      "angle-ab",
      CONSTRAINT_TYPE.ANGLE,
      references,
      {
        value: Math.PI / 2,
        unit: "rad",
      },
    );

    const second = fixtureConstraint(
      "angle-ba",
      CONSTRAINT_TYPE.ANGLE,
      [...references].reverse(),
      {
        value: Math.PI * 1.5,
        unit: "rad",
      },
    );

    return analyzeDirectConstraintConflicts([first, second], fixtureSnapshot())
      .valid;
  });

  check("Incompatible reversed angles rejected", () => {
    const references = [
      fixtureEntityReference("line-a"),
      fixtureEntityReference("line-b"),
    ];

    const first = fixtureConstraint(
      "angle-ab",
      CONSTRAINT_TYPE.ANGLE,
      references,
      {
        value: Math.PI / 2,
        unit: "rad",
      },
    );

    const second = fixtureConstraint(
      "angle-ba",
      CONSTRAINT_TYPE.ANGLE,
      [...references].reverse(),
      {
        value: Math.PI / 2,
        unit: "rad",
      },
    );

    return !analyzeDirectConstraintConflicts([first, second], fixtureSnapshot())
      .valid;
  });

  check("Fixed point distance contradiction detected", () => {
    const firstReference = fixturePointReference("line-a", "start");

    const secondReference = fixturePointReference("line-a", "end");

    const first = fixtureConstraint(
      "fixed-start",
      CONSTRAINT_TYPE.FIXED,
      [firstReference],
      {
        position: [0, 0],
        unit: "mm",
      },
    );

    const second = fixtureConstraint(
      "fixed-end",
      CONSTRAINT_TYPE.FIXED,
      [secondReference],
      {
        position: [10, 0],
        unit: "mm",
      },
    );

    const distance = fixtureConstraint(
      "distance-a",
      CONSTRAINT_TYPE.DISTANCE,
      [firstReference, secondReference],
      {
        value: 20,
        unit: "mm",
      },
    );

    return !analyzeDirectConstraintConflicts(
      [first, second, distance],
      fixtureSnapshot(),
    ).valid;
  });

  check("Dependency graph construction", () => {
    const result = createConstraintDependencyGraph(
      [fixtureParallel()],
      fixtureSnapshot(),
    );

    return (
      result.valid &&
      result.graph.nodeCount === 4 &&
      result.graph.edgeCount === 2
    );
  });

  check("Graph compatibility verification", () => {
    const snapshot = fixtureSnapshot();

    const constraints = [fixtureParallel()];

    const result = createConstraintDependencyGraph(constraints, snapshot);

    return (
      result.valid &&
      validateConstraintGraphCompatibility(result.graph, constraints, snapshot)
        .valid
    );
  });

  check("Dangling graph edge rejected", () => {
    const result = createConstraintDependencyGraph(
      [fixtureParallel()],
      fixtureSnapshot(),
    );

    const graph = cloneData(result.graph);

    graph.edges[0].target = "entity:missing";

    return !validateConstraintDependencyGraph(graph).valid;
  });

  check("Duplicate graph edge rejected", () => {
    const result = createConstraintDependencyGraph(
      [fixtureParallel()],
      fixtureSnapshot(),
    );

    const graph = cloneData(result.graph);

    graph.edges.push(cloneData(graph.edges[0]));

    graph.edgeCount += 1;

    return !validateConstraintDependencyGraph(graph).valid;
  });

  check("Connected component analysis", () => {
    const graph = createConstraintDependencyGraph(
      [fixtureParallel()],
      fixtureSnapshot(),
    ).graph;

    const result = analyzeConstraintConnectedComponents(graph);

    return (
      result.valid &&
      result.componentCount === 2 &&
      result.components.some(
        (component) =>
          component.entityCount === 2 && component.constraintCount === 1,
      )
    );
  });

  check("Isolated entity preserved in graph", () => {
    const graph = createConstraintDependencyGraph(
      [fixtureParallel()],
      fixtureSnapshot(),
    ).graph;

    const result = analyzeConstraintConnectedComponents(graph);

    return result.components.some(
      (component) =>
        component.isolated && component.entityIds.includes("line-c"),
    );
  });

  check("Graph cycle is not a solver conclusion", () => {
    const angle = fixtureConstraint(
      "angle-ab",
      CONSTRAINT_TYPE.ANGLE,
      [fixtureEntityReference("line-a"), fixtureEntityReference("line-b")],
      {
        value: 0,
        unit: "rad",
      },
    );

    const graph = createConstraintDependencyGraph(
      [fixtureParallel(), angle],
      fixtureSnapshot(),
    ).graph;

    const result = analyzeConstraintConnectedComponents(graph);

    return result.components.some(
      (component) =>
        component.hasGraphCycle &&
        component.exactDegreesOfFreedom === null &&
        component.overConstrained === null,
    );
  });

  check(
    "Graph node budget enforced",
    () =>
      !validateConstraintAnalysisBudget({
        graphNodes: LIMITS.maximumGraphNodes + 1,
      }).valid,
  );

  check(
    "Comparison budget enforced",
    () =>
      !validateConstraintAnalysisBudget({
        comparisons: LIMITS.maximumConflictComparisons + 1,
      }).valid,
  );

  check("Cyclic payload rejected", () => {
    const value = {};

    value.self = value;

    return !validateConstraintValidationData(value).valid;
  });

  check(
    "Function payload rejected",
    () =>
      !validateConstraintValidationData({
        callback: () => true,
      }).valid,
  );

  check("Central validation pipeline", () => {
    const snapshot = fixtureSnapshot();

    const constraints = [fixtureHorizontal()];

    const request = fixtureRequest(snapshot, constraints);

    const result = runConstraintValidation(request, snapshot, constraints, 0);

    return (
      result.valid &&
      result.graphAnalysisComplete &&
      result.referenceProposals.length === 1 &&
      result.committed === false
    );
  });

  check("Central pipeline preserves source data", () => {
    const snapshot = fixtureSnapshot();

    const constraints = [fixtureHorizontal()];

    const before = canonicalString(snapshot);

    runConstraintValidation(
      fixtureRequest(snapshot, constraints),
      snapshot,
      constraints,
      0,
    );

    return canonicalString(snapshot) === before && !Object.isFrozen(snapshot);
  });

  check("Atomic failure removes all proposals", () => {
    const snapshot = fixtureSnapshot();

    const vertical = fixtureConstraint("vertical-a", CONSTRAINT_TYPE.VERTICAL, [
      fixtureEntityReference("line-a"),
    ]);

    const constraints = [fixtureHorizontal(), vertical];

    const result = runConstraintValidation(
      fixtureRequest(snapshot, constraints),
      snapshot,
      constraints,
      0,
    );

    return (
      !result.valid &&
      result.referenceProposals.length === 0 &&
      result.graph.nodes.length === 0 &&
      result.components.length === 0
    );
  });

  check("Deterministic result recomputation", () => {
    const snapshot = fixtureSnapshot();

    const constraints = [fixtureHorizontal()];

    const request = fixtureRequest(snapshot, constraints);

    const first = runConstraintValidation(request, snapshot, constraints, 0);

    const second = runConstraintValidation(request, snapshot, constraints, 0);

    return sameData(first, second);
  });

  check("Canonical result integrity accepted", () => {
    const snapshot = fixtureSnapshot();

    const constraints = [fixtureHorizontal()];

    const request = fixtureRequest(snapshot, constraints);

    const result = runConstraintValidation(request, snapshot, constraints, 0);

    return validateConstraintValidationResult(
      result,
      request,
      snapshot,
      constraints,
      0,
    ).valid;
  });

  check("Tampered validation result rejected", () => {
    const snapshot = fixtureSnapshot();

    const constraints = [fixtureHorizontal()];

    const request = fixtureRequest(snapshot, constraints);

    const result = runConstraintValidation(request, snapshot, constraints, 0);

    return !validateConstraintValidationResult(
      {
        ...result,

        committed: true,
      },
      request,
      snapshot,
      constraints,
      0,
    ).valid;
  });

  check(
    "Constraint execution blocked",
    () =>
      executeValidatedConstraints().status ===
      CONSTRAINT_VALIDATION_STATUS.BLOCKED,
  );

  check(
    "Reference proposal application blocked",
    () =>
      applyConstraintReferenceProposals().status ===
      CONSTRAINT_VALIDATION_STATUS.BLOCKED,
  );

  check(
    "Constraint solving blocked",
    () =>
      solveValidatedConstraints().status ===
      CONSTRAINT_VALIDATION_STATUS.BLOCKED,
  );

  check(
    "Restricted capabilities disabled",
    () => inspectConstraintValidationRestrictions().valid,
  );

  check(
    "Upstream compatibility validation",
    () => validateConstraintValidationCompatibility().valid,
  );

  const passed = checks.filter((entry) => entry.passed).length;

  const failed = checks.length - passed;

  return freezeDeep({
    version: CONSTRAINT_VALIDATION_VERSION,

    phase: CONSTRAINT_VALIDATION_PHASE,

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

    runtimeVerified: false,

    technicalAcceptancePassed: false,

    solverEnabled: false,

    executionEnabled: false,
  });
}

// ============================================================
// 30. REPORT HELPERS
// ============================================================

export function getConstraintValidationFailedChecks(selfCheckReport) {
  return immutableData(
    (selfCheckReport?.checks ?? []).filter((entry) => entry.passed === false),
  );
}

export function serializeConstraintValidationReport(validationReport) {
  return JSON.stringify(validationReport, null, 2);
}

export function printConstraintValidationReport(
  validationReport = runConstraintValidationSelfChecks(),
) {
  console.table(validationReport.checks ?? []);

  console.log(validationReport.summary ?? validationReport);

  return validationReport;
}

// ============================================================
// 31. DEFAULT SERVICE EXPORT
// ============================================================

const constraintValidationService = Object.freeze({
  version: CONSTRAINT_VALIDATION_VERSION,

  phase: CONSTRAINT_VALIDATION_PHASE,

  contractVersion: CONSTRAINT_VALIDATION_CONTRACT_VERSION,

  mode: CONSTRAINT_VALIDATION_MODE,

  limits: LIMITS,

  statuses: CONSTRAINT_VALIDATION_STATUS,

  intents: CONSTRAINT_VALIDATION_INTENT,

  codes: CODE,

  validateData: validateConstraintValidationData,

  validateBudget: validateConstraintAnalysisBudget,

  createSnapshotIdentity: createConstraintSnapshotIdentity,

  createCollectionIdentity: createConstraintCollectionIdentity,

  createRevisionManifest: createConstraintRevisionManifest,

  createRequest: createConstraintValidationRequest,

  tryCreateRequest: tryCreateConstraintValidationRequest,

  validateRequest: validateConstraintValidationRequest,

  validateFreshness: validateConstraintRequestFreshness,

  validateReferences: validateBidirectionalConstraintReferences,

  validateRelationships: validateConstraintRelationships,

  analyzePair: analyzeDirectConstraintPair,

  analyzeConflicts: analyzeDirectConstraintConflicts,

  createDependencyGraph: createConstraintDependencyGraph,

  validateDependencyGraph: validateConstraintDependencyGraph,

  validateGraphCompatibility: validateConstraintGraphCompatibility,

  analyzeConnectedComponents: analyzeConstraintConnectedComponents,

  validate: runConstraintValidation,

  validateResult: validateConstraintValidationResult,

  inspectRestrictions: inspectConstraintValidationRestrictions,

  validateCompatibility: validateConstraintValidationCompatibility,

  getExecutionStatus: getConstraintValidationExecutionStatus,

  isSolverEnabled: isConstraintValidationSolverEnabled,

  isExecutionEnabled: isConstraintValidationExecutionEnabled,

  execute: executeValidatedConstraints,

  applyReferenceProposals: applyConstraintReferenceProposals,

  solve: solveValidatedConstraints,

  diagnostics: createConstraintValidationDiagnostics,

  selfChecks: runConstraintValidationSelfChecks,

  getFailedChecks: getConstraintValidationFailedChecks,

  serializeReport: serializeConstraintValidationReport,

  printReport: printConstraintValidationReport,
});

export default constraintValidationService;

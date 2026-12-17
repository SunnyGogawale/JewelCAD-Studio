import {
  BASIC_TOOLS_COORDINATES,
  BASIC_TOOLS_OBJECT_CONFIG,
  BASIC_TOOLS_COMMAND_CONFIG,
  BASIC_TOOLS_FEATURES,
  BASIC_TOOLS_RESTRICTED_CAPABILITIES,
} from "../../config/basicToolsConfig.js";

import { BASIC_COMMAND_ID as COMMAND_ID } from "../../constants/basicToolsConstants.js";

import {
  isBasicPlainObject as isPlainObject,
  validateBasicSerializablePayload,
} from "../../utils/basicToolsUtils.js";

import {
  isDuplicateIdentifier,
  isDuplicateRevision,
} from "./duplicateCommand.js";

function validateSerializablePayload(
  value,
  { maximumBytes, maximumDepth, maximumNodes } = {},
) {
  return validateBasicSerializablePayload(value, {
    ...(maximumBytes === undefined
      ? {}
      : { maximumPayloadBytes: maximumBytes }),
    ...(maximumDepth === undefined
      ? {}
      : { maximumTraversalDepth: maximumDepth }),
    ...(maximumNodes === undefined
      ? {}
      : { maximumTraversalNodes: maximumNodes }),
  });
}

/* =========================================================
 * 1. MODULE METADATA
 * ======================================================= */

export const DELETE_COMMAND_VERSION = "1.0.0";

export const DELETE_COMMAND_PHASE = "5.4.6";

export const DELETE_COMMAND_CONTRACT_VERSION = 1;

export const DELETE_COMMAND_ID = COMMAND_ID.DELETE;

export const DELETE_COMMAND_MODE = "preview-only";

export const DELETE_COMMAND_EXECUTION_ENABLED = false;

export const DELETE_COMMAND_COMMIT_ENABLED = false;

export const DELETE_COMMAND_CASCADE_ENABLED = false;

export const DELETE_COMMAND_GEOMETRY_DISPOSAL_ENABLED = false;

export const DELETE_PROPOSAL_STATUS = Object.freeze({
  READY: "ready",
  INVALID: "invalid",
  BLOCKED: "blocked",
});

export const DELETE_REFERENCE_TYPE = Object.freeze({
  OBJECT: "object",
  SKETCH: "sketch",
  CONSTRAINT: "constraint",
  DIMENSION: "dimension",
  FEATURE: "feature",
  ARRAY: "array",
  EXTERNAL: "external",
});

export const DELETE_VALIDATION_CODE = Object.freeze({
  INVALID_INPUT: "invalid-input",
  INVALID_IDENTIFIER: "invalid-identifier",
  INVALID_REVISION: "invalid-revision",
  INVALID_SELECTION: "invalid-selection",
  INVALID_OBJECT: "invalid-object",
  INVALID_REFERENCE: "invalid-reference",
  INVALID_CONFIRMATION: "invalid-confirmation",
  CONFIRMATION_REQUIRED: "confirmation-required",
  CONFIRMATION_MISMATCH: "confirmation-mismatch",
  DUPLICATE_IDENTIFIER: "duplicate-identifier",
  DUPLICATE_REFERENCE: "duplicate-reference",
  OBJECT_NOT_FOUND: "object-not-found",
  LOCKED_OBJECT: "locked-object",
  HIDDEN_OBJECT: "hidden-object",
  PROTECTED_OBJECT: "protected-object",
  PARENT_NOT_FOUND: "parent-not-found",
  INVALID_HIERARCHY: "invalid-hierarchy",
  HIERARCHY_CYCLE: "hierarchy-cycle",
  CHILD_OBJECT_EXISTS: "child-object-exists",
  DEPENDENT_OBJECT_EXISTS: "dependent-object-exists",
  EXTERNAL_REFERENCE_EXISTS: "external-reference-exists",
  REFERENCE_CLEANUP_REQUIRED: "reference-cleanup-required",
  REFERENCE_INVENTORY_INCOMPLETE: "reference-inventory-incomplete",
  CASCADE_UNSUPPORTED: "cascade-unsupported",
  STALE_REVISION: "stale-revision",
  STALE_SNAPSHOT: "stale-snapshot",
  RESOURCE_LIMIT_EXCEEDED: "resource-limit-exceeded",
  NON_SERIALIZABLE_PAYLOAD: "non-serializable-payload",
  INVALID_PROPOSAL: "invalid-proposal",
  INCOMPATIBLE_CONTRACT: "incompatible-contract",
  EXECUTION_DISABLED: "execution-disabled",
  COMMIT_DISABLED: "commit-disabled",
  GEOMETRY_DISPOSAL_DISABLED: "geometry-disposal-disabled",
});

/* =========================================================
 * 2. CENTRALIZED RESOURCE LIMITS
 * ======================================================= */

export const DELETE_COMMAND_LIMITS = Object.freeze({
  maximumWorkspaceObjects: BASIC_TOOLS_OBJECT_CONFIG.maximumObjects,

  maximumSelectionSize: BASIC_TOOLS_OBJECT_CONFIG.maximumSelectionSize,

  maximumAffectedObjects: BASIC_TOOLS_COMMAND_CONFIG.maximumAffectedObjects,

  maximumNameLength: BASIC_TOOLS_OBJECT_CONFIG.maxObjectNameLength,

  maximumPayloadBytes: BASIC_TOOLS_COMMAND_CONFIG.maximumPayloadBytes,

  maximumPayloadDepth: BASIC_TOOLS_COMMAND_CONFIG.maximumPayloadDepth,

  maximumPayloadNodes: BASIC_TOOLS_COMMAND_CONFIG.maximumPayloadNodes,

  maximumReferences: 20000,

  maximumDependenciesPerObject: 256,

  maximumIssues: 250,
});

export const DELETE_COMMAND_DEFAULTS = Object.freeze({
  requireConfirmation: true,

  allowLockedObjects: false,

  allowHiddenObjects: false,

  allowProtectedObjects: false,

  allowCascade: false,

  allowImplicitDependencyRemoval: false,

  removeStaleSelection: true,

  clearDeletedActiveObject: true,

  automaticallySelectReplacement: false,

  preserveRetainedObjects: true,

  recordHistory: false,

  disposeGeometry: false,

  commitAutomatically: false,
});

/* =========================================================
 * 3. DETACHED CONTRACT DEFINITIONS
 *
 * These are proposal adapter contracts.
 * They are not confirmed Zustand state contracts.
 * ======================================================= */

const OBJECT_KEYS = Object.freeze([
  "id",
  "name",
  "revision",
  "visible",
  "locked",
  "protected",
  "parentId",
  "dependencyIds",
  "descriptor",
]);

const REFERENCE_KEYS = Object.freeze([
  "id",
  "ownerType",
  "ownerId",
  "targetObjectId",
]);

const SNAPSHOT_KEYS = Object.freeze([
  "workspaceId",
  "revision",
  "handedness",
  "upAxis",
  "lengthUnit",
  "angleUnit",
  "objects",
  "references",
  "referenceInventoryComplete",
  "selectedIds",
  "activeId",
]);

const DESCRIPTOR_KEYS = Object.freeze([
  "id",
  "type",
  "contractVersion",
  "mode",
  "objectIds",
  "cascade",
  "requireConfirmation",
  "executionEnabled",
  "commitEnabled",
]);

const CONFIRMATION_KEYS = Object.freeze([
  "commandId",
  "workspaceId",
  "workspaceRevision",
  "objectIds",
  "objectRevisions",
  "confirmed",
  "intent",
  "cascade",
  "baseline",
]);

const REQUEST_KEYS = Object.freeze([
  "requestId",
  "descriptor",
  "confirmation",
  "workspaceId",
  "expectedWorkspaceRevision",
  "expectedObjectRevisions",
  "baseline",
  "contractVersion",
  "mode",
  "executionEnabled",
  "commitEnabled",
]);

const REFERENCE_TYPES = Object.freeze(Object.values(DELETE_REFERENCE_TYPE));

/* =========================================================
 * 4. IMMUTABILITY AND DATA UTILITIES
 * ======================================================= */

function freezeDeep(value) {
  if (value === null || typeof value !== "object") {
    return value;
  }

  for (const child of Object.values(value)) {
    freezeDeep(child);
  }

  return Object.freeze(value);
}

function cloneData(value) {
  return JSON.parse(JSON.stringify(value));
}

function immutableCopy(value) {
  return freezeDeep(cloneData(value));
}

function hasOwn(object, key) {
  return Object.prototype.hasOwnProperty.call(object, key);
}

function hasExactKeys(object, keys) {
  return (
    isPlainObject(object) &&
    Object.keys(object).length === keys.length &&
    keys.every((key) => hasOwn(object, key))
  );
}

function hasOnlyKeys(object, keys) {
  return (
    isPlainObject(object) &&
    Object.keys(object).every((key) => keys.includes(key))
  );
}

function canonicalize(value) {
  if (Array.isArray(value)) {
    return value.map(canonicalize);
  }

  if (isPlainObject(value)) {
    return Object.fromEntries(
      Object.keys(value)
        .sort()
        .map((key) => [key, canonicalize(value[key])]),
    );
  }

  return value;
}

function equalData(first, second) {
  return (
    JSON.stringify(canonicalize(first)) === JSON.stringify(canonicalize(second))
  );
}

function compareIdentifiers(first, second) {
  return first < second ? -1 : first > second ? 1 : 0;
}

function sameIdentifierSet(first, second) {
  return (
    first.length === second.length &&
    equalData(
      [...first].sort(compareIdentifiers),
      [...second].sort(compareIdentifiers),
    )
  );
}

function hasDeleteNameControlCharacters(value) {
  for (const character of value) {
    const codePoint = character.codePointAt(0);

    if (codePoint <= 0x1f || codePoint === 0x7f) {
      return true;
    }
  }

  return false;
}

/* =========================================================
 * 5. VALIDATION REPORTS
 * ======================================================= */

export function createDeleteIssue(code, path, message) {
  return Object.freeze({
    code,
    path,
    message,
    severity: "error",
  });
}

function validationResult(issues = [], details = {}) {
  return freezeDeep({
    ...details,

    valid: issues.length === 0,

    complete: issues.length <= DELETE_COMMAND_LIMITS.maximumIssues,

    issueCount: issues.length,

    issues: issues.slice(0, DELETE_COMMAND_LIMITS.maximumIssues),

    executionEnabled: false,

    commitEnabled: false,

    workspaceMutated: false,

    geometryDisposed: false,
  });
}

function invalid(code, path, message) {
  return validationResult([createDeleteIssue(code, path, message)]);
}

export class DeleteCommandError extends Error {
  constructor(message, report) {
    super(message);

    this.name = "DeleteCommandError";

    this.report = report;

    this.issues = report?.issues ?? [];
  }
}

function fail(code, path, message) {
  throw new DeleteCommandError(message, invalid(code, path, message));
}

function assertValid(report, message) {
  if (report?.valid !== true || report?.complete === false) {
    throw new DeleteCommandError(message, report);
  }
}

function errorIssues(error, path) {
  if (Array.isArray(error?.issues) && error.issues.length > 0) {
    return error.issues;
  }

  return [
    createDeleteIssue(
      DELETE_VALIDATION_CODE.INVALID_INPUT,
      path,
      error?.message ?? "Unknown deletion error.",
    ),
  ];
}

function safeFactory(factory, input, path) {
  try {
    return freezeDeep({
      ok: true,
      value: factory(input),
      issues: [],
      executionEnabled: false,
      commitEnabled: false,
    });
  } catch (error) {
    return freezeDeep({
      ok: false,
      value: null,
      issues: errorIssues(error, path),
      executionEnabled: false,
      commitEnabled: false,
    });
  }
}

/* =========================================================
 * 6. SERIALIZABLE DATA VALIDATION
 *
 * Upstream serialization validation is reused.
 * Local byte verification is applied independently.
 * ======================================================= */

export function validateDeleteSerializableData(value) {
  try {
    const report = validateSerializablePayload(value, {
      maximumDepth: DELETE_COMMAND_LIMITS.maximumPayloadDepth,

      maximumNodes: DELETE_COMMAND_LIMITS.maximumPayloadNodes,

      maximumBytes: DELETE_COMMAND_LIMITS.maximumPayloadBytes,
    });

    if (report?.valid !== true || report?.complete === false) {
      return invalid(
        DELETE_VALIDATION_CODE.NON_SERIALIZABLE_PAYLOAD,
        "payload",
        "Payload is invalid or exceeds serialization limits.",
      );
    }

    const serialized = JSON.stringify(value);

    if (typeof serialized !== "string") {
      return invalid(
        DELETE_VALIDATION_CODE.NON_SERIALIZABLE_PAYLOAD,
        "payload",
        "Payload cannot be serialized.",
      );
    }

    const byteLength = new TextEncoder().encode(serialized).byteLength;

    if (byteLength > DELETE_COMMAND_LIMITS.maximumPayloadBytes) {
      return invalid(
        DELETE_VALIDATION_CODE.RESOURCE_LIMIT_EXCEEDED,
        "payload",
        "Serialized payload exceeds the byte limit.",
      );
    }

    return validationResult([], {
      byteLength,
    });
  } catch (error) {
    return invalid(
      DELETE_VALIDATION_CODE.NON_SERIALIZABLE_PAYLOAD,
      "payload",
      error?.message ?? "Serialization validation failed.",
    );
  }
}

/* =========================================================
 * 7. IDENTIFIER AND REVISION VALIDATION
 * ======================================================= */

export function isDeleteIdentifier(value) {
  return isDuplicateIdentifier(value);
}

export function isDeleteRevision(value) {
  return isDuplicateRevision(value);
}

export function validateDeleteIdentifier(value, path = "id") {
  return isDeleteIdentifier(value)
    ? validationResult()
    : invalid(
        DELETE_VALIDATION_CODE.INVALID_IDENTIFIER,
        path,
        "Invalid identifier.",
      );
}

export function validateDeleteRevision(value, path = "revision") {
  return isDeleteRevision(value)
    ? validationResult()
    : invalid(
        DELETE_VALIDATION_CODE.INVALID_REVISION,
        path,
        "Invalid revision.",
      );
}

function validateIdentifierList(
  values,
  {
    path = "ids",
    minimum = 0,
    maximum = DELETE_COMMAND_LIMITS.maximumSelectionSize,
  } = {},
) {
  const serializable = validateDeleteSerializableData(values);

  if (!serializable.valid) {
    return serializable;
  }

  if (
    !Array.isArray(values) ||
    values.length < minimum ||
    values.length > maximum
  ) {
    return invalid(
      DELETE_VALIDATION_CODE.RESOURCE_LIMIT_EXCEEDED,
      path,
      "Identifier collection exceeds permitted limits.",
    );
  }

  const visited = new Set();
  const issues = [];

  for (let index = 0; index < values.length; index += 1) {
    const id = values[index];

    if (!isDeleteIdentifier(id)) {
      issues.push(
        createDeleteIssue(
          DELETE_VALIDATION_CODE.INVALID_IDENTIFIER,
          `${path}.${index}`,
          "Invalid identifier.",
        ),
      );
    } else if (visited.has(id)) {
      issues.push(
        createDeleteIssue(
          DELETE_VALIDATION_CODE.DUPLICATE_IDENTIFIER,
          `${path}.${index}`,
          "Duplicate identifier.",
        ),
      );
    }

    visited.add(id);

    if (issues.length > DELETE_COMMAND_LIMITS.maximumIssues) {
      break;
    }
  }

  return validationResult(issues);
}

/* =========================================================
 * 8. SELECTION VALIDATION
 * ======================================================= */

export function validateDeleteSelection(objectIds) {
  return validateIdentifierList(objectIds, {
    path: "objectIds",

    minimum: 1,

    maximum: Math.min(
      DELETE_COMMAND_LIMITS.maximumSelectionSize,
      DELETE_COMMAND_LIMITS.maximumAffectedObjects,
    ),
  });
}

/* =========================================================
 * 9. AFFECTED OBJECT BUDGET
 * ======================================================= */

export function validateDeleteAffectedObjectBudget({
  selectedObjectCount,
  existingObjectCount,
} = {}) {
  const issues = [];

  if (
    !Number.isSafeInteger(selectedObjectCount) ||
    selectedObjectCount < 1 ||
    selectedObjectCount > DELETE_COMMAND_LIMITS.maximumSelectionSize ||
    selectedObjectCount > DELETE_COMMAND_LIMITS.maximumAffectedObjects
  ) {
    issues.push(
      createDeleteIssue(
        DELETE_VALIDATION_CODE.RESOURCE_LIMIT_EXCEEDED,
        "selectedObjectCount",
        "Affected object count exceeds permitted limits.",
      ),
    );
  }

  if (
    !Number.isSafeInteger(existingObjectCount) ||
    existingObjectCount < 0 ||
    existingObjectCount > DELETE_COMMAND_LIMITS.maximumWorkspaceObjects ||
    selectedObjectCount > existingObjectCount
  ) {
    issues.push(
      createDeleteIssue(
        DELETE_VALIDATION_CODE.RESOURCE_LIMIT_EXCEEDED,
        "existingObjectCount",
        "Invalid workspace object count.",
      ),
    );
  }

  if (issues.length > 0) {
    return validationResult(issues);
  }

  return validationResult([], {
    selectedObjectCount,

    existingObjectCount,

    affectedObjectCount: selectedObjectCount,

    projectedObjectCount: existingObjectCount - selectedObjectCount,
  });
}

/* =========================================================
 * 10. DETACHED SOURCE OBJECT VALIDATION
 *
 * descriptor contains only adapter-approved,
 * serializable object metadata.
 *
 * No native geometry, materials, textures or
 * native CAD handles are accepted.
 * ======================================================= */

export function validateDeleteSourceObject(object) {
  const serializable = validateDeleteSerializableData(object);

  if (!serializable.valid) {
    return serializable;
  }

  if (!hasExactKeys(object, OBJECT_KEYS)) {
    return invalid(
      DELETE_VALIDATION_CODE.INVALID_OBJECT,
      "object",
      "Object does not match the detached deletion contract.",
    );
  }

  const issues = [];

  issues.push(
    ...validateDeleteIdentifier(object.id, "object.id").issues,

    ...validateDeleteRevision(object.revision, "object.revision").issues,
  );

  if (
    typeof object.name !== "string" ||
    object.name.trim().length === 0 ||
    object.name.length > DELETE_COMMAND_LIMITS.maximumNameLength ||
    hasDeleteNameControlCharacters(object.name)
  ) {
    issues.push(
      createDeleteIssue(
        DELETE_VALIDATION_CODE.INVALID_OBJECT,
        "object.name",
        "Invalid object name.",
      ),
    );
  }

  for (const flag of ["visible", "locked", "protected"]) {
    if (typeof object[flag] !== "boolean") {
      issues.push(
        createDeleteIssue(
          DELETE_VALIDATION_CODE.INVALID_OBJECT,
          `object.${flag}`,
          "Explicit boolean protection flag required.",
        ),
      );
    }
  }

  if (object.parentId !== null && !isDeleteIdentifier(object.parentId)) {
    issues.push(
      createDeleteIssue(
        DELETE_VALIDATION_CODE.INVALID_IDENTIFIER,
        "object.parentId",
        "Invalid parent identifier.",
      ),
    );
  }

  if (object.parentId === object.id) {
    issues.push(
      createDeleteIssue(
        DELETE_VALIDATION_CODE.INVALID_HIERARCHY,
        "object.parentId",
        "An object cannot be its own parent.",
      ),
    );
  }

  const dependencies = validateIdentifierList(object.dependencyIds, {
    path: "object.dependencyIds",

    maximum: DELETE_COMMAND_LIMITS.maximumDependenciesPerObject,
  });

  issues.push(...dependencies.issues);

  if (dependencies.valid && object.dependencyIds.includes(object.id)) {
    issues.push(
      createDeleteIssue(
        DELETE_VALIDATION_CODE.INVALID_REFERENCE,
        "object.dependencyIds",
        "Self-dependencies are unsupported.",
      ),
    );
  }

  /*
   * Keep the descriptor intentionally narrow.
   * Unknown metadata requires an explicit adapter update.
   */

  if (
    !hasExactKeys(object.descriptor, ["kind", "geometryReference"]) ||
    typeof object.descriptor.kind !== "string" ||
    object.descriptor.kind.trim().length === 0 ||
    object.descriptor.kind.length > 128 ||
    (object.descriptor.geometryReference !== null &&
      !isDeleteIdentifier(object.descriptor.geometryReference))
  ) {
    issues.push(
      createDeleteIssue(
        DELETE_VALIDATION_CODE.INVALID_OBJECT,
        "object.descriptor",
        "Expected a detached metadata descriptor.",
      ),
    );
  }

  return validationResult(issues);
}

/* =========================================================
 * 11. SOURCE OBJECT FACTORY
 * ======================================================= */

export function createDeleteSourceObject(input) {
  assertValid(
    validateDeleteSourceObject(input),
    "Invalid deletion source object.",
  );

  return immutableCopy(input);
}

export function tryCreateDeleteSourceObject(input) {
  return safeFactory(createDeleteSourceObject, input, "object");
}

/* =========================================================
 * 12. OBJECT ELIGIBILITY
 * ======================================================= */

export function validateDeleteObjectEligibility(object) {
  const report = validateDeleteSourceObject(object);

  if (!report.valid) {
    return report;
  }

  const issues = [];

  if (object.locked) {
    issues.push(
      createDeleteIssue(
        DELETE_VALIDATION_CODE.LOCKED_OBJECT,
        object.id,
        "Locked objects cannot be deleted.",
      ),
    );
  }

  if (!object.visible) {
    issues.push(
      createDeleteIssue(
        DELETE_VALIDATION_CODE.HIDDEN_OBJECT,
        object.id,
        "Hidden objects cannot be deleted.",
      ),
    );
  }

  if (object.protected) {
    issues.push(
      createDeleteIssue(
        DELETE_VALIDATION_CODE.PROTECTED_OBJECT,
        object.id,
        "Protected objects cannot be deleted.",
      ),
    );
  }

  return validationResult(issues);
}

/* =========================================================
 * 13. REFERENCE VALIDATION
 *
 * ownerType describes the entity that holds
 * a reference to targetObjectId.
 * ======================================================= */

export function validateDeleteReference(reference) {
  const serializable = validateDeleteSerializableData(reference);

  if (!serializable.valid) {
    return serializable;
  }

  if (!hasExactKeys(reference, REFERENCE_KEYS)) {
    return invalid(
      DELETE_VALIDATION_CODE.INVALID_REFERENCE,
      "reference",
      "Invalid reference descriptor.",
    );
  }

  const issues = [];

  for (const field of ["id", "ownerId", "targetObjectId"]) {
    issues.push(
      ...validateDeleteIdentifier(reference[field], `reference.${field}`)
        .issues,
    );
  }

  if (!REFERENCE_TYPES.includes(reference.ownerType)) {
    issues.push(
      createDeleteIssue(
        DELETE_VALIDATION_CODE.INVALID_REFERENCE,
        "reference.ownerType",
        "Unsupported reference owner type.",
      ),
    );
  }

  if (
    reference.ownerType === DELETE_REFERENCE_TYPE.OBJECT &&
    reference.ownerId === reference.targetObjectId
  ) {
    issues.push(
      createDeleteIssue(
        DELETE_VALIDATION_CODE.INVALID_REFERENCE,
        "reference",
        "Self-references are unsupported.",
      ),
    );
  }

  return validationResult(issues);
}

export function createDeleteReference(input) {
  assertValid(validateDeleteReference(input), "Invalid deletion reference.");

  return immutableCopy(input);
}

/* =========================================================
 * 14. INTERNAL OBJECT INDEX
 * ======================================================= */

function createObjectMap(objects) {
  return new Map(objects.map((object) => [object.id, object]));
}

/* =========================================================
 * 15. PARENT-CHILD RELATIONSHIP VALIDATION
 *
 * Iterative traversal avoids recursive stack overflow.
 * Every parent chain must terminate at a root.
 * ======================================================= */

function validateHierarchy(objects, objectMap) {
  const issues = [];

  for (const object of objects) {
    if (object.parentId !== null && !objectMap.has(object.parentId)) {
      issues.push(
        createDeleteIssue(
          DELETE_VALIDATION_CODE.PARENT_NOT_FOUND,
          `${object.id}.parentId`,
          "Parent object does not exist.",
        ),
      );
    }
  }

  if (issues.length > 0) {
    return validationResult(issues);
  }

  const completed = new Set();

  for (const object of objects) {
    if (completed.has(object.id)) {
      continue;
    }

    const chain = new Set();

    let currentId = object.id;

    while (currentId !== null && !completed.has(currentId)) {
      if (chain.has(currentId)) {
        return invalid(
          DELETE_VALIDATION_CODE.HIERARCHY_CYCLE,
          currentId,
          "Parent-child hierarchy contains a cycle.",
        );
      }

      chain.add(currentId);

      currentId = objectMap.get(currentId).parentId;
    }

    for (const id of chain) {
      completed.add(id);
    }
  }

  return validationResult();
}

/* =========================================================
 * 16. DEPENDENCY GRAPH VALIDATION
 *
 * Dependencies must reference existing objects.
 *
 * Cyclic dependencies are rejected because their
 * deletion semantics are not supported.
 * ======================================================= */

function validateDependencyGraph(objects, objectMap) {
  const issues = [];

  const incoming = new Map();

  const outgoing = new Map();

  for (const object of objects) {
    incoming.set(object.id, 0);

    outgoing.set(object.id, []);
  }

  for (const object of objects) {
    for (const dependencyId of object.dependencyIds) {
      if (!objectMap.has(dependencyId)) {
        issues.push(
          createDeleteIssue(
            DELETE_VALIDATION_CODE.INVALID_REFERENCE,
            `${object.id}.dependencyIds`,
            `Dependency ${dependencyId} does not exist.`,
          ),
        );

        continue;
      }

      outgoing.get(dependencyId).push(object.id);

      incoming.set(
        object.id,

        incoming.get(object.id) + 1,
      );
    }

    if (issues.length > DELETE_COMMAND_LIMITS.maximumIssues) {
      return validationResult(issues);
    }
  }

  if (issues.length > 0) {
    return validationResult(issues);
  }

  const queue = [];

  for (const [id, count] of incoming) {
    if (count === 0) {
      queue.push(id);
    }
  }

  let cursor = 0;
  let visited = 0;

  while (cursor < queue.length) {
    const id = queue[cursor];

    cursor += 1;
    visited += 1;

    for (const dependentId of outgoing.get(id)) {
      const count = incoming.get(dependentId) - 1;

      incoming.set(dependentId, count);

      if (count === 0) {
        queue.push(dependentId);
      }
    }
  }

  if (visited !== objects.length) {
    return invalid(
      DELETE_VALIDATION_CODE.INVALID_REFERENCE,
      "dependencies",
      "Cyclic object dependencies are unsupported.",
    );
  }

  return validationResult();
}

/* =========================================================
 * 17. REFERENCE INVENTORY VALIDATION
 * ======================================================= */

function validateReferenceInventory(references, objectMap) {
  if (
    !Array.isArray(references) ||
    references.length > DELETE_COMMAND_LIMITS.maximumReferences
  ) {
    return invalid(
      DELETE_VALIDATION_CODE.RESOURCE_LIMIT_EXCEEDED,
      "references",
      "Reference inventory exceeds permitted limits.",
    );
  }

  const issues = [];

  const referenceIds = new Set();

  const referenceKeys = new Set();

  for (let index = 0; index < references.length; index += 1) {
    const reference = references[index];

    const report = validateDeleteReference(reference);

    if (!report.valid) {
      issues.push(...report.issues);
    } else {
      const key = JSON.stringify([
        reference.ownerType,
        reference.ownerId,
        reference.targetObjectId,
      ]);

      if (referenceIds.has(reference.id) || referenceKeys.has(key)) {
        issues.push(
          createDeleteIssue(
            DELETE_VALIDATION_CODE.DUPLICATE_REFERENCE,
            `references.${index}`,
            "Duplicate reference identifier or relationship.",
          ),
        );
      }

      referenceIds.add(reference.id);
      referenceKeys.add(key);

      if (!objectMap.has(reference.targetObjectId)) {
        issues.push(
          createDeleteIssue(
            DELETE_VALIDATION_CODE.INVALID_REFERENCE,
            `references.${index}.targetObjectId`,
            "Reference target does not exist.",
          ),
        );
      }

      if (
        reference.ownerType === DELETE_REFERENCE_TYPE.OBJECT &&
        !objectMap.has(reference.ownerId)
      ) {
        issues.push(
          createDeleteIssue(
            DELETE_VALIDATION_CODE.INVALID_REFERENCE,
            `references.${index}.ownerId`,
            "Reference owner object does not exist.",
          ),
        );
      }
    }

    if (issues.length > DELETE_COMMAND_LIMITS.maximumIssues) {
      return validationResult(issues);
    }
  }

  return validationResult(issues);
}

/* =========================================================
 * 18. WORKSPACE SNAPSHOT VALIDATION
 *
 * A complete reference inventory is mandatory.
 *
 * This flag is an adapter assertion, not proof that
 * the real application reference graph is complete.
 * ======================================================= */

export function validateDeleteWorkspaceSnapshot(snapshot) {
  const serializable = validateDeleteSerializableData(snapshot);

  if (!serializable.valid) {
    return serializable;
  }

  if (!hasExactKeys(snapshot, SNAPSHOT_KEYS)) {
    return invalid(
      DELETE_VALIDATION_CODE.INCOMPATIBLE_CONTRACT,
      "snapshot",
      "Invalid detached workspace snapshot contract.",
    );
  }

  const issues = [];

  issues.push(
    ...validateDeleteIdentifier(snapshot.workspaceId, "snapshot.workspaceId")
      .issues,

    ...validateDeleteRevision(snapshot.revision, "snapshot.revision").issues,
  );

  if (
    snapshot.handedness !== "right" ||
    snapshot.upAxis !== "Y" ||
    snapshot.lengthUnit !== "mm" ||
    snapshot.angleUnit !== "rad"
  ) {
    issues.push(
      createDeleteIssue(
        DELETE_VALIDATION_CODE.INCOMPATIBLE_CONTRACT,
        "snapshot",
        "Unsupported workspace coordinate contract.",
      ),
    );
  }

  if (snapshot.referenceInventoryComplete !== true) {
    issues.push(
      createDeleteIssue(
        DELETE_VALIDATION_CODE.REFERENCE_INVENTORY_INCOMPLETE,
        "snapshot.referenceInventoryComplete",
        "A complete reference inventory is required.",
      ),
    );
  }

  if (
    !Array.isArray(snapshot.objects) ||
    snapshot.objects.length > DELETE_COMMAND_LIMITS.maximumWorkspaceObjects
  ) {
    issues.push(
      createDeleteIssue(
        DELETE_VALIDATION_CODE.RESOURCE_LIMIT_EXCEEDED,
        "snapshot.objects",
        "Invalid workspace object collection.",
      ),
    );

    return validationResult(issues);
  }

  const objectIds = new Set();

  for (let index = 0; index < snapshot.objects.length; index += 1) {
    const object = snapshot.objects[index];

    const report = validateDeleteSourceObject(object);

    if (!report.valid) {
      issues.push(
        ...report.issues.map((issue) =>
          createDeleteIssue(
            issue.code,
            `objects.${index}.${issue.path}`,
            issue.message,
          ),
        ),
      );
    } else {
      if (objectIds.has(object.id)) {
        issues.push(
          createDeleteIssue(
            DELETE_VALIDATION_CODE.DUPLICATE_IDENTIFIER,
            `objects.${index}.id`,
            "Duplicate workspace object identifier.",
          ),
        );
      }

      objectIds.add(object.id);
    }

    if (issues.length > DELETE_COMMAND_LIMITS.maximumIssues) {
      return validationResult(issues);
    }
  }

  const selectionReport = validateIdentifierList(snapshot.selectedIds, {
    path: "snapshot.selectedIds",

    maximum: DELETE_COMMAND_LIMITS.maximumSelectionSize,
  });

  issues.push(...selectionReport.issues);

  if (snapshot.activeId !== null && !isDeleteIdentifier(snapshot.activeId)) {
    issues.push(
      createDeleteIssue(
        DELETE_VALIDATION_CODE.INVALID_IDENTIFIER,
        "snapshot.activeId",
        "Invalid active object identifier.",
      ),
    );
  }

  /*
   * Existing stale selection identifiers are permitted
   * in the detached snapshot for cleanup proposals.
   *
   * They cannot become deletion targets.
   */

  if (issues.length > 0) {
    return validationResult(issues);
  }

  const objectMap = createObjectMap(snapshot.objects);

  issues.push(
    ...validateHierarchy(snapshot.objects, objectMap).issues,

    ...validateDependencyGraph(snapshot.objects, objectMap).issues,

    ...validateReferenceInventory(snapshot.references, objectMap).issues,
  );

  return validationResult(issues);
}

/* =========================================================
 * 19. IMMUTABLE WORKSPACE SNAPSHOT
 * ======================================================= */

export function createDeleteWorkspaceSnapshot(input) {
  assertValid(
    validateDeleteWorkspaceSnapshot(input),
    "Invalid deletion workspace snapshot.",
  );

  return immutableCopy(input);
}

export function tryCreateDeleteWorkspaceSnapshot(input) {
  return safeFactory(createDeleteWorkspaceSnapshot, input, "snapshot");
}

/* =========================================================
 * 20. SNAPSHOT BASELINE
 *
 * Object and reference ordering is preserved.
 * Selection ordering is also preserved.
 *
 * Changes without revision increments are detected.
 * ======================================================= */

function createSnapshotBaseline(snapshot) {
  return immutableCopy(snapshot);
}

function getExpectedObjectRevisions(objectIds, snapshot) {
  const objectMap = createObjectMap(snapshot.objects);

  return objectIds.map((objectId) => ({
    objectId,

    revision: objectMap.get(objectId).revision,
  }));
}

/* =========================================================
 * 21. IMMUTABLE COMMAND DESCRIPTOR
 * ======================================================= */

export function validateDeleteCommandDescriptor(descriptor) {
  const serializable = validateDeleteSerializableData(descriptor);

  if (!serializable.valid) {
    return serializable;
  }

  if (!hasExactKeys(descriptor, DESCRIPTOR_KEYS)) {
    return invalid(
      DELETE_VALIDATION_CODE.INVALID_INPUT,
      "descriptor",
      "Invalid deletion command descriptor.",
    );
  }

  const issues = [];

  issues.push(
    ...validateDeleteIdentifier(descriptor.id, "descriptor.id").issues,

    ...validateDeleteSelection(descriptor.objectIds).issues,
  );

  if (descriptor.cascade !== false) {
    issues.push(
      createDeleteIssue(
        DELETE_VALIDATION_CODE.CASCADE_UNSUPPORTED,
        "descriptor.cascade",
        "Cascading deletion is unsupported.",
      ),
    );
  }

  if (
    descriptor.type !== DELETE_COMMAND_ID ||
    descriptor.contractVersion !== DELETE_COMMAND_CONTRACT_VERSION ||
    descriptor.mode !== DELETE_COMMAND_MODE ||
    descriptor.requireConfirmation !== true ||
    descriptor.executionEnabled !== false ||
    descriptor.commitEnabled !== false
  ) {
    issues.push(
      createDeleteIssue(
        DELETE_VALIDATION_CODE.INCOMPATIBLE_CONTRACT,
        "descriptor",
        "Deletion must remain confirmed and preview-only.",
      ),
    );
  }

  return validationResult(issues);
}

export function createDeleteCommandDescriptor(input) {
  assertValid(
    validateDeleteSerializableData(input),
    "Invalid deletion descriptor input.",
  );

  if (!hasOnlyKeys(input, ["id", "objectIds", "cascade"])) {
    fail(
      DELETE_VALIDATION_CODE.INVALID_INPUT,
      "descriptor",
      "Unsupported descriptor properties.",
    );
  }

  const { id, objectIds, cascade = false } = input;

  const descriptor = {
    id,

    type: DELETE_COMMAND_ID,

    contractVersion: DELETE_COMMAND_CONTRACT_VERSION,

    mode: DELETE_COMMAND_MODE,

    objectIds,
    cascade,

    requireConfirmation: true,

    executionEnabled: false,

    commitEnabled: false,
  };

  assertValid(
    validateDeleteCommandDescriptor(descriptor),
    "Invalid canonical deletion descriptor.",
  );

  return immutableCopy(descriptor);
}

export function tryCreateDeleteCommandDescriptor(input) {
  return safeFactory(createDeleteCommandDescriptor, input, "descriptor");
}

/* =========================================================
 * 22. DELETION TARGET VALIDATION
 *
 * All live selected objects must be explicitly targeted.
 *
 * Stale selection identifiers are ignored for target
 * matching but removed in the cleanup proposal.
 * ======================================================= */

export function validateDeleteSelectedObjects(descriptor, snapshot) {
  const descriptorReport = validateDeleteCommandDescriptor(descriptor);

  if (!descriptorReport.valid) {
    return descriptorReport;
  }

  const snapshotReport = validateDeleteWorkspaceSnapshot(snapshot);

  if (!snapshotReport.valid) {
    return snapshotReport;
  }

  const issues = [];

  const objectMap = createObjectMap(snapshot.objects);

  const liveSelectedIds = snapshot.selectedIds.filter((id) =>
    objectMap.has(id),
  );

  if (!sameIdentifierSet(descriptor.objectIds, liveSelectedIds)) {
    issues.push(
      createDeleteIssue(
        DELETE_VALIDATION_CODE.INVALID_SELECTION,
        "descriptor.objectIds",
        "Deletion targets must match the live selection.",
      ),
    );
  }

  for (const id of descriptor.objectIds) {
    const object = objectMap.get(id);

    if (!object) {
      issues.push(
        createDeleteIssue(
          DELETE_VALIDATION_CODE.OBJECT_NOT_FOUND,
          id,
          "Deletion target does not exist.",
        ),
      );

      continue;
    }

    issues.push(...validateDeleteObjectEligibility(object).issues);

    if (issues.length > DELETE_COMMAND_LIMITS.maximumIssues) {
      return validationResult(issues);
    }
  }

  const budget = validateDeleteAffectedObjectBudget({
    selectedObjectCount: descriptor.objectIds.length,

    existingObjectCount: snapshot.objects.length,
  });

  issues.push(...budget.issues);

  return validationResult(issues, {
    affectedObjectCount: budget.affectedObjectCount ?? null,

    projectedObjectCount: budget.projectedObjectCount ?? null,
  });
}

/* =========================================================
 * 23. PARENT-CHILD DELETION SAFETY
 *
 * No implicit child deletion is permitted.
 *
 * Explicitly selected parent and child objects may
 * participate in the same atomic proposal.
 *
 * A retained child blocks deletion of its parent.
 * ======================================================= */

export function validateDeleteHierarchySafety(descriptor, snapshot) {
  const report = validateDeleteSelectedObjects(descriptor, snapshot);

  if (!report.valid) {
    return report;
  }

  const targetIds = new Set(descriptor.objectIds);

  const issues = [];

  for (const object of snapshot.objects) {
    if (
      !targetIds.has(object.id) &&
      object.parentId !== null &&
      targetIds.has(object.parentId)
    ) {
      issues.push(
        createDeleteIssue(
          DELETE_VALIDATION_CODE.CHILD_OBJECT_EXISTS,
          object.id,
          `Retained child ${object.id} depends on a deletion target.`,
        ),
      );
    }

    if (issues.length > DELETE_COMMAND_LIMITS.maximumIssues) {
      break;
    }
  }

  return validationResult(issues);
}

/* =========================================================
 * 24. DEPENDENCY DELETION SAFETY
 *
 * A retained object cannot depend on a deletion target.
 *
 * Explicitly selected dependent objects may be included
 * in the same atomic proposal.
 * ======================================================= */

export function validateDeleteDependencySafety(descriptor, snapshot) {
  const report = validateDeleteSelectedObjects(descriptor, snapshot);

  if (!report.valid) {
    return report;
  }

  const targetIds = new Set(descriptor.objectIds);

  const issues = [];

  for (const object of snapshot.objects) {
    if (targetIds.has(object.id)) {
      continue;
    }

    for (const dependencyId of object.dependencyIds) {
      if (targetIds.has(dependencyId)) {
        issues.push(
          createDeleteIssue(
            DELETE_VALIDATION_CODE.DEPENDENT_OBJECT_EXISTS,
            object.id,
            `Retained object depends on ${dependencyId}.`,
          ),
        );
      }

      if (issues.length > DELETE_COMMAND_LIMITS.maximumIssues) {
        return validationResult(issues);
      }
    }
  }

  return validationResult(issues);
}

/* =========================================================
 * 25. REFERENCE DELETION SAFETY
 *
 * Reference inventory entries are not automatically
 * removed or rewritten.
 *
 * Any reference involving a deletion target blocks
 * the proposal until a verified cleanup contract exists.
 * ======================================================= */

export function validateDeleteReferenceSafety(descriptor, snapshot) {
  const report = validateDeleteSelectedObjects(descriptor, snapshot);

  if (!report.valid) {
    return report;
  }

  const targetIds = new Set(descriptor.objectIds);

  const issues = [];

  for (const reference of snapshot.references) {
    const targetDeleted = targetIds.has(reference.targetObjectId);

    const ownerDeleted =
      reference.ownerType === DELETE_REFERENCE_TYPE.OBJECT &&
      targetIds.has(reference.ownerId);

    if (!targetDeleted && !ownerDeleted) {
      continue;
    }

    const code =
      reference.ownerType !== DELETE_REFERENCE_TYPE.OBJECT
        ? DELETE_VALIDATION_CODE.EXTERNAL_REFERENCE_EXISTS
        : DELETE_VALIDATION_CODE.REFERENCE_CLEANUP_REQUIRED;

    issues.push(
      createDeleteIssue(
        code,
        `references.${reference.id}`,
        "Deletion requires unsupported reference cleanup.",
      ),
    );

    if (issues.length > DELETE_COMMAND_LIMITS.maximumIssues) {
      break;
    }
  }

  return validationResult(issues);
}

/* =========================================================
 * 26. COMPLETE DELETION SAFETY VALIDATION
 * ======================================================= */

export function validateDeleteCommandSafety(descriptor, snapshot) {
  const selectedObjects = validateDeleteSelectedObjects(descriptor, snapshot);

  if (!selectedObjects.valid) {
    return selectedObjects;
  }

  const hierarchy = validateDeleteHierarchySafety(descriptor, snapshot);

  const dependencies = validateDeleteDependencySafety(descriptor, snapshot);

  const references = validateDeleteReferenceSafety(descriptor, snapshot);

  return validationResult(
    [...hierarchy.issues, ...dependencies.issues, ...references.issues],
    {
      affectedObjectCount: selectedObjects.affectedObjectCount,

      projectedObjectCount: selectedObjects.projectedObjectCount,

      hierarchySafe: hierarchy.valid,

      dependenciesSafe: dependencies.valid,

      referencesSafe: references.valid,

      cascadeRequired: false,
    },
  );
}

/* =========================================================
 * 27. EXPLICIT CONFIRMATION INTENT
 *
 * Confirmation is bound to:
 *
 * - Command identifier
 * - Workspace identifier
 * - Workspace revision
 * - Exact selected object identifiers
 * - Object revisions
 * - Complete detached snapshot
 *
 * Confirmation is not authentication or authorization.
 * ======================================================= */

export function createDeleteConfirmationIntent(input) {
  assertValid(
    validateDeleteSerializableData(input),
    "Invalid confirmation input.",
  );

  if (!hasExactKeys(input, ["descriptor", "snapshot", "confirmed"])) {
    fail(
      DELETE_VALIDATION_CODE.INVALID_CONFIRMATION,
      "confirmation",
      "Invalid confirmation intent structure.",
    );
  }

  const { descriptor, snapshot, confirmed } = input;

  assertValid(
    validateDeleteCommandSafety(descriptor, snapshot),
    "Deletion safety validation failed.",
  );

  if (confirmed !== true) {
    fail(
      DELETE_VALIDATION_CODE.CONFIRMATION_REQUIRED,
      "confirmation.confirmed",
      "Explicit deletion confirmation is required.",
    );
  }

  const confirmation = {
    commandId: descriptor.id,

    workspaceId: snapshot.workspaceId,

    workspaceRevision: snapshot.revision,

    objectIds: [...descriptor.objectIds],

    objectRevisions: getExpectedObjectRevisions(descriptor.objectIds, snapshot),

    confirmed: true,

    intent: "propose-delete-selected-objects",

    cascade: false,

    baseline: createSnapshotBaseline(snapshot),
  };

  assertValid(
    validateDeleteSerializableData(confirmation),
    "Confirmation exceeds serialization limits.",
  );

  return immutableCopy(confirmation);
}

export function tryCreateDeleteConfirmationIntent(input) {
  return safeFactory(createDeleteConfirmationIntent, input, "confirmation");
}

/* =========================================================
 * 28. CONFIRMATION VALIDATION
 * ======================================================= */

export function validateDeleteConfirmationIntent(
  confirmation,
  descriptor,
  snapshot,
) {
  const serializable = validateDeleteSerializableData(confirmation);

  if (!serializable.valid) {
    return serializable;
  }

  if (!hasExactKeys(confirmation, CONFIRMATION_KEYS)) {
    return invalid(
      DELETE_VALIDATION_CODE.INVALID_CONFIRMATION,
      "confirmation",
      "Invalid confirmation structure.",
    );
  }

  if (confirmation.confirmed !== true) {
    return invalid(
      DELETE_VALIDATION_CODE.CONFIRMATION_REQUIRED,
      "confirmation.confirmed",
      "Deletion has not been explicitly confirmed.",
    );
  }

  const safety = validateDeleteCommandSafety(descriptor, snapshot);

  if (!safety.valid) {
    return safety;
  }

  const expected = {
    commandId: descriptor.id,

    workspaceId: snapshot.workspaceId,

    workspaceRevision: snapshot.revision,

    objectIds: [...descriptor.objectIds],

    objectRevisions: getExpectedObjectRevisions(descriptor.objectIds, snapshot),

    confirmed: true,

    intent: "propose-delete-selected-objects",

    cascade: false,

    baseline: createSnapshotBaseline(snapshot),
  };

  if (!equalData(confirmation, expected)) {
    return invalid(
      DELETE_VALIDATION_CODE.CONFIRMATION_MISMATCH,
      "confirmation",
      "Confirmation does not match the current deletion request.",
    );
  }

  return validationResult();
}

/* =========================================================
 * 29. REVISION-PROTECTED COMMAND REQUEST
 * ======================================================= */

export function createDeleteCommandRequest(input) {
  assertValid(
    validateDeleteSerializableData(input),
    "Invalid deletion request input.",
  );

  if (
    !hasExactKeys(input, [
      "requestId",
      "descriptor",
      "snapshot",
      "confirmation",
    ])
  ) {
    fail(
      DELETE_VALIDATION_CODE.INVALID_INPUT,
      "request",
      "Invalid deletion request structure.",
    );
  }

  const { requestId, descriptor, snapshot, confirmation } = input;

  assertValid(
    validateDeleteIdentifier(requestId, "requestId"),
    "Invalid request identifier.",
  );

  assertValid(
    validateDeleteConfirmationIntent(confirmation, descriptor, snapshot),
    "Deletion confirmation validation failed.",
  );

  const request = {
    requestId,
    descriptor,
    confirmation,

    workspaceId: snapshot.workspaceId,

    expectedWorkspaceRevision: snapshot.revision,

    expectedObjectRevisions: getExpectedObjectRevisions(
      descriptor.objectIds,
      snapshot,
    ),

    baseline: createSnapshotBaseline(snapshot),

    contractVersion: DELETE_COMMAND_CONTRACT_VERSION,

    mode: DELETE_COMMAND_MODE,

    executionEnabled: false,

    commitEnabled: false,
  };

  assertValid(
    validateDeleteCommandRequest(request, snapshot),
    "Invalid canonical deletion request.",
  );

  return immutableCopy(request);
}

export function tryCreateDeleteCommandRequest(input) {
  return safeFactory(createDeleteCommandRequest, input, "request");
}

/* =========================================================
 * 30. REQUEST VALIDATION
 * ======================================================= */

export function validateDeleteCommandRequest(request, snapshot) {
  const serializable = validateDeleteSerializableData(request);

  if (!serializable.valid) {
    return serializable;
  }

  if (!hasExactKeys(request, REQUEST_KEYS)) {
    return invalid(
      DELETE_VALIDATION_CODE.INVALID_INPUT,
      "request",
      "Invalid deletion request structure.",
    );
  }

  const snapshotReport = validateDeleteWorkspaceSnapshot(snapshot);

  if (!snapshotReport.valid) {
    return snapshotReport;
  }

  const descriptorReport = validateDeleteCommandDescriptor(request.descriptor);

  if (!descriptorReport.valid) {
    return descriptorReport;
  }

  const issues = [];

  issues.push(
    ...validateDeleteIdentifier(request.requestId, "request.requestId").issues,
  );

  if (
    request.contractVersion !== DELETE_COMMAND_CONTRACT_VERSION ||
    request.mode !== DELETE_COMMAND_MODE ||
    request.executionEnabled !== false ||
    request.commitEnabled !== false
  ) {
    issues.push(
      createDeleteIssue(
        DELETE_VALIDATION_CODE.INCOMPATIBLE_CONTRACT,
        "request",
        "Deletion request must remain non-executable.",
      ),
    );
  }

  if (
    request.workspaceId !== snapshot.workspaceId ||
    !isDeleteRevision(request.expectedWorkspaceRevision) ||
    request.expectedWorkspaceRevision !== snapshot.revision
  ) {
    issues.push(
      createDeleteIssue(
        DELETE_VALIDATION_CODE.STALE_REVISION,
        "request.expectedWorkspaceRevision",
        "Workspace revision has changed.",
      ),
    );
  }

  if (!equalData(request.baseline, createSnapshotBaseline(snapshot))) {
    issues.push(
      createDeleteIssue(
        DELETE_VALIDATION_CODE.STALE_SNAPSHOT,
        "request.baseline",
        "Workspace content changed after confirmation.",
      ),
    );
  }

  const safety = validateDeleteCommandSafety(request.descriptor, snapshot);

  issues.push(...safety.issues);

  if (safety.valid) {
    const expectedRevisions = getExpectedObjectRevisions(
      request.descriptor.objectIds,
      snapshot,
    );

    if (!equalData(request.expectedObjectRevisions, expectedRevisions)) {
      issues.push(
        createDeleteIssue(
          DELETE_VALIDATION_CODE.STALE_REVISION,
          "request.expectedObjectRevisions",
          "Object revisions changed or revision entries are invalid.",
        ),
      );
    }

    const confirmation = validateDeleteConfirmationIntent(
      request.confirmation,
      request.descriptor,
      snapshot,
    );

    issues.push(...confirmation.issues);
  }

  return validationResult(issues);
}

/* =========================================================
 * 31. SELECTION CLEANUP PROPOSAL
 *
 * No Zustand mutation.
 * No automatic replacement selection.
 * ======================================================= */

function buildSelectionCleanup(descriptor, snapshot) {
  const deletedIds = new Set(descriptor.objectIds);

  const existingIds = new Set(snapshot.objects.map((object) => object.id));

  const retainedIds = new Set(
    snapshot.objects
      .filter((object) => !deletedIds.has(object.id))
      .map((object) => object.id),
  );

  const removedDeletedSelectionIds = snapshot.selectedIds.filter((id) =>
    deletedIds.has(id),
  );

  const removedStaleSelectionIds = snapshot.selectedIds.filter(
    (id) => !existingIds.has(id),
  );

  const proposedSelectedIds = snapshot.selectedIds.filter((id) =>
    retainedIds.has(id),
  );

  const proposedSelectionSet = new Set(proposedSelectedIds);

  const proposedActiveId =
    snapshot.activeId !== null &&
    retainedIds.has(snapshot.activeId) &&
    proposedSelectionSet.has(snapshot.activeId)
      ? snapshot.activeId
      : null;

  return freezeDeep({
    before: {
      selectedIds: [...snapshot.selectedIds],

      activeId: snapshot.activeId,
    },

    proposed: {
      selectedIds: proposedSelectedIds,

      activeId: proposedActiveId,
    },

    removedDeletedSelectionIds,

    removedStaleSelectionIds,

    activeObjectCleared:
      snapshot.activeId !== null && proposedActiveId === null,

    activeObjectWasDeleted:
      snapshot.activeId !== null && deletedIds.has(snapshot.activeId),

    activeObjectWasStale:
      snapshot.activeId !== null && !existingIds.has(snapshot.activeId),

    replacementAutomaticallySelected: false,

    committed: false,

    workspaceMutated: false,
  });
}

export function createDeleteSelectionCleanupProposal(descriptor, snapshot) {
  assertValid(
    validateDeleteCommandSafety(descriptor, snapshot),
    "Cannot propose selection cleanup.",
  );

  return buildSelectionCleanup(descriptor, snapshot);
}

/* =========================================================
 * 32. IMMUTABLE DELETION ENTRY
 *
 * Source metadata is retained for inspection.
 *
 * Geometry references are informational only.
 * They must not be disposed or dereferenced.
 * ======================================================= */

function buildDeletionEntry(object) {
  return freezeDeep({
    objectId: object.id,

    expectedObjectRevision: object.revision,

    source: immutableCopy(object),

    proposedAction: "delete",

    descriptorOnly: true,

    geometryReference: object.descriptor.geometryReference,

    geometryDisposed: false,

    dependenciesRemoved: false,

    actualObjectDeleted: false,

    committed: false,

    executionEnabled: false,
  });
}

/* =========================================================
 * 33. IMMUTABLE RETAINED OBJECT ENTRY
 * ======================================================= */

function buildRetainedEntry(object) {
  return freezeDeep({
    objectId: object.id,

    expectedObjectRevision: object.revision,

    source: immutableCopy(object),

    proposedAction: "retain",

    descriptorOnly: true,

    objectUnchanged: true,

    geometryDisposed: false,

    committed: false,
  });
}

/* =========================================================
 * 34. DISABLED HISTORY METADATA
 *
 * Undo and redo contain no executable operations.
 *
 * Detached metadata is not a complete geometry backup.
 * ======================================================= */

function buildDeleteHistoryMetadata(
  request,
  deletionEntries,
  selectionCleanup,
) {
  return freezeDeep({
    commandId: request.descriptor.id,

    commandType: DELETE_COMMAND_ID,

    requestId: request.requestId,

    workspaceId: request.workspaceId,

    baseWorkspaceRevision: request.expectedWorkspaceRevision,

    proposedDeletedObjectIds: deletionEntries.map((entry) => entry.objectId),

    previousSelection: immutableCopy(selectionCleanup.before),

    proposedSelection: immutableCopy(selectionCleanup.proposed),

    atomic: true,

    committed: false,

    recordable: false,

    undoEnabled: false,

    redoEnabled: false,

    undo: [],

    redo: [],

    undoIntent: "restore-future-deleted-objects",

    redoIntent: "reapply-future-confirmed-deletion",

    restorableGeometryAvailable: false,

    geometryBackupCreated: false,

    executionEnabled: false,

    reason: "Deletion execution and command history remain disabled.",
  });
}

/* =========================================================
 * 35. INVALID ATOMIC PROPOSAL
 * ======================================================= */

function createInvalidDeleteProposal(requestId, issues) {
  return freezeDeep({
    requestId: isDeleteIdentifier(requestId) ? requestId : null,

    status: DELETE_PROPOSAL_STATUS.INVALID,

    valid: false,

    atomic: true,

    affectedObjectCount: 0,

    proposedDeletedObjectCount: 0,

    actualDeletedObjectCount: 0,

    deletionEntries: [],

    retainedEntries: [],

    selectionCleanup: null,

    history: null,

    issues: issues.slice(0, DELETE_COMMAND_LIMITS.maximumIssues),

    cascade: false,

    committed: false,

    executionEnabled: false,

    commitEnabled: false,

    workspaceMutated: false,

    geometryDisposed: false,
  });
}

/* =========================================================
 * 36. ATOMIC DELETION PROPOSAL CONSTRUCTION
 *
 * This function creates detached data only.
 * No actual workspace objects are removed.
 * ======================================================= */

function buildAtomicDeleteProposal(request, snapshot) {
  const descriptor = request.descriptor;

  const targetIds = new Set(descriptor.objectIds);

  const objectMap = createObjectMap(snapshot.objects);

  const budget = validateDeleteAffectedObjectBudget({
    selectedObjectCount: descriptor.objectIds.length,

    existingObjectCount: snapshot.objects.length,
  });

  assertValid(budget, "Deletion resource budget exceeded.");

  const deletionEntries = descriptor.objectIds.map((id) =>
    buildDeletionEntry(objectMap.get(id)),
  );

  const retainedEntries = snapshot.objects
    .filter((object) => !targetIds.has(object.id))
    .map(buildRetainedEntry);

  const selectionCleanup = buildSelectionCleanup(descriptor, snapshot);

  if (
    deletionEntries.length !== budget.affectedObjectCount ||
    retainedEntries.length !== budget.projectedObjectCount ||
    deletionEntries.length + retainedEntries.length !== snapshot.objects.length
  ) {
    fail(
      DELETE_VALIDATION_CODE.INVALID_PROPOSAL,
      "proposal",
      "Atomic object partition is incomplete.",
    );
  }

  /*
   * Validate the projected retained graph.
   *
   * The original snapshot is not changed.
   * Reference inventory remains untouched.
   */

  const projectedSnapshot = {
    ...snapshot,

    objects: retainedEntries.map((entry) => entry.source),

    selectedIds: selectionCleanup.proposed.selectedIds,

    activeId: selectionCleanup.proposed.activeId,
  };

  assertValid(
    validateDeleteWorkspaceSnapshot(projectedSnapshot),
    "Projected retained workspace is invalid.",
  );

  return freezeDeep({
    requestId: request.requestId,

    commandId: descriptor.id,

    commandType: DELETE_COMMAND_ID,

    workspaceId: request.workspaceId,

    expectedWorkspaceRevision: request.expectedWorkspaceRevision,

    contractVersion: DELETE_COMMAND_CONTRACT_VERSION,

    mode: DELETE_COMMAND_MODE,

    status: DELETE_PROPOSAL_STATUS.READY,

    valid: true,

    atomic: true,

    cascade: false,

    existingObjectCount: budget.existingObjectCount,

    affectedObjectCount: budget.affectedObjectCount,

    proposedDeletedObjectCount: deletionEntries.length,

    proposedRetainedObjectCount: retainedEntries.length,

    projectedObjectCount: budget.projectedObjectCount,

    actualDeletedObjectCount: 0,

    deletionEntries,

    retainedEntries,

    selectionCleanup,

    history: buildDeleteHistoryMetadata(
      request,
      deletionEntries,
      selectionCleanup,
    ),

    referencesChanged: false,

    dependenciesChanged: false,

    geometryDisposed: false,

    geometryGenerated: false,

    committed: false,

    executionEnabled: false,

    commitEnabled: false,

    workspaceMutated: false,

    issues: [],
  });
}

/* =========================================================
 * 37. ATOMIC BATCH PROPOSAL VALIDATION
 *
 * Reconstruct the deterministic expected proposal.
 *
 * Detect:
 * - Missing or additional deletion entries
 * - Altered retained objects
 * - Duplicate identifiers
 * - Incorrect selection cleanup
 * - Altered history metadata
 * - Enabled execution flags
 * ======================================================= */

export function validateDeleteBatchProposal(proposal, request, snapshot) {
  const requestReport = validateDeleteCommandRequest(request, snapshot);

  if (!requestReport.valid) {
    return requestReport;
  }

  const serializable = validateDeleteSerializableData(proposal);

  if (!serializable.valid) {
    return serializable;
  }

  if (
    !isPlainObject(proposal) ||
    !Array.isArray(proposal.deletionEntries) ||
    !Array.isArray(proposal.retainedEntries) ||
    proposal.deletionEntries.length >
      DELETE_COMMAND_LIMITS.maximumAffectedObjects ||
    proposal.retainedEntries.length >
      DELETE_COMMAND_LIMITS.maximumWorkspaceObjects
  ) {
    return invalid(
      DELETE_VALIDATION_CODE.INVALID_PROPOSAL,
      "proposal",
      "Invalid atomic deletion proposal.",
    );
  }

  const issues = [];

  if (
    proposal.valid !== true ||
    proposal.atomic !== true ||
    proposal.cascade !== false ||
    proposal.committed !== false ||
    proposal.executionEnabled !== false ||
    proposal.commitEnabled !== false ||
    proposal.workspaceMutated !== false ||
    proposal.geometryDisposed !== false ||
    proposal.actualDeletedObjectCount !== 0
  ) {
    issues.push(
      createDeleteIssue(
        DELETE_VALIDATION_CODE.INVALID_PROPOSAL,
        "proposal",
        "Proposal violates preview-only restrictions.",
      ),
    );
  }

  const visited = new Set();

  const allEntries = [...proposal.deletionEntries, ...proposal.retainedEntries];

  for (let index = 0; index < allEntries.length; index += 1) {
    const entry = allEntries[index];

    if (!isPlainObject(entry) || !isDeleteIdentifier(entry.objectId)) {
      issues.push(
        createDeleteIssue(
          DELETE_VALIDATION_CODE.INVALID_PROPOSAL,
          `entries.${index}`,
          "Invalid proposal entry.",
        ),
      );
    } else {
      if (visited.has(entry.objectId)) {
        issues.push(
          createDeleteIssue(
            DELETE_VALIDATION_CODE.DUPLICATE_IDENTIFIER,
            `entries.${index}.objectId`,
            "Duplicate proposal object identifier.",
          ),
        );
      }

      visited.add(entry.objectId);

      issues.push(...validateDeleteSourceObject(entry.source).issues);
    }

    if (issues.length > DELETE_COMMAND_LIMITS.maximumIssues) {
      return validationResult(issues);
    }
  }

  if (visited.size !== snapshot.objects.length) {
    issues.push(
      createDeleteIssue(
        DELETE_VALIDATION_CODE.INVALID_PROPOSAL,
        "entries",
        "Deletion and retained entries do not partition the workspace.",
      ),
    );
  }

  try {
    const expected = buildAtomicDeleteProposal(request, snapshot);

    if (!equalData(proposal, expected)) {
      issues.push(
        createDeleteIssue(
          DELETE_VALIDATION_CODE.INVALID_PROPOSAL,
          "proposal",
          "Proposal differs from the deterministic deletion batch.",
        ),
      );
    }
  } catch (error) {
    issues.push(...errorIssues(error, "proposal"));
  }

  return validationResult(issues);
}

/* =========================================================
 * 38. PUBLIC DELETE PROPOSAL FACTORY
 * ======================================================= */

export function createDeleteCommandProposal(request, snapshot) {
  let requestId = null;

  try {
    assertValid(
      validateDeleteSerializableData(request),
      "Invalid deletion request payload.",
    );

    requestId = request?.requestId ?? null;

    assertValid(
      validateDeleteCommandRequest(request, snapshot),
      "Deletion request validation failed.",
    );

    const proposal = buildAtomicDeleteProposal(request, snapshot);

    assertValid(
      validateDeleteSerializableData(proposal),
      "Deletion proposal exceeds payload limits.",
    );

    assertValid(
      validateDeleteBatchProposal(proposal, request, snapshot),
      "Atomic deletion proposal validation failed.",
    );

    return proposal;
  } catch (error) {
    return createInvalidDeleteProposal(
      requestId,
      errorIssues(error, "proposal"),
    );
  }
}

/* =========================================================
 * 39. DELETION IMPACT SUMMARY
 *
 * The summary is calculated from a validated proposal.
 * Unverified proposals cannot produce valid summaries.
 * ======================================================= */

export function getDeleteProposalSummary(proposal, request, snapshot) {
  const report = validateDeleteBatchProposal(proposal, request, snapshot);

  if (!report.valid) {
    return freezeDeep({
      valid: false,

      proposedDeletedObjectCount: 0,

      actualDeletedObjectCount: 0,

      issues: report.issues,

      committed: false,

      executionEnabled: false,
    });
  }

  return freezeDeep({
    valid: true,

    existingObjectCount: proposal.existingObjectCount,

    proposedDeletedObjectCount: proposal.proposedDeletedObjectCount,

    proposedRetainedObjectCount: proposal.proposedRetainedObjectCount,

    projectedObjectCount: proposal.projectedObjectCount,

    deletedObjects: proposal.deletionEntries.map((entry) => ({
      objectId: entry.objectId,

      name: entry.source.name,

      revision: entry.expectedObjectRevision,
    })),

    proposedSelectedIds: [...proposal.selectionCleanup.proposed.selectedIds],

    proposedActiveId: proposal.selectionCleanup.proposed.activeId,

    actualDeletedObjectCount: 0,

    committed: false,

    executionEnabled: false,

    commitEnabled: false,
  });
}

/* =========================================================
 * 40. EXECUTION RESTRICTIONS
 * ======================================================= */

export function isDeleteCommandExecutionEnabled() {
  return false;
}

export function isDeleteCommandCommitEnabled() {
  return false;
}

export function isDeleteCascadeEnabled() {
  return false;
}

export function isDeleteGeometryDisposalEnabled() {
  return false;
}

export function getDeleteCommandExecutionStatus() {
  return freezeDeep({
    commandId: DELETE_COMMAND_ID,

    mode: DELETE_COMMAND_MODE,

    enabled: false,

    registered: false,

    canDeleteObjects: false,

    canCommit: false,

    canCascade: false,

    canMutateWorkspace: false,

    canDisposeGeometry: false,

    canModifyReferences: false,

    canRecordHistory: false,

    reason: "Phase 5.4.6 provides detached deletion proposals only.",
  });
}

export function executeDeleteCommand() {
  return freezeDeep({
    ok: false,

    status: DELETE_PROPOSAL_STATUS.BLOCKED,

    code: DELETE_VALIDATION_CODE.EXECUTION_DISABLED,

    message: "Delete Command execution is disabled.",

    actualDeletedObjectCount: 0,

    committed: false,

    executionEnabled: false,

    workspaceMutated: false,

    geometryDisposed: false,
  });
}

export function commitDeleteProposal() {
  return freezeDeep({
    ok: false,

    status: DELETE_PROPOSAL_STATUS.BLOCKED,

    code: DELETE_VALIDATION_CODE.COMMIT_DISABLED,

    message: "Delete proposal commit is disabled.",

    actualDeletedObjectCount: 0,

    committed: false,

    commitEnabled: false,

    workspaceMutated: false,

    geometryDisposed: false,
  });
}

export function disposeDeleteGeometry() {
  return freezeDeep({
    ok: false,

    status: DELETE_PROPOSAL_STATUS.BLOCKED,

    code: DELETE_VALIDATION_CODE.GEOMETRY_DISPOSAL_DISABLED,

    message: "Native geometry disposal is disabled.",

    disposedResourceCount: 0,

    geometryDisposed: false,

    executionEnabled: false,
  });
}

/* =========================================================
 * 41. COMPATIBILITY DIAGNOSTICS
 * ======================================================= */

export function createDeleteCommandDiagnostics() {
  const checks = [];

  function check(name, passed) {
    checks.push({
      name,

      status: passed ? "passed" : "failed",
    });
  }

  check("Delete command identifier", DELETE_COMMAND_ID === "object.delete");

  check(
    "Right-handed coordinate system",
    BASIC_TOOLS_COORDINATES.handedness === "right",
  );

  check("Y-up coordinate system", BASIC_TOOLS_COORDINATES.upAxis === "Y");

  check("Millimeter length unit", BASIC_TOOLS_COORDINATES.lengthUnit === "mm");

  check("Radian angle unit", BASIC_TOOLS_COORDINATES.angleUnit === "rad");

  check(
    "Centralized confirmation required",
    BASIC_TOOLS_OBJECT_CONFIG.delete.requireConfirmation === true,
  );

  check(
    "Centralized stale selection cleanup",
    BASIC_TOOLS_OBJECT_CONFIG.delete.removeStaleSelection === true,
  );

  check(
    "Centralized locked object preservation",
    BASIC_TOOLS_OBJECT_CONFIG.delete.preserveLockedObjects === true,
  );

  check(
    "Locked object deletion prohibited",
    BASIC_TOOLS_OBJECT_CONFIG.allowLockedObjectDeletion === false,
  );

  check(
    "Duplicate Command identifier compatibility",
    isDuplicateIdentifier("object-1") === true,
  );

  check(
    "Duplicate Command revision compatibility",
    isDuplicateRevision(0) === true,
  );

  check(
    "Affected object limit bounded",
    Number.isSafeInteger(DELETE_COMMAND_LIMITS.maximumAffectedObjects) &&
      DELETE_COMMAND_LIMITS.maximumAffectedObjects > 0 &&
      DELETE_COMMAND_LIMITS.maximumAffectedObjects <= 1000,
  );

  check(
    "Atomic command configuration",
    BASIC_TOOLS_COMMAND_CONFIG.atomicExecution === true,
  );

  check("Execution disabled", DELETE_COMMAND_EXECUTION_ENABLED === false);

  check("Commit disabled", DELETE_COMMAND_COMMIT_ENABLED === false);

  check("Cascade disabled", DELETE_COMMAND_CASCADE_ENABLED === false);

  check(
    "Geometry disposal disabled",
    DELETE_COMMAND_GEOMETRY_DISPOSAL_ENABLED === false,
  );

  check(
    "Active history disabled",
    DELETE_COMMAND_DEFAULTS.recordHistory === false,
  );

  const restrictedCapabilities = [
    ...BASIC_TOOLS_RESTRICTED_CAPABILITIES,

    "commandExecution",
    "commandHistoryExecution",
    "objectCommandExecution",
    "transformCommandExecution",
    "arrayCommandExecution",
    "sketchPrimitiveExecution",
    "sketchInteraction",
    "snappingExecution",
    "previewGeometryExecution",
    "constraintSolving",
    "workspaceIntegration",
  ];

  for (const capability of new Set(restrictedCapabilities)) {
    check(
      `Disabled capability: ${capability}`,

      BASIC_TOOLS_FEATURES[capability] === false,
    );
  }

  const unverified = [
    "Actual basicToolsConfig.js exports",
    "Actual basicToolsConstants.js exports",
    "Actual serialization validator option names",
    "Actual duplicateCommand.js exports",
    "Actual commandTypes.js integration",
    "Actual commandRegistry.js integration",
    "Actual commandValidation.js integration",
    "Actual moveCommand.js compatibility",
    "Actual rotateCommand.js compatibility",
    "Actual scaleCommand.js compatibility",
    "Actual mirrorCommand.js compatibility",
    "Actual workspaceStore.js adapter",
    "Actual sketchTypes.js integration",
    "Actual sketchUtils.js integration",
    "Actual protected object policy",
    "Complete application dependency inventory",
    "Complete application reference inventory",
    "Sketch reference ownership",
    "Constraint reference ownership",
    "Dimension reference ownership",
    "Feature graph dependency ownership",
    "Native geometry ownership lifecycle",
    "Shared geometry reference counting",
    "Workspace revision lifecycle",
    "Object revision lifecycle",
    "Confirmation UI integration",
    "RBAC authorization integration",
    "Undo and redo restoration integration",
  ];

  for (const name of unverified) {
    checks.push({
      name,
      status: "unverified",
    });
  }

  const passed = checks.filter((entry) => entry.status === "passed").length;

  const failed = checks.filter((entry) => entry.status === "failed").length;

  return freezeDeep({
    version: DELETE_COMMAND_VERSION,

    phase: DELETE_COMMAND_PHASE,

    valid: failed === 0,

    integrationVerified: false,

    technicalAcceptance: "pending",

    executionEnabled: false,

    commitEnabled: false,

    summary: {
      total: checks.length,

      passed,
      failed,

      unverified: unverified.length,
    },

    checks,
  });
}

/* =========================================================
 * 42. ISOLATED FIXTURE FACTORIES
 * ======================================================= */

function createFixtureObject(id, name, overrides = {}) {
  return {
    id,
    name,

    revision: 1,

    visible: true,

    locked: false,

    protected: false,

    parentId: null,

    dependencyIds: [],

    descriptor: {
      kind: "preview-object",

      geometryReference: `geometry-${id}`,
    },

    ...overrides,
  };
}

function createFixtureSnapshot() {
  return {
    workspaceId: "delete-fixture-workspace",

    revision: 1,

    handedness: "right",

    upAxis: "Y",

    lengthUnit: "mm",

    angleUnit: "rad",

    objects: [
      createFixtureObject("object-1", "Ring"),

      createFixtureObject("object-2", "Pendant"),

      createFixtureObject("object-3", "Gemstone"),
    ],

    references: [],

    referenceInventoryComplete: true,

    selectedIds: ["object-1", "object-2"],

    activeId: "object-1",
  };
}

function createFixtureDescriptor(overrides = {}) {
  return createDeleteCommandDescriptor({
    id: "delete-fixture-command",

    objectIds: ["object-1", "object-2"],

    cascade: false,

    ...overrides,
  });
}

function createFixtureRequest(snapshot, overrides = {}) {
  const descriptor = createFixtureDescriptor(overrides);

  const confirmation = createDeleteConfirmationIntent({
    descriptor,
    snapshot,
    confirmed: true,
  });

  return createDeleteCommandRequest({
    requestId: "delete-fixture-request",

    descriptor,
    snapshot,
    confirmation,
  });
}

/* =========================================================
 * 43. ISOLATED PURE-FUNCTION SELF-CHECKS
 * ======================================================= */

export function runDeleteCommandSelfChecks() {
  const checks = [];

  function check(name, callback) {
    try {
      checks.push({
        name,
        passed: Boolean(callback()),
      });
    } catch (error) {
      checks.push({
        name,
        passed: false,
        message: error.message,
      });
    }
  }

  function rejects(callback) {
    try {
      callback();
      return false;
    } catch {
      return true;
    }
  }

  function proposalFor(snapshot = createFixtureSnapshot(), overrides = {}) {
    const request = createFixtureRequest(snapshot, overrides);

    return createDeleteCommandProposal(request, snapshot);
  }

  check(
    "Delete command identifier valid",
    () => DELETE_COMMAND_ID === "object.delete",
  );

  check("Valid identifier accepted", () => isDeleteIdentifier("object-1"));

  check("Invalid identifier rejected", () => !isDeleteIdentifier("../object"));

  check(
    "Reserved identifier rejected",
    () => !isDeleteIdentifier("constructor"),
  );

  check("Negative revision rejected", () => !isDeleteRevision(-1));

  check("Fractional revision rejected", () => !isDeleteRevision(1.5));

  check(
    "Empty deletion selection rejected",
    () => !validateDeleteSelection([]).valid,
  );

  check(
    "Duplicate deletion identifiers rejected",
    () => !validateDeleteSelection(["object-1", "object-1"]).valid,
  );

  check(
    "Single selection accepted",
    () => validateDeleteSelection(["object-1"]).valid,
  );

  check(
    "Multiple selection accepted",
    () => validateDeleteSelection(["object-1", "object-2"]).valid,
  );

  check(
    "Affected object limit enforced",
    () =>
      !validateDeleteAffectedObjectBudget({
        selectedObjectCount: DELETE_COMMAND_LIMITS.maximumAffectedObjects + 1,

        existingObjectCount: DELETE_COMMAND_LIMITS.maximumWorkspaceObjects,
      }).valid,
  );

  check(
    "Invalid workspace capacity rejected",
    () =>
      !validateDeleteAffectedObjectBudget({
        selectedObjectCount: 2,
        existingObjectCount: 1,
      }).valid,
  );

  check("Projected object count calculated", () => {
    const report = validateDeleteAffectedObjectBudget({
      selectedObjectCount: 2,
      existingObjectCount: 3,
    });

    return report.valid && report.projectedObjectCount === 1;
  });

  check(
    "Detached source descriptor accepted",
    () =>
      validateDeleteSourceObject(createFixtureObject("object-1", "Ring")).valid,
  );

  check("Missing protection flag rejected", () => {
    const object = createFixtureObject("object-1", "Ring");

    delete object.protected;

    return !validateDeleteSourceObject(object).valid;
  });

  check(
    "Locked object rejected",
    () =>
      !validateDeleteObjectEligibility(
        createFixtureObject("object-1", "Ring", { locked: true }),
      ).valid,
  );

  check(
    "Hidden object rejected",
    () =>
      !validateDeleteObjectEligibility(
        createFixtureObject("object-1", "Ring", { visible: false }),
      ).valid,
  );

  check(
    "Protected object rejected",
    () =>
      !validateDeleteObjectEligibility(
        createFixtureObject("object-1", "Ring", { protected: true }),
      ).valid,
  );

  check("Unknown object metadata rejected", () => {
    const object = createFixtureObject("object-1", "Ring");

    object.nativeGeometry = {};

    return !validateDeleteSourceObject(object).valid;
  });

  check("Native geometry descriptor rejected", () => {
    const object = createFixtureObject("object-1", "Ring");

    object.descriptor.geometryReference = new Date();

    return !validateDeleteSourceObject(object).valid;
  });

  check(
    "Valid workspace snapshot accepted",
    () => validateDeleteWorkspaceSnapshot(createFixtureSnapshot()).valid,
  );

  check("Incomplete reference inventory rejected", () => {
    const snapshot = createFixtureSnapshot();

    snapshot.referenceInventoryComplete = false;

    return !validateDeleteWorkspaceSnapshot(snapshot).valid;
  });

  check("Duplicate workspace object IDs rejected", () => {
    const snapshot = createFixtureSnapshot();

    snapshot.objects[1].id = snapshot.objects[0].id;

    return !validateDeleteWorkspaceSnapshot(snapshot).valid;
  });

  check("Missing parent rejected", () => {
    const snapshot = createFixtureSnapshot();

    snapshot.objects[0].parentId = "missing-parent";

    return !validateDeleteWorkspaceSnapshot(snapshot).valid;
  });

  check("Self-parent relationship rejected", () => {
    const snapshot = createFixtureSnapshot();

    snapshot.objects[0].parentId = "object-1";

    return !validateDeleteWorkspaceSnapshot(snapshot).valid;
  });

  check("Hierarchy cycle rejected", () => {
    const snapshot = createFixtureSnapshot();

    snapshot.objects[0].parentId = "object-2";

    snapshot.objects[1].parentId = "object-1";

    return !validateDeleteWorkspaceSnapshot(snapshot).valid;
  });

  check("Missing dependency rejected", () => {
    const snapshot = createFixtureSnapshot();

    snapshot.objects[0].dependencyIds = ["missing-object"];

    return !validateDeleteWorkspaceSnapshot(snapshot).valid;
  });

  check("Duplicate dependency rejected", () => {
    const snapshot = createFixtureSnapshot();

    snapshot.objects[0].dependencyIds = ["object-3", "object-3"];

    return !validateDeleteWorkspaceSnapshot(snapshot).valid;
  });

  check("Dependency cycle rejected", () => {
    const snapshot = createFixtureSnapshot();

    snapshot.objects[0].dependencyIds = ["object-2"];

    snapshot.objects[1].dependencyIds = ["object-1"];

    return !validateDeleteWorkspaceSnapshot(snapshot).valid;
  });

  check("Retained child blocks parent deletion", () => {
    const snapshot = createFixtureSnapshot();

    snapshot.objects[2].parentId = "object-1";

    return !validateDeleteHierarchySafety(createFixtureDescriptor(), snapshot)
      .valid;
  });

  check("Explicit parent and child selection accepted", () => {
    const snapshot = createFixtureSnapshot();

    snapshot.objects[1].parentId = "object-1";

    return proposalFor(snapshot).valid;
  });

  check("Retained dependency blocks deletion", () => {
    const snapshot = createFixtureSnapshot();

    snapshot.objects[2].dependencyIds = ["object-1"];

    return !validateDeleteDependencySafety(createFixtureDescriptor(), snapshot)
      .valid;
  });

  check("Explicit dependent object deletion accepted", () => {
    const snapshot = createFixtureSnapshot();

    snapshot.objects[1].dependencyIds = ["object-1"];

    return proposalFor(snapshot).valid;
  });

  check("External sketch reference blocks deletion", () => {
    const snapshot = createFixtureSnapshot();

    snapshot.references.push({
      id: "reference-1",

      ownerType: DELETE_REFERENCE_TYPE.SKETCH,

      ownerId: "sketch-1",

      targetObjectId: "object-1",
    });

    return !validateDeleteReferenceSafety(createFixtureDescriptor(), snapshot)
      .valid;
  });

  check("Constraint reference blocks deletion", () => {
    const snapshot = createFixtureSnapshot();

    snapshot.references.push({
      id: "reference-1",

      ownerType: DELETE_REFERENCE_TYPE.CONSTRAINT,

      ownerId: "constraint-1",

      targetObjectId: "object-1",
    });

    return !validateDeleteReferenceSafety(createFixtureDescriptor(), snapshot)
      .valid;
  });

  check("Outgoing object reference blocks deletion", () => {
    const snapshot = createFixtureSnapshot();

    snapshot.references.push({
      id: "reference-1",

      ownerType: DELETE_REFERENCE_TYPE.OBJECT,

      ownerId: "object-1",

      targetObjectId: "object-3",
    });

    return !validateDeleteReferenceSafety(createFixtureDescriptor(), snapshot)
      .valid;
  });

  check("Unrelated retained reference preserved", () => {
    const snapshot = createFixtureSnapshot();

    snapshot.references.push({
      id: "reference-1",

      ownerType: DELETE_REFERENCE_TYPE.SKETCH,

      ownerId: "sketch-1",

      targetObjectId: "object-3",
    });

    const proposal = proposalFor(snapshot);

    return proposal.valid && proposal.referencesChanged === false;
  });

  check("Duplicate reference rejected", () => {
    const snapshot = createFixtureSnapshot();

    const reference = {
      id: "reference-1",
      ownerType: "sketch",
      ownerId: "sketch-1",
      targetObjectId: "object-3",
    };

    snapshot.references = [reference, { ...reference }];

    return !validateDeleteWorkspaceSnapshot(snapshot).valid;
  });

  check("Unknown reference target rejected", () => {
    const snapshot = createFixtureSnapshot();

    snapshot.references.push({
      id: "reference-1",
      ownerType: "sketch",
      ownerId: "sketch-1",
      targetObjectId: "missing-object",
    });

    return !validateDeleteWorkspaceSnapshot(snapshot).valid;
  });

  check("Cascade deletion rejected", () =>
    rejects(() =>
      createFixtureDescriptor({
        cascade: true,
      }),
    ),
  );

  check("Explicit confirmation required", () =>
    rejects(() =>
      createDeleteConfirmationIntent({
        descriptor: createFixtureDescriptor(),

        snapshot: createFixtureSnapshot(),

        confirmed: false,
      }),
    ),
  );

  check("Confirmation bound to command identifier", () => {
    const snapshot = createFixtureSnapshot();

    const descriptor = createFixtureDescriptor();

    const confirmation = createDeleteConfirmationIntent({
      descriptor,
      snapshot,
      confirmed: true,
    });

    const changedDescriptor = createFixtureDescriptor({
      id: "different-command",
    });

    return !validateDeleteConfirmationIntent(
      confirmation,
      changedDescriptor,
      snapshot,
    ).valid;
  });

  check("Confirmation detects unversioned changes", () => {
    const snapshot = createFixtureSnapshot();

    const descriptor = createFixtureDescriptor();

    const confirmation = createDeleteConfirmationIntent({
      descriptor,
      snapshot,
      confirmed: true,
    });

    snapshot.objects[0].name = "Modified Ring";

    return !validateDeleteConfirmationIntent(confirmation, descriptor, snapshot)
      .valid;
  });

  check("Selection mismatch rejected", () => {
    const snapshot = createFixtureSnapshot();

    snapshot.selectedIds = ["object-1"];

    return !validateDeleteSelectedObjects(createFixtureDescriptor(), snapshot)
      .valid;
  });

  check("Nonexistent deletion target rejected", () => {
    const snapshot = createFixtureSnapshot();

    return !validateDeleteSelectedObjects(
      createFixtureDescriptor({
        objectIds: ["missing-object"],
      }),
      snapshot,
    ).valid;
  });

  check("Immutable command descriptor", () => {
    const descriptor = createFixtureDescriptor();

    return Object.isFrozen(descriptor) && Object.isFrozen(descriptor.objectIds);
  });

  check("Single object deletion proposal", () => {
    const snapshot = createFixtureSnapshot();

    snapshot.selectedIds = ["object-1"];

    const proposal = proposalFor(snapshot, {
      objectIds: ["object-1"],
    });

    return (
      proposal.valid &&
      proposal.proposedDeletedObjectCount === 1 &&
      proposal.proposedRetainedObjectCount === 2
    );
  });

  check("Multiple object deletion proposal", () => {
    const proposal = proposalFor();

    return (
      proposal.valid &&
      proposal.atomic &&
      proposal.proposedDeletedObjectCount === 2 &&
      proposal.proposedRetainedObjectCount === 1
    );
  });

  check("All objects can be explicitly proposed", () => {
    const snapshot = createFixtureSnapshot();

    snapshot.selectedIds = ["object-1", "object-2", "object-3"];

    const proposal = proposalFor(snapshot, {
      objectIds: [...snapshot.selectedIds],
    });

    return (
      proposal.valid &&
      proposal.projectedObjectCount === 0 &&
      proposal.retainedEntries.length === 0
    );
  });

  check("Deleted selection cleanup proposed", () => {
    const proposal = proposalFor();

    return (
      proposal.valid &&
      proposal.selectionCleanup.proposed.selectedIds.length === 0 &&
      proposal.selectionCleanup.removedDeletedSelectionIds.length === 2
    );
  });

  check("Stale selection cleanup proposed", () => {
    const snapshot = createFixtureSnapshot();

    snapshot.selectedIds.push("stale-object");

    const proposal = proposalFor(snapshot);

    return (
      proposal.valid &&
      proposal.selectionCleanup.removedStaleSelectionIds.includes(
        "stale-object",
      )
    );
  });

  check("Deleted active object cleared", () => {
    const proposal = proposalFor();

    return (
      proposal.valid &&
      proposal.selectionCleanup.proposed.activeId === null &&
      proposal.selectionCleanup.activeObjectWasDeleted
    );
  });

  check("Stale active object cleared", () => {
    const snapshot = createFixtureSnapshot();

    snapshot.activeId = "stale-object";

    const proposal = proposalFor(snapshot);

    return (
      proposal.valid &&
      proposal.selectionCleanup.proposed.activeId === null &&
      proposal.selectionCleanup.activeObjectWasStale
    );
  });

  check("Replacement selection not automatic", () => {
    const proposal = proposalFor();

    return (
      proposal.valid &&
      proposal.selectionCleanup.replacementAutomaticallySelected === false
    );
  });

  check("Retained source object unchanged", () => {
    const snapshot = createFixtureSnapshot();

    const proposal = proposalFor(snapshot);

    return (
      proposal.valid &&
      equalData(proposal.retainedEntries[0].source, snapshot.objects[2])
    );
  });

  check("Original workspace remains unchanged", () => {
    const snapshot = createFixtureSnapshot();

    const before = JSON.stringify(snapshot);

    const proposal = proposalFor(snapshot);

    return proposal.valid && JSON.stringify(snapshot) === before;
  });

  check("Workspace revision change rejected", () => {
    const snapshot = createFixtureSnapshot();

    const request = createFixtureRequest(snapshot);

    snapshot.revision += 1;

    return !createDeleteCommandProposal(request, snapshot).valid;
  });

  check("Object revision change rejected", () => {
    const snapshot = createFixtureSnapshot();

    const request = createFixtureRequest(snapshot);

    snapshot.objects[0].revision += 1;

    return !createDeleteCommandProposal(request, snapshot).valid;
  });

  check("Unversioned source change rejected", () => {
    const snapshot = createFixtureSnapshot();

    const request = createFixtureRequest(snapshot);

    snapshot.objects[0].name = "Modified Ring";

    return !createDeleteCommandProposal(request, snapshot).valid;
  });

  check("New reference after confirmation rejected", () => {
    const snapshot = createFixtureSnapshot();

    const request = createFixtureRequest(snapshot);

    snapshot.references.push({
      id: "reference-1",
      ownerType: "sketch",
      ownerId: "sketch-1",
      targetObjectId: "object-1",
    });

    return !createDeleteCommandProposal(request, snapshot).valid;
  });

  check("Protected object change rejects entire batch", () => {
    const snapshot = createFixtureSnapshot();

    const request = createFixtureRequest(snapshot);

    snapshot.objects[1].protected = true;

    const proposal = createDeleteCommandProposal(request, snapshot);

    return (
      !proposal.valid &&
      proposal.deletionEntries.length === 0 &&
      proposal.retainedEntries.length === 0 &&
      proposal.history === null
    );
  });

  check("Duplicate revision entries rejected", () => {
    const snapshot = createFixtureSnapshot();

    const request = cloneData(createFixtureRequest(snapshot));

    request.expectedObjectRevisions[1] = request.expectedObjectRevisions[0];

    return !validateDeleteCommandRequest(request, snapshot).valid;
  });

  check("Immutable request and confirmation", () => {
    const request = createFixtureRequest(createFixtureSnapshot());

    return (
      Object.isFrozen(request) &&
      Object.isFrozen(request.confirmation) &&
      Object.isFrozen(request.baseline) &&
      Object.isFrozen(request.baseline.objects[0])
    );
  });

  check("Immutable deletion and retained entries", () => {
    const proposal = proposalFor();

    return (
      proposal.valid &&
      Object.isFrozen(proposal) &&
      Object.isFrozen(proposal.deletionEntries) &&
      Object.isFrozen(proposal.retainedEntries) &&
      Object.isFrozen(proposal.deletionEntries[0].source) &&
      Object.isFrozen(proposal.retainedEntries[0].source)
    );
  });

  check("Deterministic proposal generation", () => {
    const snapshot = createFixtureSnapshot();

    const request = createFixtureRequest(snapshot);

    return equalData(
      createDeleteCommandProposal(request, snapshot),

      createDeleteCommandProposal(request, snapshot),
    );
  });

  check("Tampered deletion entry rejected", () => {
    const snapshot = createFixtureSnapshot();

    const request = createFixtureRequest(snapshot);

    const proposal = cloneData(createDeleteCommandProposal(request, snapshot));

    proposal.deletionEntries[0].objectId = "object-3";

    return !validateDeleteBatchProposal(proposal, request, snapshot).valid;
  });

  check("Tampered retained entry rejected", () => {
    const snapshot = createFixtureSnapshot();

    const request = createFixtureRequest(snapshot);

    const proposal = cloneData(createDeleteCommandProposal(request, snapshot));

    proposal.retainedEntries[0].source.name = "Modified Gemstone";

    return !validateDeleteBatchProposal(proposal, request, snapshot).valid;
  });

  check("Incomplete deletion batch rejected", () => {
    const snapshot = createFixtureSnapshot();

    const request = createFixtureRequest(snapshot);

    const proposal = cloneData(createDeleteCommandProposal(request, snapshot));

    proposal.deletionEntries.pop();

    return !validateDeleteBatchProposal(proposal, request, snapshot).valid;
  });

  check("Tampered selection cleanup rejected", () => {
    const snapshot = createFixtureSnapshot();

    const request = createFixtureRequest(snapshot);

    const proposal = cloneData(createDeleteCommandProposal(request, snapshot));

    proposal.selectionCleanup.proposed.activeId = "object-1";

    return !validateDeleteBatchProposal(proposal, request, snapshot).valid;
  });

  check("Undo and redo metadata disabled", () => {
    const proposal = proposalFor();

    return (
      proposal.valid &&
      proposal.history.recordable === false &&
      proposal.history.undoEnabled === false &&
      proposal.history.redoEnabled === false &&
      proposal.history.undo.length === 0 &&
      proposal.history.redo.length === 0
    );
  });

  check("Geometry backup not created", () => {
    const proposal = proposalFor();

    return (
      proposal.valid &&
      proposal.history.geometryBackupCreated === false &&
      proposal.history.restorableGeometryAvailable === false
    );
  });

  check("Circular payload rejected", () => {
    const value = {};

    value.circular = value;

    return !validateDeleteSerializableData(value).valid;
  });

  check(
    "Native object payload rejected",
    () => !validateDeleteSerializableData(new Date()).valid,
  );

  check(
    "Sparse array payload rejected",
    () => !validateDeleteSerializableData(new Array(3)).valid,
  );

  check(
    "Oversized payload rejected",
    () =>
      !validateDeleteSerializableData({
        value: "x".repeat(DELETE_COMMAND_LIMITS.maximumPayloadBytes + 1),
      }).valid,
  );

  check("Invalid descriptor safe factory", () => {
    const result = tryCreateDeleteCommandDescriptor({});

    return !result.ok && result.value === null;
  });

  check("Invalid request safe factory", () => {
    const result = tryCreateDeleteCommandRequest({});

    return !result.ok && result.value === null;
  });

  check("Execution remains blocked", () => {
    const result = executeDeleteCommand();

    return (
      !result.ok &&
      result.actualDeletedObjectCount === 0 &&
      result.workspaceMutated === false
    );
  });

  check("Commit remains blocked", () => {
    const result = commitDeleteProposal();

    return (
      !result.ok &&
      result.committed === false &&
      result.actualDeletedObjectCount === 0
    );
  });

  check("Geometry disposal remains blocked", () => {
    const result = disposeDeleteGeometry();

    return (
      !result.ok &&
      result.disposedResourceCount === 0 &&
      result.geometryDisposed === false
    );
  });

  const passed = checks.filter((entry) => entry.passed).length;

  return freezeDeep({
    version: DELETE_COMMAND_VERSION,

    phase: DELETE_COMMAND_PHASE,

    passed: passed === checks.length,

    summary: {
      total: checks.length,

      passed,

      failed: checks.length - passed,

      percentage:
        checks.length === 0
          ? 0
          : Number(((passed / checks.length) * 100).toFixed(2)),
    },

    checks,

    actualDeletedObjectCount: 0,

    executionEnabled: false,

    commitEnabled: false,

    workspaceMutated: false,

    geometryDisposed: false,

    integrationVerified: false,

    technicalAcceptance: "pending",
  });
}

/* =========================================================
 * 44. DIAGNOSTIC REPORT UTILITIES
 * ======================================================= */

export function getDeleteCommandFailedChecks(report) {
  if (!Array.isArray(report?.checks)) {
    return Object.freeze([]);
  }

  return immutableCopy(
    report.checks.filter(
      (entry) => entry.passed === false || entry.status === "failed",
    ),
  );
}

export function serializeDeleteCommandReport(report) {
  assertValid(
    validateDeleteSerializableData(report),
    "Invalid deletion diagnostic report.",
  );

  return JSON.stringify(report, null, 2);
}

/* =========================================================
 * 45. DEFAULT SERVICE
 * ======================================================= */

const deleteCommandService = Object.freeze({
  version: DELETE_COMMAND_VERSION,

  phase: DELETE_COMMAND_PHASE,

  commandId: DELETE_COMMAND_ID,

  contractVersion: DELETE_COMMAND_CONTRACT_VERSION,

  mode: DELETE_COMMAND_MODE,

  executionEnabled: false,

  commitEnabled: false,

  cascadeEnabled: false,

  geometryDisposalEnabled: false,

  limits: DELETE_COMMAND_LIMITS,

  defaults: DELETE_COMMAND_DEFAULTS,

  validateSerializableData: validateDeleteSerializableData,

  validateIdentifier: validateDeleteIdentifier,

  validateRevision: validateDeleteRevision,

  validateSelection: validateDeleteSelection,

  validateAffectedObjectBudget: validateDeleteAffectedObjectBudget,

  validateSourceObject: validateDeleteSourceObject,

  createSourceObject: createDeleteSourceObject,

  tryCreateSourceObject: tryCreateDeleteSourceObject,

  validateObjectEligibility: validateDeleteObjectEligibility,

  validateReference: validateDeleteReference,

  createReference: createDeleteReference,

  validateWorkspaceSnapshot: validateDeleteWorkspaceSnapshot,

  createWorkspaceSnapshot: createDeleteWorkspaceSnapshot,

  tryCreateWorkspaceSnapshot: tryCreateDeleteWorkspaceSnapshot,

  createDescriptor: createDeleteCommandDescriptor,

  tryCreateDescriptor: tryCreateDeleteCommandDescriptor,

  validateDescriptor: validateDeleteCommandDescriptor,

  validateSelectedObjects: validateDeleteSelectedObjects,

  validateHierarchySafety: validateDeleteHierarchySafety,

  validateDependencySafety: validateDeleteDependencySafety,

  validateReferenceSafety: validateDeleteReferenceSafety,

  validateCommandSafety: validateDeleteCommandSafety,

  createConfirmationIntent: createDeleteConfirmationIntent,

  tryCreateConfirmationIntent: tryCreateDeleteConfirmationIntent,

  validateConfirmationIntent: validateDeleteConfirmationIntent,

  createRequest: createDeleteCommandRequest,

  tryCreateRequest: tryCreateDeleteCommandRequest,

  validateRequest: validateDeleteCommandRequest,

  createSelectionCleanupProposal: createDeleteSelectionCleanupProposal,

  createProposal: createDeleteCommandProposal,

  validateBatchProposal: validateDeleteBatchProposal,

  getProposalSummary: getDeleteProposalSummary,

  isExecutionEnabled: isDeleteCommandExecutionEnabled,

  isCommitEnabled: isDeleteCommandCommitEnabled,

  isCascadeEnabled: isDeleteCascadeEnabled,

  isGeometryDisposalEnabled: isDeleteGeometryDisposalEnabled,

  getExecutionStatus: getDeleteCommandExecutionStatus,

  execute: executeDeleteCommand,

  commit: commitDeleteProposal,

  disposeGeometry: disposeDeleteGeometry,

  createDiagnostics: createDeleteCommandDiagnostics,

  runSelfChecks: runDeleteCommandSelfChecks,

  getFailedChecks: getDeleteCommandFailedChecks,

  serializeReport: serializeDeleteCommandReport,
});

export default deleteCommandService;

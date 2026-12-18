import {
  BASIC_TOOLS_DEFAULT_CONFIG,
  BASIC_TOOLS_COORDINATES,
  BASIC_TOOLS_RESTRICTED_CAPABILITIES,
} from "../../config/basicToolsConfig.js";

import { validateBasicSerializablePayload as validateSerializablePayload } from "../../utils/basicToolsUtils.js";

import { validateWorkspaceTransform as validateTransform } from "../../utils/workspaceUtils.js";

import { isSketchIdentifier } from "../../sketch/sketchTypes.js";

import * as basicToolsConstants from "../../constants/basicToolsConstants.js";
import * as commandTypes from "../commandTypes.js";
import * as commandRegistry from "../commandRegistry.js";
import * as commandValidation from "../commandValidation.js";

import * as duplicateCommand from "./duplicateCommand.js";
import * as deleteCommand from "./deleteCommand.js";

// ============================================================
// 1. MODULE METADATA
// ============================================================

export const OBJECT_COMMANDS_VERSION = "1.0.0";

export const OBJECT_COMMANDS_PHASE = "5.6.1";

export const OBJECT_COMMANDS_CONTRACT_VERSION = 1;

export const OBJECT_COMMANDS_MODE = "preview-only";

export const OBJECT_COMMANDS_EXECUTION_ENABLED = false;

export const OBJECT_COMMANDS_MATERIALIZATION_ENABLED = false;

const config = BASIC_TOOLS_DEFAULT_CONFIG;

// ============================================================
// 2. COMMAND IDENTIFIERS
// ============================================================

export const OBJECT_COMMAND_TYPE = Object.freeze({
  CREATE: "object.create",
  RENAME: "object.rename",
  VISIBILITY: "object.visibility",
  LOCK: "object.lock",
  DUPLICATE: "object.duplicate",
  DELETE: "object.delete",
});

const TYPE = OBJECT_COMMAND_TYPE;

export const OBJECT_COMMAND_SUPPORTED_TYPES = Object.freeze([
  TYPE.CREATE,
  TYPE.RENAME,
  TYPE.VISIBILITY,
  TYPE.LOCK,
]);

export const OBJECT_COMMAND_DELEGATED_TYPES = Object.freeze([
  TYPE.DUPLICATE,
  TYPE.DELETE,
]);

export const OBJECT_COMMAND_STATUS = Object.freeze({
  READY: "ready",
  INVALID: "invalid",
  BLOCKED: "blocked",
  STALE: "stale",
});

const STATUS = OBJECT_COMMAND_STATUS;

export const OBJECT_DESCRIPTOR_TYPE = Object.freeze({
  GROUP: "group",
  SKETCH: "sketch",
  PREVIEW: "preview",
  REFERENCE: "reference",
});

export const OBJECT_COMMAND_CODES = Object.freeze({
  OK: "ok",
  INVALID_TYPE: "invalid-type",
  INVALID_IDENTIFIER: "invalid-identifier",
  INVALID_NAME: "invalid-name",
  INVALID_DESCRIPTOR: "invalid-descriptor",
  INVALID_OBJECT: "invalid-object",
  INVALID_TRANSFORM: "invalid-transform",
  INVALID_SNAPSHOT: "invalid-snapshot",
  INVALID_REQUEST: "invalid-request",
  INVALID_PROPOSAL: "invalid-proposal",
  INVALID_SELECTION: "invalid-selection",
  INVALID_REVISION: "invalid-revision",
  INVALID_REFERENCE: "invalid-reference",
  INVALID_HIERARCHY: "invalid-hierarchy",
  DUPLICATE_IDENTIFIER: "duplicate-identifier",
  DUPLICATE_NAME: "duplicate-name",
  DUPLICATE_REFERENCE: "duplicate-reference",
  CYCLIC_HIERARCHY: "cyclic-hierarchy",
  CYCLIC_DEPENDENCY: "cyclic-dependency",
  OBJECT_NOT_FOUND: "object-not-found",
  LOCKED_OBJECT: "locked-object",
  HIDDEN_OBJECT: "hidden-object",
  PROTECTED_OBJECT: "protected-object",
  PROTECTED_ANCESTOR: "protected-ancestor",
  DEPENDENCY_CONFLICT: "dependency-conflict",
  UNSUPPORTED_OPERATION: "unsupported-operation",
  UNSUPPORTED_TRANSFORM: "unsupported-transform",
  STALE_WORKSPACE: "stale-workspace",
  STALE_OBJECT: "stale-object",
  STALE_SNAPSHOT: "stale-snapshot",
  RESOURCE_LIMIT: "resource-limit",
  NON_SERIALIZABLE: "non-serializable",
  RESTRICTED_CAPABILITY: "restricted-capability",
  INTEGRATION_UNVERIFIED: "integration-unverified",
  EXECUTION_DISABLED: "execution-disabled",
});

const CODE = OBJECT_COMMAND_CODES;

// ============================================================
// 3. CENTRALIZED RESOURCE LIMITS
// ============================================================

export const OBJECT_COMMAND_LIMITS = Object.freeze({
  maximumObjects: config.objects.maximumObjects,

  maximumSelectionSize: config.objects.maximumSelectionSize,

  maximumAffectedObjects: config.commands.maximumAffectedObjects,

  maximumNameLength: config.objects.maximumObjectNameLength,

  maximumIdentifierLength: 128,

  maximumHierarchyDepth: 64,

  maximumDependenciesPerObject: 128,

  maximumDependencyEdges: 50000,

  maximumMetadataBytes: 16384,

  maximumPayloadBytes: config.commands.maximumPayloadBytes,

  maximumIssues: 250,

  maximumCoordinateMagnitude: config.numeric.maximumCoordinateMagnitude,

  minimumScale: config.numeric.minimumScale,

  maximumScale: config.numeric.maximumScale,
});

const LIMITS = OBJECT_COMMAND_LIMITS;

// ============================================================
// 4. COORDINATE CONTRACT
// ============================================================

export const OBJECT_COMMAND_COORDINATES = Object.freeze({
  handedness: "right",
  upAxis: "Y",
  lengthUnit: "mm",
  angleUnit: "rad",
  eulerConvention: "intrinsic",
  transformSpace: "world",
});

export const OBJECT_COMMAND_EULER_ORDERS = Object.freeze([
  "XYZ",
  "XZY",
  "YXZ",
  "YZX",
  "ZXY",
  "ZYX",
]);

export const OBJECT_COMMAND_DEFAULT_TRANSFORM = Object.freeze({
  position: Object.freeze({
    x: 0,
    y: 0,
    z: 0,
  }),

  rotation: Object.freeze({
    x: 0,
    y: 0,
    z: 0,
  }),

  scale: Object.freeze({
    x: 1,
    y: 1,
    z: 1,
  }),

  rotationOrder: "XYZ",
});

// ============================================================
// 5. OBJECT PROTECTION POLICIES
// ============================================================

export const OBJECT_COMMAND_POLICY = Object.freeze({
  caseInsensitiveNames: true,

  globallyUniqueNames: true,

  requireUniqueIdentifiers: true,

  allowLockedObjectRename: false,

  allowHiddenObjectRename: false,

  allowLockedObjectVisibilityChange: false,

  allowHiddenObjectVisibilityRestore: true,

  allowHiddenObjectLockChange: false,

  allowExplicitUnlock: true,

  allowProtectedObjectChanges: false,

  allowProtectedAncestorChanges: false,

  allowHierarchyCycles: false,

  allowDependencyCycles: false,

  allowParentRelativeTransforms: false,

  allowReflectedAffineTransforms: false,

  allowDanglingReferences: false,

  allowImplicitDependencyChanges: false,

  allowImplicitDescendantChanges: false,

  allowAutomaticCommit: false,

  preserveSourceObjects: true,

  executionEnabled: false,
});

// ============================================================
// 6. GENERAL DATA UTILITIES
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

function isRevision(value) {
  return (
    Number.isSafeInteger(value) && value >= 0 && value < Number.MAX_SAFE_INTEGER
  );
}

function isIdentifier(value) {
  return (
    typeof value === "string" &&
    value.length <= LIMITS.maximumIdentifierLength &&
    isSketchIdentifier(value)
  );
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

function getByteLength(value) {
  const text = JSON.stringify(value);

  if (typeof text !== "string") {
    return Infinity;
  }

  return typeof TextEncoder !== "undefined"
    ? new TextEncoder().encode(text).length
    : text.length * 3;
}

// ============================================================
// 7. VALIDATION REPORT FOUNDATION
// ============================================================

export function createObjectCommandIssue(code, path, message) {
  return Object.freeze({
    code,
    path,
    message,
    severity: "error",
  });
}

function createCollector() {
  const issues = [];

  let truncated = false;

  return {
    add(code, path, message) {
      if (issues.length >= LIMITS.maximumIssues) {
        truncated = true;
        return;
      }

      issues.push(createObjectCommandIssue(code, path, message));
    },

    append(report, prefix = "") {
      if (report?.valid !== true) {
        if (!Array.isArray(report?.issues) || report.issues.length === 0) {
          this.add(
            CODE.INVALID_DESCRIPTOR,
            prefix || "validation",
            "Upstream validation failed.",
          );
        } else {
          for (const issue of report.issues) {
            this.add(
              issue.code ?? CODE.INVALID_DESCRIPTOR,

              prefix
                ? `${prefix}.${issue.path ?? "value"}`
                : (issue.path ?? "value"),

              issue.message ?? "Validation failed.",
            );
          }
        }
      }

      if (report?.complete === false || report?.issuesTruncated === true) {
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

    version: OBJECT_COMMANDS_VERSION,

    contractVersion: OBJECT_COMMANDS_CONTRACT_VERSION,

    valid: collector.valid,

    code: collector.valid
      ? CODE.OK
      : (collector.issues[0]?.code ?? CODE.RESOURCE_LIMIT),

    issueCount: collector.issues.length,

    issues: [...collector.issues],

    issuesTruncated: collector.truncated,

    complete: !collector.truncated,

    previewOnly: true,

    executionEnabled: false,

    materializationEnabled: false,

    workspaceMutated: false,

    geometryGenerated: false,

    technicalAcceptancePassed: false,
  });
}

function failure(code, path, message) {
  const collector = createCollector();

  collector.add(code, path, message);

  return createReport(collector);
}

export class ObjectCommandError extends Error {
  constructor(message, report) {
    super(message);

    this.name = "ObjectCommandError";

    this.report = report;

    this.issues = report?.issues ?? [];
  }
}

function requireValid(report, message) {
  if (!report.valid) {
    throw new ObjectCommandError(message, report);
  }
}

function safeFactory(factory, input) {
  try {
    return freezeDeep({
      ok: true,

      value: factory(input),

      issues: [],

      executionEnabled: false,
    });
  } catch (error) {
    return freezeDeep({
      ok: false,

      value: null,

      issues: error.issues ?? [
        createObjectCommandIssue(
          CODE.INVALID_DESCRIPTOR,
          "input",
          "Object command factory rejected its input.",
        ),
      ],

      executionEnabled: false,
    });
  }
}

// ============================================================
// 8. SERIALIZABLE DATA VALIDATION
// ============================================================

export function validateObjectCommandData(value) {
  try {
    const report = validateSerializablePayload(value);

    if (report.valid !== true || report.complete === false) {
      return failure(
        CODE.NON_SERIALIZABLE,
        "data",
        "Object command data violates the shared serialization contract.",
      );
    }

    const byteLength = getByteLength(value);

    if (byteLength > LIMITS.maximumPayloadBytes) {
      return failure(
        CODE.RESOURCE_LIMIT,
        "data",
        "Object command payload exceeds its byte budget.",
      );
    }

    return createReport(createCollector(), { byteLength });
  } catch {
    return failure(
      CODE.NON_SERIALIZABLE,
      "data",
      "Object command data could not be validated.",
    );
  }
}

// ============================================================
// 9. IDENTIFIER VALIDATION
// ============================================================

export function isObjectCommandIdentifier(value) {
  return isIdentifier(value);
}

export function validateObjectCommandIdentifier(value, path = "id") {
  return isIdentifier(value)
    ? createReport(createCollector())
    : failure(
        CODE.INVALID_IDENTIFIER,
        path,
        "Invalid object command identifier.",
      );
}

export function validateObjectIdentifierList(
  identifiers,
  {
    minimum = 0,
    maximum = LIMITS.maximumSelectionSize,
    path = "objectIds",
  } = {},
) {
  const collector = createCollector();

  if (
    !Array.isArray(identifiers) ||
    identifiers.length < minimum ||
    identifiers.length > maximum
  ) {
    return failure(
      CODE.RESOURCE_LIMIT,
      path,
      "Identifier collection exceeds its supported bounds.",
    );
  }

  const seen = new Set();

  for (const id of identifiers) {
    if (!isIdentifier(id)) {
      collector.add(
        CODE.INVALID_IDENTIFIER,
        path,
        "Invalid object identifier.",
      );

      continue;
    }

    if (seen.has(id)) {
      collector.add(
        CODE.DUPLICATE_IDENTIFIER,
        path,
        `Duplicate identifier: ${id}.`,
      );
    }

    seen.add(id);
  }

  return createReport(collector);
}

// ============================================================
// 10. OBJECT NAME VALIDATION
// ============================================================

export function normalizeObjectCommandName(value) {
  if (typeof value !== "string") {
    return null;
  }

  return value.normalize("NFC").trim();
}

export function getObjectNameCollisionKey(value) {
  const normalized = normalizeObjectCommandName(value);

  return normalized === null ? null : normalized.toLowerCase();
}

export function validateObjectCommandName(value) {
  const normalized = normalizeObjectCommandName(value);

  if (
    normalized === null ||
    normalized.length === 0 ||
    normalized.length > LIMITS.maximumNameLength ||
    normalized !== value ||
    Array.from(value).some((character) => {
      const codePoint = character.codePointAt(0);

      return (
        codePoint <= 0x1f ||
        (codePoint >= 0x7f && codePoint <= 0x9f)
      );
    })
  ) {
    return failure(
      CODE.INVALID_NAME,
      "name",
      "Object name is empty, noncanonical or outside its supported bounds.",
    );
  }

  return createReport(createCollector(), {
    collisionKey: getObjectNameCollisionKey(value),
  });
}

// ============================================================
// 11. TRANSFORM VALIDATION
// ============================================================

export function validateObjectCommandTransform(transform) {
  const serialization = validateObjectCommandData(transform);

  if (!serialization.valid) {
    return serialization;
  }

  if (
    !hasExactKeys(transform, ["position", "rotation", "scale", "rotationOrder"])
  ) {
    return failure(
      CODE.INVALID_TRANSFORM,
      "transform",
      "Only canonical positive TRS descriptors are supported.",
    );
  }

  const collector = createCollector();

  const sharedReport = validateTransform({
    position: transform.position,
    rotation: transform.rotation,
    scale: transform.scale,
  });

  collector.append(sharedReport);

  if (!OBJECT_COMMAND_EULER_ORDERS.includes(transform.rotationOrder)) {
    collector.add(
      CODE.INVALID_TRANSFORM,
      "transform.rotationOrder",
      "Unsupported intrinsic Euler rotation order.",
    );
  }

  for (const field of ["position", "rotation", "scale"]) {
    if (!hasExactKeys(transform[field], ["x", "y", "z"])) {
      collector.add(
        CODE.INVALID_TRANSFORM,
        `transform.${field}`,
        "Expected a canonical XYZ vector.",
      );

      continue;
    }

    for (const axis of ["x", "y", "z"]) {
      const value = transform[field][axis];

      if (!isFiniteNumber(value)) {
        collector.add(
          CODE.INVALID_TRANSFORM,
          `transform.${field}.${axis}`,
          "Non-finite transform component.",
        );

        continue;
      }

      if (
        field === "position" &&
        Math.abs(value) > LIMITS.maximumCoordinateMagnitude
      ) {
        collector.add(
          CODE.INVALID_TRANSFORM,
          `transform.position.${axis}`,
          "Position exceeds coordinate limits.",
        );
      }

      if (
        field === "scale" &&
        (value < LIMITS.minimumScale || value > LIMITS.maximumScale)
      ) {
        collector.add(
          CODE.INVALID_TRANSFORM,
          `transform.scale.${axis}`,
          "Only bounded positive scale is supported.",
        );
      }
    }
  }

  return createReport(collector);
}

// ============================================================
// 12. OBJECT DESCRIPTOR CONTRACT
// ============================================================
//
// This is a preview adapter contract.
//
// It does not replace the existing workspace
// object schema or create native CAD geometry.
//
// Dependencies are ID-based object references.
// ============================================================

const OBJECT_KEYS = Object.freeze([
  "id",
  "name",
  "type",
  "revision",
  "parentId",
  "dependencyIds",
  "visible",
  "locked",
  "protected",
  "transform",
  "reflectionParity",
  "metadata",
  "lengthUnit",
  "angleUnit",
  "executionEnabled",
  "materializationEnabled",
]);

export function validateObjectCommandObject(object) {
  const serialization = validateObjectCommandData(object);

  if (!serialization.valid) {
    return serialization;
  }

  if (!hasExactKeys(object, OBJECT_KEYS)) {
    return failure(
      CODE.INVALID_OBJECT,
      "object",
      "Invalid canonical object adapter structure.",
    );
  }

  const collector = createCollector();

  collector.append(validateObjectCommandIdentifier(object.id));

  collector.append(validateObjectCommandName(object.name));

  if (!Object.values(OBJECT_DESCRIPTOR_TYPE).includes(object.type)) {
    collector.add(
      CODE.INVALID_TYPE,
      "object.type",
      "Unsupported preview object type.",
    );
  }

  if (!isRevision(object.revision)) {
    collector.add(
      CODE.INVALID_REVISION,
      "object.revision",
      "Invalid object revision.",
    );
  }

  if (object.parentId !== null && !isIdentifier(object.parentId)) {
    collector.add(
      CODE.INVALID_HIERARCHY,
      "object.parentId",
      "Invalid parent object identifier.",
    );
  }

  if (object.parentId === object.id) {
    collector.add(
      CODE.CYCLIC_HIERARCHY,
      "object.parentId",
      "An object cannot be its own parent.",
    );
  }

  const dependencyReport = validateObjectIdentifierList(object.dependencyIds, {
    maximum: LIMITS.maximumDependenciesPerObject,

    path: "object.dependencyIds",
  });

  collector.append(dependencyReport);

  if (dependencyReport.valid && object.dependencyIds.includes(object.id)) {
    collector.add(
      CODE.CYCLIC_DEPENDENCY,
      "object.dependencyIds",
      "An object cannot depend on itself.",
    );
  }

  for (const field of ["visible", "locked", "protected"]) {
    if (typeof object[field] !== "boolean") {
      collector.add(
        CODE.INVALID_OBJECT,
        `object.${field}`,
        "Expected a boolean object property.",
      );
    }
  }

  collector.append(validateObjectCommandTransform(object.transform));

  if (object.reflectionParity !== 1) {
    collector.add(
      CODE.UNSUPPORTED_TRANSFORM,
      "object.reflectionParity",
      "Reflected affine objects are unsupported.",
    );
  }

  if (
    !isPlainObject(object.metadata) ||
    getByteLength(object.metadata) > LIMITS.maximumMetadataBytes
  ) {
    collector.add(
      CODE.RESOURCE_LIMIT,
      "object.metadata",
      "Invalid or oversized metadata.",
    );
  }

  if (object.lengthUnit !== "mm" || object.angleUnit !== "rad") {
    collector.add(
      CODE.INVALID_OBJECT,
      "object.units",
      "Object units must be millimeters and radians.",
    );
  }

  if (
    object.executionEnabled !== false ||
    object.materializationEnabled !== false
  ) {
    collector.add(
      CODE.RESTRICTED_CAPABILITY,
      "object",
      "Object execution and materialization must remain disabled.",
    );
  }

  return createReport(collector);
}

export function createObjectCommandObject(input) {
  requireValid(validateObjectCommandData(input), "Invalid object input.");

  if (!isPlainObject(input)) {
    throw new ObjectCommandError(
      "Object input must be a plain object.",
      failure(CODE.INVALID_OBJECT, "input", "Invalid object input."),
    );
  }

  const allowedKeys = [
    "id",
    "name",
    "type",
    "revision",
    "parentId",
    "dependencyIds",
    "visible",
    "locked",
    "protected",
    "transform",
    "metadata",
  ];

  for (const key of Object.keys(input)) {
    if (!allowedKeys.includes(key)) {
      throw new ObjectCommandError(
        "Unsupported object input property.",
        failure(CODE.INVALID_OBJECT, key, "Unexpected object input property."),
      );
    }
  }

  const object = {
    id: input.id,

    name: normalizeObjectCommandName(input.name),

    type: input.type ?? OBJECT_DESCRIPTOR_TYPE.PREVIEW,

    revision: input.revision ?? 0,

    parentId: input.parentId ?? null,

    dependencyIds: input.dependencyIds ?? [],

    visible: input.visible ?? true,

    locked: input.locked ?? false,

    protected: input.protected ?? false,

    transform: input.transform ?? OBJECT_COMMAND_DEFAULT_TRANSFORM,

    reflectionParity: 1,

    metadata: input.metadata ?? {},

    lengthUnit: "mm",

    angleUnit: "rad",

    executionEnabled: false,

    materializationEnabled: false,
  };

  requireValid(
    validateObjectCommandObject(object),
    "Invalid object descriptor.",
  );

  return immutableData(object);
}

export function tryCreateObjectCommandObject(input) {
  return safeFactory(createObjectCommandObject, input);
}

// ============================================================
// 13. OBJECT INDEX AND REFERENCE FOUNDATION
// ============================================================

function createObjectIndex(objects) {
  return new Map(objects.map((object) => [object.id, object]));
}

function createChildrenIndex(objects) {
  const children = new Map();

  for (const object of objects) {
    if (object.parentId === null) {
      continue;
    }

    if (!children.has(object.parentId)) {
      children.set(object.parentId, []);
    }

    children.get(object.parentId).push(object.id);
  }

  return children;
}

function createDependentsIndex(objects) {
  const dependents = new Map();

  for (const object of objects) {
    for (const dependencyId of object.dependencyIds) {
      if (!dependents.has(dependencyId)) {
        dependents.set(dependencyId, []);
      }

      dependents.get(dependencyId).push(object.id);
    }
  }

  return dependents;
}

// ============================================================
// 14. HIERARCHY VALIDATION
// ============================================================

function inspectHierarchy(objects, index) {
  const collector = createCollector();

  let maximumDepth = 0;

  for (const object of objects) {
    if (object.parentId !== null && !index.has(object.parentId)) {
      collector.add(
        CODE.INVALID_HIERARCHY,
        `objects.${object.id}.parentId`,
        "Parent object does not exist.",
      );

      continue;
    }

    if (
      object.parentId !== null &&
      index.get(object.parentId)?.type !== OBJECT_DESCRIPTOR_TYPE.GROUP
    ) {
      collector.add(
        CODE.INVALID_HIERARCHY,
        `objects.${object.id}.parentId`,
        "Only group objects may act as parents.",
      );
    }

    const visited = new Set([object.id]);

    let current = object;

    let depth = 0;

    while (current.parentId !== null) {
      depth += 1;

      if (depth > LIMITS.maximumHierarchyDepth) {
        collector.add(
          CODE.RESOURCE_LIMIT,
          `objects.${object.id}`,
          "Maximum hierarchy depth exceeded.",
        );

        break;
      }

      if (visited.has(current.parentId)) {
        collector.add(
          CODE.CYCLIC_HIERARCHY,
          `objects.${object.id}`,
          "Cyclic parent-child relationship detected.",
        );

        break;
      }

      visited.add(current.parentId);

      current = index.get(current.parentId);

      if (!current) {
        break;
      }
    }

    maximumDepth = Math.max(maximumDepth, depth);
  }

  return createReport(collector, {
    maximumDepth,
  });
}

// ============================================================
// 15. DEPENDENCY GRAPH VALIDATION
// ============================================================
//
// Kahn's algorithm is used instead of recursive
// graph traversal to avoid unbounded call stacks.
//
// Parent relationships are also included in the
// combined dependency graph.
// ============================================================

function inspectDependencies(objects, index) {
  const collector = createCollector();

  const indegree = new Map();

  const outgoing = new Map();

  let edgeCount = 0;

  for (const object of objects) {
    indegree.set(object.id, 0);
    outgoing.set(object.id, []);
  }

  for (const object of objects) {
    const references = new Set(object.dependencyIds);

    if (object.parentId !== null) {
      references.add(object.parentId);
    }

    for (const referenceId of references) {
      edgeCount += 1;

      if (edgeCount > LIMITS.maximumDependencyEdges) {
        collector.add(
          CODE.RESOURCE_LIMIT,
          "dependencies",
          "Dependency edge budget exceeded.",
        );

        return createReport(collector, {
          edgeCount,
        });
      }

      if (!index.has(referenceId)) {
        collector.add(
          CODE.INVALID_REFERENCE,
          `objects.${object.id}`,
          `Missing reference: ${referenceId}.`,
        );

        continue;
      }

      outgoing.get(referenceId).push(object.id);

      indegree.set(object.id, indegree.get(object.id) + 1);
    }
  }

  if (!collector.valid) {
    return createReport(collector, {
      edgeCount,
    });
  }

  const queue = [];

  for (const [id, degree] of indegree) {
    if (degree === 0) {
      queue.push(id);
    }
  }

  let cursor = 0;

  let visitedCount = 0;

  while (cursor < queue.length) {
    const id = queue[cursor++];

    visitedCount += 1;

    for (const dependentId of outgoing.get(id)) {
      const nextDegree = indegree.get(dependentId) - 1;

      indegree.set(dependentId, nextDegree);

      if (nextDegree === 0) {
        queue.push(dependentId);
      }
    }
  }

  if (visitedCount !== objects.length) {
    collector.add(
      CODE.CYCLIC_DEPENDENCY,
      "dependencies",
      "Cyclic object dependency detected.",
    );
  }

  return createReport(collector, {
    edgeCount,
    visitedCount,
    objectCount: objects.length,
    acyclic: collector.valid,
  });
}

// ============================================================
// 16. CANONICAL WORKSPACE SNAPSHOT
// ============================================================

const SNAPSHOT_KEYS = Object.freeze([
  "workspaceId",
  "revision",
  "lengthUnit",
  "angleUnit",
  "handedness",
  "upAxis",
  "eulerConvention",
  "transformSpace",
  "objects",
  "selectedIds",
  "activeId",
  "referenceCoverage",
]);

export function validateObjectCommandSnapshot(snapshot) {
  const serialization = validateObjectCommandData(snapshot);

  if (!serialization.valid) {
    return serialization;
  }

  if (!hasExactKeys(snapshot, SNAPSHOT_KEYS)) {
    return failure(
      CODE.INVALID_SNAPSHOT,
      "snapshot",
      "Invalid workspace snapshot adapter.",
    );
  }

  const collector = createCollector();

  if (!isIdentifier(snapshot.workspaceId)) {
    collector.add(
      CODE.INVALID_IDENTIFIER,
      "snapshot.workspaceId",
      "Invalid workspace identifier.",
    );
  }

  if (!isRevision(snapshot.revision)) {
    collector.add(
      CODE.INVALID_REVISION,
      "snapshot.revision",
      "Invalid workspace revision.",
    );
  }

  for (const [key, expected] of Object.entries(OBJECT_COMMAND_COORDINATES)) {
    if (snapshot[key] !== expected) {
      collector.add(
        CODE.UNSUPPORTED_TRANSFORM,
        `snapshot.${key}`,
        "Workspace coordinate contract mismatch.",
      );
    }
  }

  if (snapshot.referenceCoverage !== "object-id-references-only") {
    collector.add(
      CODE.INTEGRATION_UNVERIFIED,
      "snapshot.referenceCoverage",
      "Explicit object reference coverage is required.",
    );
  }

  if (
    !Array.isArray(snapshot.objects) ||
    snapshot.objects.length > LIMITS.maximumObjects
  ) {
    collector.add(
      CODE.RESOURCE_LIMIT,
      "snapshot.objects",
      "Workspace object budget exceeded.",
    );

    return createReport(collector);
  }

  const ids = new Set();

  const names = new Set();

  for (const object of snapshot.objects) {
    const report = validateObjectCommandObject(object);

    collector.append(report);

    if (!report.valid) {
      continue;
    }

    if (ids.has(object.id)) {
      collector.add(
        CODE.DUPLICATE_IDENTIFIER,
        "snapshot.objects",
        `Duplicate object identifier: ${object.id}.`,
      );
    }

    ids.add(object.id);

    const nameKey = getObjectNameCollisionKey(object.name);

    if (names.has(nameKey)) {
      collector.add(
        CODE.DUPLICATE_NAME,
        "snapshot.objects",
        `Duplicate object name: ${object.name}.`,
      );
    }

    names.add(nameKey);
  }

  collector.append(
    validateObjectIdentifierList(snapshot.selectedIds, {
      path: "snapshot.selectedIds",
    }),
  );

  if (!collector.valid) {
    return createReport(collector);
  }

  for (const id of snapshot.selectedIds) {
    if (!ids.has(id)) {
      collector.add(
        CODE.INVALID_SELECTION,
        "snapshot.selectedIds",
        `Selected object does not exist: ${id}.`,
      );
    }
  }

  if (
    snapshot.activeId !== null &&
    (!isIdentifier(snapshot.activeId) ||
      !snapshot.selectedIds.includes(snapshot.activeId))
  ) {
    collector.add(
      CODE.INVALID_SELECTION,
      "snapshot.activeId",
      "Active object must belong to the current selection.",
    );
  }

  const index = createObjectIndex(snapshot.objects);

  const hierarchy = inspectHierarchy(snapshot.objects, index);

  const dependencies = inspectDependencies(snapshot.objects, index);

  collector.append(hierarchy);

  collector.append(dependencies);

  return createReport(collector, {
    objectCount: snapshot.objects.length,

    selectedCount: snapshot.selectedIds.length,

    hierarchyDepth: hierarchy.maximumDepth ?? null,

    dependencyEdges: dependencies.edgeCount ?? null,

    externalReferenceCoverageVerified: false,

    actualWorkspaceIntegrationVerified: false,
  });
}

export function createObjectCommandSnapshot(input) {
  requireValid(
    validateObjectCommandSnapshot(input),
    "Invalid object command workspace snapshot.",
  );

  return immutableData(input);
}

export function tryCreateObjectCommandSnapshot(input) {
  return safeFactory(createObjectCommandSnapshot, input);
}

// ============================================================
// 17. PUBLIC HIERARCHY AND DEPENDENCY REPORTS
// ============================================================

export function validateObjectCommandHierarchy(snapshot) {
  const report = validateObjectCommandSnapshot(snapshot);

  if (!report.valid) {
    return report;
  }

  return inspectHierarchy(
    snapshot.objects,
    createObjectIndex(snapshot.objects),
  );
}

export function validateObjectCommandDependencies(snapshot) {
  const report = validateObjectCommandSnapshot(snapshot);

  if (!report.valid) {
    return report;
  }

  return inspectDependencies(
    snapshot.objects,
    createObjectIndex(snapshot.objects),
  );
}

export function getObjectCommandRelationships(snapshot, objectId) {
  requireValid(
    validateObjectCommandSnapshot(snapshot),
    "Invalid workspace snapshot.",
  );

  const index = createObjectIndex(snapshot.objects);

  const object = index.get(objectId);

  if (!object) {
    throw new ObjectCommandError(
      "Object does not exist.",
      failure(CODE.OBJECT_NOT_FOUND, "objectId", "Object not found."),
    );
  }

  const children = createChildrenIndex(snapshot.objects);

  const dependents = createDependentsIndex(snapshot.objects);

  const ancestors = [];

  let current = object;

  while (current.parentId !== null) {
    ancestors.push(current.parentId);

    current = index.get(current.parentId);
  }

  return immutableData({
    objectId,

    parentId: object.parentId,

    ancestorIds: ancestors,

    childIds: children.get(objectId) ?? [],

    dependencyIds: object.dependencyIds,

    dependentIds: dependents.get(objectId) ?? [],
  });
}

// ============================================================
// 18. OBJECT COMMAND DESCRIPTOR CONTRACT
// ============================================================

const DESCRIPTOR_KEYS = Object.freeze([
  "id",
  "type",
  "contractVersion",
  "mode",
  "objectIds",
  "payload",
  "lengthUnit",
  "angleUnit",
  "executionEnabled",
  "materializationEnabled",
]);

export function isSupportedObjectCommand(type) {
  return OBJECT_COMMAND_SUPPORTED_TYPES.includes(type);
}

export function isDelegatedObjectCommand(type) {
  return OBJECT_COMMAND_DELEGATED_TYPES.includes(type);
}

export function validateObjectCommandDescriptor(descriptor) {
  const serialization = validateObjectCommandData(descriptor);

  if (!serialization.valid) {
    return serialization;
  }

  if (!hasExactKeys(descriptor, DESCRIPTOR_KEYS)) {
    return failure(
      CODE.INVALID_DESCRIPTOR,
      "descriptor",
      "Invalid object command descriptor structure.",
    );
  }

  const collector = createCollector();

  collector.append(validateObjectCommandIdentifier(descriptor.id));

  if (!isSupportedObjectCommand(descriptor.type)) {
    collector.add(
      CODE.UNSUPPORTED_OPERATION,
      "descriptor.type",
      "Unsupported or delegated object command.",
    );

    return createReport(collector);
  }

  if (
    descriptor.contractVersion !== OBJECT_COMMANDS_CONTRACT_VERSION ||
    descriptor.mode !== OBJECT_COMMANDS_MODE
  ) {
    collector.add(
      CODE.INVALID_DESCRIPTOR,
      "descriptor",
      "Object command contract version mismatch.",
    );
  }

  if (descriptor.lengthUnit !== "mm" || descriptor.angleUnit !== "rad") {
    collector.add(
      CODE.INVALID_DESCRIPTOR,
      "descriptor.units",
      "Unsupported command units.",
    );
  }

  if (
    descriptor.executionEnabled !== false ||
    descriptor.materializationEnabled !== false
  ) {
    collector.add(
      CODE.RESTRICTED_CAPABILITY,
      "descriptor",
      "Command execution must remain disabled.",
    );
  }

  collector.append(
    validateObjectIdentifierList(descriptor.objectIds, {
      minimum: descriptor.type === TYPE.CREATE ? 0 : 1,

      maximum:
        descriptor.type === TYPE.CREATE ? 0 : LIMITS.maximumAffectedObjects,
    }),
  );

  switch (descriptor.type) {
    case TYPE.CREATE: {
      if (
        !hasExactKeys(descriptor.payload, ["objects"]) ||
        !Array.isArray(descriptor.payload.objects) ||
        descriptor.payload.objects.length < 1 ||
        descriptor.payload.objects.length > LIMITS.maximumAffectedObjects
      ) {
        collector.add(
          CODE.INVALID_DESCRIPTOR,
          "descriptor.payload.objects",
          "Invalid object creation collection.",
        );

        break;
      }

      const ids = new Set();

      const names = new Set();

      for (const object of descriptor.payload.objects) {
        const report = validateObjectCommandObject(object);

        collector.append(report);

        if (!report.valid) {
          continue;
        }

        if (object.revision !== 0 || object.protected !== false) {
          collector.add(
            CODE.INVALID_OBJECT,
            "descriptor.payload.objects",
            "New objects must have revision zero and cannot introduce protection privileges.",
          );
        }

        if (ids.has(object.id)) {
          collector.add(
            CODE.DUPLICATE_IDENTIFIER,
            "descriptor.payload.objects",
            "Duplicate proposed object identifier.",
          );
        }

        ids.add(object.id);

        const nameKey = getObjectNameCollisionKey(object.name);

        if (names.has(nameKey)) {
          collector.add(
            CODE.DUPLICATE_NAME,
            "descriptor.payload.objects",
            "Duplicate proposed object name.",
          );
        }

        names.add(nameKey);
      }

      break;
    }

    case TYPE.RENAME: {
      if (
        !hasExactKeys(descriptor.payload, ["renames"]) ||
        !Array.isArray(descriptor.payload.renames) ||
        descriptor.payload.renames.length !== descriptor.objectIds.length
      ) {
        collector.add(
          CODE.INVALID_DESCRIPTOR,
          "descriptor.payload.renames",
          "Each target object requires exactly one rename entry.",
        );

        break;
      }

      const ids = new Set();

      for (const entry of descriptor.payload.renames) {
        if (
          !hasExactKeys(entry, ["objectId", "name"]) ||
          !descriptor.objectIds.includes(entry.objectId) ||
          ids.has(entry.objectId)
        ) {
          collector.add(
            CODE.INVALID_DESCRIPTOR,
            "descriptor.payload.renames",
            "Invalid or duplicate rename target.",
          );

          continue;
        }

        ids.add(entry.objectId);

        collector.append(validateObjectCommandName(entry.name));
      }

      break;
    }

    case TYPE.VISIBILITY: {
      if (
        !hasExactKeys(descriptor.payload, ["visible"]) ||
        typeof descriptor.payload.visible !== "boolean"
      ) {
        collector.add(
          CODE.INVALID_DESCRIPTOR,
          "descriptor.payload.visible",
          "Visibility must be an explicit boolean.",
        );
      }

      break;
    }

    case TYPE.LOCK: {
      if (
        !hasExactKeys(descriptor.payload, ["locked"]) ||
        typeof descriptor.payload.locked !== "boolean"
      ) {
        collector.add(
          CODE.INVALID_DESCRIPTOR,
          "descriptor.payload.locked",
          "Lock state must be an explicit boolean.",
        );
      }

      break;
    }

    default:
      collector.add(
        CODE.UNSUPPORTED_OPERATION,
        "descriptor.type",
        "Unsupported object command.",
      );
  }

  return createReport(collector);
}

// ============================================================
// 19. IMMUTABLE COMMAND FACTORIES
// ============================================================

export function createObjectCommandDescriptor(input) {
  requireValid(
    validateObjectCommandData(input),
    "Invalid command descriptor input.",
  );

  if (!hasExactKeys(input, ["id", "type", "objectIds", "payload"])) {
    throw new ObjectCommandError(
      "Invalid descriptor input structure.",
      failure(
        CODE.INVALID_DESCRIPTOR,
        "input",
        "Unexpected or missing command properties.",
      ),
    );
  }

  const descriptor = {
    id: input.id,

    type: input.type,

    contractVersion: OBJECT_COMMANDS_CONTRACT_VERSION,

    mode: OBJECT_COMMANDS_MODE,

    objectIds: input.objectIds,

    payload: input.payload,

    lengthUnit: "mm",

    angleUnit: "rad",

    executionEnabled: false,

    materializationEnabled: false,
  };

  requireValid(
    validateObjectCommandDescriptor(descriptor),
    "Invalid object command descriptor.",
  );

  return immutableData(descriptor);
}

export function tryCreateObjectCommandDescriptor(input) {
  return safeFactory(createObjectCommandDescriptor, input);
}

export function createObjectCreationDescriptor({ id, objects }) {
  return createObjectCommandDescriptor({
    id,

    type: TYPE.CREATE,

    objectIds: [],

    payload: { objects },
  });
}

export function createObjectRenameDescriptor({ id, renames }) {
  requireValid(validateObjectCommandData(renames), "Invalid rename input.");

  if (!Array.isArray(renames)) {
    throw new ObjectCommandError(
      "Rename entries must be an array.",
      failure(CODE.INVALID_DESCRIPTOR, "renames", "Invalid rename collection."),
    );
  }

  const normalized = renames.map((entry) => {
    if (!hasExactKeys(entry, ["objectId", "name"])) {
      throw new ObjectCommandError(
        "Invalid rename entry.",
        failure(
          CODE.INVALID_DESCRIPTOR,
          "renames",
          "Invalid rename entry structure.",
        ),
      );
    }

    return {
      objectId: entry.objectId,

      name: normalizeObjectCommandName(entry.name),
    };
  });

  return createObjectCommandDescriptor({
    id,

    type: TYPE.RENAME,

    objectIds: normalized.map((entry) => entry.objectId),

    payload: {
      renames: normalized,
    },
  });
}

export function createObjectVisibilityDescriptor({ id, objectIds, visible }) {
  return createObjectCommandDescriptor({
    id,

    type: TYPE.VISIBILITY,

    objectIds,

    payload: { visible },
  });
}

export function createObjectLockDescriptor({ id, objectIds, locked }) {
  return createObjectCommandDescriptor({
    id,

    type: TYPE.LOCK,

    objectIds,

    payload: { locked },
  });
}

export function createObjectUnlockDescriptor({ id, objectIds }) {
  return createObjectLockDescriptor({
    id,

    objectIds,

    locked: false,
  });
}

// ============================================================
// 20. DETERMINISTIC PROPOSED IDENTIFIERS
// ============================================================
//
// Identifiers are deterministic, not random.
//
// Existing identifiers are never silently replaced.
// ============================================================

export function createProposedObjectIdentifier({
  commandId,
  index,
  existingIds = [],
}) {
  requireValid(
    validateObjectCommandIdentifier(commandId),
    "Invalid command identifier.",
  );

  requireValid(
    validateObjectCommandData(existingIds),
    "Invalid existing identifier collection.",
  );

  requireValid(
    validateObjectIdentifierList(existingIds, {
      maximum: LIMITS.maximumObjects,
    }),
    "Invalid existing identifiers.",
  );

  if (
    !Number.isSafeInteger(index) ||
    index < 0 ||
    index >= LIMITS.maximumAffectedObjects
  ) {
    throw new ObjectCommandError(
      "Invalid proposed object index.",
      failure(
        CODE.RESOURCE_LIMIT,
        "index",
        "Proposed object index exceeds its bounds.",
      ),
    );
  }

  const id = `${commandId}:object:${index + 1}`;

  requireValid(
    validateObjectCommandIdentifier(id),
    "Proposed identifier exceeds its bounds.",
  );

  if (existingIds.includes(id)) {
    throw new ObjectCommandError(
      "Proposed object identifier already exists.",
      failure(
        CODE.DUPLICATE_IDENTIFIER,
        "id",
        "Deterministic identifier collision.",
      ),
    );
  }

  return id;
}

// ============================================================
// 21. SELECTION VALIDATION
// ============================================================

function validateSelectionInternal(descriptor, snapshot) {
  const collector = createCollector();

  if (descriptor.type === TYPE.CREATE) {
    return createReport(collector, {
      selectedCount: 0,
    });
  }

  const selectedIds = new Set(snapshot.selectedIds);

  if (
    selectedIds.size !== descriptor.objectIds.length ||
    descriptor.objectIds.some((id) => !selectedIds.has(id))
  ) {
    collector.add(
      CODE.INVALID_SELECTION,
      "descriptor.objectIds",
      "Command targets must exactly match the current workspace selection.",
    );
  }

  return createReport(collector, {
    selectedCount: descriptor.objectIds.length,
  });
}

export function validateObjectCommandSelection(descriptor, snapshot) {
  const collector = createCollector();

  collector.append(validateObjectCommandDescriptor(descriptor));

  collector.append(validateObjectCommandSnapshot(snapshot));

  if (!collector.valid) {
    return createReport(collector);
  }

  return validateSelectionInternal(descriptor, snapshot);
}

// ============================================================
// 22. OBJECT PROTECTION VALIDATION
// ============================================================

function inspectAncestorProtection(object, index) {
  const collector = createCollector();

  let current = object;

  let depth = 0;

  while (current.parentId !== null) {
    depth += 1;

    if (depth > LIMITS.maximumHierarchyDepth) {
      collector.add(
        CODE.RESOURCE_LIMIT,
        "hierarchy",
        "Ancestor traversal budget exceeded.",
      );

      break;
    }

    current = index.get(current.parentId);

    if (!current) {
      collector.add(
        CODE.INVALID_HIERARCHY,
        "parentId",
        "Missing ancestor object.",
      );

      break;
    }

    if (current.protected || current.locked || !current.visible) {
      collector.add(
        CODE.PROTECTED_ANCESTOR,
        `objects.${object.id}`,
        "An ancestor is protected, locked or hidden.",
      );

      break;
    }
  }

  return createReport(collector);
}

function inspectTargetProtection(
  object,
  descriptor,
  index,
  children,
  dependents,
) {
  const collector = createCollector();

  if (object.protected) {
    collector.add(
      CODE.PROTECTED_OBJECT,
      `objects.${object.id}`,
      "Protected objects cannot be modified.",
    );
  }

  const explicitUnlock =
    descriptor.type === TYPE.LOCK && descriptor.payload.locked === false;

  const explicitShow =
    descriptor.type === TYPE.VISIBILITY && descriptor.payload.visible === true;

  if (object.locked && !explicitUnlock) {
    collector.add(
      CODE.LOCKED_OBJECT,
      `objects.${object.id}`,
      "Locked objects require explicit unlocking.",
    );
  }

  if (!object.visible && !explicitShow) {
    collector.add(
      CODE.HIDDEN_OBJECT,
      `objects.${object.id}`,
      "Hidden objects require explicit visibility restoration.",
    );
  }

  collector.append(inspectAncestorProtection(object, index));

  const visibilityChanged =
    descriptor.type === TYPE.VISIBILITY &&
    object.visible !== descriptor.payload.visible;

  const lockChanged =
    descriptor.type === TYPE.LOCK &&
    object.locked !== descriptor.payload.locked;

  if (visibilityChanged || lockChanged) {
    if ((children.get(object.id) ?? []).length > 0) {
      collector.add(
        CODE.INVALID_HIERARCHY,
        `objects.${object.id}`,
        "Implicit descendant visibility or lock changes are unsupported.",
      );
    }

    if ((dependents.get(object.id) ?? []).length > 0) {
      collector.add(
        CODE.DEPENDENCY_CONFLICT,
        `objects.${object.id}`,
        "Dependent object effects require a verified integration contract.",
      );
    }
  }

  return createReport(collector);
}

// ============================================================
// 23. OBJECT CREATION SAFETY
// ============================================================

function inspectCreation(descriptor, snapshot) {
  const collector = createCollector();

  const proposed = descriptor.payload.objects;

  if (snapshot.objects.length + proposed.length > LIMITS.maximumObjects) {
    collector.add(
      CODE.RESOURCE_LIMIT,
      "objects",
      "Proposed creation exceeds workspace capacity.",
    );

    return createReport(collector);
  }

  const existingIndex = createObjectIndex(snapshot.objects);

  const ids = new Set(snapshot.objects.map((object) => object.id));

  const names = new Set(
    snapshot.objects.map((object) => getObjectNameCollisionKey(object.name)),
  );

  for (const object of proposed) {
    if (ids.has(object.id)) {
      collector.add(
        CODE.DUPLICATE_IDENTIFIER,
        `objects.${object.id}`,
        "Proposed identifier already exists.",
      );
    }

    ids.add(object.id);

    const nameKey = getObjectNameCollisionKey(object.name);

    if (names.has(nameKey)) {
      collector.add(
        CODE.DUPLICATE_NAME,
        `objects.${object.id}.name`,
        "Proposed name already exists.",
      );
    }

    names.add(nameKey);

    // Parent-relative transforms are not supported.
    // New objects must remain at the workspace root.
    if (object.parentId !== null) {
      collector.add(
        CODE.UNSUPPORTED_TRANSFORM,
        `objects.${object.id}.parentId`,
        "Creation beneath a parent requires verified transform integration.",
      );
    }

    if (object.locked || !object.visible || object.protected) {
      collector.add(
        CODE.INVALID_OBJECT,
        `objects.${object.id}`,
        "New objects must be visible, unlocked and unprotected.",
      );
    }

    for (const referenceId of object.dependencyIds) {
      const reference = existingIndex.get(referenceId);

      if (
        reference &&
        (reference.protected || reference.locked || !reference.visible)
      ) {
        collector.add(
          CODE.DEPENDENCY_CONFLICT,
          `objects.${object.id}.dependencyIds`,
          "Cannot introduce dependencies on protected, locked or hidden objects.",
        );
      }

      if (reference) {
        collector.append(inspectAncestorProtection(reference, existingIndex));
      }
    }
  }

  if (!collector.valid) {
    return createReport(collector);
  }

  const combined = {
    ...snapshot,

    objects: [...snapshot.objects, ...proposed],
  };

  collector.append(validateObjectCommandSnapshot(combined));

  return createReport(collector, {
    proposedCount: proposed.length,

    resultingObjectCount: combined.objects.length,
  });
}

// ============================================================
// 24. ATOMIC RENAME VALIDATION
// ============================================================
//
// Names are validated against the final proposed
// object collection, allowing atomic name swaps.
//
// No sequential rename is performed.
// ============================================================

function inspectRename(descriptor, snapshot) {
  const collector = createCollector();

  const renameMap = new Map(
    descriptor.payload.renames.map((entry) => [entry.objectId, entry.name]),
  );

  const names = new Map();

  for (const object of snapshot.objects) {
    const name = renameMap.get(object.id) ?? object.name;

    const key = getObjectNameCollisionKey(name);

    if (names.has(key)) {
      collector.add(
        CODE.DUPLICATE_NAME,
        `objects.${object.id}.name`,
        `Proposed name collides with object ${names.get(key)}.`,
      );
    }

    names.set(key, object.id);
  }

  return createReport(collector);
}

// ============================================================
// 25. CENTRALIZED COMMAND ELIGIBILITY
// ============================================================

export function validateObjectCommandEligibility(descriptor, snapshot) {
  const collector = createCollector();

  collector.append(validateObjectCommandDescriptor(descriptor));

  collector.append(validateObjectCommandSnapshot(snapshot));

  collector.append(inspectObjectCommandRestrictions());

  if (!collector.valid) {
    return createReport(collector);
  }

  if (descriptor.type === TYPE.CREATE) {
    return inspectCreation(descriptor, snapshot);
  }

  collector.append(validateSelectionInternal(descriptor, snapshot));

  const index = createObjectIndex(snapshot.objects);

  const children = createChildrenIndex(snapshot.objects);

  const dependents = createDependentsIndex(snapshot.objects);

  for (const id of descriptor.objectIds) {
    const object = index.get(id);

    if (!object) {
      collector.add(
        CODE.OBJECT_NOT_FOUND,
        `objects.${id}`,
        "Target object does not exist.",
      );

      continue;
    }

    collector.append(
      inspectTargetProtection(object, descriptor, index, children, dependents),
    );
  }

  if (collector.valid && descriptor.type === TYPE.RENAME) {
    collector.append(inspectRename(descriptor, snapshot));
  }

  return createReport(collector, {
    affectedObjectCount: descriptor.objectIds.length,
  });
}

// ============================================================
// 26. SNAPSHOT IDENTITY
// ============================================================
//
// Exact canonical snapshot comparison is used.
//
// This deliberately avoids weak hash collisions.
// The token is not an authentication credential.
//
// The request payload budget still applies.
// ============================================================

export function createObjectCommandSnapshotToken(snapshot) {
  requireValid(
    validateObjectCommandSnapshot(snapshot),
    "Invalid snapshot token source.",
  );

  return canonicalString(snapshot);
}

// ============================================================
// 27. REVISION-PROTECTED REQUEST CONTRACT
// ============================================================

const REQUEST_KEYS = Object.freeze([
  "requestId",
  "descriptor",
  "workspaceId",
  "expectedWorkspaceRevision",
  "expectedObjectRevisions",
  "expectedSnapshotToken",
  "contractVersion",
  "mode",
  "executionEnabled",
  "materializationEnabled",
]);

function getExpectedObjectRevisions(snapshot) {
  return snapshot.objects
    .map((object) => ({
      objectId: object.id,
      revision: object.revision,
    }))
    .sort((first, second) => compareText(first.objectId, second.objectId));
}

export function validateObjectCommandRequest(request, snapshot) {
  const serialization = validateObjectCommandData(request);

  if (!serialization.valid) {
    return serialization;
  }

  if (!hasExactKeys(request, REQUEST_KEYS)) {
    return failure(
      CODE.INVALID_REQUEST,
      "request",
      "Invalid object command request structure.",
    );
  }

  const collector = createCollector();

  collector.append(
    validateObjectCommandIdentifier(request.requestId, "request.requestId"),
  );

  collector.append(validateObjectCommandDescriptor(request.descriptor));

  collector.append(validateObjectCommandSnapshot(snapshot));

  if (
    request.contractVersion !== OBJECT_COMMANDS_CONTRACT_VERSION ||
    request.mode !== OBJECT_COMMANDS_MODE
  ) {
    collector.add(
      CODE.INVALID_REQUEST,
      "request",
      "Unsupported request contract.",
    );
  }

  if (
    request.executionEnabled !== false ||
    request.materializationEnabled !== false
  ) {
    collector.add(
      CODE.RESTRICTED_CAPABILITY,
      "request",
      "Active request execution is forbidden.",
    );
  }

  if (!collector.valid) {
    return createReport(collector);
  }

  if (
    request.workspaceId !== snapshot.workspaceId ||
    request.expectedWorkspaceRevision !== snapshot.revision
  ) {
    collector.add(
      CODE.STALE_WORKSPACE,
      "request.expectedWorkspaceRevision",
      "Workspace identity or revision changed.",
    );
  }

  if (
    !sameData(
      request.expectedObjectRevisions,
      getExpectedObjectRevisions(snapshot),
    )
  ) {
    collector.add(
      CODE.STALE_OBJECT,
      "request.expectedObjectRevisions",
      "One or more source object revisions changed.",
    );
  }

  if (request.expectedSnapshotToken !== canonicalString(snapshot)) {
    collector.add(
      CODE.STALE_SNAPSHOT,
      "request.expectedSnapshotToken",
      "Source snapshot contents changed.",
    );
  }

  if (!collector.valid) {
    return createReport(collector);
  }

  collector.append(
    validateObjectCommandEligibility(request.descriptor, snapshot),
  );

  return createReport(collector, {
    freshnessVerified: collector.valid,
  });
}

export function createObjectCommandRequest({
  requestId,
  descriptor,
  snapshot,
}) {
  requireValid(
    validateObjectCommandIdentifier(requestId),
    "Invalid request identifier.",
  );

  requireValid(
    validateObjectCommandEligibility(descriptor, snapshot),
    "Object command is not eligible.",
  );

  const request = {
    requestId,

    descriptor,

    workspaceId: snapshot.workspaceId,

    expectedWorkspaceRevision: snapshot.revision,

    expectedObjectRevisions: getExpectedObjectRevisions(snapshot),

    expectedSnapshotToken: canonicalString(snapshot),

    contractVersion: OBJECT_COMMANDS_CONTRACT_VERSION,

    mode: OBJECT_COMMANDS_MODE,

    executionEnabled: false,

    materializationEnabled: false,
  };

  requireValid(
    validateObjectCommandRequest(request, snapshot),
    "Invalid object command request.",
  );

  return immutableData(request);
}

export function tryCreateObjectCommandRequest(input) {
  return safeFactory(createObjectCommandRequest, input);
}

// ============================================================
// 28. DISABLED COMMAND HISTORY FOUNDATION
// ============================================================

function createHistoryMetadata(request, proposals) {
  return {
    commandId: request.descriptor.id,

    commandType: request.descriptor.type,

    requestId: request.requestId,

    workspaceId: request.workspaceId,

    expectedWorkspaceRevision: request.expectedWorkspaceRevision,

    affectedObjectIds: proposals
      .filter((proposal) => proposal.changed)
      .map((proposal) => proposal.objectId),

    recordable: false,

    recorded: false,

    undoEnabled: false,

    redoEnabled: false,

    undoOperations: [],

    redoOperations: [],

    persistenceEnabled: false,

    atomic: true,
  };
}

// ============================================================
// 29. OBJECT PROPOSAL FOUNDATION
// ============================================================

function createObjectProposal({ operation, before, after }) {
  const changed = before === null || !sameData(before, after);

  return {
    objectId: after?.id ?? before?.id,

    operation,

    expectedRevision: before?.revision ?? null,

    proposedRevision: after?.revision ?? null,

    before: before === null ? null : cloneData(before),

    after: after === null ? null : cloneData(after),

    changed,

    committed: false,

    executionEnabled: false,

    materializationEnabled: false,

    geometryGenerated: false,
  };
}

function buildObjectProposals(descriptor, snapshot) {
  if (descriptor.type === TYPE.CREATE) {
    return descriptor.payload.objects.map((object) =>
      createObjectProposal({
        operation: TYPE.CREATE,

        before: null,

        after: object,
      }),
    );
  }

  const index = createObjectIndex(snapshot.objects);

  const renameMap =
    descriptor.type === TYPE.RENAME
      ? new Map(
          descriptor.payload.renames.map((entry) => [
            entry.objectId,
            entry.name,
          ]),
        )
      : null;

  return descriptor.objectIds.map((id) => {
    const before = index.get(id);

    const after = cloneData(before);

    switch (descriptor.type) {
      case TYPE.RENAME:
        after.name = renameMap.get(id);
        break;

      case TYPE.VISIBILITY:
        after.visible = descriptor.payload.visible;
        break;

      case TYPE.LOCK:
        after.locked = descriptor.payload.locked;
        break;

      default:
        throw new Error("Unsupported object proposal type.");
    }

    if (!sameData(before, after)) {
      after.revision = before.revision + 1;
    }

    return createObjectProposal({
      operation: descriptor.type,

      before,

      after,
    });
  });
}

// ============================================================
// 30. SELECTION CLEANUP PROPOSAL
// ============================================================
//
// Hiding an object proposes removal from selection.
//
// Showing or creating an object does not select it.
//
// Locking an object preserves selection.
// ============================================================

function buildSelectionProposal(snapshot, proposals) {
  const hiddenIds = new Set(
    proposals
      .filter((proposal) => proposal.after?.visible === false)
      .map((proposal) => proposal.objectId),
  );

  const selectedIds = snapshot.selectedIds.filter((id) => !hiddenIds.has(id));

  const activeId = selectedIds.includes(snapshot.activeId)
    ? snapshot.activeId
    : null;

  return {
    before: {
      selectedIds: [...snapshot.selectedIds],

      activeId: snapshot.activeId,
    },

    after: {
      selectedIds,

      activeId,
    },

    removedIds: snapshot.selectedIds.filter((id) => hiddenIds.has(id)),

    changed:
      !sameData(selectedIds, snapshot.selectedIds) ||
      activeId !== snapshot.activeId,

    automaticSelectionEnabled: false,

    committed: false,
  };
}

// ============================================================
// 31. PROPOSED SNAPSHOT VALIDATION
// ============================================================

function buildProposedSnapshot(snapshot, proposals, selection) {
  const replacements = new Map();

  const additions = [];

  for (const proposal of proposals) {
    if (proposal.before === null) {
      additions.push(proposal.after);
    } else {
      replacements.set(proposal.objectId, proposal.after);
    }
  }

  const changed =
    proposals.some((proposal) => proposal.changed) || selection.changed;

  return {
    ...snapshot,

    revision: snapshot.revision + (changed ? 1 : 0),

    objects: [
      ...snapshot.objects.map(
        (object) => replacements.get(object.id) ?? object,
      ),

      ...additions,
    ],

    selectedIds: selection.after.selectedIds,

    activeId: selection.after.activeId,
  };
}

// ============================================================
// 32. ATOMIC FAILURE RESULT
// ============================================================

function createFailedBatch(report, status = STATUS.INVALID) {
  return immutableData({
    version: OBJECT_COMMANDS_VERSION,

    contractVersion: OBJECT_COMMANDS_CONTRACT_VERSION,

    mode: OBJECT_COMMANDS_MODE,

    status,

    valid: false,

    atomic: true,

    proposalCount: 0,

    affectedObjectCount: 0,

    changedObjectCount: 0,

    proposals: [],

    selection: null,

    proposedWorkspaceRevision: null,

    history: null,

    issues: report.issues ?? [],

    committed: false,

    executionEnabled: false,

    materializationEnabled: false,

    workspaceMutated: false,

    geometryGenerated: false,

    persistenceEnabled: false,
  });
}

function getFailureStatus(report) {
  const codes = new Set(report.issues.map((issue) => issue.code));

  if (
    codes.has(CODE.STALE_WORKSPACE) ||
    codes.has(CODE.STALE_OBJECT) ||
    codes.has(CODE.STALE_SNAPSHOT)
  ) {
    return STATUS.STALE;
  }

  if (
    codes.has(CODE.RESTRICTED_CAPABILITY) ||
    codes.has(CODE.UNSUPPORTED_OPERATION) ||
    codes.has(CODE.UNSUPPORTED_TRANSFORM) ||
    codes.has(CODE.INTEGRATION_UNVERIFIED)
  ) {
    return STATUS.BLOCKED;
  }

  return STATUS.INVALID;
}

// ============================================================
// 33. PURE ATOMIC BATCH PROPOSAL
// ============================================================

export function createObjectCommandProposal(request, snapshot) {
  try {
    const validation = validateObjectCommandRequest(request, snapshot);

    if (!validation.valid) {
      return createFailedBatch(validation, getFailureStatus(validation));
    }

    const proposals = buildObjectProposals(request.descriptor, snapshot);

    if (proposals.length > LIMITS.maximumAffectedObjects) {
      return createFailedBatch(
        failure(
          CODE.RESOURCE_LIMIT,
          "proposals",
          "Affected object budget exceeded.",
        ),
      );
    }

    const selection = buildSelectionProposal(snapshot, proposals);

    const proposedSnapshot = buildProposedSnapshot(
      snapshot,
      proposals,
      selection,
    );

    const finalValidation = validateObjectCommandSnapshot(proposedSnapshot);

    if (!finalValidation.valid) {
      return createFailedBatch(finalValidation);
    }

    const changedCount = proposals.filter(
      (proposal) => proposal.changed,
    ).length;

    const result = {
      version: OBJECT_COMMANDS_VERSION,

      contractVersion: OBJECT_COMMANDS_CONTRACT_VERSION,

      mode: OBJECT_COMMANDS_MODE,

      requestId: request.requestId,

      commandId: request.descriptor.id,

      commandType: request.descriptor.type,

      workspaceId: snapshot.workspaceId,

      expectedWorkspaceRevision: snapshot.revision,

      proposedWorkspaceRevision: proposedSnapshot.revision,

      status: STATUS.READY,

      valid: true,

      atomic: true,

      proposalCount: proposals.length,

      affectedObjectCount: proposals.length,

      changedObjectCount: changedCount,

      proposals,

      selection,

      sourceObjectCount: snapshot.objects.length,

      proposedObjectCount: proposedSnapshot.objects.length,

      history: createHistoryMetadata(request, proposals),

      issues: [],

      committed: false,

      executionEnabled: false,

      materializationEnabled: false,

      workspaceMutated: false,

      geometryGenerated: false,

      persistenceEnabled: false,
    };

    const serialization = validateObjectCommandData(result);

    if (!serialization.valid) {
      return createFailedBatch(serialization);
    }

    return immutableData(result);
  } catch {
    return createFailedBatch(
      failure(
        CODE.INVALID_PROPOSAL,
        "proposal",
        "Object proposal construction failed safely.",
      ),
    );
  }
}

// ============================================================
// 34. ATOMIC PROPOSAL VALIDATION
// ============================================================
//
// Rebuild the proposal from the original request
// and current snapshot, then compare exactly.
//
// Modified or forged proposal contents are rejected.
// ============================================================

export function validateObjectCommandBatchProposal(
  proposal,
  request,
  snapshot,
) {
  const serialization = validateObjectCommandData(proposal);

  if (!serialization.valid) {
    return serialization;
  }

  const expected = createObjectCommandProposal(request, snapshot);

  if (!expected.valid) {
    const collector = createCollector();

    collector.append({
      valid: false,
      issues: expected.issues,
    });

    return createReport(collector);
  }

  if (!sameData(proposal, expected)) {
    return failure(
      CODE.INVALID_PROPOSAL,
      "proposal",
      "Proposal differs from the deterministic validated result.",
    );
  }

  return createReport(createCollector(), {
    atomic: true,

    proposalCount: expected.proposalCount,

    changedObjectCount: expected.changedObjectCount,

    proposalVerified: true,

    committed: false,
  });
}

// ============================================================
// 35. DELEGATED DUPLICATE / DELETE ADAPTERS
// ============================================================
//
// Existing duplicate and delete modules own their
// individual command contracts.
//
// This module never calls their proposal builders.
//
// An explicit external adapter is required to
// validate the complete upstream proposal against
// its original request and source snapshot.
//
// Successful validation does not grant permission
// to execute or materialize anything.
// ============================================================

export function getDelegatedObjectCommandModule(type) {
  switch (type) {
    case TYPE.DUPLICATE:
      return duplicateCommand;

    case TYPE.DELETE:
      return deleteCommand;

    default:
      return null;
  }
}

export function validateDelegatedObjectCommandProposal({
  type,
  proposal,
  request,
  snapshot,
  validateUpstream,
}) {
  const collector = createCollector();

  if (!isDelegatedObjectCommand(type)) {
    return failure(
      CODE.UNSUPPORTED_OPERATION,
      "type",
      "Unsupported delegated object command.",
    );
  }

  for (const [path, value] of [
    ["proposal", proposal],
    ["request", request],
    ["snapshot", snapshot],
  ]) {
    collector.append(validateObjectCommandData(value), path);
  }

  if (!collector.valid) {
    return createReport(collector);
  }

  if (
    !isPlainObject(proposal) ||
    proposal.valid !== true ||
    proposal.atomic !== true ||
    proposal.commandType !== type ||
    proposal.executionEnabled !== false ||
    proposal.committed !== false ||
    proposal.workspaceMutated !== false
  ) {
    return failure(
      CODE.INVALID_PROPOSAL,
      "proposal",
      "Delegated proposal violates the preview-only contract.",
    );
  }

  if (
    proposal.materializationEnabled === true ||
    proposal.geometryGenerated === true ||
    proposal.persistenceEnabled === true
  ) {
    return failure(
      CODE.RESTRICTED_CAPABILITY,
      "proposal",
      "Delegated proposal contains active capabilities.",
    );
  }

  if (typeof validateUpstream !== "function") {
    return failure(
      CODE.INTEGRATION_UNVERIFIED,
      "validateUpstream",
      "A confirmed upstream validation adapter is required.",
    );
  }

  const upstreamModule = getDelegatedObjectCommandModule(type);

  if (!upstreamModule) {
    return failure(
      CODE.INTEGRATION_UNVERIFIED,
      "module",
      "Delegated command module is unavailable.",
    );
  }

  try {
    const report = validateUpstream({
      module: upstreamModule,

      proposal: immutableData(proposal),

      request: immutableData(request),

      snapshot: immutableData(snapshot),
    });

    collector.append(report);

    return createReport(collector, {
      commandType: type,

      upstreamAdapterAccepted: collector.valid,

      upstreamSignatureIndependentlyVerified: false,

      executionAuthorized: false,

      committed: false,
    });
  } catch {
    return failure(
      CODE.INTEGRATION_UNVERIFIED,
      "validateUpstream",
      "Delegated validation adapter failed safely.",
    );
  }
}

export function validateDuplicateCommandCompatibility(input) {
  return validateDelegatedObjectCommandProposal({
    ...input,

    type: TYPE.DUPLICATE,
  });
}

export function validateDeleteCommandCompatibility(input) {
  return validateDelegatedObjectCommandProposal({
    ...input,

    type: TYPE.DELETE,
  });
}

// ============================================================
// 36. RESOURCE BUDGET VALIDATION
// ============================================================

export function validateObjectCommandBudget({
  objects = 0,
  selectedObjects = 0,
  affectedObjects = 0,
  dependencyEdges = 0,
  hierarchyDepth = 0,
} = {}) {
  const collector = createCollector();

  const resources = [
    ["objects", objects, LIMITS.maximumObjects],

    ["selectedObjects", selectedObjects, LIMITS.maximumSelectionSize],

    ["affectedObjects", affectedObjects, LIMITS.maximumAffectedObjects],

    ["dependencyEdges", dependencyEdges, LIMITS.maximumDependencyEdges],

    ["hierarchyDepth", hierarchyDepth, LIMITS.maximumHierarchyDepth],
  ];

  for (const [path, count, maximum] of resources) {
    if (!Number.isSafeInteger(count) || count < 0 || count > maximum) {
      collector.add(
        CODE.RESOURCE_LIMIT,
        path,
        "Object command resource budget exceeded.",
      );
    }
  }

  return createReport(collector);
}

// ============================================================
// 37. RESTRICTED CAPABILITY PROTECTION
// ============================================================

export function inspectObjectCommandRestrictions() {
  const collector = createCollector();

  const restricted = [
    ...new Set([
      ...BASIC_TOOLS_RESTRICTED_CAPABILITIES,

      "objectCommandExecution",

      "commandExecution",

      "commandHistoryExecution",

      "workspaceIntegration",

      "previewGeometryExecution",

      "constraintSolving",

      "snappingExecution",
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

  for (const [path, value] of [
    ["objects.enabled", config.objects.enabled],
    ["commands.enabled", config.commands.enabled],
    ["history.enabled", config.history.enabled],
    ["constraints.solverEnabled", config.constraints.solverEnabled],
  ]) {
    if (value !== false) {
      collector.add(
        CODE.RESTRICTED_CAPABILITY,
        path,
        "Active execution capability must remain disabled.",
      );
    }
  }

  return createReport(collector, {
    capabilities,

    commandRegistrationEnabled: false,

    objectCreationEnabled: false,

    objectModificationEnabled: false,

    objectDeletionEnabled: false,

    undoEnabled: false,

    redoEnabled: false,

    workerExecutionEnabled: false,

    persistenceEnabled: false,
  });
}

// ============================================================
// 38. EXECUTION DISABLED CONTRACT
// ============================================================

export function isObjectCommandExecutionEnabled() {
  return false;
}

export function isObjectCommandMaterializationEnabled() {
  return false;
}

export function getObjectCommandExecutionStatus() {
  return freezeDeep({
    mode: OBJECT_COMMANDS_MODE,

    descriptorCreationSupported: true,

    proposalCreationSupported: true,

    validationSupported: true,

    executionEnabled: false,

    materializationEnabled: false,

    commandRegistrationEnabled: false,

    automaticCommitEnabled: false,

    workspaceMutationEnabled: false,

    actualObjectCreationEnabled: false,

    actualObjectDeletionEnabled: false,

    actualObjectModificationEnabled: false,

    geometryGenerationEnabled: false,

    workerExecutionEnabled: false,

    constraintSolverEnabled: false,

    undoEnabled: false,

    redoEnabled: false,

    persistenceEnabled: false,
  });
}

export function executeObjectCommand() {
  return createFailedBatch(
    failure(
      CODE.EXECUTION_DISABLED,
      "execution",
      "Object command execution is disabled.",
    ),
    STATUS.BLOCKED,
  );
}

export function materializeObjectCommandProposal() {
  return createFailedBatch(
    failure(
      CODE.EXECUTION_DISABLED,
      "materialization",
      "Object proposal materialization is disabled.",
    ),
    STATUS.BLOCKED,
  );
}

// ============================================================
// 39. COMPATIBILITY DIAGNOSTICS
// ============================================================

export function validateObjectCommandsCompatibility() {
  const collector = createCollector();

  for (const key of ["handedness", "upAxis", "lengthUnit", "angleUnit"]) {
    if (BASIC_TOOLS_COORDINATES[key] !== OBJECT_COMMAND_COORDINATES[key]) {
      collector.add(
        CODE.INVALID_DESCRIPTOR,
        `coordinates.${key}`,
        "Shared coordinate contract mismatch.",
      );
    }
  }

  const upstreamTypes = new Set(Object.values(commandTypes.COMMAND_TYPE ?? {}));

  const sharedCommandIds = new Set(
    Object.values(basicToolsConstants.COMMAND_ID ?? {}),
  );

  const typeChecks = Object.values(TYPE).map((type) => ({
    type,

    commandTypesAvailable: upstreamTypes.has(type),

    constantsAvailable: sharedCommandIds.has(type),
  }));

  const unresolvedAliases = typeChecks
    .filter(
      (entry) => !entry.commandTypesAvailable || !entry.constantsAvailable,
    )
    .map((entry) => entry.type);

  // Known contract differences must be reconciled
  // before active registry integration.
  for (const type of unresolvedAliases) {
    collector.add(
      CODE.INTEGRATION_UNVERIFIED,
      `commandTypes.${type}`,
      "Command identifier compatibility is unresolved.",
    );
  }

  const moduleChecks = [
    {
      module: "commandRegistry.js",

      available: Object.keys(commandRegistry).length > 0,
    },

    {
      module: "commandValidation.js",

      available: Object.keys(commandValidation).length > 0,
    },

    {
      module: "duplicateCommand.js",

      available: Object.keys(duplicateCommand).length > 0,
    },

    {
      module: "deleteCommand.js",

      available: Object.keys(deleteCommand).length > 0,
    },
  ];

  for (const entry of moduleChecks) {
    if (!entry.available) {
      collector.add(
        CODE.INTEGRATION_UNVERIFIED,
        entry.module,
        "Expected dependency module is unavailable.",
      );
    }
  }

  collector.append(inspectObjectCommandRestrictions());

  return createReport(collector, {
    coordinates: OBJECT_COMMAND_COORDINATES,

    typeChecks,

    moduleChecks,

    unresolvedAliases,

    registryRegistrationVerified: false,

    commandValidationSignatureVerified: false,

    duplicateAdapterVerified: false,

    deleteAdapterVerified: false,

    workspaceStoreIntegrationVerified: false,

    sketchStoreIntegrationVerified: false,

    transformCommandIntegrationVerified: false,

    externalReferenceCoverageVerified: false,

    runtimeVerified: false,
  });
}

export function createObjectCommandsDiagnostics() {
  return freezeDeep({
    version: OBJECT_COMMANDS_VERSION,

    phase: OBJECT_COMMANDS_PHASE,

    mode: OBJECT_COMMANDS_MODE,

    supportedTypes: OBJECT_COMMAND_SUPPORTED_TYPES,

    delegatedTypes: OBJECT_COMMAND_DELEGATED_TYPES,

    limits: LIMITS,

    policy: OBJECT_COMMAND_POLICY,

    coordinates: OBJECT_COMMAND_COORDINATES,

    restrictions: inspectObjectCommandRestrictions(),

    compatibility: validateObjectCommandsCompatibility(),

    execution: getObjectCommandExecutionStatus(),

    runtimeVerified: false,

    technicalAcceptancePassed: false,
  });
}

// ============================================================
// 40. ISOLATED FIXTURE FOUNDATION
// ============================================================

function fixtureObject(id = "object-1", overrides = {}) {
  return createObjectCommandObject({
    id,

    name: id,

    type: OBJECT_DESCRIPTOR_TYPE.PREVIEW,

    revision: 1,

    ...overrides,
  });
}

function fixtureSnapshot(overrides = {}) {
  return {
    workspaceId: "workspace-1",

    revision: 1,

    ...OBJECT_COMMAND_COORDINATES,

    objects: [fixtureObject("object-1"), fixtureObject("object-2")],

    selectedIds: ["object-1"],

    activeId: "object-1",

    referenceCoverage: "object-id-references-only",

    ...overrides,
  };
}

function fixtureRename(name = "Ring Preview") {
  return createObjectRenameDescriptor({
    id: "rename-command-1",

    renames: [
      {
        objectId: "object-1",
        name,
      },
    ],
  });
}

function fixtureRequest(descriptor, snapshot) {
  return createObjectCommandRequest({
    requestId: "request-1",

    descriptor,

    snapshot,
  });
}

function fixtureProposal(descriptor, snapshot) {
  const request = fixtureRequest(descriptor, snapshot);

  return createObjectCommandProposal(request, snapshot);
}

// ============================================================
// 41. ISOLATED PURE-FUNCTION SELF-CHECKS
// ============================================================

export function runObjectCommandsSelfChecks() {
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

  function throws(callback) {
    try {
      callback();
      return false;
    } catch {
      return true;
    }
  }

  check(
    "Canonical object accepted",
    () => validateObjectCommandObject(fixtureObject()).valid,
  );

  check("Object factory creates deeply immutable data", () => {
    const object = fixtureObject();

    return (
      Object.isFrozen(object) &&
      Object.isFrozen(object.transform) &&
      Object.isFrozen(object.transform.position)
    );
  });

  check(
    "Invalid identifier rejected",
    () => !isObjectCommandIdentifier("invalid identifier"),
  );

  check(
    "Empty object name rejected",
    () => !validateObjectCommandName("").valid,
  );

  check(
    "Case-insensitive name collision key",
    () =>
      getObjectNameCollisionKey("Ring") === getObjectNameCollisionKey("ring"),
  );

  check(
    "Name whitespace normalized",
    () => normalizeObjectCommandName("  Ring  ") === "Ring",
  );

  check(
    "Negative scale rejected",
    () =>
      !validateObjectCommandTransform({
        ...OBJECT_COMMAND_DEFAULT_TRANSFORM,

        scale: {
          x: -1,
          y: 1,
          z: 1,
        },
      }).valid,
  );

  check(
    "Unsupported Euler order rejected",
    () =>
      !validateObjectCommandTransform({
        ...OBJECT_COMMAND_DEFAULT_TRANSFORM,

        rotationOrder: "INVALID",
      }).valid,
  );

  check(
    "Reflected affine object rejected",
    () =>
      !validateObjectCommandObject({
        ...fixtureObject(),

        reflectionParity: -1,
      }).valid,
  );

  check(
    "Canonical workspace accepted",
    () => validateObjectCommandSnapshot(fixtureSnapshot()).valid,
  );

  check(
    "Duplicate object identifier rejected",
    () =>
      !validateObjectCommandSnapshot(
        fixtureSnapshot({
          objects: [fixtureObject("object-1"), fixtureObject("object-1")],
        }),
      ).valid,
  );

  check(
    "Case-insensitive duplicate names rejected",
    () =>
      !validateObjectCommandSnapshot(
        fixtureSnapshot({
          objects: [
            fixtureObject("object-1", {
              name: "Ring",
            }),

            fixtureObject("object-2", {
              name: "ring",
            }),
          ],
        }),
      ).valid,
  );

  check(
    "Missing selected object rejected",
    () =>
      !validateObjectCommandSnapshot(
        fixtureSnapshot({
          selectedIds: ["missing-object"],

          activeId: null,
        }),
      ).valid,
  );

  check(
    "Stale active object rejected",
    () =>
      !validateObjectCommandSnapshot(
        fixtureSnapshot({
          activeId: "object-2",
        }),
      ).valid,
  );

  check(
    "Duplicate selection rejected",
    () =>
      !validateObjectCommandSnapshot(
        fixtureSnapshot({
          selectedIds: ["object-1", "object-1"],
        }),
      ).valid,
  );

  check(
    "Missing parent rejected",
    () =>
      !validateObjectCommandSnapshot(
        fixtureSnapshot({
          objects: [
            fixtureObject("object-1", {
              parentId: "missing-parent",
            }),
          ],
        }),
      ).valid,
  );

  check(
    "Cyclic hierarchy rejected",
    () =>
      !validateObjectCommandSnapshot(
        fixtureSnapshot({
          objects: [
            fixtureObject("object-1", {
              type: OBJECT_DESCRIPTOR_TYPE.GROUP,

              parentId: "object-2",
            }),

            fixtureObject("object-2", {
              type: OBJECT_DESCRIPTOR_TYPE.GROUP,

              parentId: "object-1",
            }),
          ],
        }),
      ).valid,
  );

  check(
    "Missing dependency rejected",
    () =>
      !validateObjectCommandSnapshot(
        fixtureSnapshot({
          objects: [
            fixtureObject("object-1", {
              dependencyIds: ["missing-object"],
            }),
          ],
        }),
      ).valid,
  );

  check(
    "Cyclic dependency rejected",
    () =>
      !validateObjectCommandSnapshot(
        fixtureSnapshot({
          objects: [
            fixtureObject("object-1", {
              dependencyIds: ["object-2"],
            }),

            fixtureObject("object-2", {
              dependencyIds: ["object-1"],
            }),
          ],
        }),
      ).valid,
  );

  check(
    "Deterministic proposed identifier",
    () =>
      createProposedObjectIdentifier({
        commandId: "create-1",

        index: 0,
      }) === "create-1:object:1",
  );

  check("Proposed identifier collision rejected", () =>
    throws(() =>
      createProposedObjectIdentifier({
        commandId: "create-1",

        index: 0,

        existingIds: ["create-1:object:1"],
      }),
    ),
  );

  check(
    "Canonical rename descriptor accepted",
    () => validateObjectCommandDescriptor(fixtureRename()).valid,
  );

  check("Rename proposal preserves original object", () => {
    const snapshot = fixtureSnapshot();

    const proposal = fixtureProposal(fixtureRename(), snapshot);

    return (
      proposal.valid &&
      proposal.proposals[0].before.name === "object-1" &&
      proposal.proposals[0].after.name === "Ring Preview" &&
      snapshot.objects[0].name === "object-1"
    );
  });

  check("Rename increments proposed revision", () => {
    const proposal = fixtureProposal(fixtureRename(), fixtureSnapshot());

    return proposal.valid && proposal.proposals[0].after.revision === 2;
  });

  check("Rename preserves transform", () => {
    const proposal = fixtureProposal(fixtureRename(), fixtureSnapshot());

    return (
      proposal.valid &&
      sameData(
        proposal.proposals[0].before.transform,
        proposal.proposals[0].after.transform,
      )
    );
  });

  check("No-op rename preserves revision", () => {
    const proposal = fixtureProposal(
      fixtureRename("object-1"),
      fixtureSnapshot(),
    );

    return (
      proposal.valid &&
      proposal.changedObjectCount === 0 &&
      proposal.proposedWorkspaceRevision === 1
    );
  });

  check(
    "Rename collision rejected",
    () =>
      !validateObjectCommandEligibility(
        fixtureRename("OBJECT-2"),
        fixtureSnapshot(),
      ).valid,
  );

  check("Atomic name swap accepted", () => {
    const snapshot = fixtureSnapshot({
      selectedIds: ["object-1", "object-2"],
    });

    const descriptor = createObjectRenameDescriptor({
      id: "swap-names",

      renames: [
        {
          objectId: "object-1",
          name: "object-2",
        },

        {
          objectId: "object-2",
          name: "object-1",
        },
      ],
    });

    const proposal = fixtureProposal(descriptor, snapshot);

    return proposal.valid && proposal.changedObjectCount === 2;
  });

  check(
    "Locked object rename rejected",
    () =>
      !validateObjectCommandEligibility(
        fixtureRename(),

        fixtureSnapshot({
          objects: [
            fixtureObject("object-1", {
              locked: true,
            }),
          ],
        }),
      ).valid,
  );

  check(
    "Hidden object rename rejected",
    () =>
      !validateObjectCommandEligibility(
        fixtureRename(),

        fixtureSnapshot({
          objects: [
            fixtureObject("object-1", {
              visible: false,
            }),
          ],
        }),
      ).valid,
  );

  check(
    "Protected object modification rejected",
    () =>
      !validateObjectCommandEligibility(
        fixtureRename(),

        fixtureSnapshot({
          objects: [
            fixtureObject("object-1", {
              protected: true,
            }),
          ],
        }),
      ).valid,
  );

  check(
    "Protected ancestor modification rejected",
    () =>
      !validateObjectCommandEligibility(
        fixtureRename(),

        fixtureSnapshot({
          objects: [
            fixtureObject("object-1", {
              parentId: "group-1",
            }),

            fixtureObject("group-1", {
              type: OBJECT_DESCRIPTOR_TYPE.GROUP,

              protected: true,
            }),
          ],
        }),
      ).valid,
  );

  check(
    "Selection mismatch rejected",
    () =>
      !validateObjectCommandEligibility(
        fixtureRename(),

        fixtureSnapshot({
          selectedIds: ["object-2"],

          activeId: "object-2",
        }),
      ).valid,
  );

  check("Visibility proposal hides object", () => {
    const descriptor = createObjectVisibilityDescriptor({
      id: "hide-1",

      objectIds: ["object-1"],

      visible: false,
    });

    const proposal = fixtureProposal(descriptor, fixtureSnapshot());

    return proposal.valid && proposal.proposals[0].after.visible === false;
  });

  check("Hiding proposes selection cleanup", () => {
    const descriptor = createObjectVisibilityDescriptor({
      id: "hide-1",

      objectIds: ["object-1"],

      visible: false,
    });

    const proposal = fixtureProposal(descriptor, fixtureSnapshot());

    return (
      proposal.valid &&
      proposal.selection.after.selectedIds.length === 0 &&
      proposal.selection.after.activeId === null
    );
  });

  check("Explicit hidden object restoration accepted", () => {
    const descriptor = createObjectVisibilityDescriptor({
      id: "show-1",

      objectIds: ["object-1"],

      visible: true,
    });

    const snapshot = fixtureSnapshot({
      objects: [
        fixtureObject("object-1", {
          visible: false,
        }),
      ],
    });

    return fixtureProposal(descriptor, snapshot).valid;
  });

  check("Lock proposal accepted", () => {
    const descriptor = createObjectLockDescriptor({
      id: "lock-1",

      objectIds: ["object-1"],

      locked: true,
    });

    const proposal = fixtureProposal(descriptor, fixtureSnapshot());

    return proposal.valid && proposal.proposals[0].after.locked === true;
  });

  check("Explicit unlock accepted", () => {
    const descriptor = createObjectUnlockDescriptor({
      id: "unlock-1",

      objectIds: ["object-1"],
    });

    const snapshot = fixtureSnapshot({
      objects: [
        fixtureObject("object-1", {
          locked: true,
        }),
      ],
    });

    const proposal = fixtureProposal(descriptor, snapshot);

    return proposal.valid && proposal.proposals[0].after.locked === false;
  });

  check("Implicit descendant changes rejected", () => {
    const descriptor = createObjectVisibilityDescriptor({
      id: "hide-group",

      objectIds: ["object-1"],

      visible: false,
    });

    const snapshot = fixtureSnapshot({
      objects: [
        fixtureObject("object-1", {
          type: OBJECT_DESCRIPTOR_TYPE.GROUP,
        }),

        fixtureObject("object-2", {
          parentId: "object-1",
        }),
      ],
    });

    return !validateObjectCommandEligibility(descriptor, snapshot).valid;
  });

  check("Implicit dependent effects rejected", () => {
    const descriptor = createObjectLockDescriptor({
      id: "lock-1",

      objectIds: ["object-1"],

      locked: true,
    });

    const snapshot = fixtureSnapshot({
      objects: [
        fixtureObject("object-1"),

        fixtureObject("object-2", {
          dependencyIds: ["object-1"],
        }),
      ],
    });

    return !validateObjectCommandEligibility(descriptor, snapshot).valid;
  });

  check("Creation proposal accepted", () => {
    const descriptor = createObjectCreationDescriptor({
      id: "create-1",

      objects: [
        createObjectCommandObject({
          id: "new-object-1",

          name: "New Ring Preview",
        }),
      ],
    });

    const proposal = fixtureProposal(descriptor, fixtureSnapshot());

    return (
      proposal.valid &&
      proposal.proposals[0].before === null &&
      proposal.proposedObjectCount === 3
    );
  });

  check("Creation does not select new objects", () => {
    const descriptor = createObjectCreationDescriptor({
      id: "create-1",

      objects: [
        createObjectCommandObject({
          id: "new-object-1",

          name: "New Preview",
        }),
      ],
    });

    const proposal = fixtureProposal(descriptor, fixtureSnapshot());

    return (
      proposal.valid &&
      sameData(proposal.selection.before, proposal.selection.after)
    );
  });

  check("Creation identifier collision rejected", () => {
    const descriptor = createObjectCreationDescriptor({
      id: "create-1",

      objects: [
        createObjectCommandObject({
          id: "object-1",

          name: "Another Object",
        }),
      ],
    });

    return !validateObjectCommandEligibility(descriptor, fixtureSnapshot())
      .valid;
  });

  check("Creation name collision rejected", () => {
    const descriptor = createObjectCreationDescriptor({
      id: "create-1",

      objects: [
        createObjectCommandObject({
          id: "new-object",

          name: "OBJECT-1",
        }),
      ],
    });

    return !validateObjectCommandEligibility(descriptor, fixtureSnapshot())
      .valid;
  });

  check("Parent-relative creation blocked", () => {
    const descriptor = createObjectCreationDescriptor({
      id: "create-child",

      objects: [
        createObjectCommandObject({
          id: "new-child",

          name: "New Child",

          parentId: "object-1",
        }),
      ],
    });

    return !validateObjectCommandEligibility(descriptor, fixtureSnapshot())
      .valid;
  });

  check("Stale workspace revision rejected", () => {
    const snapshot = fixtureSnapshot();

    const request = fixtureRequest(fixtureRename(), snapshot);

    const proposal = createObjectCommandProposal(request, {
      ...snapshot,

      revision: 2,
    });

    return (
      !proposal.valid &&
      proposal.status === STATUS.STALE &&
      proposal.proposals.length === 0
    );
  });

  check("Stale object revision rejected", () => {
    const snapshot = fixtureSnapshot();

    const request = fixtureRequest(fixtureRename(), snapshot);

    const modified = cloneData(snapshot);

    modified.objects[0].revision += 1;

    return !validateObjectCommandRequest(request, modified).valid;
  });

  check("Changed snapshot without revision increment rejected", () => {
    const snapshot = fixtureSnapshot();

    const request = fixtureRequest(fixtureRename(), snapshot);

    const modified = cloneData(snapshot);

    modified.objects[1].name = "Changed Object";

    return !validateObjectCommandRequest(request, modified).valid;
  });

  check("Atomic batch proposal validation", () => {
    const snapshot = fixtureSnapshot();

    const request = fixtureRequest(fixtureRename(), snapshot);

    const proposal = createObjectCommandProposal(request, snapshot);

    return validateObjectCommandBatchProposal(proposal, request, snapshot)
      .valid;
  });

  check("Tampered proposal rejected", () => {
    const snapshot = fixtureSnapshot();

    const request = fixtureRequest(fixtureRename(), snapshot);

    const proposal = cloneData(createObjectCommandProposal(request, snapshot));

    proposal.proposals[0].after.name = "Tampered Name";

    return !validateObjectCommandBatchProposal(proposal, request, snapshot)
      .valid;
  });

  check("Atomic failure clears all proposals", () => {
    const snapshot = fixtureSnapshot({
      selectedIds: ["object-1", "object-2"],

      objects: [
        fixtureObject("object-1"),

        fixtureObject("object-2", {
          locked: true,
        }),
      ],
    });

    const descriptor = createObjectRenameDescriptor({
      id: "rename-batch",

      renames: [
        {
          objectId: "object-1",
          name: "First",
        },

        {
          objectId: "object-2",
          name: "Second",
        },
      ],
    });

    return throws(() => fixtureRequest(descriptor, snapshot));
  });

  check("Deterministic proposal construction", () => {
    const snapshot = fixtureSnapshot();

    const request = fixtureRequest(fixtureRename(), snapshot);

    return sameData(
      createObjectCommandProposal(request, snapshot),

      createObjectCommandProposal(request, snapshot),
    );
  });

  check("Proposal deeply immutable", () => {
    const proposal = fixtureProposal(fixtureRename(), fixtureSnapshot());

    return (
      proposal.valid &&
      Object.isFrozen(proposal) &&
      Object.isFrozen(proposal.proposals) &&
      Object.isFrozen(proposal.proposals[0].after)
    );
  });

  check("Source snapshot remains unchanged", () => {
    const snapshot = fixtureSnapshot();

    const before = canonicalString(snapshot);

    fixtureProposal(fixtureRename(), snapshot);

    return canonicalString(snapshot) === before && !Object.isFrozen(snapshot);
  });

  check(
    "Affected object budget enforced",
    () =>
      !validateObjectCommandBudget({
        affectedObjects: LIMITS.maximumAffectedObjects + 1,
      }).valid,
  );

  check(
    "Dependency budget enforced",
    () =>
      !validateObjectCommandBudget({
        dependencyEdges: LIMITS.maximumDependencyEdges + 1,
      }).valid,
  );

  check(
    "Unverified delegated adapter rejected",
    () =>
      !validateDuplicateCommandCompatibility({
        proposal: {
          valid: true,
          atomic: true,
          commandType: TYPE.DUPLICATE,
          executionEnabled: false,
          committed: false,
          workspaceMutated: false,
        },

        request: {},

        snapshot: {},
      }).valid,
  );

  check("Undo and redo remain disabled", () => {
    const proposal = fixtureProposal(fixtureRename(), fixtureSnapshot());

    return (
      proposal.valid &&
      proposal.history.recordable === false &&
      proposal.history.undoEnabled === false &&
      proposal.history.redoEnabled === false
    );
  });

  check("Object command execution blocked", () => {
    const result = executeObjectCommand();

    return (
      !result.valid &&
      result.status === STATUS.BLOCKED &&
      result.proposals.length === 0
    );
  });

  check(
    "Object materialization blocked",
    () => materializeObjectCommandProposal().valid === false,
  );

  check(
    "Restricted capabilities remain disabled",
    () => inspectObjectCommandRestrictions().valid,
  );

  const passed = checks.filter((entry) => entry.passed).length;

  const failed = checks.length - passed;

  return freezeDeep({
    version: OBJECT_COMMANDS_VERSION,

    phase: OBJECT_COMMANDS_PHASE,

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

    compatibility: validateObjectCommandsCompatibility(),

    isolatedChecksExecuted: true,

    actualWorkspaceIntegrationVerified: false,

    runtimeVerified: false,

    technicalAcceptancePassed: false,
  });
}

// ============================================================
// 42. REPORT HELPERS
// ============================================================

export function getObjectCommandsFailedChecks(report) {
  return immutableData(
    (report?.checks ?? []).filter((entry) => entry.passed === false),
  );
}

export function serializeObjectCommandsReport(report) {
  return JSON.stringify(report, null, 2);
}

export function printObjectCommandsReport(
  report = runObjectCommandsSelfChecks(),
) {
  console.table(report.checks ?? []);

  console.log(report.summary ?? report);

  return report;
}

// ============================================================
// 43. CENTRALIZED OBJECT COMMAND SERVICE
// ============================================================

export const objectCommandsService = Object.freeze({
  version: OBJECT_COMMANDS_VERSION,

  phase: OBJECT_COMMANDS_PHASE,

  mode: OBJECT_COMMANDS_MODE,

  types: TYPE,

  statuses: STATUS,

  codes: CODE,

  limits: LIMITS,

  policy: OBJECT_COMMAND_POLICY,

  coordinates: OBJECT_COMMAND_COORDINATES,

  supportedTypes: OBJECT_COMMAND_SUPPORTED_TYPES,

  delegatedTypes: OBJECT_COMMAND_DELEGATED_TYPES,

  validateData: validateObjectCommandData,

  validateIdentifier: validateObjectCommandIdentifier,

  validateIdentifierList: validateObjectIdentifierList,

  normalizeName: normalizeObjectCommandName,

  validateName: validateObjectCommandName,

  getNameCollisionKey: getObjectNameCollisionKey,

  validateTransform: validateObjectCommandTransform,

  createObject: createObjectCommandObject,

  tryCreateObject: tryCreateObjectCommandObject,

  validateObject: validateObjectCommandObject,

  createSnapshot: createObjectCommandSnapshot,

  tryCreateSnapshot: tryCreateObjectCommandSnapshot,

  validateSnapshot: validateObjectCommandSnapshot,

  createSnapshotToken: createObjectCommandSnapshotToken,

  validateHierarchy: validateObjectCommandHierarchy,

  validateDependencies: validateObjectCommandDependencies,

  getRelationships: getObjectCommandRelationships,

  createDescriptor: createObjectCommandDescriptor,

  tryCreateDescriptor: tryCreateObjectCommandDescriptor,

  validateDescriptor: validateObjectCommandDescriptor,

  createCreationDescriptor: createObjectCreationDescriptor,

  createRenameDescriptor: createObjectRenameDescriptor,

  createVisibilityDescriptor: createObjectVisibilityDescriptor,

  createLockDescriptor: createObjectLockDescriptor,

  createUnlockDescriptor: createObjectUnlockDescriptor,

  createProposedIdentifier: createProposedObjectIdentifier,

  validateSelection: validateObjectCommandSelection,

  validateEligibility: validateObjectCommandEligibility,

  createRequest: createObjectCommandRequest,

  tryCreateRequest: tryCreateObjectCommandRequest,

  validateRequest: validateObjectCommandRequest,

  createProposal: createObjectCommandProposal,

  validateBatchProposal: validateObjectCommandBatchProposal,

  validateDuplicateCompatibility: validateDuplicateCommandCompatibility,

  validateDeleteCompatibility: validateDeleteCommandCompatibility,

  validateDelegatedProposal: validateDelegatedObjectCommandProposal,

  validateBudget: validateObjectCommandBudget,

  inspectRestrictions: inspectObjectCommandRestrictions,

  getExecutionStatus: getObjectCommandExecutionStatus,

  execute: executeObjectCommand,

  materialize: materializeObjectCommandProposal,

  validateCompatibility: validateObjectCommandsCompatibility,

  diagnostics: createObjectCommandsDiagnostics,

  selfChecks: runObjectCommandsSelfChecks,

  getFailedChecks: getObjectCommandsFailedChecks,

  serializeReport: serializeObjectCommandsReport,

  printReport: printObjectCommandsReport,
});

export default objectCommandsService;

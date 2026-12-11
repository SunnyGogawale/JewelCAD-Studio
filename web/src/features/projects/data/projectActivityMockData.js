/**
 * JewelCAD Studio
 * Phase 3 — Step 3.2.2
 *
 * Centralized Project Activity Mock Data
 *
 * All activity records are synthetic, immutable and read-only.
 * No actual audit events or completed CAD operations are claimed.
 *
 * Step 3.1.3 remains deferred.
 * Frontend permission checks are not backend authorization.
 */

import * as applicationConfiguration from "../../../config/appConfig.js";

import * as projectConstants from "../constants/projectConstants.js";

import * as projectConfiguration from "../config/projectConfig.js";

import * as projectValidation from "../utils/projectValidation.js";

import * as projectUtils from "../utils/projectUtils.js";

import * as projectPermissions from "../utils/projectPermissions.js";

import {
  PROJECT_MOCK_SOURCE,
  PROJECT_MOCK_NAMESPACE,
  PROJECT_MOCK_DATASET_ID,
  PROJECT_MOCK_PREFIXES,
  PROJECT_MOCK_REFERENCE_DATE,
  projectMockDataService,
  isProjectMockDataEnabled,
  isMockProjectIdentifier,
  isMockRevisionIdentifier,
  isMockUserIdentifier,
  isMockMaterialIdentifier,
  isMockGemstoneIdentifier,
  isMockProjectRecord,
  validateMockProjectDataset,
  getProjectMockDesignPreview,
} from "./projectMockData.js";

/* =========================================================
 * 1. Module metadata
 * ======================================================= */

export const PROJECT_ACTIVITY_MOCK_VERSION = "1.0.0";

export const PROJECT_ACTIVITY_MOCK_SCHEMA_VERSION = 1;

export const PROJECT_ACTIVITY_MOCK_DATASET_ID =
  "jewelcad-demo-project-activity-v1";

export const PROJECT_ACTIVITY_MOCK_SOURCE = PROJECT_MOCK_SOURCE;

export const PROJECT_ACTIVITY_MOCK_NAMESPACE = PROJECT_MOCK_NAMESPACE;

export const PROJECT_ACTIVITY_MOCK_ID_PREFIX = PROJECT_MOCK_PREFIXES.activity;

/* =========================================================
 * 2. Activity fixture kinds
 *
 * These are fixture descriptors, not replacements for
 * centralized application activity enums.
 *
 * Mapping to projectConstants.js must be verified.
 * ======================================================= */

export const PROJECT_ACTIVITY_FIXTURE_KINDS = Object.freeze({
  PROJECT_CREATED: "project-created",

  PROJECT_UPDATED: "project-updated",

  REVISION_CREATED: "revision-created",

  STATUS_CHANGED: "status-changed",

  REVIEW_SUBMITTED: "review-submitted",

  APPROVAL_SIMULATED: "approval-simulated",

  PROJECT_ARCHIVED: "project-archived",

  PROJECT_RESTORED: "project-restored",

  MATERIAL_CHANGED: "material-changed",

  GEMSTONE_CHANGED: "gemstone-changed",

  WORKSPACE_METADATA_CHANGED: "workspace-metadata-changed",

  OWNERSHIP_CHANGED: "ownership-changed",
});

const KINDS = PROJECT_ACTIVITY_FIXTURE_KINDS;

/* =========================================================
 * 3. Fixture presentation metadata
 *
 * Uses semantic Material UI colors and icon keys.
 * No hardcoded application theme colors.
 * ======================================================= */

export const PROJECT_ACTIVITY_FIXTURE_PRESENTATION = Object.freeze({
  [KINDS.PROJECT_CREATED]: Object.freeze({
    label: "Project created",
    color: "success",
    iconKey: "add",
  }),

  [KINDS.PROJECT_UPDATED]: Object.freeze({
    label: "Project updated",
    color: "info",
    iconKey: "edit",
  }),

  [KINDS.REVISION_CREATED]: Object.freeze({
    label: "Revision created",
    color: "primary",
    iconKey: "history",
  }),

  [KINDS.STATUS_CHANGED]: Object.freeze({
    label: "Status changed",
    color: "info",
    iconKey: "swapHoriz",
  }),

  [KINDS.REVIEW_SUBMITTED]: Object.freeze({
    label: "Submitted for review",
    color: "warning",
    iconKey: "rateReview",
  }),

  [KINDS.APPROVAL_SIMULATED]: Object.freeze({
    label: "Simulated approval",
    color: "success",
    iconKey: "verified",
  }),

  [KINDS.PROJECT_ARCHIVED]: Object.freeze({
    label: "Project archived",
    color: "default",
    iconKey: "archive",
  }),

  [KINDS.PROJECT_RESTORED]: Object.freeze({
    label: "Project restored",
    color: "info",
    iconKey: "unarchive",
  }),

  [KINDS.MATERIAL_CHANGED]: Object.freeze({
    label: "Material reference changed",
    color: "info",
    iconKey: "category",
  }),

  [KINDS.GEMSTONE_CHANGED]: Object.freeze({
    label: "Gemstone reference changed",
    color: "info",
    iconKey: "diamond",
  }),

  [KINDS.WORKSPACE_METADATA_CHANGED]: Object.freeze({
    label: "Workspace metadata changed",
    color: "default",
    iconKey: "viewInAr",
  }),

  [KINDS.OWNERSHIP_CHANGED]: Object.freeze({
    label: "Ownership metadata changed",
    color: "info",
    iconKey: "person",
  }),
});

/* =========================================================
 * 4. Read-only activity policy
 * ======================================================= */

export const PROJECT_ACTIVITY_MOCK_POLICY = Object.freeze({
  readOnly: true,

  immutable: true,

  persistent: false,

  synthetic: true,

  allowCreate: false,

  allowUpdate: false,

  allowDelete: false,

  allowClear: false,

  allowImport: false,

  allowExport: false,

  allowRealAuditTransfer: false,

  allowAutomaticRepositoryFallback: false,

  requireVerifiedSchema: true,

  requireVerifiedIdentity: true,

  requireVerifiedPermissions: true,

  requireVerifiedRepository: true,

  authoritativeAuditTrail: false,

  backendAuthorized: false,

  geometryVerified: false,

  manufacturingCertified: false,
});

/* =========================================================
 * 5. Error codes
 * ======================================================= */

export const PROJECT_ACTIVITY_MOCK_ERROR_CODES = Object.freeze({
  INVALID_INPUT: "ACTIVITY_MOCK_INVALID_INPUT",

  INVALID_IDENTIFIER: "ACTIVITY_MOCK_INVALID_IDENTIFIER",

  INVALID_RECORD: "ACTIVITY_MOCK_INVALID_RECORD",

  INVALID_REFERENCE: "ACTIVITY_MOCK_INVALID_REFERENCE",

  INVALID_TIMESTAMP: "ACTIVITY_MOCK_INVALID_TIMESTAMP",

  DUPLICATE_IDENTIFIER: "ACTIVITY_MOCK_DUPLICATE_IDENTIFIER",

  SOURCE_CONFLICT: "ACTIVITY_MOCK_SOURCE_CONFLICT",

  MOCK_DISABLED: "ACTIVITY_MOCK_DISABLED",

  ACCESS_DENIED: "ACTIVITY_MOCK_ACCESS_DENIED",

  NOT_FOUND: "ACTIVITY_MOCK_NOT_FOUND",

  READ_ONLY: "ACTIVITY_MOCK_READ_ONLY",

  CONTRACT_UNAVAILABLE: "ACTIVITY_MOCK_CONTRACT_UNAVAILABLE",

  SCHEMA_UNAVAILABLE: "ACTIVITY_MOCK_SCHEMA_UNAVAILABLE",

  VALIDATION_FAILED: "ACTIVITY_MOCK_VALIDATION_FAILED",

  INTEGRATION_FAILED: "ACTIVITY_MOCK_INTEGRATION_FAILED",
});

const ERROR_CODES = PROJECT_ACTIVITY_MOCK_ERROR_CODES;

export const PROJECT_ACTIVITY_MOCK_ERROR_MESSAGES = Object.freeze({
  [ERROR_CODES.INVALID_INPUT]: "Invalid mock activity request.",

  [ERROR_CODES.INVALID_IDENTIFIER]: "Invalid mock activity identifier.",

  [ERROR_CODES.INVALID_RECORD]: "Invalid mock activity record.",

  [ERROR_CODES.INVALID_REFERENCE]: "Invalid mock activity reference.",

  [ERROR_CODES.INVALID_TIMESTAMP]: "Invalid mock activity timestamp.",

  [ERROR_CODES.DUPLICATE_IDENTIFIER]: "Duplicate mock activity identifier.",

  [ERROR_CODES.SOURCE_CONFLICT]:
    "Mock and real activity sources cannot be combined.",

  [ERROR_CODES.MOCK_DISABLED]: "Mock project activity is disabled.",

  [ERROR_CODES.ACCESS_DENIED]: "Access to mock project activity is denied.",

  [ERROR_CODES.NOT_FOUND]: "The requested activity was not found.",

  [ERROR_CODES.READ_ONLY]: "Mock project activity is read-only.",

  [ERROR_CODES.CONTRACT_UNAVAILABLE]:
    "A required activity integration is unavailable.",

  [ERROR_CODES.SCHEMA_UNAVAILABLE]:
    "The verified activity schema is unavailable.",

  [ERROR_CODES.VALIDATION_FAILED]: "Mock activity validation failed.",

  [ERROR_CODES.INTEGRATION_FAILED]: "Mock activity integration failed.",
});

/* =========================================================
 * 6. Error class
 * ======================================================= */

export class ProjectActivityMockError extends Error {
  constructor(code = ERROR_CODES.INVALID_INPUT, message) {
    super(
      message ??
        PROJECT_ACTIVITY_MOCK_ERROR_MESSAGES[code] ??
        "Mock project activity operation failed.",
    );

    this.name = "ProjectActivityMockError";

    this.code = code;
  }
}

/* =========================================================
 * 7. Internal fixture utilities
 * ======================================================= */

const BLOCKED_KEYS = new Set(["__proto__", "prototype", "constructor"]);

function hasOwn(object, key) {
  return Object.prototype.hasOwnProperty.call(object, key);
}

function isPlainObject(value) {
  if (value === null || typeof value !== "object") {
    return false;
  }

  const prototype = Object.getPrototypeOf(value);

  return prototype === Object.prototype || prototype === null;
}

function isNonEmptyString(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function isPromiseLike(value) {
  return (
    value !== null && value !== undefined && typeof value.then === "function"
  );
}

function freezeFixture(value, visited = new WeakSet()) {
  if (value === null || typeof value !== "object" || visited.has(value)) {
    return value;
  }

  visited.add(value);

  for (const child of Object.values(value)) {
    freezeFixture(child, visited);
  }

  return Object.freeze(value);
}

function cloneFixture(value, ancestors = new WeakSet()) {
  if (
    value === null ||
    typeof value === "string" ||
    typeof value === "boolean"
  ) {
    return value;
  }

  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }

  if (typeof value !== "object" || ancestors.has(value)) {
    throw new ProjectActivityMockError(ERROR_CODES.INVALID_RECORD);
  }

  ancestors.add(value);

  try {
    if (Array.isArray(value)) {
      return value.map((item) => cloneFixture(item, ancestors));
    }

    if (!isPlainObject(value)) {
      throw new ProjectActivityMockError(ERROR_CODES.INVALID_RECORD);
    }

    const result = {};

    for (const key of Object.keys(value)) {
      if (BLOCKED_KEYS.has(key)) {
        throw new ProjectActivityMockError(ERROR_CODES.INVALID_RECORD);
      }

      const descriptor = Object.getOwnPropertyDescriptor(value, key);

      if (!descriptor || !hasOwn(descriptor, "value")) {
        throw new ProjectActivityMockError(ERROR_CODES.INVALID_RECORD);
      }

      result[key] = cloneFixture(descriptor.value, ancestors);
    }

    return result;
  } finally {
    ancestors.delete(value);
  }
}

function immutableClone(value) {
  return freezeFixture(cloneFixture(value));
}

/* =========================================================
 * 8. Timestamp utilities
 * ======================================================= */

export function isValidMockActivityTimestamp(value) {
  if (typeof value !== "string") {
    return false;
  }

  const date = new Date(value);

  return Number.isFinite(date.getTime()) && date.toISOString() === value;
}

export function compareMockActivityChronology(first, second) {
  const difference = Date.parse(second.timestamp) - Date.parse(first.timestamp);

  if (difference !== 0) {
    return difference;
  }

  if (first.sequence !== second.sequence) {
    return second.sequence - first.sequence;
  }

  return first.id.localeCompare(second.id);
}

/* =========================================================
 * 9. Activity identifier helpers
 * ======================================================= */

export function isMockActivityIdentifier(identifier) {
  if (
    typeof identifier !== "string" ||
    !identifier.startsWith(PROJECT_ACTIVITY_MOCK_ID_PREFIX)
  ) {
    return false;
  }

  const suffix = identifier.slice(PROJECT_ACTIVITY_MOCK_ID_PREFIX.length);

  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(suffix);
}

function createActivityIdentifier(projectId, sequence) {
  if (
    !isMockProjectIdentifier(projectId) ||
    !Number.isSafeInteger(sequence) ||
    sequence < 1
  ) {
    throw new ProjectActivityMockError(ERROR_CODES.INVALID_IDENTIFIER);
  }

  const suffix = projectId.slice(PROJECT_MOCK_PREFIXES.project.length);

  return (
    `${PROJECT_ACTIVITY_MOCK_ID_PREFIX}` +
    `${suffix}-${String(sequence).padStart(3, "0")}`
  );
}

/* =========================================================
 * 10. Source metadata
 * ======================================================= */

function createActivitySourceMetadata() {
  return {
    isMock: true,

    synthetic: true,

    simulated: true,

    dataSource: PROJECT_MOCK_SOURCE,

    namespace: PROJECT_MOCK_NAMESPACE,

    datasetId: PROJECT_ACTIVITY_MOCK_DATASET_ID,

    projectDatasetId: PROJECT_MOCK_DATASET_ID,

    schemaVersion: PROJECT_ACTIVITY_MOCK_SCHEMA_VERSION,

    readOnly: true,

    immutable: true,

    persistent: false,

    authoritativeAuditTrail: false,

    backendAuthorized: false,

    transferableToRealAudit: false,

    schemaVerified: false,

    permissionVerified: false,

    geometryVerified: false,

    manufacturingCertified: false,
  };
}

export function hasMockActivitySourceMetadata(record) {
  return (
    isPlainObject(record) &&
    record.isMock === true &&
    record.synthetic === true &&
    record.simulated === true &&
    record.dataSource === PROJECT_MOCK_SOURCE &&
    record.namespace === PROJECT_MOCK_NAMESPACE &&
    record.datasetId === PROJECT_ACTIVITY_MOCK_DATASET_ID &&
    record.projectDatasetId === PROJECT_MOCK_DATASET_ID &&
    record.readOnly === true &&
    record.immutable === true &&
    record.persistent === false &&
    record.authoritativeAuditTrail === false &&
    record.backendAuthorized === false &&
    record.transferableToRealAudit === false
  );
}

export function isMockActivityRecord(record) {
  return (
    hasMockActivitySourceMetadata(record) &&
    isMockActivityIdentifier(record.id) &&
    isMockProjectIdentifier(record.projectId)
  );
}

export function assertMockActivityRecord(record) {
  if (!isMockActivityRecord(record)) {
    throw new ProjectActivityMockError(ERROR_CODES.SOURCE_CONFLICT);
  }

  return record;
}

export function isMockActivityCollection(records) {
  return Array.isArray(records) && records.every(isMockActivityRecord);
}

export function assertMockActivityCollection(records) {
  if (!isMockActivityCollection(records)) {
    throw new ProjectActivityMockError(ERROR_CODES.SOURCE_CONFLICT);
  }

  return records;
}

/* =========================================================
 * 11. Activity kind helpers
 * ======================================================= */

export function isMockActivityKind(kind) {
  return (
    typeof kind === "string" &&
    hasOwn(PROJECT_ACTIVITY_FIXTURE_PRESENTATION, kind)
  );
}

export function getMockActivityPresentation(kind) {
  if (!isMockActivityKind(kind)) {
    return Object.freeze({
      label: "Project activity",

      color: "default",

      iconKey: "history",
    });
  }

  return PROJECT_ACTIVITY_FIXTURE_PRESENTATION[kind];
}

/* =========================================================
 * 12. Actor metadata
 *
 * Actor identifiers are derived from projectMockData.js.
 * No new authenticated identities are introduced.
 * ======================================================= */

function createActorMetadata(actorId) {
  if (!isMockUserIdentifier(actorId)) {
    throw new ProjectActivityMockError(ERROR_CODES.INVALID_REFERENCE);
  }

  return {
    id: actorId,

    displayName: null,

    isMock: true,

    dataSource: PROJECT_MOCK_SOURCE,

    authenticated: false,

    identityVerified: false,

    authorizationVerified: false,

    permissions: [],
  };
}

/* =========================================================
 * 13. Activity metadata
 *
 * No geometry artifacts or successful manufacturing
 * operations are generated by this module.
 * ======================================================= */

function createActivityMetadata({
  previousStatus = null,

  nextStatus = null,

  revisionId = null,

  revisionNumber = null,

  previousRevisionId = null,

  changedFields = [],
} = {}) {
  return {
    previousStatus,

    nextStatus,

    revisionId,

    revisionNumber,

    previousRevisionId,

    changedFields: [...changedFields],

    materialChanges: [],

    gemstoneChanges: [],

    ownershipChanges: [],

    workspace: {
      available: false,

      workspaceId: null,

      geometryArtifactId: null,

      operationPerformed: false,

      kernelExecuted: false,

      geometryVerified: false,
    },

    manufacturing: {
      validationPerformed: false,

      validationPassed: false,

      manufacturingCertified: false,

      productionReady: false,
    },

    transitionVerified: false,

    authorizationVerified: false,
  };
}

/* =========================================================
 * 14. Construct activity records
 *
 * All timestamps, project identifiers, revision
 * identifiers and actor references come from the
 * corresponding centralized project fixture.
 * ======================================================= */

function createActivity({
  project,

  sequence,

  kind,

  timestamp,

  actorId,

  revision = null,

  description,

  previousStatus = null,

  nextStatus = null,

  changedFields = [],
}) {
  if (
    !isMockProjectRecord(project) ||
    !isMockActivityKind(kind) ||
    !isValidMockActivityTimestamp(timestamp) ||
    !isMockUserIdentifier(actorId)
  ) {
    throw new ProjectActivityMockError(ERROR_CODES.INVALID_RECORD);
  }

  const presentation = getMockActivityPresentation(kind);

  const id = createActivityIdentifier(project.id, sequence);

  return freezeFixture({
    ...createActivitySourceMetadata(),

    id,

    activityId: id,

    sequence,

    projectId: project.id,

    projectName: project.name,

    projectCategory: project.category,

    projectStatus: project.status,

    ownerId: project.ownerId,

    kind,

    type: kind,

    action: kind,

    title: presentation.label,

    description,

    message: description,

    timestamp,

    createdAt: timestamp,

    actorId,

    actor: createActorMetadata(actorId),

    revisionId: revision?.id ?? null,

    revisionNumber: revision?.revisionNumber ?? null,

    revisionLabel: revision?.revisionLabel ?? null,

    presentation: {
      label: presentation.label,

      color: presentation.color,

      iconKey: presentation.iconKey,

      iconRegistryVerified: false,
    },

    metadata: createActivityMetadata({
      previousStatus,

      nextStatus,

      revisionId: revision?.id ?? null,

      revisionNumber: revision?.revisionNumber ?? null,

      previousRevisionId: revision?.previousRevisionId ?? null,

      changedFields,
    }),

    simulatedApproval: kind === KINDS.APPROVAL_SIMULATED,

    editable: false,

    deletable: false,

    exportable: false,
  });
}

/* =========================================================
 * 15. Derive activity from existing project fixtures
 *
 * projectMockData.js is the single source of truth.
 *
 * Material/gemstone change events, restoration events
 * and workspace operation events are not fabricated
 * when their historical evidence is unavailable.
 * ======================================================= */

function deriveProjectActivities(project) {
  if (
    !isMockProjectRecord(project) ||
    !Array.isArray(project.revisions) ||
    project.revisions.length === 0
  ) {
    throw new ProjectActivityMockError(ERROR_CODES.INVALID_RECORD);
  }

  const activities = [];

  let sequence = 0;

  function addActivity(options) {
    sequence += 1;

    activities.push(
      createActivity({
        ...options,

        project,

        sequence,
      }),
    );
  }

  const firstRevision = project.revisions[0];

  addActivity({
    kind: KINDS.PROJECT_CREATED,

    timestamp: project.createdAt,

    actorId: project.createdBy,

    revision: firstRevision,

    description: `${project.name} was created in the synthetic project dataset.`,
  });

  for (const [index, revision] of project.revisions.entries()) {
    const previousRevision = project.revisions[index - 1] ?? null;

    addActivity({
      kind: KINDS.REVISION_CREATED,

      timestamp: revision.createdAt,

      actorId: revision.createdBy,

      revision,

      description: `Sample revision ${revision.revisionLabel} was recorded for ${project.name}.`,
    });

    /*
     * Revision status snapshots are descriptive.
     * They do not prove that every intermediate
     * lifecycle transition actually occurred.
     */

    if (
      previousRevision &&
      previousRevision.status !== revision.status &&
      revision.status !== "approved"
    ) {
      const kind =
        revision.status === "in-review"
          ? KINDS.REVIEW_SUBMITTED
          : KINDS.STATUS_CHANGED;

      addActivity({
        kind,

        timestamp: revision.createdAt,

        actorId: revision.createdBy,

        revision,

        previousStatus: previousRevision.status,

        nextStatus: revision.status,

        description: `Synthetic revision status changed from ${previousRevision.status} to ${revision.status}.`,
      });
    }

    if (revision.approved === true && revision.approval?.simulated === true) {
      addActivity({
        kind: KINDS.APPROVAL_SIMULATED,

        timestamp: revision.approval.approvedAt,

        actorId: revision.approval.approvedBy,

        revision,

        previousStatus: previousRevision?.status ?? null,

        nextStatus: revision.status,

        description: `Simulated approval recorded for ${revision.revisionLabel}. Manufacturing readiness has not been verified.`,
      });
    }
  }

  const currentRevision = project.revisions[project.revisions.length - 1];

  if (
    project.lifecycle?.archived === true &&
    project.lifecycle.archivedAt &&
    project.lifecycle.archivedBy
  ) {
    addActivity({
      kind: KINDS.PROJECT_ARCHIVED,

      timestamp: project.lifecycle.archivedAt,

      actorId: project.lifecycle.archivedBy,

      revision: currentRevision,

      previousStatus: project.lifecycle.previousStatus,

      nextStatus: project.status,

      description: `${project.name} was archived in the synthetic dataset.`,
    });
  } else if (
    Date.parse(project.updatedAt) > Date.parse(currentRevision.updatedAt)
  ) {
    /*
     * The source contains an updatedAt timestamp
     * but does not identify which fields changed.
     * No specific changes are invented.
     */

    addActivity({
      kind: KINDS.PROJECT_UPDATED,

      timestamp: project.updatedAt,

      actorId: project.updatedBy,

      revision: currentRevision,

      changedFields: [],

      description: `A sample update timestamp was recorded for ${project.name}. Specific field changes are unavailable.`,
    });
  }

  return Object.freeze(activities.sort(compareMockActivityChronology));
}

/* =========================================================
 * 16. Validate activity structure
 *
 * Fixture integrity validation only.
 * This does not replace the centralized Zod schema.
 * ======================================================= */

function createIssue(code, path, message) {
  return {
    code,

    path,

    message,
  };
}

export function validateMockActivityFixture(activity, project = null) {
  const issues = [];

  function addIssue(code, path, message) {
    issues.push(createIssue(code, path, message));
  }

  if (!isMockActivityRecord(activity)) {
    return freezeFixture({
      valid: false,

      schemaVerified: false,

      issues: [
        createIssue(
          ERROR_CODES.INVALID_RECORD,

          "",

          "Invalid synthetic activity record.",
        ),
      ],
    });
  }

  if (
    !Number.isSafeInteger(activity.sequence) ||
    activity.sequence < 1 ||
    activity.activityId !== activity.id ||
    activity.id !==
      createActivityIdentifier(activity.projectId, activity.sequence)
  ) {
    addIssue(
      ERROR_CODES.INVALID_IDENTIFIER,

      "id",

      "Activity identifier or sequence is inconsistent.",
    );
  }

  if (
    !isMockActivityKind(activity.kind) ||
    activity.type !== activity.kind ||
    activity.action !== activity.kind
  ) {
    addIssue(
      ERROR_CODES.INVALID_RECORD,

      "kind",

      "Unknown or inconsistent activity kind.",
    );
  }

  if (
    !isNonEmptyString(activity.title) ||
    !isNonEmptyString(activity.description) ||
    activity.message !== activity.description
  ) {
    addIssue(
      ERROR_CODES.INVALID_RECORD,

      "description",

      "Activity presentation metadata is invalid.",
    );
  }

  if (
    !isValidMockActivityTimestamp(activity.timestamp) ||
    activity.createdAt !== activity.timestamp ||
    Date.parse(activity.timestamp) > Date.parse(PROJECT_MOCK_REFERENCE_DATE)
  ) {
    addIssue(
      ERROR_CODES.INVALID_TIMESTAMP,

      "timestamp",

      "Invalid activity timestamp.",
    );
  }

  if (
    !isMockUserIdentifier(activity.actorId) ||
    !isMockUserIdentifier(activity.ownerId) ||
    activity.actor?.id !== activity.actorId ||
    activity.actor?.authenticated !== false ||
    activity.actor?.identityVerified !== false ||
    activity.actor?.authorizationVerified !== false
  ) {
    addIssue(
      ERROR_CODES.INVALID_REFERENCE,

      "actor",

      "Invalid synthetic actor metadata.",
    );
  }

  if (
    activity.revisionId !== null &&
    !isMockRevisionIdentifier(activity.revisionId)
  ) {
    addIssue(
      ERROR_CODES.INVALID_REFERENCE,

      "revisionId",

      "Invalid mock revision reference.",
    );
  }

  if (
    activity.metadata?.revisionId !== activity.revisionId ||
    activity.metadata?.revisionNumber !== activity.revisionNumber
  ) {
    addIssue(
      ERROR_CODES.INVALID_REFERENCE,

      "metadata.revisionId",

      "Activity revision metadata is inconsistent.",
    );
  }

  if (
    activity.editable !== false ||
    activity.deletable !== false ||
    activity.exportable !== false
  ) {
    addIssue(
      ERROR_CODES.READ_ONLY,

      "editable",

      "Mock activity must remain read-only.",
    );
  }

  if (
    activity.schemaVerified !== false ||
    activity.permissionVerified !== false ||
    activity.geometryVerified !== false ||
    activity.manufacturingCertified !== false ||
    activity.metadata?.authorizationVerified !== false ||
    activity.metadata?.transitionVerified !== false
  ) {
    addIssue(
      ERROR_CODES.INVALID_RECORD,

      "metadata",

      "Mock activity cannot claim verified authorization or certification.",
    );
  }

  if (
    activity.metadata?.workspace?.operationPerformed !== false ||
    activity.metadata?.workspace?.kernelExecuted !== false ||
    activity.metadata?.workspace?.geometryVerified !== false ||
    activity.metadata?.manufacturing?.validationPerformed !== false ||
    activity.metadata?.manufacturing?.validationPassed !== false ||
    activity.metadata?.manufacturing?.productionReady !== false
  ) {
    addIssue(
      ERROR_CODES.INVALID_RECORD,

      "metadata.workspace",

      "Unsupported CAD or manufacturing operation claim.",
    );
  }

  if (
    activity.simulatedApproval !==
    (activity.kind === KINDS.APPROVAL_SIMULATED)
  ) {
    addIssue(
      ERROR_CODES.INVALID_RECORD,

      "simulatedApproval",

      "Simulated approval metadata is inconsistent.",
    );
  }

  const materialChanges = activity.metadata?.materialChanges;

  const gemstoneChanges = activity.metadata?.gemstoneChanges;

  if (!Array.isArray(materialChanges)) {
    addIssue(
      ERROR_CODES.INVALID_REFERENCE,

      "metadata.materialChanges",

      "Material change metadata must be an array.",
    );
  } else {
    for (const change of materialChanges) {
      if (
        !isPlainObject(change) ||
        !isMockMaterialIdentifier(change.materialId)
      ) {
        addIssue(
          ERROR_CODES.INVALID_REFERENCE,

          "metadata.materialChanges",

          "Invalid mock material reference.",
        );
      }
    }
  }

  if (!Array.isArray(gemstoneChanges)) {
    addIssue(
      ERROR_CODES.INVALID_REFERENCE,

      "metadata.gemstoneChanges",

      "Gemstone change metadata must be an array.",
    );
  } else {
    for (const change of gemstoneChanges) {
      if (
        !isPlainObject(change) ||
        !isMockGemstoneIdentifier(change.gemstoneId)
      ) {
        addIssue(
          ERROR_CODES.INVALID_REFERENCE,

          "metadata.gemstoneChanges",

          "Invalid mock gemstone reference.",
        );
      }
    }
  }

  /*
   * Validate references against the authorized
   * source project when it is supplied.
   */

  if (project !== null) {
    if (!isMockProjectRecord(project) || project.id !== activity.projectId) {
      addIssue(
        ERROR_CODES.SOURCE_CONFLICT,

        "projectId",

        "Activity does not belong to the supplied mock project.",
      );
    } else {
      if (
        activity.projectName !== project.name ||
        activity.ownerId !== project.ownerId
      ) {
        addIssue(
          ERROR_CODES.INVALID_REFERENCE,

          "projectId",

          "Project reference metadata is inconsistent.",
        );
      }

      if (
        Date.parse(activity.timestamp) < Date.parse(project.createdAt) ||
        Date.parse(activity.timestamp) > Date.parse(project.updatedAt)
      ) {
        addIssue(
          ERROR_CODES.INVALID_TIMESTAMP,

          "timestamp",

          "Activity timestamp is outside the project lifecycle.",
        );
      }

      const revisions = Array.isArray(project.revisions)
        ? project.revisions
        : [];

      const actorIds = new Set([
        project.ownerId,

        project.createdBy,

        project.updatedBy,

        project.lifecycle?.archivedBy,

        ...revisions.flatMap((revision) => [
          revision.createdBy,

          revision.approval?.approvedBy,
        ]),
      ]);

      if (!actorIds.has(activity.actorId)) {
        addIssue(
          ERROR_CODES.INVALID_REFERENCE,

          "actorId",

          "Activity actor is not referenced by the source project.",
        );
      }

      const revision =
        revisions.find((item) => item.id === activity.revisionId) ?? null;

      if (
        activity.revisionId !== null &&
        (!revision ||
          revision.revisionNumber !== activity.revisionNumber ||
          revision.revisionLabel !== activity.revisionLabel)
      ) {
        addIssue(
          ERROR_CODES.INVALID_REFERENCE,

          "revisionId",

          "Activity revision is not present in the source project.",
        );
      }

      if (activity.kind === KINDS.APPROVAL_SIMULATED) {
        if (
          revision?.approved !== true ||
          revision.approval?.simulated !== true ||
          revision.immutable !== true ||
          revision.approval?.approvedAt !== activity.timestamp ||
          revision.approval?.approvedBy !== activity.actorId
        ) {
          addIssue(
            ERROR_CODES.INVALID_REFERENCE,

            "revisionId",

            "Simulated approval does not match the immutable source revision.",
          );
        }
      }
    }
  }

  return freezeFixture({
    valid: issues.length === 0,

    structuralValidationOnly: true,

    schemaVerified: false,

    sourceProjectChecked: project !== null,

    issues,
  });
}

/* =========================================================
 * 17. Immutable activity cloning
 * ======================================================= */

export function cloneMockActivity(activity) {
  assertMockActivityRecord(activity);

  const validation = validateMockActivityFixture(activity);

  if (!validation.valid) {
    throw new ProjectActivityMockError(ERROR_CODES.INVALID_RECORD);
  }

  return immutableClone(activity);
}

export function cloneMockActivities(records) {
  assertMockActivityCollection(records);

  return Object.freeze(records.map(cloneMockActivity));
}

/* =========================================================
 * 18. Dataset construction
 *
 * Only records already authorized by the project
 * mock data service may enter this collection.
 * ======================================================= */

function buildActivityDataset(projects) {
  if (!Array.isArray(projects) || !projects.every(isMockProjectRecord)) {
    throw new ProjectActivityMockError(ERROR_CODES.SOURCE_CONFLICT);
  }

  const identifiers = new Set();

  const projectIdentifiers = new Set();

  const records = [];

  for (const project of projects) {
    if (projectIdentifiers.has(project.id)) {
      throw new ProjectActivityMockError(ERROR_CODES.DUPLICATE_IDENTIFIER);
    }

    projectIdentifiers.add(project.id);

    const activities = deriveProjectActivities(project);

    for (const activity of activities) {
      if (identifiers.has(activity.id)) {
        throw new ProjectActivityMockError(ERROR_CODES.DUPLICATE_IDENTIFIER);
      }

      const validation = validateMockActivityFixture(activity, project);

      if (!validation.valid) {
        throw new ProjectActivityMockError(ERROR_CODES.VALIDATION_FAILED);
      }

      identifiers.add(activity.id);

      records.push(activity);
    }
  }

  return Object.freeze(records.sort(compareMockActivityChronology));
}

/* =========================================================
 * 19. Centralized source modules
 *
 * Namespace imports avoid relying on unverified
 * named export signatures.
 * ======================================================= */

export function getProjectActivitySourceModules() {
  return Object.freeze({
    appConfig: applicationConfiguration.default ?? null,

    constants: projectConstants,

    configuration: projectConfiguration,

    validation: projectValidation,

    utilities: projectUtils,

    permissions: projectPermissions,

    mockData: projectMockDataService,
  });
}

/* =========================================================
 * 20. Explicit integration adapters
 *
 * These are new module-local adapter contracts.
 *
 * Each adapter must delegate to verified centralized
 * application functions before repository use.
 * ======================================================= */

export const PROJECT_ACTIVITY_MOCK_ADAPTER_KEYS = Object.freeze([
  "verifyConfiguration",

  "verifyIdentity",

  "verifyActivitySchema",

  "evaluateActivityReadPermission",

  "validateActivity",

  "validateQuery",

  "queryActivities",

  "calculateStatistics",
]);

export function createProjectActivityMockAdapters(adapters = {}) {
  if (!isPlainObject(adapters)) {
    throw new ProjectActivityMockError(ERROR_CODES.INVALID_INPUT);
  }

  const result = Object.create(null);

  for (const [name, handler] of Object.entries(adapters)) {
    if (
      !PROJECT_ACTIVITY_MOCK_ADAPTER_KEYS.includes(name) ||
      typeof handler !== "function"
    ) {
      throw new ProjectActivityMockError(
        ERROR_CODES.CONTRACT_UNAVAILABLE,

        `Invalid activity adapter: ${name}.`,
      );
    }

    result[name] = handler;
  }

  return Object.freeze(result);
}

export const EMPTY_PROJECT_ACTIVITY_MOCK_ADAPTERS =
  createProjectActivityMockAdapters();

/* =========================================================
 * 21. Adapter execution
 *
 * Synchronous fixture access only.
 * Async or malformed decisions fail closed.
 * ======================================================= */

function executeAdapter(adapters, name, context) {
  const handler = adapters?.[name];

  if (typeof handler !== "function") {
    throw new ProjectActivityMockError(
      ERROR_CODES.CONTRACT_UNAVAILABLE,

      `Required activity adapter unavailable: ${name}.`,
    );
  }

  try {
    const result = handler(context);

    if (isPromiseLike(result)) {
      Promise.resolve(result).catch(() => {});

      throw new ProjectActivityMockError(
        ERROR_CODES.CONTRACT_UNAVAILABLE,

        `Async activity adapter unsupported: ${name}.`,
      );
    }

    return result;
  } catch (error) {
    if (error instanceof ProjectActivityMockError) {
      throw error;
    }

    throw new ProjectActivityMockError(
      ERROR_CODES.INTEGRATION_FAILED,

      `Activity integration failed: ${name}.`,
    );
  }
}

function isVerifiedAllowedDecision(result) {
  return (
    isPlainObject(result) && result.verified === true && result.allowed === true
  );
}

function requireVerifiedDecision(adapters, name, context, errorCode) {
  const result = executeAdapter(adapters, name, context);

  if (!isVerifiedAllowedDecision(result)) {
    throw new ProjectActivityMockError(errorCode);
  }

  return result;
}

/* =========================================================
 * 22. Mock activity feature availability
 * ======================================================= */

export function isProjectActivityMockEnabled() {
  return isProjectMockDataEnabled();
}

/* =========================================================
 * 23. Access context
 * ======================================================= */

function createAccessContext(options = {}) {
  if (!isPlainObject(options)) {
    throw new ProjectActivityMockError(ERROR_CODES.INVALID_INPUT);
  }

  return Object.freeze({
    identity: options.identity ?? null,

    repositorySource: options.repositorySource ?? PROJECT_MOCK_SOURCE,

    datasetId: PROJECT_ACTIVITY_MOCK_DATASET_ID,

    projectDatasetId: PROJECT_MOCK_DATASET_ID,

    readOnly: true,

    frontendOnly: true,

    backendAuthorized: false,

    sources: getProjectActivitySourceModules(),
  });
}

/* =========================================================
 * 24. Repository access verification
 *
 * Project-level authorization is delegated to
 * projectMockData.js. Activity access adds a
 * separate permission and schema verification.
 * ======================================================= */

function assertActivityAccess(options, adapters) {
  if (!isProjectActivityMockEnabled()) {
    throw new ProjectActivityMockError(ERROR_CODES.MOCK_DISABLED);
  }

  const context = createAccessContext(options);

  if (context.repositorySource !== PROJECT_MOCK_SOURCE) {
    throw new ProjectActivityMockError(ERROR_CODES.SOURCE_CONFLICT);
  }

  if (context.identity === null) {
    throw new ProjectActivityMockError(ERROR_CODES.ACCESS_DENIED);
  }

  requireVerifiedDecision(
    adapters,

    "verifyConfiguration",

    context,

    ERROR_CODES.CONTRACT_UNAVAILABLE,
  );

  requireVerifiedDecision(
    adapters,

    "verifyIdentity",

    context,

    ERROR_CODES.ACCESS_DENIED,
  );

  requireVerifiedDecision(
    adapters,

    "verifyActivitySchema",

    context,

    ERROR_CODES.SCHEMA_UNAVAILABLE,
  );

  return context;
}

/* =========================================================
 * 25. Activity read permission
 * ======================================================= */

function canReadActivity(activity, context, adapters) {
  const result = executeAdapter(
    adapters,

    "evaluateActivityReadPermission",

    {
      ...context,

      activity: immutableClone(activity),
    },
  );

  return (
    isVerifiedAllowedDecision(result) &&
    result.frontendOnly === true &&
    result.backendAuthorized === false
  );
}

/* =========================================================
 * 26. Centralized activity validation
 * ======================================================= */

function assertVerifiedActivitySchema(activity, context, adapters) {
  const result = executeAdapter(
    adapters,

    "validateActivity",

    {
      ...context,

      activity: immutableClone(activity),
    },
  );

  if (
    !isPlainObject(result) ||
    result.verified !== true ||
    result.valid !== true
  ) {
    throw new ProjectActivityMockError(ERROR_CODES.VALIDATION_FAILED);
  }

  return true;
}

/* =========================================================
 * 27. Authorized project retrieval
 *
 * A configured project mock data service is required.
 * No access to its private fixture arrays is attempted.
 * ======================================================= */

function getAuthorizedProjects(projectDataService, context) {
  if (
    !projectDataService ||
    projectDataService.source !== PROJECT_MOCK_SOURCE ||
    projectDataService.datasetId !== PROJECT_MOCK_DATASET_ID ||
    projectDataService.policy?.readOnly !== true ||
    typeof projectDataService.getProjects !== "function"
  ) {
    throw new ProjectActivityMockError(ERROR_CODES.CONTRACT_UNAVAILABLE);
  }

  let projects;

  try {
    projects = projectDataService.getProjects({
      identity: context.identity,

      repositorySource: PROJECT_MOCK_SOURCE,
    });
  } catch {
    throw new ProjectActivityMockError(ERROR_CODES.ACCESS_DENIED);
  }

  if (isPromiseLike(projects)) {
    Promise.resolve(projects).catch(() => {});

    throw new ProjectActivityMockError(ERROR_CODES.CONTRACT_UNAVAILABLE);
  }

  if (!Array.isArray(projects) || !projects.every(isMockProjectRecord)) {
    throw new ProjectActivityMockError(ERROR_CODES.SOURCE_CONFLICT);
  }

  return projects;
}

/* =========================================================
 * 28. Authorized activity collection
 * ======================================================= */

function getAuthorizedActivities(projectDataService, context, adapters) {
  const projects = getAuthorizedProjects(projectDataService, context);

  const activities = buildActivityDataset(projects);

  const authorized = [];

  for (const activity of activities) {
    if (!canReadActivity(activity, context, adapters)) {
      continue;
    }

    assertVerifiedActivitySchema(activity, context, adapters);

    authorized.push(activity);
  }

  return Object.freeze(authorized);
}

/* =========================================================
 * 29. Dashboard activity projection
 *
 * This module defines a provisional dashboard
 * projection. Existing Dashboard.jsx is unchanged.
 * ======================================================= */

function createDashboardActivitySummary(activity) {
  return freezeFixture({
    id: activity.id,

    projectId: activity.projectId,

    projectName: activity.projectName,

    type: activity.kind,

    action: activity.action,

    title: activity.title,

    description: activity.description,

    message: activity.message,

    timestamp: activity.timestamp,

    createdAt: activity.createdAt,

    actorId: activity.actorId,

    revision: activity.revisionLabel,

    color: activity.presentation.color,

    iconKey: activity.presentation.iconKey,

    isMock: true,

    synthetic: true,

    simulated: true,

    dataSource: PROJECT_MOCK_SOURCE,

    namespace: PROJECT_MOCK_NAMESPACE,

    datasetId: PROJECT_ACTIVITY_MOCK_DATASET_ID,

    readOnly: true,

    editable: false,

    authoritativeAuditTrail: false,

    backendAuthorized: false,

    manufacturingCertified: false,
  });
}

/* =========================================================
 * 30. Public synthetic design preview
 *
 * Only project summary metadata is available from
 * the existing public design preview contract.
 *
 * Revision history, ownership and actor references
 * are intentionally not exposed by that contract.
 *
 * Therefore this preview contains project-created
 * and generic project-updated summary events only.
 *
 * It is never an automatic fallback for denied
 * repository access.
 * ======================================================= */

export function getProjectActivityDesignPreview() {
  const preview = getProjectMockDesignPreview();

  const available =
    isProjectActivityMockEnabled() &&
    preview.available === true &&
    preview.previewOnly === true &&
    preview.repositoryAuthorized === false &&
    Array.isArray(preview.records);

  if (!available) {
    return freezeFixture({
      available: false,

      previewOnly: true,

      synthetic: true,

      source: PROJECT_MOCK_SOURCE,

      repositoryAuthorized: false,

      records: [],
    });
  }

  const records = [];

  for (const project of preview.records) {
    if (
      !isMockProjectIdentifier(project.id) ||
      project.isMock !== true ||
      project.dataSource !== PROJECT_MOCK_SOURCE ||
      project.readOnly !== true ||
      project.datasetId !== PROJECT_MOCK_DATASET_ID ||
      project.namespace !== PROJECT_MOCK_NAMESPACE ||
      !isValidMockActivityTimestamp(project.createdAt) ||
      !isValidMockActivityTimestamp(project.updatedAt) ||
      Date.parse(project.updatedAt) < Date.parse(project.createdAt)
    ) {
      throw new ProjectActivityMockError(ERROR_CODES.SOURCE_CONFLICT);
    }

    const base = {
      projectId: project.id,

      projectName: project.name,

      isMock: true,

      synthetic: true,

      simulated: true,

      previewOnly: true,

      dataSource: PROJECT_MOCK_SOURCE,

      namespace: PROJECT_MOCK_NAMESPACE,

      datasetId: PROJECT_ACTIVITY_MOCK_DATASET_ID,

      actorId: null,

      revisionId: null,

      readOnly: true,

      editable: false,

      authoritativeAuditTrail: false,

      repositoryAuthorized: false,

      manufacturingCertified: false,
    };

    records.push({
      ...base,

      id: `demo-activity-preview-${project.id}-created`,

      type: KINDS.PROJECT_CREATED,

      title: "Project created",

      description: `${project.name} — sample creation record.`,

      timestamp: project.createdAt,

      createdAt: project.createdAt,

      color: "success",

      iconKey: "add",
    });

    if (Date.parse(project.updatedAt) > Date.parse(project.createdAt)) {
      records.push({
        ...base,

        id: `demo-activity-preview-${project.id}-updated`,

        type: KINDS.PROJECT_UPDATED,

        title: "Project updated",

        description: `${project.name} — sample update timestamp.`,

        timestamp: project.updatedAt,

        createdAt: project.updatedAt,

        color: "info",

        iconKey: "edit",
      });
    }
  }

  records.sort((first, second) => {
    const difference =
      Date.parse(second.timestamp) - Date.parse(first.timestamp);

    return difference || first.id.localeCompare(second.id);
  });

  return freezeFixture({
    available: true,

    previewOnly: true,

    synthetic: true,

    source: PROJECT_MOCK_SOURCE,

    datasetId: PROJECT_ACTIVITY_MOCK_DATASET_ID,

    repositoryAuthorized: false,

    permissionVerified: false,

    schemaVerified: false,

    actionsEnabled: false,

    revisionHistoryAvailable: false,

    actorDetailsAvailable: false,

    records,
  });
}

/* =========================================================
 * 31. Query validation
 *
 * Search, filter, sort and pagination semantics
 * are delegated to verified centralized adapters.
 * ======================================================= */

function validateActivityQuery(query, context, adapters) {
  if (!isPlainObject(query)) {
    throw new ProjectActivityMockError(ERROR_CODES.INVALID_INPUT);
  }

  const result = executeAdapter(
    adapters,

    "validateQuery",

    {
      ...context,

      query: immutableClone(query),
    },
  );

  if (
    !isPlainObject(result) ||
    result.verified !== true ||
    result.valid !== true ||
    !isPlainObject(result.query)
  ) {
    throw new ProjectActivityMockError(ERROR_CODES.VALIDATION_FAILED);
  }

  return immutableClone(result.query);
}

/* =========================================================
 * 32. Query result validation
 *
 * An adapter may reorder or select authorized
 * identifiers, but cannot introduce new records.
 * ======================================================= */

function validateActivityQueryResult(result, authorizedRecords) {
  if (
    !isPlainObject(result) ||
    result.verified !== true ||
    !Array.isArray(result.activityIds) ||
    !Number.isSafeInteger(result.total) ||
    result.total < 0 ||
    result.total > authorizedRecords.length ||
    !Number.isSafeInteger(result.page) ||
    result.page < 0 ||
    !Number.isSafeInteger(result.pageSize) ||
    result.pageSize < 1 ||
    result.activityIds.length > result.pageSize ||
    result.activityIds.length > result.total
  ) {
    throw new ProjectActivityMockError(ERROR_CODES.INVALID_RECORD);
  }

  const allowedIndex = new Map(
    authorizedRecords.map((activity) => [activity.id, activity]),
  );

  const identifiers = new Set();

  const records = [];

  for (const identifier of result.activityIds) {
    if (
      !isMockActivityIdentifier(identifier) ||
      !allowedIndex.has(identifier) ||
      identifiers.has(identifier)
    ) {
      throw new ProjectActivityMockError(ERROR_CODES.SOURCE_CONFLICT);
    }

    identifiers.add(identifier);

    records.push(allowedIndex.get(identifier));
  }

  return freezeFixture({
    records: cloneMockActivities(records),

    total: result.total,

    page: result.page,

    pageSize: result.pageSize,

    source: PROJECT_MOCK_SOURCE,

    datasetId: PROJECT_ACTIVITY_MOCK_DATASET_ID,

    readOnly: true,

    backendAuthorized: false,
  });
}

/* =========================================================
 * 33. Execute centralized activity query
 *
 * Adapter contract:
 *
 * validateQuery:
 * {
 *   verified: true,
 *   valid: true,
 *   query: normalizedQuery
 * }
 *
 * queryActivities:
 * {
 *   verified: true,
 *   activityIds: [],
 *   total: number,
 *   page: number,
 *   pageSize: number
 * }
 *
 * Pagination indexing must match the verified
 * centralized configuration.
 * ======================================================= */

function executeActivityQuery(records, query, context, adapters) {
  const normalizedQuery = validateActivityQuery(query, context, adapters);

  const result = executeAdapter(
    adapters,

    "queryActivities",

    {
      ...context,

      records: immutableClone(records),

      query: normalizedQuery,
    },
  );

  return validateActivityQueryResult(result, records);
}

/* =========================================================
 * 34. Read-only mutation protection
 * ======================================================= */

export function rejectMockActivityMutation() {
  throw new ProjectActivityMockError(ERROR_CODES.READ_ONLY);
}

export function rejectMockActivityTransfer() {
  throw new ProjectActivityMockError(
    ERROR_CODES.SOURCE_CONFLICT,

    "Synthetic activity cannot be transferred into a real audit trail.",
  );
}

/* =========================================================
 * 35. Adapter diagnostics
 * ======================================================= */

export function inspectProjectActivityMockAdapters(
  adapters = EMPTY_PROJECT_ACTIVITY_MOCK_ADAPTERS,
) {
  const entries = PROJECT_ACTIVITY_MOCK_ADAPTER_KEYS.map((name) => ({
    name,

    configured: typeof adapters?.[name] === "function",
  }));

  return freezeFixture({
    total: entries.length,

    configured: entries.filter((entry) => entry.configured).length,

    missing: entries
      .filter((entry) => !entry.configured)
      .map((entry) => entry.name),

    entries,

    behaviorVerified: false,
  });
}

/* =========================================================
 * 36. Source contract diagnostics
 *
 * Inspects available exports without invoking
 * unverified centralized function signatures.
 * ======================================================= */

export function inspectProjectActivityMockContracts() {
  const modules = getProjectActivitySourceModules();

  const exports = {};

  for (const [name, source] of Object.entries(modules)) {
    exports[name] =
      source && typeof source === "object" ? Object.keys(source) : [];
  }

  return freezeFixture({
    exports,

    mockFeatureEnabled: isProjectActivityMockEnabled(),

    projectMockDataAvailable:
      typeof projectMockDataService.getProjects === "function",

    projectDesignPreviewAvailable:
      typeof getProjectMockDesignPreview === "function",

    projectFixtureValidationAvailable:
      typeof validateMockProjectDataset === "function",

    projectSourceMatches: projectMockDataService.source === PROJECT_MOCK_SOURCE,

    centralizedActivityConfigAvailable:
      typeof projectConstants.PROJECT_ACTIVITY_CONFIG === "object" &&
      projectConstants.PROJECT_ACTIVITY_CONFIG !== null,

    exactSignaturesVerified: false,

    centralizedActivityKindsVerified: false,

    centralizedQueryVerified: false,

    centralizedPermissionsVerified: false,

    activitySchemaVerified: false,

    dashboardIntegrationVerified: false,

    iconRegistryVerified: false,
  });
}

/* =========================================================
 * 37. Integration blockers
 * ======================================================= */

export const PROJECT_ACTIVITY_MOCK_INTEGRATION_BLOCKERS = freezeFixture([
  {
    id: "project-schema",

    severity: "blocking",

    path: "web/src/schemas/project.schema.js",

    message:
      "Step 3.1.3 remains deferred. Project and activity schema compatibility is unverified.",
  },

  {
    id: "activity-constants",

    severity: "blocking",

    path: "web/src/features/projects/constants/projectConstants.js",

    message:
      "Fixture activity kinds require mapping to verified centralized activity constants.",
  },

  {
    id: "activity-configuration",

    severity: "blocking",

    path: "web/src/features/projects/config/projectConfig.js",

    message:
      "Activity feature configuration and repository policy adapters remain unconfigured.",
  },

  {
    id: "activity-validation",

    severity: "blocking",

    path: "web/src/features/projects/utils/projectValidation.js",

    message: "Verified centralized activity and query schemas are unavailable.",
  },

  {
    id: "activity-query",

    severity: "blocking",

    path: "web/src/features/projects/utils/projectUtils.js",

    message:
      "Search, filtering, sorting, pagination and statistics require verified utility adapters.",
  },

  {
    id: "activity-permissions",

    severity: "blocking",

    path: "web/src/features/projects/utils/projectPermissions.js",

    message:
      "Trusted identity and activity read permission adapters remain unconfigured.",
  },

  {
    id: "project-data-access",

    severity: "blocking",

    path: "web/src/features/projects/data/projectMockData.js",

    message:
      "The default project mock data service denies repository access until verified adapters are configured.",
  },

  {
    id: "historical-field-changes",

    severity: "verification",

    path: "web/src/features/projects/data/projectMockData.js",

    message:
      "Historical material, gemstone, ownership and restoration changes are not present in the source fixtures. No such events are fabricated.",
  },

  {
    id: "dashboard-integration",

    severity: "verification",

    path: "web/src/pages/dashboard/Dashboard.jsx",

    message:
      "Dashboard activity projection and icon contracts require verification before replacing existing dashboard activity data.",
  },

  {
    id: "repository-integration",

    severity: "pending",

    path: "web/src/features/projects/repositories/mockProjectRepository.js",

    message: "Mock repository integration is scheduled for Step 3.2.4.",
  },

  {
    id: "cad-operation-history",

    severity: "verification",

    path: null,

    message:
      "No actual CAD workspace operations, kernel execution or geometry validation history is available.",
  },

  {
    id: "runtime-verification",

    severity: "verification",

    path: null,

    message:
      "Local syntax, lint, build and runtime verification remain pending.",
  },
]);

/* =========================================================
 * 38. Dataset metadata
 * ======================================================= */

export function getProjectActivityMockMetadata() {
  return freezeFixture({
    version: PROJECT_ACTIVITY_MOCK_VERSION,

    schemaVersion: PROJECT_ACTIVITY_MOCK_SCHEMA_VERSION,

    datasetId: PROJECT_ACTIVITY_MOCK_DATASET_ID,

    projectDatasetId: PROJECT_MOCK_DATASET_ID,

    namespace: PROJECT_MOCK_NAMESPACE,

    source: PROJECT_MOCK_SOURCE,

    referenceDate: PROJECT_MOCK_REFERENCE_DATE,

    enabled: isProjectActivityMockEnabled(),

    synthetic: true,

    immutable: true,

    readOnly: true,

    persistent: false,

    supportedFixtureKinds: Object.values(KINDS),

    authoritativeAuditTrail: false,

    backendAuthorized: false,

    schemaVerified: false,

    repositoryReady: false,
  });
}

/* =========================================================
 * 39. Module diagnostics
 * ======================================================= */

export function getProjectActivityMockDiagnostics({
  adapters = EMPTY_PROJECT_ACTIVITY_MOCK_ADAPTERS,
} = {}) {
  const projectIntegrity = validateMockProjectDataset();

  const preview = getProjectActivityDesignPreview();

  return freezeFixture({
    version: PROJECT_ACTIVITY_MOCK_VERSION,

    metadata: getProjectActivityMockMetadata(),

    policy: PROJECT_ACTIVITY_MOCK_POLICY,

    sourceProjectIntegrity: projectIntegrity,

    contracts: inspectProjectActivityMockContracts(),

    adapters: inspectProjectActivityMockAdapters(adapters),

    preview: {
      available: preview.available,

      totalRecords: preview.records.length,

      repositoryAuthorized: false,

      previewOnly: true,
    },

    capabilities: {
      immutableActivityRecords: true,

      projectCreationEvents: true,

      genericProjectUpdateEvents: true,

      revisionHistoryDerivation: true,

      lifecycleSnapshotEvents: true,

      simulatedApprovalEvents: true,

      archiveEvents: true,

      restorationMetadataSupported: true,

      materialChangeMetadataSupported: true,

      gemstoneChangeMetadataSupported: true,

      workspaceMetadataSupported: true,

      actualCadOperationHistory: false,

      actualManufacturingHistory: false,

      projectWiseRetrieval: true,

      dashboardProjection: true,

      queryAdapterSupport: true,

      statisticsAdapterSupport: true,

      permissionAdapterSupport: true,
    },

    verification: {
      sourceFixtureIntegrityPassed: projectIntegrity.valid,

      fullActivityDatasetVerified: false,

      schemaVerified: false,

      permissionIntegrationVerified: false,

      repositoryIntegrationVerified: false,

      queryIntegrationVerified: false,

      statisticsIntegrationVerified: false,

      dashboardIntegrationVerified: false,

      iconRegistryVerified: false,

      lintVerified: false,

      buildVerified: false,

      runtimeVerified: false,
    },

    blockers: PROJECT_ACTIVITY_MOCK_INTEGRATION_BLOCKERS,

    blockingIssueCount: PROJECT_ACTIVITY_MOCK_INTEGRATION_BLOCKERS.filter(
      (blocker) => blocker.severity === "blocking",
    ).length,

    backendImplemented: false,

    additionalDependencies: false,

    automatedTestsDeferred: true,
  });
}

/* =========================================================
 * 40. Activity mock data service
 *
 * No mutable repository state.
 * No localStorage or IndexedDB writes.
 * No network requests.
 * ======================================================= */

export function createProjectActivityMockDataService({
  adapters = {},

  projectDataService = projectMockDataService,
} = {}) {
  const configuredAdapters = createProjectActivityMockAdapters(adapters);

  function getContext(options = {}) {
    return assertActivityAccess(
      options,

      configuredAdapters,
    );
  }

  function getAuthorizedRecords(options = {}) {
    const context = getContext(options);

    const records = getAuthorizedActivities(
      projectDataService,

      context,

      configuredAdapters,
    );

    return {
      context,

      records,
    };
  }

  /* -------------------------------------------------------
   * Get all authorized activities
   * ----------------------------------------------------- */

  function getActivities(options = {}) {
    const { records } = getAuthorizedRecords(options);

    return cloneMockActivities(records);
  }

  /* -------------------------------------------------------
   * Get activity by identifier
   * ----------------------------------------------------- */

  function getActivityById(activityId, options = {}) {
    if (!isMockActivityIdentifier(activityId)) {
      throw new ProjectActivityMockError(ERROR_CODES.INVALID_IDENTIFIER);
    }

    const { records } = getAuthorizedRecords(options);

    const activity = records.find((record) => record.id === activityId);

    if (!activity) {
      throw new ProjectActivityMockError(ERROR_CODES.NOT_FOUND);
    }

    return cloneMockActivity(activity);
  }

  /* -------------------------------------------------------
   * Check activity availability
   * ----------------------------------------------------- */

  function hasActivity(activityId, options = {}) {
    try {
      getActivityById(activityId, options);

      return true;
    } catch {
      return false;
    }
  }

  /* -------------------------------------------------------
   * Get project activity
   * ----------------------------------------------------- */

  function getProjectActivities(projectId, options = {}) {
    if (!isMockProjectIdentifier(projectId)) {
      throw new ProjectActivityMockError(ERROR_CODES.INVALID_IDENTIFIER);
    }

    const { records } = getAuthorizedRecords(options);

    return cloneMockActivities(
      records.filter((record) => record.projectId === projectId),
    );
  }

  /* -------------------------------------------------------
   * Get revision activity
   * ----------------------------------------------------- */

  function getRevisionActivities(projectId, revisionId, options = {}) {
    if (
      !isMockProjectIdentifier(projectId) ||
      !isMockRevisionIdentifier(revisionId)
    ) {
      throw new ProjectActivityMockError(ERROR_CODES.INVALID_IDENTIFIER);
    }

    const records = getProjectActivities(projectId, options);

    return cloneMockActivities(
      records.filter((record) => record.revisionId === revisionId),
    );
  }

  /* -------------------------------------------------------
   * Get activity by fixture kind
   * ----------------------------------------------------- */

  function getActivitiesByKind(kind, options = {}) {
    if (!isMockActivityKind(kind)) {
      throw new ProjectActivityMockError(ERROR_CODES.INVALID_INPUT);
    }

    const { records } = getAuthorizedRecords(options);

    return cloneMockActivities(
      records.filter((record) => record.kind === kind),
    );
  }

  /* -------------------------------------------------------
   * Get actor activity
   *
   * Actor filtering does not grant identity access.
   * ----------------------------------------------------- */

  function getActorActivities(actorId, options = {}) {
    if (!isMockUserIdentifier(actorId)) {
      throw new ProjectActivityMockError(ERROR_CODES.INVALID_IDENTIFIER);
    }

    const { records } = getAuthorizedRecords(options);

    return cloneMockActivities(
      records.filter((record) => record.actorId === actorId),
    );
  }

  /* -------------------------------------------------------
   * Get recent activity
   *
   * Limit is explicit rather than redefining the
   * centralized dashboard activity limit.
   * ----------------------------------------------------- */

  function getRecentActivities(limit, options = {}) {
    if (!Number.isSafeInteger(limit) || limit < 0) {
      throw new ProjectActivityMockError(ERROR_CODES.INVALID_INPUT);
    }

    const { records } = getAuthorizedRecords(options);

    return cloneMockActivities(records.slice(0, limit));
  }

  /* -------------------------------------------------------
   * Dashboard recent activity
   * ----------------------------------------------------- */

  function getDashboardActivities(limit, options = {}) {
    const records = getRecentActivities(limit, options);

    return Object.freeze(records.map(createDashboardActivitySummary));
  }

  /* -------------------------------------------------------
   * Project revision history events
   * ----------------------------------------------------- */

  function getProjectRevisionHistory(projectId, options = {}) {
    const records = getProjectActivities(projectId, options);

    return cloneMockActivities(
      records.filter(
        (record) =>
          record.kind === KINDS.REVISION_CREATED ||
          record.kind === KINDS.APPROVAL_SIMULATED,
      ),
    );
  }

  /* -------------------------------------------------------
   * Project lifecycle history
   * ----------------------------------------------------- */

  function getProjectLifecycleHistory(projectId, options = {}) {
    const lifecycleKinds = new Set([
      KINDS.PROJECT_CREATED,

      KINDS.STATUS_CHANGED,

      KINDS.REVIEW_SUBMITTED,

      KINDS.APPROVAL_SIMULATED,

      KINDS.PROJECT_ARCHIVED,

      KINDS.PROJECT_RESTORED,
    ]);

    const records = getProjectActivities(projectId, options);

    return cloneMockActivities(
      records.filter((record) => lifecycleKinds.has(record.kind)),
    );
  }

  /* -------------------------------------------------------
   * Query all authorized activity
   * ----------------------------------------------------- */

  function queryActivities(query = {}, options = {}) {
    const { context, records } = getAuthorizedRecords(options);

    return executeActivityQuery(
      records,

      query,

      context,

      configuredAdapters,
    );
  }

  /* -------------------------------------------------------
   * Query project-specific activity
   *
   * Project filtering occurs before the query
   * adapter receives any records.
   * ----------------------------------------------------- */

  function queryProjectActivities(projectId, query = {}, options = {}) {
    if (!isMockProjectIdentifier(projectId)) {
      throw new ProjectActivityMockError(ERROR_CODES.INVALID_IDENTIFIER);
    }

    const { context, records } = getAuthorizedRecords(options);

    const projectRecords = records.filter(
      (record) => record.projectId === projectId,
    );

    return executeActivityQuery(
      projectRecords,

      query,

      context,

      configuredAdapters,
    );
  }

  /* -------------------------------------------------------
   * Centralized activity statistics
   * ----------------------------------------------------- */

  function getStatistics(options = {}) {
    const { context, records } = getAuthorizedRecords(options);

    const result = executeAdapter(
      configuredAdapters,

      "calculateStatistics",

      {
        ...context,

        records: immutableClone(records),
      },
    );

    if (
      !isPlainObject(result) ||
      result.verified !== true ||
      !isPlainObject(result.statistics)
    ) {
      throw new ProjectActivityMockError(ERROR_CODES.VALIDATION_FAILED);
    }

    return freezeFixture({
      statistics: cloneFixture(result.statistics),

      authorizedRecordCount: records.length,

      source: PROJECT_MOCK_SOURCE,

      datasetId: PROJECT_ACTIVITY_MOCK_DATASET_ID,

      readOnly: true,

      backendAuthorized: false,
    });
  }

  /* -------------------------------------------------------
   * Authorized activity count
   * ----------------------------------------------------- */

  function getActivityCount(options = {}) {
    return getAuthorizedRecords(options).records.length;
  }

  /* -------------------------------------------------------
   * Available activity kinds
   * ----------------------------------------------------- */

  function getAvailableActivityKinds(options = {}) {
    const { records } = getAuthorizedRecords(options);

    return Object.freeze([...new Set(records.map((record) => record.kind))]);
  }

  /* -------------------------------------------------------
   * Authorized dataset integrity
   * ----------------------------------------------------- */

  function validateDataset(options = {}) {
    const { records } = getAuthorizedRecords(options);

    const issues = [];

    const identifiers = new Set();

    for (const record of records) {
      if (identifiers.has(record.id)) {
        issues.push(
          createIssue(
            ERROR_CODES.DUPLICATE_IDENTIFIER,

            record.id,

            "Duplicate activity identifier.",
          ),
        );
      }

      identifiers.add(record.id);

      const validation = validateMockActivityFixture(record);

      for (const issue of validation.issues) {
        issues.push({
          ...issue,

          activityId: record.id,
        });
      }
    }

    return freezeFixture({
      valid: issues.length === 0,

      totalRecords: records.length,

      authorizedRecordsOnly: true,

      structuralValidationOnly: true,

      authoritativeAuditTrail: false,

      issues,
    });
  }

  /* -------------------------------------------------------
   * Public service contract
   * ----------------------------------------------------- */

  return Object.freeze({
    version: PROJECT_ACTIVITY_MOCK_VERSION,

    source: PROJECT_MOCK_SOURCE,

    datasetId: PROJECT_ACTIVITY_MOCK_DATASET_ID,

    policy: PROJECT_ACTIVITY_MOCK_POLICY,

    adapters: configuredAdapters,

    isEnabled: isProjectActivityMockEnabled,

    getMetadata: getProjectActivityMockMetadata,

    getDesignPreview: getProjectActivityDesignPreview,

    getActivities,

    getActivityById,

    hasActivity,

    getProjectActivities,

    getRevisionActivities,

    getActivitiesByKind,

    getActorActivities,

    getRecentActivities,

    getDashboardActivities,

    getProjectRevisionHistory,

    getProjectLifecycleHistory,

    queryActivities,

    queryProjectActivities,

    getStatistics,

    getActivityCount,

    getAvailableActivityKinds,

    validateFixture: validateMockActivityFixture,

    validateDataset,

    createActivity: rejectMockActivityMutation,

    updateActivity: rejectMockActivityMutation,

    deleteActivity: rejectMockActivityMutation,

    clearActivities: rejectMockActivityMutation,

    importActivities: rejectMockActivityMutation,

    exportActivities: rejectMockActivityMutation,

    transferToRealAudit: rejectMockActivityTransfer,

    getDiagnostics: () =>
      getProjectActivityMockDiagnostics({
        adapters: configuredAdapters,
      }),
  });
}

/* =========================================================
 * 41. Default service
 *
 * No verified adapters are configured automatically.
 * Repository access remains denied by default.
 * ======================================================= */

export const projectActivityMockDataService =
  createProjectActivityMockDataService();

/* =========================================================
 * 42. Public activity helpers
 * ======================================================= */

export function getMockProjectActivities(projectId, options = {}) {
  return projectActivityMockDataService.getProjectActivities(
    projectId,
    options,
  );
}

export function getMockActivities(options = {}) {
  return projectActivityMockDataService.getActivities(options);
}

export function getMockActivityById(activityId, options = {}) {
  return projectActivityMockDataService.getActivityById(activityId, options);
}

export function getMockRevisionActivities(projectId, revisionId, options = {}) {
  return projectActivityMockDataService.getRevisionActivities(
    projectId,
    revisionId,
    options,
  );
}

export function getMockRecentActivities(limit, options = {}) {
  return projectActivityMockDataService.getRecentActivities(limit, options);
}

export function getMockDashboardActivities(limit, options = {}) {
  return projectActivityMockDataService.getDashboardActivities(limit, options);
}

export function queryMockActivities(query = {}, options = {}) {
  return projectActivityMockDataService.queryActivities(query, options);
}

export function getMockActivityStatistics(options = {}) {
  return projectActivityMockDataService.getStatistics(options);
}

/* =========================================================
 * 43. Default export
 * ======================================================= */

export default projectActivityMockDataService;

/* =========================================================
 * 44. Implementation decisions and limitations
 *
 * 01. Activity history is derived from projectMockData.js
 *     instead of duplicating seven project definitions.
 *
 * 02. Existing project identifiers, revision identifiers,
 *     actor references and timestamps are reused.
 *
 * 03. Activity identifiers are deterministic and isolated
 *     within the demo-activity namespace.
 *
 * 04. All activity records remain immutable and read-only.
 *
 * 05. No real audit events are represented.
 *
 * 06. Revision status snapshots do not establish verified
 *     lifecycle transition history.
 *
 * 07. Simulated approvals do not establish manufacturing
 *     readiness or actual approval authorization.
 *
 * 08. Material, gemstone, restoration and ownership change
 *     kinds are supported as metadata descriptors only.
 *     Historical records are not fabricated.
 *
 * 09. No actual CAD operations or kernel execution events
 *     are generated.
 *
 * 10. Full activity records require authorized access to
 *     the centralized project mock data service.
 *
 * 11. Public design previews expose only synthetic project
 *     creation and generic update summaries.
 *
 * 12. Preview activity identifiers differ from full
 *     repository activity identifiers intentionally.
 *
 * 13. Design preview is not a permission bypass or
 *     automatic repository fallback.
 *
 * 14. Search, filtering, sorting, pagination and statistics
 *     require verified centralized utility adapters.
 *
 * 15. Fixture activity kinds require centralized enum
 *     mapping before application integration.
 *
 * 16. Semantic colors and provisional icon keys support
 *     Material UI without redefining the application theme.
 *
 * 17. Icon registry compatibility remains unverified.
 *
 * 18. Dashboard.jsx remains unchanged.
 *
 * 19. Step 3.1.3 remains deferred.
 *
 * 20. Existing centralized source signatures were not
 *     fully verified. Explicit adapters avoid guessing
 *     their callable contracts.
 *
 * 21. Adapter presence does not prove correctness.
 *
 * 22. Frontend permission checks cannot protect bundled
 *     synthetic fixtures from browser inspection.
 *
 * 23. Authoritative authorization and real audit integrity
 *     must eventually be enforced by the backend.
 *
 * 24. No additional dependencies.
 *
 * 25. No backend implementation.
 *
 * 26. No test or spec files.
 *
 * 27. Previous source files remain unchanged.
 *
 * 28. Local verification commands have not been executed.
 * ======================================================= */

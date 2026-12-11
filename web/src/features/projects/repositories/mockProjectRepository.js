/**
 * JewelCAD Studio
 * Phase 3 — Step 3.2.4
 *
 * Read-only Mock Project Repository
 *
 * Implements the concrete mock repository using the
 * centralized repository contract and existing mock
 * project and activity data services.
 *
 * Integration limitations:
 *
 * - Step 3.1.3 remains deferred.
 * - Existing mock service export names are known.
 * - Exact callable signatures remain unverified.
 * - Explicit service adapters are therefore required.
 * - No adapter is automatically marked as verified.
 * - Default repository access remains denied.
 * - Frontend permissions are not backend authorization.
 */

import * as applicationConfiguration from "../../../config/appConfig.js";

import * as projectConstants from "../constants/projectConstants.js";

import * as projectConfiguration from "../config/projectConfig.js";

import * as projectValidation from "../utils/projectValidation.js";

import * as projectUtils from "../utils/projectUtils.js";

import * as projectPermissions from "../utils/projectPermissions.js";

import * as projectMockData from "../data/projectMockData.js";

import * as projectActivityMockData from "../data/projectActivityMockData.js";

import {
  PROJECT_REPOSITORY_SOURCES,
  PROJECT_REPOSITORY_MODES,
  PROJECT_REPOSITORY_OPERATIONS,
  PROJECT_REPOSITORY_ERROR_CODES,
  PROJECT_REPOSITORY_CONTRACT_VERSION,
  PROJECT_REPOSITORY_ADAPTER_KEYS,
  ProjectRepositoryError,
  defineProjectRepository,
  createProjectRepositoryRegistry,
  createProjectRepositoryPage,
  cloneProjectRepositoryData,
  assertProjectRepositorySourceIsolation,
  throwIfProjectRepositoryAborted,
  executeAbortableProjectRepositoryTask,
  normalizeProjectRepositoryError,
  inspectProjectRepositoryAdapters,
  projectRepositoryRegistry,
} from "./projectRepository.js";

/* =========================================================
 * 1. Module metadata
 * ======================================================= */

export const MOCK_PROJECT_REPOSITORY_VERSION = "1.0.0";

export const MOCK_PROJECT_REPOSITORY_ID = "jewelcad-mock-project-repository";

export const MOCK_PROJECT_REPOSITORY_SOURCE = PROJECT_REPOSITORY_SOURCES.MOCK;

export const MOCK_PROJECT_REPOSITORY_MODE = PROJECT_REPOSITORY_MODES.READ_ONLY;

const SOURCE = MOCK_PROJECT_REPOSITORY_SOURCE;

const OPERATIONS = PROJECT_REPOSITORY_OPERATIONS;

const ERRORS = PROJECT_REPOSITORY_ERROR_CODES;

/* =========================================================
 * 2. Repository policies
 * ======================================================= */

export const MOCK_PROJECT_REPOSITORY_POLICY = Object.freeze({
  source: SOURCE,

  mode: MOCK_PROJECT_REPOSITORY_MODE,

  synthetic: true,

  readOnly: true,

  persistent: false,

  allowCreate: false,

  allowUpdate: false,

  allowRename: false,

  allowDuplicate: false,

  allowDelete: false,

  allowArchive: false,

  allowRestore: false,

  allowRevisionCreation: false,

  allowRevisionRestoration: false,

  allowLifecycleMutation: false,

  allowWorkspaceMutation: false,

  allowImport: false,

  allowExport: false,

  allowProductionExport: false,

  allowManufacturingValidation: false,

  allowRealData: false,

  allowAutomaticFallback: false,

  requireVerifiedIdentity: true,

  requireVerifiedPermission: true,

  requireVerifiedSchema: true,

  requireVerifiedSourceIsolation: true,

  requireVerifiedResponseAccess: true,

  backendAuthorized: false,

  manufacturingCertified: false,

  authoritativeAuditTrail: false,
});

/* =========================================================
 * 3. Expected existing fixture identifiers
 *
 * These identifiers are used for integration diagnostics.
 * Project records are never recreated in this module.
 * ======================================================= */

export const MOCK_PROJECT_REPOSITORY_EXPECTED_IDS = Object.freeze([
  "demo-project-001",
  "demo-project-002",
  "demo-project-003",
  "demo-project-004",
  "demo-project-005",
  "demo-project-006",
  "demo-project-007",
]);

export const MOCK_PROJECT_REPOSITORY_EXPECTED_CATEGORIES = Object.freeze([
  "ring",
  "earring",
  "pendant",
  "necklace",
  "bracelet",
  "bangle",
]);

/* =========================================================
 * 4. Supported read operations
 *
 * Workspace access is intentionally excluded.
 * No verified CAD workspace repository exists yet.
 * ======================================================= */

export const MOCK_PROJECT_REPOSITORY_READ_OPERATIONS = Object.freeze([
  OPERATIONS.LIST,

  OPERATIONS.GET,

  OPERATIONS.STATISTICS,

  OPERATIONS.LIST_REVISIONS,

  OPERATIONS.GET_REVISION,

  OPERATIONS.LIST_ACTIVITIES,

  OPERATIONS.GET_ACTIVITY,

  OPERATIONS.RECENT_ACTIVITIES,
]);

export const MOCK_PROJECT_REPOSITORY_BLOCKED_OPERATIONS = Object.freeze(
  Object.values(OPERATIONS).filter(
    (operation) => !MOCK_PROJECT_REPOSITORY_READ_OPERATIONS.includes(operation),
  ),
);

/* =========================================================
 * 5. Mock service adapter contracts
 *
 * These are NEW repository adapter contracts.
 *
 * They are not assumptions about the signatures of
 * existing projectMockData.js exports.
 *
 * Each adapter receives a verified repository context
 * and must delegate to the appropriate existing service.
 * ======================================================= */

export const MOCK_PROJECT_REPOSITORY_DATA_ADAPTER_KEYS = Object.freeze([
  "listProjects",

  "getProject",

  "getProjectStatistics",

  "listProjectRevisions",

  "getProjectRevision",

  "listProjectActivities",

  "getProjectActivity",

  "getRecentProjectActivities",
]);

export const MOCK_PROJECT_REPOSITORY_RECORD_ADAPTER_KEYS = Object.freeze([
  "getProjectId",

  "getRevisionId",

  "getActivityId",

  "getRevisionProjectId",

  "getActivityProjectId",
]);

/* =========================================================
 * 6. Operation-to-adapter mapping
 * ======================================================= */

export const MOCK_PROJECT_REPOSITORY_OPERATION_ADAPTERS = Object.freeze({
  [OPERATIONS.LIST]: "listProjects",

  [OPERATIONS.GET]: "getProject",

  [OPERATIONS.STATISTICS]: "getProjectStatistics",

  [OPERATIONS.LIST_REVISIONS]: "listProjectRevisions",

  [OPERATIONS.GET_REVISION]: "getProjectRevision",

  [OPERATIONS.LIST_ACTIVITIES]: "listProjectActivities",

  [OPERATIONS.GET_ACTIVITY]: "getProjectActivity",

  [OPERATIONS.RECENT_ACTIVITIES]: "getRecentProjectActivities",
});

/* =========================================================
 * 7. Known existing export names
 *
 * Export presence can be inspected.
 * Callable signatures are not inferred from names.
 * ======================================================= */

export const MOCK_PROJECT_REPOSITORY_SOURCE_EXPORTS = Object.freeze({
  projects: Object.freeze([
    "projectMockDataService",

    "createProjectMockDataService",

    "getMockProjects",

    "getMockProjectById",

    "getMockProjectsByCategory",

    "getMockProjectRevisions",

    "getMockProjectRevision",

    "getMockDashboardProjects",

    "queryMockProjects",

    "getMockProjectStatistics",
  ]),

  activities: Object.freeze([
    "projectActivityMockDataService",

    "createProjectActivityMockDataService",

    "getMockProjectActivities",

    "getMockActivities",

    "getMockActivityById",

    "getMockRevisionActivities",

    "getMockRecentActivities",

    "getMockDashboardActivities",

    "queryMockActivities",

    "getMockActivityStatistics",
  ]),
});

/* =========================================================
 * 8. Internal utility functions
 * ======================================================= */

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

function createError(code) {
  return new ProjectRepositoryError(code, {
    source: SOURCE,
  });
}

/* =========================================================
 * 9. Source module access
 *
 * Modules are supplied to trusted integration adapters.
 * Raw fixture records are not exposed by the public
 * repository facade.
 * ======================================================= */

function getSourceModules() {
  return Object.freeze({
    appConfig: applicationConfiguration.default ?? null,

    constants: projectConstants,

    configuration: projectConfiguration,

    validation: projectValidation,

    utilities: projectUtils,

    permissions: projectPermissions,

    projects: projectMockData,

    activities: projectActivityMockData,
  });
}

/* =========================================================
 * 10. Adapter normalization
 * ======================================================= */

function normalizeAdapters(adapters, allowedKeys) {
  if (!isPlainObject(adapters)) {
    throw createError(ERRORS.INVALID_CONTRACT);
  }

  const result = Object.create(null);

  for (const key of Reflect.ownKeys(adapters)) {
    if (typeof key !== "string" || !allowedKeys.includes(key)) {
      throw createError(ERRORS.INVALID_CONTRACT);
    }

    const descriptor = Object.getOwnPropertyDescriptor(adapters, key);

    if (
      !descriptor ||
      !hasOwn(descriptor, "value") ||
      typeof descriptor.value !== "function"
    ) {
      throw createError(ERRORS.INVALID_CONTRACT);
    }

    result[key] = descriptor.value;
  }

  return Object.freeze(result);
}

/* =========================================================
 * 11. Data service adapter factory
 *
 * Required successful adapter response:
 *
 * {
 *   verified: true,
 *   success: true,
 *   source: 'mock',
 *   data: ...
 * }
 *
 * Required failure adapter response:
 *
 * {
 *   verified: true,
 *   success: false,
 *   source: 'mock',
 *   error: {
 *     code: ...
 *   }
 * }
 *
 * These envelopes must be constructed by trusted
 * adapters after checking actual service results.
 * ======================================================= */

export function createMockProjectRepositoryDataAdapters(adapters = {}) {
  return normalizeAdapters(
    adapters,

    MOCK_PROJECT_REPOSITORY_DATA_ADAPTER_KEYS,
  );
}

/* =========================================================
 * 12. Record accessor adapter factory
 *
 * Accessor signatures:
 *
 * getProjectId(record)
 * getRevisionId(record)
 * getActivityId(record)
 * getRevisionProjectId(record)
 * getActivityProjectId(record)
 *
 * Every accessor must return a verified identifier.
 * No default record field names are assumed.
 * ======================================================= */

export function createMockProjectRepositoryRecordAdapters(adapters = {}) {
  return normalizeAdapters(
    adapters,

    MOCK_PROJECT_REPOSITORY_RECORD_ADAPTER_KEYS,
  );
}

/* =========================================================
 * 13. Empty adapter contracts
 * ======================================================= */

export const EMPTY_MOCK_PROJECT_REPOSITORY_DATA_ADAPTERS =
  createMockProjectRepositoryDataAdapters();

export const EMPTY_MOCK_PROJECT_REPOSITORY_RECORD_ADAPTERS =
  createMockProjectRepositoryRecordAdapters();

/* =========================================================
 * 14. Adapter diagnostics
 * ======================================================= */

function inspectAdapters(adapters, keys) {
  const entries = keys.map((name) => ({
    name,

    configured: typeof adapters[name] === "function",
  }));

  return cloneProjectRepositoryData({
    total: entries.length,

    configured: entries.filter((entry) => entry.configured).length,

    missing: entries
      .filter((entry) => !entry.configured)
      .map((entry) => entry.name),

    entries,

    behaviorVerified: false,
  });
}

export function inspectMockProjectRepositoryDataAdapters(
  adapters = EMPTY_MOCK_PROJECT_REPOSITORY_DATA_ADAPTERS,
) {
  return inspectAdapters(
    adapters,

    MOCK_PROJECT_REPOSITORY_DATA_ADAPTER_KEYS,
  );
}

export function inspectMockProjectRepositoryRecordAdapters(
  adapters = EMPTY_MOCK_PROJECT_REPOSITORY_RECORD_ADAPTERS,
) {
  return inspectAdapters(
    adapters,

    MOCK_PROJECT_REPOSITORY_RECORD_ADAPTER_KEYS,
  );
}

/* =========================================================
 * 15. Source export diagnostics
 * ======================================================= */

function inspectSourceExports(source, expectedExports) {
  return expectedExports.map((name) => ({
    name,

    available: hasOwn(source, name),

    type: typeof source[name],

    signatureVerified: false,
  }));
}

export function inspectMockProjectRepositorySourceContracts() {
  return cloneProjectRepositoryData({
    projects: inspectSourceExports(
      projectMockData,

      MOCK_PROJECT_REPOSITORY_SOURCE_EXPORTS.projects,
    ),

    activities: inspectSourceExports(
      projectActivityMockData,

      MOCK_PROJECT_REPOSITORY_SOURCE_EXPORTS.activities,
    ),

    modules: {
      applicationConfiguration: applicationConfiguration.default !== undefined,

      projectConstants: Object.keys(projectConstants).length > 0,

      projectConfiguration: Object.keys(projectConfiguration).length > 0,

      projectValidation: Object.keys(projectValidation).length > 0,

      projectUtils: Object.keys(projectUtils).length > 0,

      projectPermissions: Object.keys(projectPermissions).length > 0,
    },

    exactCallableSignaturesVerified: false,

    projectSchemaVerified: false,

    activitySchemaVerified: false,

    queryIntegrationVerified: false,

    runtimeVerified: false,
  });
}

/* =========================================================
 * 16. Mock operation validation
 * ======================================================= */

export function isMockProjectRepositoryOperation(operation) {
  return MOCK_PROJECT_REPOSITORY_READ_OPERATIONS.includes(operation);
}

function assertMockOperation(operation) {
  if (!isMockProjectRepositoryOperation(operation)) {
    throw createError(ERRORS.READ_ONLY);
  }
}

/* =========================================================
 * 17. Mock record source validation
 * ======================================================= */

function assertMockRecord(record) {
  if (
    !isPlainObject(record) ||
    record.isMock !== true ||
    record.dataSource !== SOURCE ||
    record.readOnly !== true
  ) {
    throw createError(ERRORS.SOURCE_CONFLICT);
  }

  if (
    record.manufacturingCertified === true ||
    record.backendAuthorized === true ||
    record.authoritativeAuditTrail === true
  ) {
    throw createError(ERRORS.SOURCE_CONFLICT);
  }

  return assertProjectRepositorySourceIsolation(
    record,

    SOURCE,
  );
}

/* =========================================================
 * 18. Record identifier access
 *
 * Missing accessors fail closed.
 * ======================================================= */

function readRecordIdentifier(adapters, name, record) {
  const accessor = adapters[name];

  if (typeof accessor !== "function") {
    throw createError(ERRORS.CONTRACT_UNAVAILABLE);
  }

  const identifier = accessor(record);

  if (!isNonEmptyString(identifier) || identifier !== identifier.trim()) {
    throw createError(ERRORS.INVALID_IDENTIFIER);
  }

  return identifier;
}

/* =========================================================
 * 19. Project identifier validation
 *
 * Existing fixture identifiers are reused.
 * No new mock projects are generated here.
 * ======================================================= */

function assertKnownProjectIdentifier(identifier) {
  if (!MOCK_PROJECT_REPOSITORY_EXPECTED_IDS.includes(identifier)) {
    throw createError(ERRORS.SOURCE_CONFLICT);
  }

  return identifier;
}

/* =========================================================
 * 20. Project record validation
 * ======================================================= */

function validateProjectRecord(
  record,

  recordAdapters,

  expectedProjectId = null,
) {
  const immutableRecord = assertMockRecord(record);

  const projectId = readRecordIdentifier(
    recordAdapters,

    "getProjectId",

    immutableRecord,
  );

  assertKnownProjectIdentifier(projectId);

  if (expectedProjectId !== null && projectId !== expectedProjectId) {
    throw createError(ERRORS.SOURCE_CONFLICT);
  }

  return immutableRecord;
}

/* =========================================================
 * 21. Revision record validation
 * ======================================================= */

function validateRevisionRecord(
  record,

  recordAdapters,

  expectedProjectId,

  expectedRevisionId = null,
) {
  const immutableRecord = assertMockRecord(record);

  const projectId = readRecordIdentifier(
    recordAdapters,

    "getRevisionProjectId",

    immutableRecord,
  );

  const revisionId = readRecordIdentifier(
    recordAdapters,

    "getRevisionId",

    immutableRecord,
  );

  assertKnownProjectIdentifier(projectId);

  if (projectId !== expectedProjectId) {
    throw createError(ERRORS.SOURCE_CONFLICT);
  }

  if (expectedRevisionId !== null && revisionId !== expectedRevisionId) {
    throw createError(ERRORS.SOURCE_CONFLICT);
  }

  return immutableRecord;
}

/* =========================================================
 * 22. Activity record validation
 * ======================================================= */

function validateActivityRecord(
  record,

  recordAdapters,

  expectedProjectId = null,

  expectedActivityId = null,
) {
  const immutableRecord = assertMockRecord(record);

  const projectId = readRecordIdentifier(
    recordAdapters,

    "getActivityProjectId",

    immutableRecord,
  );

  const activityId = readRecordIdentifier(
    recordAdapters,

    "getActivityId",

    immutableRecord,
  );

  assertKnownProjectIdentifier(projectId);

  if (expectedProjectId !== null && projectId !== expectedProjectId) {
    throw createError(ERRORS.SOURCE_CONFLICT);
  }

  if (expectedActivityId !== null && activityId !== expectedActivityId) {
    throw createError(ERRORS.SOURCE_CONFLICT);
  }

  return immutableRecord;
}

/* =========================================================
 * 23. Repository handler context validation
 *
 * These checks supplement the centralized registry.
 * They do not independently authenticate the caller.
 * ======================================================= */

function assertHandlerContext(
  context,

  expectedOperation,
) {
  if (
    !isPlainObject(context) ||
    context.source !== SOURCE ||
    context.operation !== expectedOperation ||
    context.frontendOnly !== true ||
    context.backendAuthorized !== false ||
    !isPlainObject(context.identity) ||
    !isPlainObject(context.query)
  ) {
    throw createError(ERRORS.ACCESS_DENIED);
  }

  assertMockOperation(expectedOperation);

  throwIfProjectRepositoryAborted(context.signal);

  if (context.projectId !== null) {
    assertKnownProjectIdentifier(context.projectId);
  }

  if (context.payload !== null) {
    throw createError(ERRORS.READ_ONLY);
  }

  return true;
}

/* =========================================================
 * 24. Adapter context
 *
 * Query parameters have already passed through
 * the centralized repository validation pipeline.
 *
 * Adapters must preserve the authorized identity
 * and must not substitute a more privileged identity.
 * ======================================================= */

function createDataAdapterContext(context) {
  return Object.freeze({
    requestId: context.requestId,

    operation: context.operation,

    source: SOURCE,

    identity: context.identity,

    projectId: context.projectId,

    revisionId: context.revisionId,

    activityId: context.activityId,

    query: context.query,

    project: context.project,

    revision: context.revision,

    signal: context.signal,

    sourceModules: getSourceModules(),

    readOnly: true,

    synthetic: true,

    frontendOnly: true,

    backendAuthorized: false,

    manufacturingCertified: false,
  });
}

/* =========================================================
 * 25. Execute mock data adapter
 *
 * No fallback to raw fixture arrays.
 * No automatic invocation of unverified service methods.
 * ======================================================= */

async function executeDataAdapter(
  adapters,

  name,

  context,
) {
  const handler = adapters[name];

  if (typeof handler !== "function") {
    throw createError(ERRORS.CONTRACT_UNAVAILABLE);
  }

  throwIfProjectRepositoryAborted(context.signal);

  const result = await executeAbortableProjectRepositoryTask(
    () => handler(createDataAdapterContext(context)),

    context.signal,
  );

  throwIfProjectRepositoryAborted(context.signal);

  if (
    !isPlainObject(result) ||
    result.verified !== true ||
    result.source !== SOURCE ||
    typeof result.success !== "boolean"
  ) {
    throw createError(ERRORS.INVALID_RESPONSE);
  }

  if (result.success === false) {
    const error = normalizeProjectRepositoryError(
      result.error,

      {
        source: SOURCE,

        operation: context.operation,
      },
    );

    throw createError(error.code);
  }

  if (!hasOwn(result, "data")) {
    throw createError(ERRORS.INVALID_RESPONSE);
  }

  return assertProjectRepositorySourceIsolation(
    result.data,

    SOURCE,
  );
}

/* =========================================================
 * 26. Standard paginated response validation
 *
 * Search, filtering, sorting and pagination must be
 * executed by the existing centralized query services.
 *
 * This repository does not reimplement query logic.
 * ======================================================= */

function validatePage(
  data,

  validateRecord,

  getIdentifier,
) {
  if (!isPlainObject(data) || !Array.isArray(data.records)) {
    throw createError(ERRORS.INVALID_RESPONSE);
  }

  const identifiers = new Set();

  const records = data.records.map((record) => {
    const validatedRecord = validateRecord(record);

    const identifier = getIdentifier(validatedRecord);

    if (identifiers.has(identifier)) {
      throw createError(ERRORS.INVALID_RESPONSE);
    }

    identifiers.add(identifier);

    return validatedRecord;
  });

  return createProjectRepositoryPage({
    records,

    total: data.total,

    page: data.page,

    pageSize: data.pageSize,
  });
}

/* =========================================================
 * 27. Project list response validation
 * ======================================================= */

function validateProjectList(
  data,

  recordAdapters,
) {
  const page = validatePage(
    data,

    (record) =>
      validateProjectRecord(
        record,

        recordAdapters,
      ),

    (record) =>
      readRecordIdentifier(
        recordAdapters,

        "getProjectId",

        record,
      ),
  );

  if (page.total > MOCK_PROJECT_REPOSITORY_EXPECTED_IDS.length) {
    throw createError(ERRORS.INVALID_RESPONSE);
  }

  return page;
}

/* =========================================================
 * 28. Revision list response validation
 * ======================================================= */

function validateRevisionList(
  data,

  recordAdapters,

  projectId,
) {
  return validatePage(
    data,

    (record) =>
      validateRevisionRecord(
        record,

        recordAdapters,

        projectId,
      ),

    (record) =>
      readRecordIdentifier(
        recordAdapters,

        "getRevisionId",

        record,
      ),
  );
}

/* =========================================================
 * 29. Activity list response validation
 * ======================================================= */

function validateActivityList(
  data,

  recordAdapters,

  projectId = null,
) {
  return validatePage(
    data,

    (record) =>
      validateActivityRecord(
        record,

        recordAdapters,

        projectId,
      ),

    (record) =>
      readRecordIdentifier(
        recordAdapters,

        "getActivityId",

        record,
      ),
  );
}

/* =========================================================
 * 30. Dashboard statistics validation
 *
 * Statistics must be calculated from authorized
 * projects by the existing project utilities.
 *
 * No hard-coded totals are returned.
 * Aggregate authorization is performed again by
 * the centralized repository response pipeline.
 * ======================================================= */

function validateStatistics(data) {
  if (!isPlainObject(data)) {
    throw createError(ERRORS.INVALID_RESPONSE);
  }

  if (
    data.isMock !== true ||
    data.dataSource !== SOURCE ||
    data.readOnly !== true
  ) {
    throw createError(ERRORS.SOURCE_CONFLICT);
  }

  return assertProjectRepositorySourceIsolation(
    data,

    SOURCE,
  );
}

/* =========================================================
 * 31. Handler success envelope
 *
 * The centralized repository registry performs
 * final schema and access validation.
 * ======================================================= */

function createHandlerSuccess(
  operation,

  data,
) {
  return Object.freeze({
    success: true,

    source: SOURCE,

    operation,

    data: cloneProjectRepositoryData(data),
  });
}

/* =========================================================
 * 32. Handler failure envelope
 * ======================================================= */

function createHandlerFailure(
  operation,

  error,
) {
  return Object.freeze({
    success: false,

    source: SOURCE,

    operation,

    error: normalizeProjectRepositoryError(
      error,

      {
        source: SOURCE,

        operation,
      },
    ),
  });
}

/* =========================================================
 * 33. Concrete operation handlers
 *
 * These handlers are private to the repository
 * composition factory.
 * ======================================================= */

function createMockHandlers({
  dataAdapters,

  recordAdapters,
}) {
  /* -------------------------------------------------------
   * List projects
   * ----------------------------------------------------- */

  async function listProjects(context) {
    const data = await executeDataAdapter(
      dataAdapters,

      "listProjects",

      context,
    );

    return validateProjectList(
      data,

      recordAdapters,
    );
  }

  /* -------------------------------------------------------
   * Get project details
   * ----------------------------------------------------- */

  async function getProject(context) {
    const data = await executeDataAdapter(
      dataAdapters,

      "getProject",

      context,
    );

    return validateProjectRecord(
      data,

      recordAdapters,

      context.projectId,
    );
  }

  /* -------------------------------------------------------
   * Get dashboard statistics
   * ----------------------------------------------------- */

  async function getProjectStatistics(context) {
    const data = await executeDataAdapter(
      dataAdapters,

      "getProjectStatistics",

      context,
    );

    return validateStatistics(data);
  }

  /* -------------------------------------------------------
   * List project revisions
   * ----------------------------------------------------- */

  async function listProjectRevisions(context) {
    const data = await executeDataAdapter(
      dataAdapters,

      "listProjectRevisions",

      context,
    );

    return validateRevisionList(
      data,

      recordAdapters,

      context.projectId,
    );
  }

  /* -------------------------------------------------------
   * Get individual revision
   * ----------------------------------------------------- */

  async function getProjectRevision(context) {
    const data = await executeDataAdapter(
      dataAdapters,

      "getProjectRevision",

      context,
    );

    return validateRevisionRecord(
      data,

      recordAdapters,

      context.projectId,

      context.revisionId,
    );
  }

  /* -------------------------------------------------------
   * List project activities
   * ----------------------------------------------------- */

  async function listProjectActivities(context) {
    const data = await executeDataAdapter(
      dataAdapters,

      "listProjectActivities",

      context,
    );

    return validateActivityList(
      data,

      recordAdapters,

      context.projectId,
    );
  }

  /* -------------------------------------------------------
   * Get individual activity
   * ----------------------------------------------------- */

  async function getProjectActivity(context) {
    const data = await executeDataAdapter(
      dataAdapters,

      "getProjectActivity",

      context,
    );

    return validateActivityRecord(
      data,

      recordAdapters,

      context.projectId,

      context.activityId,
    );
  }

  /* -------------------------------------------------------
   * Get dashboard recent activities
   * ----------------------------------------------------- */

  async function getRecentProjectActivities(context) {
    const data = await executeDataAdapter(
      dataAdapters,

      "getRecentProjectActivities",

      context,
    );

    return validateActivityList(
      data,

      recordAdapters,
    );
  }

  return Object.freeze({
    [OPERATIONS.LIST]: listProjects,

    [OPERATIONS.GET]: getProject,

    [OPERATIONS.STATISTICS]: getProjectStatistics,

    [OPERATIONS.LIST_REVISIONS]: listProjectRevisions,

    [OPERATIONS.GET_REVISION]: getProjectRevision,

    [OPERATIONS.LIST_ACTIVITIES]: listProjectActivities,

    [OPERATIONS.GET_ACTIVITY]: getProjectActivity,

    [OPERATIONS.RECENT_ACTIVITIES]: getRecentProjectActivities,
  });
}

/* =========================================================
 * 34. Required centralized repository adapters
 *
 * Mutation and manufacturing adapters are not required
 * because those operations cannot be registered.
 * ======================================================= */

export const MOCK_PROJECT_REPOSITORY_REQUIRED_ADAPTERS = Object.freeze([
  "verifyRepositoryConfiguration",

  "verifyIdentity",

  "verifySchema",

  "evaluateFeature",

  "evaluateCapability",

  "evaluatePermission",

  "validateIdentifiers",

  "validateRequest",

  "resolveProjectAccess",

  "validateSourceIsolation",

  "validateResponse",

  "validateResponseAccess",
]);

/* =========================================================
 * 35. Required record accessors by operation
 * ======================================================= */

const REQUIRED_RECORD_ACCESSORS = Object.freeze({
  [OPERATIONS.LIST]: Object.freeze(["getProjectId"]),

  [OPERATIONS.GET]: Object.freeze(["getProjectId"]),

  [OPERATIONS.STATISTICS]: Object.freeze([]),

  [OPERATIONS.LIST_REVISIONS]: Object.freeze([
    "getRevisionId",

    "getRevisionProjectId",
  ]),

  [OPERATIONS.GET_REVISION]: Object.freeze([
    "getRevisionId",

    "getRevisionProjectId",
  ]),

  [OPERATIONS.LIST_ACTIVITIES]: Object.freeze([
    "getActivityId",

    "getActivityProjectId",
  ]),

  [OPERATIONS.GET_ACTIVITY]: Object.freeze([
    "getActivityId",

    "getActivityProjectId",
  ]),

  [OPERATIONS.RECENT_ACTIVITIES]: Object.freeze([
    "getActivityId",

    "getActivityProjectId",
  ]),
});

/* =========================================================
 * 36. Repository integration readiness
 *
 * Configured adapters do not establish verified behavior.
 *
 * The centralized registry must still execute every
 * required verification and authorization adapter.
 * ======================================================= */

function inspectIntegrationReadiness({
  repositoryAdapters,

  dataAdapters,

  recordAdapters,
}) {
  const missingRepositoryAdapters =
    MOCK_PROJECT_REPOSITORY_REQUIRED_ADAPTERS.filter(
      (name) => typeof repositoryAdapters[name] !== "function",
    );

  const operations = MOCK_PROJECT_REPOSITORY_READ_OPERATIONS.map(
    (operation) => {
      const dataAdapter = MOCK_PROJECT_REPOSITORY_OPERATION_ADAPTERS[operation];

      const missingRecordAdapters = REQUIRED_RECORD_ACCESSORS[operation].filter(
        (name) => typeof recordAdapters[name] !== "function",
      );

      const dataAdapterConfigured =
        typeof dataAdapters[dataAdapter] === "function";

      return {
        operation,

        dataAdapter,

        dataAdapterConfigured,

        missingRecordAdapters,

        structurallyConfigured:
          missingRepositoryAdapters.length === 0 &&
          dataAdapterConfigured &&
          missingRecordAdapters.length === 0,

        runtimeVerified: false,
      };
    },
  );

  return cloneProjectRepositoryData({
    missingRepositoryAdapters,

    operations,

    structurallyConfiguredOperations: operations
      .filter((operation) => operation.structurallyConfigured)
      .map((operation) => operation.operation),

    behaviorVerified: false,

    schemaVerified: false,

    permissionVerified: false,

    runtimeVerified: false,
  });
}

/* =========================================================
 * 37. Operation capability configuration
 *
 * No operation is enabled by default.
 * Explicitly requested operations must have every
 * required integration adapter configured.
 * ======================================================= */

function resolveRequestedOperations(
  requestedOperations,

  readiness,
) {
  if (!Array.isArray(requestedOperations)) {
    throw createError(ERRORS.INVALID_CONTRACT);
  }

  const requested = new Set();

  for (const operation of requestedOperations) {
    assertMockOperation(operation);

    requested.add(operation);
  }

  const enabled = [];

  const blocked = [];

  for (const operation of requested) {
    const state = readiness.operations.find(
      (entry) => entry.operation === operation,
    );

    if (state?.structurallyConfigured === true) {
      enabled.push(operation);
    } else {
      blocked.push(operation);
    }
  }

  return cloneProjectRepositoryData({
    requested: Array.from(requested),

    enabled,

    blocked,

    automaticallyEnabled: false,
  });
}

/* =========================================================
 * 38. Trusted repository adapter configuration
 *
 * Repository adapter contracts are inherited from
 * projectRepository.js.
 *
 * No permissions, identities or feature flags are
 * fabricated by this module.
 * ======================================================= */

function normalizeRepositoryAdapters(adapters) {
  return normalizeAdapters(
    adapters,

    PROJECT_REPOSITORY_ADAPTER_KEYS,
  );
}

/* =========================================================
 * 39. Integration blockers
 * ======================================================= */

export const MOCK_PROJECT_REPOSITORY_INTEGRATION_BLOCKERS =
  cloneProjectRepositoryData([
    {
      id: "project-schema",

      severity: "blocking",

      path: "web/src/schemas/project.schema.js",

      message:
        "Step 3.1.3 remains deferred. Project, revision, activity and query schema compatibility is unverified.",
    },

    {
      id: "mock-project-service-signatures",

      severity: "blocking",

      path: "web/src/features/projects/data/projectMockData.js",

      message:
        "Existing export names are known, but exact callable signatures and result envelopes remain unverified.",
    },

    {
      id: "mock-activity-service-signatures",

      severity: "blocking",

      path: "web/src/features/projects/data/projectActivityMockData.js",

      message:
        "Existing activity service export names are known, but exact callable signatures remain unverified.",
    },

    {
      id: "mock-record-accessors",

      severity: "blocking",

      path: "web/src/features/projects/data/projectMockData.js",

      message:
        "Project, revision and activity identifier accessors require verified record contracts.",
    },

    {
      id: "permission-adapters",

      severity: "blocking",

      path: "web/src/features/projects/utils/projectPermissions.js",

      message:
        "Trusted identity, ownership, project access and aggregate response authorization require verified adapters.",
    },

    {
      id: "query-adapters",

      severity: "blocking",

      path: "web/src/features/projects/utils/projectUtils.js",

      message:
        "Search, category filters, sorting, pagination and statistics mappings require verified integration.",
    },

    {
      id: "feature-capability-adapters",

      severity: "blocking",

      path: "web/src/features/projects/config/projectConfig.js",

      message:
        "Repository configuration, feature flags and implementation capability mappings remain unverified.",
    },

    {
      id: "validation-adapters",

      severity: "blocking",

      path: "web/src/features/projects/utils/projectValidation.js",

      message:
        "Request, response and source isolation validation require verified adapters.",
    },

    {
      id: "project-service",

      severity: "pending",

      path: "web/src/features/projects/services/projectService.js",

      message: "Application service composition is scheduled for Step 3.2.5.",
    },

    {
      id: "project-hooks",

      severity: "pending",

      path: "web/src/features/projects/hooks/useProjects.js",

      message: "React Query and project UI hooks are scheduled for Step 3.2.6.",
    },

    {
      id: "workspace",

      severity: "pending",

      path: null,

      message:
        "Verified CAD workspace access is not implemented by this repository.",
    },

    {
      id: "manufacturing",

      severity: "pending",

      path: null,

      message:
        "Manufacturing validation and production export are unavailable.",
    },

    {
      id: "runtime-verification",

      severity: "verification",

      path: null,

      message:
        "Local syntax, lint, build and successful authorized data retrieval remain unverified.",
    },
  ]);

/* =========================================================
 * 40. Mock repository composition factory
 *
 * This factory:
 *
 * 1. Normalizes trusted integration adapters.
 * 2. Determines explicitly requested read capabilities.
 * 3. Creates a concrete repository definition.
 * 4. Creates a separate repository registry.
 * 5. Registers and seals that registry.
 * 6. Exposes only the guarded repository client.
 *
 * It never modifies the existing default registry.
 *
 * IMPORTANT:
 * Application composition must supply trusted adapters.
 * Arbitrary UI callers must not configure this factory.
 * ======================================================= */

export function createMockProjectRepository({
  repositoryAdapters = {},

  dataAdapters = {},

  recordAdapters = {},

  requestedOperations = [],
} = {}) {
  const configuredRepositoryAdapters =
    normalizeRepositoryAdapters(repositoryAdapters);

  const configuredDataAdapters =
    createMockProjectRepositoryDataAdapters(dataAdapters);

  const configuredRecordAdapters =
    createMockProjectRepositoryRecordAdapters(recordAdapters);

  const readiness = inspectIntegrationReadiness({
    repositoryAdapters: configuredRepositoryAdapters,

    dataAdapters: configuredDataAdapters,

    recordAdapters: configuredRecordAdapters,
  });

  const operationConfiguration = resolveRequestedOperations(
    requestedOperations,

    readiness,
  );

  const available = operationConfiguration.enabled.length > 0;

  const concreteHandlers = createMockHandlers({
    dataAdapters: configuredDataAdapters,

    recordAdapters: configuredRecordAdapters,
  });

  const capabilities = Object.create(null);

  const handlers = Object.create(null);

  /* -------------------------------------------------------
   * Register only explicitly configured read operations
   * ----------------------------------------------------- */

  for (const operation of operationConfiguration.enabled) {
    capabilities[operation] = true;

    handlers[operation] = async (context) => {
      try {
        assertHandlerContext(
          context,

          operation,
        );

        const data = await concreteHandlers[operation](context);

        throwIfProjectRepositoryAborted(context.signal);

        return createHandlerSuccess(
          operation,

          data,
        );
      } catch (error) {
        return createHandlerFailure(
          operation,

          error,
        );
      }
    };
  }

  /* -------------------------------------------------------
   * Create concrete repository definition
   * ----------------------------------------------------- */

  const definition = defineProjectRepository({
    id: MOCK_PROJECT_REPOSITORY_ID,

    source: SOURCE,

    mode: MOCK_PROJECT_REPOSITORY_MODE,

    available,

    capabilities,

    handlers,
  });

  /* -------------------------------------------------------
   * Create isolated repository registry
   * ----------------------------------------------------- */

  const registry = createProjectRepositoryRegistry({
    adapters: configuredRepositoryAdapters,

    repositories: [definition],
  });

  registry.sealRegistry();

  /* -------------------------------------------------------
   * Create source-bound repository client
   * ----------------------------------------------------- */

  const client = registry.createClient(SOURCE);

  /* -------------------------------------------------------
   * Execute guarded read operation
   * ----------------------------------------------------- */

  function execute(
    operation,

    input = {},
  ) {
    /*
     * The centralized client validates source selection,
     * request data, permissions and response access.
     *
     * The registered repository supports only read
     * operations. No mutation handler exists.
     */

    return client.execute(
      operation,

      input,
    );
  }

  /* -------------------------------------------------------
   * Execute guarded operation or throw
   * ----------------------------------------------------- */

  async function executeOrThrow(
    operation,

    input = {},
  ) {
    const result = await execute(
      operation,

      input,
    );

    if (!result.success) {
      throw new ProjectRepositoryError(
        result.error.code,

        {
          source: SOURCE,

          operation: result.operation,

          retryable: result.error.retryable,

          outcomeUnknown: result.error.outcomeUnknown,
        },
      );
    }

    return result;
  }

  /* -------------------------------------------------------
   * List projects
   *
   * Normalized search, filters, sorting and pagination
   * are supplied through input.query.
   * ----------------------------------------------------- */

  function listProjects(input = {}) {
    return execute(
      OPERATIONS.LIST,

      input,
    );
  }

  /* -------------------------------------------------------
   * Get project
   * ----------------------------------------------------- */

  function getProject(input = {}) {
    return execute(
      OPERATIONS.GET,

      input,
    );
  }

  /* -------------------------------------------------------
   * Dashboard statistics
   * ----------------------------------------------------- */

  function getProjectStatistics(input = {}) {
    return execute(
      OPERATIONS.STATISTICS,

      input,
    );
  }

  /* -------------------------------------------------------
   * Project revision history
   * ----------------------------------------------------- */

  function listProjectRevisions(input = {}) {
    return execute(
      OPERATIONS.LIST_REVISIONS,

      input,
    );
  }

  /* -------------------------------------------------------
   * Individual revision
   * ----------------------------------------------------- */

  function getProjectRevision(input = {}) {
    return execute(
      OPERATIONS.GET_REVISION,

      input,
    );
  }

  /* -------------------------------------------------------
   * Project activity history
   * ----------------------------------------------------- */

  function listProjectActivities(input = {}) {
    return execute(
      OPERATIONS.LIST_ACTIVITIES,

      input,
    );
  }

  /* -------------------------------------------------------
   * Individual project activity
   * ----------------------------------------------------- */

  function getProjectActivity(input = {}) {
    return execute(
      OPERATIONS.GET_ACTIVITY,

      input,
    );
  }

  /* -------------------------------------------------------
   * Recent dashboard activities
   * ----------------------------------------------------- */

  function getRecentProjectActivities(input = {}) {
    return execute(
      OPERATIONS.RECENT_ACTIVITIES,

      input,
    );
  }

  /* -------------------------------------------------------
   * Declared operation support
   *
   * Support does not imply permission to execute.
   * ----------------------------------------------------- */

  function supportsOperation(operation) {
    return (
      isMockProjectRepositoryOperation(operation) &&
      registry.supportsOperation(
        SOURCE,

        operation,
      )
    );
  }

  /* -------------------------------------------------------
   * Declared supported operations
   * ----------------------------------------------------- */

  function getSupportedOperations() {
    return registry.getSupportedOperations(SOURCE);
  }

  /* -------------------------------------------------------
   * Repository availability
   * ----------------------------------------------------- */

  function getAvailability() {
    return registry.getRepositoryAvailability(SOURCE);
  }

  /* -------------------------------------------------------
   * Repository descriptor
   *
   * No raw repository handlers are exposed.
   * ----------------------------------------------------- */

  function getDescriptor() {
    return registry.getRepository(SOURCE);
  }

  /* -------------------------------------------------------
   * Repository diagnostics
   * ----------------------------------------------------- */

  function getDiagnostics() {
    return cloneProjectRepositoryData({
      version: MOCK_PROJECT_REPOSITORY_VERSION,

      contractVersion: PROJECT_REPOSITORY_CONTRACT_VERSION,

      id: MOCK_PROJECT_REPOSITORY_ID,

      source: SOURCE,

      mode: MOCK_PROJECT_REPOSITORY_MODE,

      policy: MOCK_PROJECT_REPOSITORY_POLICY,

      fixtures: {
        expectedProjectCount: MOCK_PROJECT_REPOSITORY_EXPECTED_IDS.length,

        expectedProjectIds: MOCK_PROJECT_REPOSITORY_EXPECTED_IDS,

        expectedCategories: MOCK_PROJECT_REPOSITORY_EXPECTED_CATEGORIES,

        actualFixtureCountVerified: false,

        actualFixtureIdentifiersVerified: false,

        actualRevisionReferencesVerified: false,

        actualActivityReferencesVerified: false,
      },

      operationConfiguration,

      readiness,

      adapters: {
        repository: inspectProjectRepositoryAdapters(
          configuredRepositoryAdapters,
        ),

        data: inspectMockProjectRepositoryDataAdapters(configuredDataAdapters),

        records: inspectMockProjectRepositoryRecordAdapters(
          configuredRecordAdapters,
        ),
      },

      sourceContracts: inspectMockProjectRepositorySourceContracts(),

      repository: getDescriptor(),

      availability: getAvailability(),

      registry: {
        isolated: true,

        sealed: registry.isSealed(),

        registeredRepositoryCount: registry.listRepositories().length,

        defaultRegistrySealed: projectRepositoryRegistry.isSealed(),

        defaultRegistryModifiedByThisFactory: false,

        automaticFallbackEnabled: false,
      },

      operations: {
        supportedReadContracts: MOCK_PROJECT_REPOSITORY_READ_OPERATIONS,

        declaredSupported: getSupportedOperations(),

        blocked: MOCK_PROJECT_REPOSITORY_BLOCKED_OPERATIONS,
      },

      verification: {
        concreteRepositoryIncluded: true,

        centralizedRepositoryContractUsed: true,

        explicitOperationSelection: true,

        readOnly: true,

        denyByDefault: true,

        immutableResponses: true,

        requestCancellationIncluded: true,

        rawFixtureFallbackEnabled: false,

        automaticPermissionGrantEnabled: false,

        centralizedSchemaVerified: false,

        centralizedPermissionVerified: false,

        centralizedQueryVerified: false,

        projectOwnershipVerified: false,

        successfulAuthorizedRetrievalVerified: false,

        backendAuthorizationVerified: false,

        manufacturingCertified: false,

        authoritativeAuditTrail: false,

        runtimeVerified: false,
      },

      blockers: MOCK_PROJECT_REPOSITORY_INTEGRATION_BLOCKERS,

      additionalDependencies: false,

      backendImplemented: false,

      automatedTestsDeferred: true,
    });
  }

  /* -------------------------------------------------------
   * Public read-only repository facade
   *
   * Concrete handlers, fixture services and mutable
   * registry registration methods remain private.
   * ----------------------------------------------------- */

  return Object.freeze({
    version: MOCK_PROJECT_REPOSITORY_VERSION,

    id: MOCK_PROJECT_REPOSITORY_ID,

    source: SOURCE,

    mode: MOCK_PROJECT_REPOSITORY_MODE,

    readOnly: true,

    execute,

    executeOrThrow,

    listProjects,

    getProject,

    getProjectStatistics,

    listProjectRevisions,

    getProjectRevision,

    listProjectActivities,

    getProjectActivity,

    getRecentProjectActivities,

    supportsOperation,

    getSupportedOperations,

    getAvailability,

    getDescriptor,

    getDiagnostics,
  });
}

/* =========================================================
 * 41. Default mock repository
 *
 * A concrete repository is registered in a separate,
 * sealed registry.
 *
 * No operations are enabled because the required
 * integration adapters have not been verified.
 *
 * This prevents accidental mock data exposure.
 * ======================================================= */

export const mockProjectRepository = createMockProjectRepository();

/* =========================================================
 * 42. Public availability helper
 * ======================================================= */

export function getMockProjectRepositoryAvailability() {
  return mockProjectRepository.getAvailability();
}

/* =========================================================
 * 43. Public descriptor helper
 * ======================================================= */

export function getMockProjectRepositoryDescriptor() {
  return mockProjectRepository.getDescriptor();
}

/* =========================================================
 * 44. Public diagnostics helper
 * ======================================================= */

export function getMockProjectRepositoryDiagnostics() {
  return mockProjectRepository.getDiagnostics();
}

/* =========================================================
 * 45. Public operation support helper
 * ======================================================= */

export function supportsMockProjectRepositoryOperation(operation) {
  return mockProjectRepository.supportsOperation(operation);
}

/* =========================================================
 * 46. Public guarded operation helper
 * ======================================================= */

export function executeMockProjectRepositoryOperation(
  operation,

  input = {},
) {
  return mockProjectRepository.execute(
    operation,

    input,
  );
}

/* =========================================================
 * 47. Default export
 * ======================================================= */

export default mockProjectRepository;

/* =========================================================
 * 48. Implementation decisions and limitations
 *
 * 01. Existing project and activity export names were
 *     recovered, but exact callable signatures were not.
 *
 * 02. Explicit data service and record accessor adapters
 *     are introduced instead of guessing signatures.
 *
 * 03. Existing mock project records are not duplicated.
 *
 * 04. Seven existing project identifiers are preserved
 *     as expected fixture identifiers.
 *
 * 05. Actual fixture records and relationships remain
 *     unverified until authorized retrieval is possible.
 *
 * 06. Category filtering uses the centralized normalized
 *     query contract rather than a separate filter engine.
 *
 * 07. Search, sorting, pagination and statistics must
 *     delegate to existing project utility services.
 *
 * 08. Every operation requires explicit configuration.
 *
 * 09. Adapter presence establishes structural readiness
 *     only, not verified behavior or authorization.
 *
 * 10. Centralized repository permission and validation
 *     checks run before every registered handler.
 *
 * 11. Centralized response access validation runs after
 *     every successful handler response.
 *
 * 12. Trusted composition adapters must correctly enforce
 *     identity, ownership and aggregate authorization.
 *
 * 13. The factory is not a security boundary against
 *     malicious JavaScript running in the browser.
 *
 * 14. All mock mutations are unsupported.
 *
 * 15. Approved revisions cannot be mutated through this
 *     read-only repository.
 *
 * 16. Workspace reads remain disabled until verified
 *     CAD workspace contracts are available.
 *
 * 17. CAD import, export and manufacturing operations
 *     remain unavailable.
 *
 * 18. Mock activities are synthetic, not real audit logs.
 *
 * 19. No real data or repository fallback is permitted.
 *
 * 20. No raw fixture fallback is implemented.
 *
 * 21. The existing default repository registry is not
 *     modified or unsealed.
 *
 * 22. The mock repository uses its own sealed registry.
 *
 * 23. The default mock repository is registered but
 *     unavailable, with zero enabled operations.
 *
 * 24. Step 3.1.3 remains deferred.
 *
 * 25. Step 3.2.5 must integrate verified service adapters
 *     before enabling application data retrieval.
 *
 * 26. No backend implementation.
 *
 * 27. No additional npm dependencies.
 *
 * 28. No test or spec files.
 *
 * 29. All previous source files remain unchanged.
 *
 * 30. Local verification commands have not been executed.
 * ======================================================= */

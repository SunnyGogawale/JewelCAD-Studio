/**
 * JewelCAD Studio
 * Phase 3 — Step 3.1.2
 *
 * File:
 * web/src/features/projects/config/projectConfig.js
 *
 * Centralized Project Module Configuration
 *
 * Existing projectConstants.js and appConfig.js remain
 * the authoritative configuration sources.
 *
 * This module does not initialize repositories, routers,
 * workers, providers, storage services or CAD kernels.
 *
 * Integration limitations:
 *
 * - Existing local source contracts have not been executed
 *   or independently verified.
 * - Role, schema and registered route mappings remain
 *   disabled until explicitly verified.
 * - Theme and workspace token references are declarative.
 * - Implementation capabilities cannot be enabled through
 *   ordinary presentation configuration overrides.
 * - Backend persistence and production exports remain
 *   unavailable.
 *
 * No additional dependencies.
 * No test or spec files.
 */

import appConfig from "../../../config/appConfig.js";

export let projectConfig = null;

import {
  PROJECT_CONSTANTS,
  PROJECT_CONSTANTS_VERSION,
  PROJECT_MODULE_ID,
  PROJECT_MODULE_NAME,
  PROJECT_STATUSES,
  PROJECT_ACTIONS,
  PROJECT_FEATURES,
  PROJECT_DATA_SOURCES,
  PROJECT_REPOSITORY_MODES,
  PROJECT_VIEW_MODES,
  PROJECT_PERMISSION_PROFILES,
  PROJECT_IMPLEMENTATION_CAPABILITIES,
  PROJECT_CREATION_DEFAULTS,
  PROJECT_DEFAULT_FILTERS,
  PROJECT_DEFAULT_SORT,
  PROJECT_PAGINATION_CONFIG,
  PROJECT_SEARCH_CONFIG,
  PROJECT_DISPLAY_CONFIG,
  PROJECT_REVISION_CONFIG,
  PROJECT_RESTORE_POLICY,
  PROJECT_DELETION_POLICY,
  PROJECT_EXPORT_POLICY,
  PROJECT_WORKSPACE_CONFIG,
  PROJECT_RECOVERY_CONFIG,
  PROJECT_MOCK_CONFIG,
  PROJECT_REPOSITORY_CONFIG,
  PROJECT_ROUTE_KEYS,
  PROJECT_ROUTE_POLICY,
  PROJECT_ROLE_MAPPING_DEFAULTS,
  PROJECT_VALIDATION_LIMITS,
  PROJECT_NOTIFICATION_MESSAGES,
  PROJECT_ACTIVITY_CONFIG,
  PROJECT_CONFIRMATION_CONFIG,
  freezeProjectConstants,
  isProjectFeatureEnabled,
  isProjectCategory,
  isProjectStatus,
  isProjectTypeAllowed,
  isProjectPermission,
  isProjectPermissionProfile,
  getProjectProfilePermissions,
  resolveProjectPermissionProfile,
  getProjectActionMetadata,
  getProjectActionsByStatus,
  getProjectStatusTransition,
  getDefaultProjectType,
  normalizeProjectPage,
  normalizeProjectPageSize,
  normalizeProjectSort,
  createProjectFormDefaults,
  createProjectFilterDefaults,
  createProjectListDefaults,
  validateProjectConstants,
  getProjectConstantsDiagnostics,
  getProjectApplicationContractExports,
  resolveProjectApplicationContract,
} from "../constants/projectConstants.js";

/* =========================================================
 * 1. Configuration version
 * ======================================================= */

export const PROJECT_CONFIG_VERSION = "1.0.0";

export const PROJECT_CONFIG_SCHEMA_VERSION = 1;

export const PROJECT_CONFIG_ENVIRONMENTS = freezeProjectConstants({
  DEVELOPMENT: "development",
  PRODUCTION: "production",
  TEST: "test",
  UNKNOWN: "unknown",
});

/* =========================================================
 * 2. Configuration sections
 * ======================================================= */

export const PROJECT_CONFIG_SECTIONS = freezeProjectConstants({
  MODULE: "module",
  APPLICATION: "application",
  FEATURES: "features",
  CAPABILITIES: "capabilities",
  CREATION: "creation",
  LIFECYCLE: "lifecycle",
  REVISION: "revision",
  REPOSITORY: "repository",
  MOCK: "mock",
  SEARCH: "search",
  FILTERS: "filters",
  SORT: "sort",
  PAGINATION: "pagination",
  DISPLAY: "display",
  PERMISSIONS: "permissions",
  ROUTING: "routing",
  WORKSPACE: "workspace",
  RECOVERY: "recovery",
  THEME: "theme",
  VALIDATION: "validation",
  NOTIFICATIONS: "notifications",
  CONFIRMATIONS: "confirmations",
  ACTIVITY: "activity",
  VERIFICATION: "verification",
});

/* =========================================================
 * 3. Configuration error codes
 * ======================================================= */

export const PROJECT_CONFIG_ERROR_CODES = freezeProjectConstants({
  INVALID_CONFIGURATION: "PROJECT_CONFIG_INVALID_CONFIGURATION",

  INVALID_OVERRIDE: "PROJECT_CONFIG_INVALID_OVERRIDE",

  PROTECTED_OVERRIDE: "PROJECT_CONFIG_PROTECTED_OVERRIDE",

  INVALID_FEATURE: "PROJECT_CONFIG_INVALID_FEATURE",

  INVALID_CAPABILITY: "PROJECT_CONFIG_INVALID_CAPABILITY",

  INVALID_REPOSITORY: "PROJECT_CONFIG_INVALID_REPOSITORY",

  INVALID_ROLE_MAPPING: "PROJECT_CONFIG_INVALID_ROLE_MAPPING",

  INVALID_ROUTE_MAPPING: "PROJECT_CONFIG_INVALID_ROUTE_MAPPING",

  UNVERIFIED_CONTRACT: "PROJECT_CONFIG_UNVERIFIED_CONTRACT",

  INVALID_CREATION_DEFAULTS: "PROJECT_CONFIG_INVALID_CREATION_DEFAULTS",

  INVALID_PAGINATION: "PROJECT_CONFIG_INVALID_PAGINATION",

  INVALID_SEARCH: "PROJECT_CONFIG_INVALID_SEARCH",

  INVALID_REVISION_POLICY: "PROJECT_CONFIG_INVALID_REVISION_POLICY",

  UNSAFE_MOCK_CONFIGURATION: "PROJECT_CONFIG_UNSAFE_MOCK_CONFIGURATION",

  UNSAFE_EXPORT_CONFIGURATION: "PROJECT_CONFIG_UNSAFE_EXPORT_CONFIGURATION",
});

/* =========================================================
 * 4. Internal object utilities
 * ======================================================= */

const BLOCKED_OBJECT_KEYS = new Set(["__proto__", "prototype", "constructor"]);

function isPlainObject(value) {
  if (value === null || typeof value !== "object") {
    return false;
  }

  const prototype = Object.getPrototypeOf(value);

  return prototype === Object.prototype || prototype === null;
}

function hasOwn(object, key) {
  return (
    object !== null &&
    object !== undefined &&
    Object.prototype.hasOwnProperty.call(object, key)
  );
}

function isSafeObjectKey(key) {
  return (
    typeof key === "string" && key.length > 0 && !BLOCKED_OBJECT_KEYS.has(key)
  );
}

function isNonEmptyString(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function isSafeIntegerInRange(value, minimum, maximum) {
  return Number.isSafeInteger(value) && value >= minimum && value <= maximum;
}

function normalizeString(value, fallback = "") {
  return isNonEmptyString(value) ? value.trim() : fallback;
}

function uniqueStrings(values) {
  if (!Array.isArray(values)) {
    return [];
  }

  return [
    ...new Set(values.filter(isNonEmptyString).map((value) => value.trim())),
  ];
}

/* =========================================================
 * 5. Safe configuration cloning
 *
 * Supports plain objects, arrays and JSON-compatible
 * primitive values.
 *
 * Functions, cyclic structures, class instances and
 * unsafe object keys are rejected.
 * ======================================================= */

export function cloneProjectConfiguration(value, ancestors = new WeakSet()) {
  if (
    value === null ||
    typeof value === "string" ||
    typeof value === "boolean"
  ) {
    return value;
  }

  if (typeof value === "number") {
    if (!Number.isFinite(value)) {
      throw new TypeError("Configuration numbers must be finite.");
    }

    return value;
  }

  if (!Array.isArray(value) && !isPlainObject(value)) {
    throw new TypeError("Unsupported project configuration value.");
  }

  if (ancestors.has(value)) {
    throw new TypeError("Circular project configuration is not permitted.");
  }

  ancestors.add(value);

  try {
    if (Array.isArray(value)) {
      return value.map((item) => cloneProjectConfiguration(item, ancestors));
    }

    const result = {};

    Object.entries(value).forEach(([key, child]) => {
      if (!isSafeObjectKey(key)) {
        throw new TypeError(`Unsafe configuration key: ${key}`);
      }

      result[key] = cloneProjectConfiguration(child, ancestors);
    });

    return result;
  } finally {
    ancestors.delete(value);
  }
}

/* =========================================================
 * 6. Application environment configuration
 *
 * Vite environment values are read without initializing
 * browser or server services.
 * ======================================================= */

export function resolveProjectEnvironment() {
  const mode = import.meta.env?.MODE;

  if (mode === PROJECT_CONFIG_ENVIRONMENTS.DEVELOPMENT) {
    return PROJECT_CONFIG_ENVIRONMENTS.DEVELOPMENT;
  }

  if (mode === PROJECT_CONFIG_ENVIRONMENTS.PRODUCTION) {
    return PROJECT_CONFIG_ENVIRONMENTS.PRODUCTION;
  }

  if (mode === PROJECT_CONFIG_ENVIRONMENTS.TEST) {
    return PROJECT_CONFIG_ENVIRONMENTS.TEST;
  }

  return PROJECT_CONFIG_ENVIRONMENTS.UNKNOWN;
}

export const PROJECT_APPLICATION_CONFIG = freezeProjectConstants({
  environment: resolveProjectEnvironment(),

  moduleId: PROJECT_MODULE_ID,

  moduleName: PROJECT_MODULE_NAME,

  configurationVersion: PROJECT_CONFIG_VERSION,

  constantsVersion: PROJECT_CONSTANTS_VERSION,

  schemaVersion: PROJECT_CONFIG_SCHEMA_VERSION,

  useCentralizedAppConfig: true,

  useCentralizedRoutes: true,

  useCentralizedRoles: true,

  useCentralizedUnits: true,

  useCentralizedCadConstants: true,

  useCentralizedProjectSchema: true,

  useExistingApiClient: true,

  useExistingQueryClient: true,

  useExistingWorkspaceStore: true,

  useExistingRecoveryStore: true,

  useExistingNotificationProvider: true,

  createIndependentProviders: false,

  createIndependentRouter: false,

  createIndependentStore: false,

  createIndependentWorker: false,

  createIndependentKernel: false,
});

/* =========================================================
 * 7. Integration verification state
 *
 * Source availability is not equivalent to verified
 * implementation.
 *
 * These values remain false until the corresponding
 * integration has actually been completed and checked.
 *
 * Ordinary configuration overrides cannot change them.
 * ======================================================= */

export const PROJECT_INTEGRATION_VERIFICATION = freezeProjectConstants({
  constantsContractVerified: false,

  appConfigContractVerified: false,

  projectSchemaVerified: false,

  projectSchemaCompatibilityVerified: false,

  roleMappingVerified: false,

  permissionMappingVerified: false,

  routeMappingVerified: false,

  registeredRouteManifestVerified: false,

  mockRepositoryVerified: false,

  localRepositoryVerified: false,

  apiRepositoryVerified: false,

  backendAuthorizationVerified: false,

  projectOwnershipVerified: false,

  revisionProtectionVerified: false,

  workspaceIntegrationVerified: false,

  geometryWorkerVerified: false,

  exactCadKernelVerified: false,

  recoveryIntegrationVerified: false,

  autosaveIntegrationVerified: false,

  themeIntegrationVerified: false,

  workspaceTokensVerified: false,

  notificationIntegrationVerified: false,

  statusChipIntegrationVerified: false,

  iconRegistryVerified: false,

  manufacturingValidationVerified: false,

  productionExportVerified: false,

  lifecyclePolicyApproved: false,

  validationLimitsApproved: false,

  lintVerified: false,

  productionBuildVerified: false,

  runtimeVerified: false,

  automatedTestsDeferred: true,
});

/* =========================================================
 * 8. Feature configuration
 *
 * Application feature flags are read directly from
 * appConfig.js through the existing constants helper.
 *
 * Missing features are disabled.
 * ======================================================= */

export function resolveProjectFeatureFlags() {
  return freezeProjectConstants(
    Object.fromEntries(
      Object.values(PROJECT_FEATURES).map((feature) => [
        feature,
        isProjectFeatureEnabled(feature, appConfig),
      ]),
    ),
  );
}

export const PROJECT_FEATURE_CONFIG = resolveProjectFeatureFlags();

export function getProjectFeatureState(feature) {
  const known = Object.values(PROJECT_FEATURES).includes(feature);

  return {
    feature,

    known,

    enabled: known && PROJECT_FEATURE_CONFIG[feature] === true,
  };
}

export function isProjectModuleEnabled() {
  return PROJECT_FEATURE_CONFIG[PROJECT_FEATURES.MANAGEMENT] === true;
}

/* =========================================================
 * 9. Capability configuration
 *
 * Feature flags describe intended availability.
 *
 * Implementation capabilities describe actual
 * implemented functionality.
 *
 * Both conditions must be satisfied.
 *
 * No runtime override may enable an unimplemented
 * capability.
 * ======================================================= */

export const PROJECT_CAPABILITY_CONFIG = freezeProjectConstants({
  ...PROJECT_IMPLEMENTATION_CAPABILITIES,
});

export function isKnownProjectCapability(capability) {
  return (
    typeof capability === "string" &&
    hasOwn(PROJECT_CAPABILITY_CONFIG, capability)
  );
}

export function isProjectCapabilityEnabled(
  capability,
  configuration = projectConfig,
) {
  if (!isKnownProjectCapability(capability)) {
    return false;
  }

  return (
    PROJECT_CAPABILITY_CONFIG[capability] === true &&
    configuration?.capabilities?.[capability] === true
  );
}

export function getProjectCapabilityState(
  capability,
  configuration = projectConfig,
) {
  return {
    capability,

    known: isKnownProjectCapability(capability),

    implemented: PROJECT_CAPABILITY_CONFIG[capability] === true,

    enabled: isProjectCapabilityEnabled(capability, configuration),
  };
}

export function getEnabledProjectCapabilities(configuration = projectConfig) {
  return Object.keys(PROJECT_CAPABILITY_CONFIG).filter((capability) =>
    isProjectCapabilityEnabled(capability, configuration),
  );
}

/* =========================================================
 * 10. Project creation configuration
 * ======================================================= */

export const PROJECT_CREATION_CONFIG = freezeProjectConstants({
  defaults: PROJECT_CREATION_DEFAULTS,

  validation: PROJECT_VALIDATION_LIMITS,

  requireProjectManagementFeature: true,

  requireCreateCapability: true,

  requireCreatePermission: true,

  requireVerifiedSchema: true,

  requireRepository: true,

  assignIdentityInRepository: true,

  assignTimestampsInRepository: true,

  assignOwnershipInRepository: true,

  createInitialRevisionInRepository: true,

  allowUnverifiedSchemaMutation: false,

  allowAutomaticWorkspaceNavigation: false,

  allowTemplateCreation: false,

  allowImportedProjectCreation: false,

  allowRecoveryProjectCreation: false,
});

export function createConfiguredProjectDefaults(
  options = {},
  configuration = projectConfig,
) {
  const configuredCategory = configuration?.creation?.defaults?.category;

  const category = isProjectCategory(options.category)
    ? options.category
    : isProjectCategory(configuredCategory)
      ? configuredCategory
      : PROJECT_CREATION_DEFAULTS.category;

  const defaults = createProjectFormDefaults({
    category,
  });

  const configuredType = configuration?.creation?.defaults?.type;

  const requestedType = options.type ?? configuredType;

  return {
    ...defaults,

    type: isProjectTypeAllowed(category, requestedType)
      ? requestedType
      : getDefaultProjectType(category),

    status: PROJECT_STATUSES.DRAFT,

    tags: [],
  };
}

/* =========================================================
 * 11. Lifecycle configuration
 *
 * Lifecycle transition rules are reused directly from
 * projectConstants.js.
 *
 * No duplicate transition table is introduced.
 * ======================================================= */

export const PROJECT_LIFECYCLE_CONFIG = freezeProjectConstants({
  initialStatus: PROJECT_STATUSES.DRAFT,

  statuses: PROJECT_CONSTANTS.statuses,

  transitions: PROJECT_CONSTANTS.statusTransitions,

  editableStatuses: PROJECT_CONSTANTS.editableStatuses,

  lockedStatuses: PROJECT_CONSTANTS.lockedStatuses,

  activeStatuses: PROJECT_CONSTANTS.activeStatuses,

  restorePolicy: PROJECT_RESTORE_POLICY,

  deletionPolicy: PROJECT_DELETION_POLICY,

  requireValidTransition: true,

  requireTransitionPermission: true,

  requireProjectAccess: true,

  requireVerifiedRevisionState: true,

  requireAuditRecord: true,

  requireVerifiedLifecyclePolicy: true,

  allowDirectStatusAssignment: false,

  allowApprovedRevisionMutation: false,

  allowSubmittedRevisionMutation: false,

  allowAutomaticApproval: false,

  allowMockApprovalAsRealApproval: false,
});

/* =========================================================
 * 12. Revision configuration
 * ======================================================= */

export const PROJECT_VERSIONING_CONFIG = freezeProjectConstants({
  ...PROJECT_REVISION_CONFIG,

  feature: PROJECT_FEATURES.VERSIONING,

  enabled:
    PROJECT_FEATURE_CONFIG[PROJECT_FEATURES.VERSIONING] === true &&
    PROJECT_CAPABILITY_CONFIG.createRevision === true,

  historyEnabled:
    PROJECT_FEATURE_CONFIG[PROJECT_FEATURES.VERSIONING] === true &&
    PROJECT_CAPABILITY_CONFIG.viewRevisionHistory === true,

  restorationEnabled:
    PROJECT_FEATURE_CONFIG[PROJECT_FEATURES.VERSIONING] === true &&
    PROJECT_CAPABILITY_CONFIG.restoreRevision === true,

  requireVerifiedRepository: true,

  requireRevisionIdentity: true,

  requireRevisionAccess: true,

  requireImmutableApprovedSnapshot: true,

  requireConcurrencyProtection: true,

  allowClientAssignedApprovedRevision: false,

  allowRevisionHistoryOverwrite: false,
});

/* =========================================================
 * 13. Repository configuration
 *
 * Repositories are not initialized in this module.
 *
 * Repository selection is explicit.
 * No silent fallback from real data to mock data.
 * ======================================================= */

export const PROJECT_REPOSITORY_AVAILABILITY = freezeProjectConstants({
  [PROJECT_DATA_SOURCES.MOCK]: {
    configured: PROJECT_FEATURE_CONFIG[PROJECT_FEATURES.MOCK_DATA] === true,

    implemented: PROJECT_INTEGRATION_VERIFICATION.mockRepositoryVerified,

    mode: PROJECT_REPOSITORY_MODES.READ_ONLY,
  },

  [PROJECT_DATA_SOURCES.LOCAL]: {
    configured: false,

    implemented: PROJECT_INTEGRATION_VERIFICATION.localRepositoryVerified,

    mode: PROJECT_REPOSITORY_MODES.DISABLED,
  },

  [PROJECT_DATA_SOURCES.API]: {
    configured: PROJECT_FEATURE_CONFIG[PROJECT_FEATURES.BACKEND_API] === true,

    implemented: PROJECT_INTEGRATION_VERIFICATION.apiRepositoryVerified,

    mode: PROJECT_REPOSITORY_MODES.DISABLED,
  },

  [PROJECT_DATA_SOURCES.UNAVAILABLE]: {
    configured: false,

    implemented: false,

    mode: PROJECT_REPOSITORY_MODES.DISABLED,
  },
});

export const PROJECT_MODULE_REPOSITORY_CONFIG = freezeProjectConstants({
  ...PROJECT_REPOSITORY_CONFIG,

  requestedSource: PROJECT_REPOSITORY_CONFIG.defaultSource,

  availability: PROJECT_REPOSITORY_AVAILABILITY,

  requireExplicitSelection: true,

  requireVerifiedImplementation: true,

  requireSourceIdentity: true,

  requireRepositoryIsolation: true,

  allowSilentMockFallback: false,

  allowAutomaticApiFallback: false,

  allowCrossRepositoryMutation: false,

  allowMockToRealPromotion: false,

  allowUnverifiedRepository: false,
});

export function isKnownProjectDataSource(source) {
  return Object.values(PROJECT_DATA_SOURCES).includes(source);
}

export function resolveProjectRepository(
  requestedSource,
  configuration = projectConfig,
) {
  const source =
    requestedSource ??
    configuration?.repository?.requestedSource ??
    PROJECT_DATA_SOURCES.UNAVAILABLE;

  const unavailable = (reason) => ({
    requestedSource: source,

    source: PROJECT_DATA_SOURCES.UNAVAILABLE,

    mode: PROJECT_REPOSITORY_MODES.DISABLED,

    available: false,

    isMock: false,

    canRead: false,

    canWrite: false,

    reason,
  });

  if (!isKnownProjectDataSource(source)) {
    return unavailable("unknown-data-source");
  }

  if (source === PROJECT_DATA_SOURCES.UNAVAILABLE) {
    return unavailable("repository-not-selected");
  }

  const availability = PROJECT_REPOSITORY_AVAILABILITY[source];

  if (availability?.configured !== true) {
    return unavailable("repository-feature-disabled");
  }

  if (availability?.implemented !== true) {
    return unavailable("repository-not-verified");
  }

  const configuredAvailability =
    configuration?.repository?.availability?.[source];

  if (
    configuredAvailability?.configured !== true ||
    configuredAvailability?.implemented !== true
  ) {
    return unavailable("repository-disabled-by-configuration");
  }

  const isMock = source === PROJECT_DATA_SOURCES.MOCK;

  const mode = isMock ? PROJECT_REPOSITORY_MODES.READ_ONLY : availability.mode;

  const canRead =
    mode === PROJECT_REPOSITORY_MODES.READ_ONLY ||
    mode === PROJECT_REPOSITORY_MODES.READ_WRITE;

  const canWrite =
    !isMock &&
    mode === PROJECT_REPOSITORY_MODES.READ_WRITE &&
    PROJECT_INTEGRATION_VERIFICATION.projectSchemaCompatibilityVerified ===
      true;

  return {
    requestedSource: source,

    source,

    mode,

    available: canRead,

    isMock,

    canRead,

    canWrite,

    reason: canRead ? null : "repository-disabled",
  };
}

/* =========================================================
 * 14. Isolated mock data configuration
 * ======================================================= */

export const PROJECT_MODULE_MOCK_CONFIG = freezeProjectConstants({
  ...PROJECT_MOCK_CONFIG,

  featureEnabled: PROJECT_FEATURE_CONFIG[PROJECT_FEATURES.MOCK_DATA] === true,

  repositoryImplemented:
    PROJECT_INTEGRATION_VERIFICATION.mockRepositoryVerified,

  enabled:
    PROJECT_FEATURE_CONFIG[PROJECT_FEATURES.MOCK_DATA] === true &&
    PROJECT_INTEGRATION_VERIFICATION.mockRepositoryVerified === true,

  repositoryMode: PROJECT_REPOSITORY_MODES.READ_ONLY,

  requireMockIdentity: true,

  requireMockDataSource: true,

  requireVisibleMockNotice: true,

  isolateMockQueryCache: true,

  allowBackendRequests: false,

  allowPersistentMutations: false,

  allowInMemoryMutations: false,

  allowRealProjectMerge: false,

  allowProductionExport: false,

  allowAutomaticMockFallback: false,

  notice: PROJECT_NOTIFICATION_MESSAGES.MOCK_DATA_NOTICE,
});

export function isProjectMockModeEnabled(configuration = projectConfig) {
  return (
    PROJECT_MODULE_MOCK_CONFIG.enabled === true &&
    configuration?.mock?.enabled === true
  );
}

export function hasProjectMockIdentity(record) {
  return (
    isPlainObject(record) &&
    record.isMock === true &&
    typeof record.id === "string" &&
    record.id.startsWith(PROJECT_MOCK_CONFIG.idPrefix)
  );
}

export function isMockProjectRecord(record) {
  return (
    hasProjectMockIdentity(record) &&
    record.dataSource === PROJECT_DATA_SOURCES.MOCK
  );
}

export function getProjectRecordDataSource(record) {
  if (!isPlainObject(record)) {
    return PROJECT_DATA_SOURCES.UNAVAILABLE;
  }

  if (isMockProjectRecord(record)) {
    return PROJECT_DATA_SOURCES.MOCK;
  }

  /*
   * Conflicting mock markers must not be interpreted
   * as real project records.
   */

  const hasMockMarker =
    record.isMock === true ||
    record.dataSource === PROJECT_DATA_SOURCES.MOCK ||
    (typeof record.id === "string" &&
      record.id.startsWith(PROJECT_MOCK_CONFIG.idPrefix));

  if (hasMockMarker) {
    return PROJECT_DATA_SOURCES.UNAVAILABLE;
  }

  if (
    record.dataSource === PROJECT_DATA_SOURCES.LOCAL ||
    record.dataSource === PROJECT_DATA_SOURCES.API
  ) {
    return record.dataSource;
  }

  return PROJECT_DATA_SOURCES.UNAVAILABLE;
}

/* =========================================================
 * 15. Search configuration
 * ======================================================= */

export const PROJECT_MODULE_SEARCH_CONFIG = freezeProjectConstants({
  ...PROJECT_SEARCH_CONFIG,

  cancelPreviousRequest: true,

  ignoreStaleResponses: true,

  resetPageOnSearch: true,

  allowEmptySearch: true,

  useSharedSearchField: true,

  persistSearchHistory: false,

  serverSearchEnabled: false,
});

/* =========================================================
 * 16. Filter configuration
 * ======================================================= */

export const PROJECT_MODULE_FILTER_CONFIG = freezeProjectConstants({
  fields: PROJECT_CONSTANTS.filterFields,

  defaults: PROJECT_DEFAULT_FILTERS,

  applyMode: "immediate",

  resetPageOnChange: true,

  clearSelectionOnChange: true,

  validateCategoryTypeRelationship: true,

  includeArchivedByDefault: false,

  useSharedFilterBar: true,

  persistFilters: false,
});

/* =========================================================
 * 17. Sorting configuration
 * ======================================================= */

export const PROJECT_MODULE_SORT_CONFIG = freezeProjectConstants({
  options: PROJECT_CONSTANTS.sortOptions,

  default: PROJECT_DEFAULT_SORT,

  stableSort: true,

  resetPageOnChange: true,

  clearSelectionOnChange: true,

  serverSortingEnabled: false,
});

/* =========================================================
 * 18. Pagination configuration
 * ======================================================= */

export const PROJECT_MODULE_PAGINATION_CONFIG = freezeProjectConstants({
  ...PROJECT_PAGINATION_CONFIG,

  serverPaginationEnabled: false,

  useMaterialUiPagination: true,

  clearSelectionOnPageChange: true,

  correctOutOfRangePage: true,
});

/* =========================================================
 * 19. Project display configuration
 *
 * Layout styling remains owned by the centralized
 * Material UI theme.
 * ======================================================= */

export const PROJECT_MODULE_DISPLAY_CONFIG = freezeProjectConstants({
  ...PROJECT_DISPLAY_CONFIG,

  showMockDataNotice: true,

  showUnavailableFeatureReason: true,

  showLoadingSkeleton: true,

  showEmptyState: true,

  showErrorState: true,

  showProjectActivity: true,

  showProjectStatistics: true,

  showRevisionHistory: true,

  useSharedPageHeader: true,

  useSharedSectionHeader: true,

  useSharedStatCard: true,

  useSharedDataTable: true,

  useSharedStatusChip: true,

  useSharedActionMenu: true,

  useSharedResponsiveDialog: true,

  useSharedConfirmDialog: true,

  useSharedNotificationProvider: true,

  allowGridView: true,

  allowListView: true,

  persistViewPreference: false,
});

/* =========================================================
 * 20. Permission configuration
 *
 * Actual role identifiers are not guessed.
 *
 * No role-to-profile mappings are enabled until
 * roles.js has been inspected and verified.
 * ======================================================= */

export const PROJECT_MODULE_PERMISSION_CONFIG = freezeProjectConstants({
  ...PROJECT_ROLE_MAPPING_DEFAULTS,

  profiles: PROJECT_PERMISSION_PROFILES,

  profilePermissions: PROJECT_CONSTANTS.profilePermissions,

  roleMapping: {},

  mappingVerified: false,

  requireAuthenticatedIdentity: true,

  requireExplicitRoleMapping: true,

  requireExplicitPermission: true,

  requireProjectAccess: true,

  requireBackendAuthorization: true,

  allowAnonymousMutation: false,

  allowImplicitAdminAccess: false,

  allowWildcardPermissions: false,

  allowUnknownRole: false,

  allowUnknownPermission: false,

  allowUnverifiedRoleMapping: false,

  allowMockPermissionEscalation: false,
});

/* =========================================================
 * 21. Role mapping validation
 *
 * verifiedRoleValues must be obtained from the actual
 * centralized roles.js contract by the integration layer.
 *
 * This function validates a candidate mapping.
 * It does not install or authorize that mapping.
 * ======================================================= */

export function validateProjectRoleMapping(mapping, verifiedRoleValues = []) {
  const errors = [];

  if (!isPlainObject(mapping)) {
    return {
      valid: false,

      errors: [
        {
          code: PROJECT_CONFIG_ERROR_CODES.INVALID_ROLE_MAPPING,

          message: "Role mapping must be a plain object.",
        },
      ],
    };
  }

  const allowedRoles = uniqueStrings(verifiedRoleValues);

  Object.entries(mapping).forEach(([role, profile]) => {
    if (!isSafeObjectKey(role) || !allowedRoles.includes(role)) {
      errors.push({
        code: PROJECT_CONFIG_ERROR_CODES.INVALID_ROLE_MAPPING,

        role,

        message:
          "Role is not present in the verified application role contract.",
      });
    }

    if (!isProjectPermissionProfile(profile)) {
      errors.push({
        code: PROJECT_CONFIG_ERROR_CODES.INVALID_ROLE_MAPPING,

        role,

        profile,

        message: "Unknown project permission profile.",
      });
    }
  });

  return {
    valid: errors.length === 0,

    errors,
  };
}

/* =========================================================
 * 22. Resolve configured project permissions
 *
 * Profile permissions are intersected with explicitly
 * supplied application permissions.
 *
 * This prevents profile mapping from automatically
 * granting additional permissions.
 *
 * This is UI capability evaluation, not server
 * authorization.
 * ======================================================= */

export function resolveConfiguredProjectPermissions(
  {
    role = null,

    permissions = [],

    authenticated = false,
  } = {},
  configuration = projectConfig,
) {
  const permissionConfig = configuration?.permissions;

  if (
    authenticated !== true ||
    PROJECT_INTEGRATION_VERIFICATION.roleMappingVerified !== true ||
    PROJECT_INTEGRATION_VERIFICATION.permissionMappingVerified !== true ||
    permissionConfig?.mappingVerified !== true
  ) {
    return [];
  }

  const profile = resolveProjectPermissionProfile(
    role,
    permissionConfig.roleMapping,
  );

  if (!profile) {
    return [];
  }

  const profilePermissions = getProjectProfilePermissions(profile);

  const explicitPermissions =
    uniqueStrings(permissions).filter(isProjectPermission);

  return profilePermissions.filter((permission) =>
    explicitPermissions.includes(permission),
  );
}

export function hasConfiguredProjectPermission(
  permission,
  identity,
  configuration = projectConfig,
) {
  if (!isProjectPermission(permission)) {
    return false;
  }

  return resolveConfiguredProjectPermissions(identity, configuration).includes(
    permission,
  );
}

/* =========================================================
 * 23. Project route configuration
 *
 * Route keys are semantic identifiers.
 *
 * No route paths are invented or registered.
 *
 * Existing AppRoutes.jsx remains responsible for
 * actual route registration.
 * ======================================================= */

export const PROJECT_MODULE_ROUTE_CONFIG = freezeProjectConstants({
  ...PROJECT_ROUTE_POLICY,

  keys: PROJECT_ROUTE_KEYS,

  mapping: {},

  registeredPaths: [],

  mappingVerified: false,

  registeredManifestVerified: false,

  requireInternalPath: true,

  requireExplicitRouteMapping: true,

  requireRegisteredRoute: true,

  allowExternalNavigation: false,

  allowUnknownRoutes: false,

  allowUnregisteredNavigation: false,

  allowAutomaticRouteRegistration: false,
});

/* =========================================================
 * 24. Internal route path validation
 *
 * Route templates may contain named parameters.
 *
 * External URLs, query strings, fragments, traversal,
 * wildcard paths and protocol-relative URLs are rejected.
 * ======================================================= */

export function isSafeProjectRoutePath(path) {
  if (
    typeof path !== "string" ||
    path.length === 0 ||
    path.length > 1024 ||
    !path.startsWith("/") ||
    path.startsWith("//") ||
    /[\\?#%*\s]/.test(path)
  ) {
    return false;
  }

  const segments = path.split("/").slice(1);

  return segments.every(
    (segment) =>
      segment !== "." &&
      segment !== ".." &&
      (segment === "" ||
        /^[a-zA-Z0-9_-]+$/.test(segment) ||
        /^:[a-zA-Z][a-zA-Z0-9_]*$/.test(segment)),
  );
}

export function isKnownProjectRouteKey(routeKey) {
  return Object.values(PROJECT_ROUTE_KEYS).includes(routeKey);
}

/* =========================================================
 * 25. Candidate route mapping validation
 *
 * The caller must provide the verified registered route
 * paths from the existing application route manifest.
 *
 * Validation does not register or enable routes.
 * ======================================================= */

export function validateProjectRouteMapping(mapping, registeredPaths = []) {
  const errors = [];

  if (!isPlainObject(mapping)) {
    return {
      valid: false,

      errors: [
        {
          code: PROJECT_CONFIG_ERROR_CODES.INVALID_ROUTE_MAPPING,

          message: "Route mapping must be a plain object.",
        },
      ],
    };
  }

  const verifiedPaths = uniqueStrings(registeredPaths).filter(
    isSafeProjectRoutePath,
  );

  Object.entries(mapping).forEach(([routeKey, path]) => {
    if (!isKnownProjectRouteKey(routeKey)) {
      errors.push({
        code: PROJECT_CONFIG_ERROR_CODES.INVALID_ROUTE_MAPPING,

        routeKey,

        message: "Unknown project route key.",
      });
    }

    if (!isSafeProjectRoutePath(path) || !verifiedPaths.includes(path)) {
      errors.push({
        code: PROJECT_CONFIG_ERROR_CODES.INVALID_ROUTE_MAPPING,

        routeKey,

        path,

        message:
          "Route is not present in the verified registered route manifest.",
      });
    }
  });

  return {
    valid: errors.length === 0,

    errors,
  };
}

/* =========================================================
 * 26. Resolve registered route templates
 * ======================================================= */

export function resolveProjectRouteTemplate(
  routeKey,
  configuration = projectConfig,
) {
  const routing = configuration?.routing;

  if (
    !isKnownProjectRouteKey(routeKey) ||
    PROJECT_INTEGRATION_VERIFICATION.routeMappingVerified !== true ||
    PROJECT_INTEGRATION_VERIFICATION.registeredRouteManifestVerified !== true ||
    routing?.mappingVerified !== true ||
    routing?.registeredManifestVerified !== true
  ) {
    return null;
  }

  const path = routing.mapping?.[routeKey];

  if (
    !isSafeProjectRoutePath(path) ||
    !Array.isArray(routing.registeredPaths) ||
    !routing.registeredPaths.includes(path)
  ) {
    return null;
  }

  return path;
}

/* =========================================================
 * 27. Route parameter interpolation
 *
 * Only explicitly supplied safe path parameters are
 * accepted.
 *
 * Missing parameters cause resolution to fail.
 * ======================================================= */

export function interpolateProjectRoute(template, parameters = {}) {
  if (!isSafeProjectRoutePath(template) || !isPlainObject(parameters)) {
    return null;
  }

  let invalidParameter = false;

  const path = template.replace(
    /:([a-zA-Z][a-zA-Z0-9_]*)/g,

    (_, key) => {
      if (!isSafeObjectKey(key) || !hasOwn(parameters, key)) {
        invalidParameter = true;

        return "";
      }

      const value = parameters[key];

      if (typeof value !== "string" && !Number.isSafeInteger(value)) {
        invalidParameter = true;

        return "";
      }

      const normalized = String(value);

      if (
        normalized.length === 0 ||
        normalized.length > 128 ||
        !/^[a-zA-Z0-9_-]+$/.test(normalized)
      ) {
        invalidParameter = true;

        return "";
      }

      return normalized;
    },
  );

  if (invalidParameter || !isSafeProjectRoutePath(path)) {
    return null;
  }

  return path;
}

/* =========================================================
 * 28. Route feature requirements
 *
 * Feature references are reused from projectConstants.
 * ======================================================= */

export const PROJECT_ROUTE_FEATURE_REQUIREMENTS = freezeProjectConstants({
  [PROJECT_ROUTE_KEYS.DASHBOARD]: [],

  [PROJECT_ROUTE_KEYS.PROJECT_LIST]: [PROJECT_FEATURES.MANAGEMENT],

  [PROJECT_ROUTE_KEYS.PROJECT_CREATE]: [PROJECT_FEATURES.MANAGEMENT],

  [PROJECT_ROUTE_KEYS.PROJECT_DETAILS]: [PROJECT_FEATURES.MANAGEMENT],

  [PROJECT_ROUTE_KEYS.PROJECT_EDIT]: [PROJECT_FEATURES.MANAGEMENT],

  [PROJECT_ROUTE_KEYS.PROJECT_HISTORY]: [
    PROJECT_FEATURES.MANAGEMENT,
    PROJECT_FEATURES.VERSIONING,
  ],

  [PROJECT_ROUTE_KEYS.PROJECT_WORKSPACE]: [
    PROJECT_FEATURES.MANAGEMENT,
    PROJECT_FEATURES.WORKSPACE,
  ],

  [PROJECT_ROUTE_KEYS.PROJECT_IMPORT]: [
    PROJECT_FEATURES.MANAGEMENT,
    PROJECT_FEATURES.IMPORT,
  ],

  [PROJECT_ROUTE_KEYS.PROJECT_EXPORT]: [
    PROJECT_FEATURES.MANAGEMENT,
    PROJECT_FEATURES.EXPORT,
  ],
});

export function resolveProjectRoute(
  routeKey,
  parameters = {},
  configuration = projectConfig,
) {
  const template = resolveProjectRouteTemplate(routeKey, configuration);

  if (!template) {
    return null;
  }

  const requiredFeatures = PROJECT_ROUTE_FEATURE_REQUIREMENTS[routeKey] ?? [];

  const featuresEnabled = requiredFeatures.every(
    (feature) =>
      PROJECT_FEATURE_CONFIG[feature] === true &&
      configuration?.features?.[feature] === true,
  );

  if (!featuresEnabled) {
    return null;
  }

  return interpolateProjectRoute(template, parameters);
}

export function isProjectRouteAvailable(
  routeKey,
  parameters = {},
  configuration = projectConfig,
) {
  return resolveProjectRoute(routeKey, parameters, configuration) !== null;
}

/* =========================================================
 * 29. CAD workspace configuration
 *
 * No kernel or geometry worker is initialized here.
 *
 * Canonical geometry configuration remains owned by
 * the existing CAD constants and workspace store.
 * ======================================================= */

export const PROJECT_MODULE_WORKSPACE_CONFIG = freezeProjectConstants({
  ...PROJECT_WORKSPACE_CONFIG,

  workspaceFeatureEnabled:
    PROJECT_FEATURE_CONFIG[PROJECT_FEATURES.WORKSPACE] === true,

  kernelFeatureEnabled:
    PROJECT_FEATURE_CONFIG[PROJECT_FEATURES.KERNEL] === true,

  viewportFeatureEnabled:
    PROJECT_FEATURE_CONFIG[PROJECT_FEATURES.VIEWPORT] === true,

  geometryWorkerFeatureEnabled:
    PROJECT_FEATURE_CONFIG[PROJECT_FEATURES.GEOMETRY_WORKER] === true,

  geometryCacheFeatureEnabled:
    PROJECT_FEATURE_CONFIG[PROJECT_FEATURES.GEOMETRY_CACHE] === true,

  workspaceImplemented: PROJECT_CAPABILITY_CONFIG.openCadWorkspace === true,

  exactGeometryImplemented: PROJECT_CAPABILITY_CONFIG.exactGeometry === true,

  workspaceVerified:
    PROJECT_INTEGRATION_VERIFICATION.workspaceIntegrationVerified,

  kernelVerified: PROJECT_INTEGRATION_VERIFICATION.exactCadKernelVerified,

  geometryWorkerVerified:
    PROJECT_INTEGRATION_VERIFICATION.geometryWorkerVerified,

  allowPreviewOnlyWorkspace: false,

  allowMockGeometryAsExactGeometry: false,

  allowUnverifiedGeometryExport: false,

  autoInitializeKernel: false,

  autoCreateGeometryWorker: false,

  useExistingWorkerProtocol: true,

  useExistingKernelClient: true,

  useExistingWorkspaceStore: true,

  references: {
    units: "web/src/constants/units.js",

    cadConstants: "web/src/constants/cadConstants.js",

    workspaceStore: "web/src/workspaceStore/useWorkspaceStore.js",

    kernelProtocol: "web/src/cad/kernel/kernelProtocol.js",

    kernelCapabilities: "web/src/cad/kernel/kernelCapabilities.js",

    kernelClient: "web/src/cad/kernel/kernelClient.js",

    geometryWorker: "web/src/workers/geometry.worker.js",

    workspaceTokens: "web/src/theme/workspaceTokens.js",
  },
});

export function getProjectWorkspaceAvailability(configuration = projectConfig) {
  const workspace = configuration?.workspace;

  const featureEnabled =
    PROJECT_FEATURE_CONFIG[PROJECT_FEATURES.WORKSPACE] === true &&
    configuration?.features?.[PROJECT_FEATURES.WORKSPACE] === true;

  const implemented = isProjectCapabilityEnabled(
    "openCadWorkspace",
    configuration,
  );

  const verified =
    PROJECT_INTEGRATION_VERIFICATION.workspaceIntegrationVerified === true &&
    workspace?.workspaceVerified === true;

  const exactGeometryAvailable =
    PROJECT_FEATURE_CONFIG[PROJECT_FEATURES.KERNEL] === true &&
    configuration?.features?.[PROJECT_FEATURES.KERNEL] === true &&
    isProjectCapabilityEnabled("exactGeometry", configuration) &&
    PROJECT_INTEGRATION_VERIFICATION.exactCadKernelVerified === true &&
    workspace?.kernelVerified === true;

  return {
    featureEnabled,

    implemented,

    verified,

    available: featureEnabled && implemented && verified,

    exactGeometryAvailable,

    geometryWorkerAvailable:
      PROJECT_FEATURE_CONFIG[PROJECT_FEATURES.GEOMETRY_WORKER] === true &&
      configuration?.features?.[PROJECT_FEATURES.GEOMETRY_WORKER] === true &&
      PROJECT_INTEGRATION_VERIFICATION.geometryWorkerVerified === true &&
      workspace?.geometryWorkerVerified === true,
  };
}

/* =========================================================
 * 30. Recovery and autosave configuration
 *
 * Existing recoveryStore remains responsible for
 * actual storage and recovery operations.
 *
 * No timers or storage operations are created here.
 * ======================================================= */

export const PROJECT_MODULE_RECOVERY_CONFIG = freezeProjectConstants({
  ...PROJECT_RECOVERY_CONFIG,

  recoveryFeatureEnabled:
    PROJECT_FEATURE_CONFIG[PROJECT_FEATURES.LOCAL_RECOVERY] === true,

  autosaveFeatureEnabled:
    PROJECT_FEATURE_CONFIG[PROJECT_FEATURES.AUTOSAVE] === true,

  recoveryEnabled:
    PROJECT_FEATURE_CONFIG[PROJECT_FEATURES.LOCAL_RECOVERY] === true &&
    PROJECT_INTEGRATION_VERIFICATION.recoveryIntegrationVerified === true,

  autosaveEnabled:
    PROJECT_FEATURE_CONFIG[PROJECT_FEATURES.AUTOSAVE] === true &&
    PROJECT_INTEGRATION_VERIFICATION.autosaveIntegrationVerified === true,

  requireVerifiedProjectSchema: true,

  requireVerifiedRevisionIdentity: true,

  requireExplicitRecoveryConfirmation: true,

  preventMockRecoveryIntoRealProject: true,

  allowApprovedRevisionOverwrite: false,

  allowSubmittedRevisionOverwrite: false,

  createIndependentAutosaveTimer: false,

  createIndependentStorageKey: false,

  references: {
    recoveryStore: "web/src/services/recovery/recoveryStore.js",

    storageService: "web/src/services/storage/localStorageService.js",

    storageKeys: "web/src/constants/storageKeys.js",

    workspaceStore: "web/src/workspaceStore/useWorkspaceStore.js",
  },
});

/* =========================================================
 * 31. Centralized Material UI theme references
 *
 * No independent Material UI theme is created.
 *
 * Existing ThemeContext and AppProviders remain
 * responsible for light/dark/system theme behavior.
 *
 * Source paths are declarative references.
 * Their current local export contracts remain unverified.
 * ======================================================= */

export const PROJECT_THEME_CONFIG = freezeProjectConstants({
  inheritApplicationTheme: true,

  useCentralizedDesignTokens: true,

  useCentralizedWorkspaceTokens: true,

  useCentralizedTypography: true,

  useCentralizedComponentOverrides: true,

  useCentralizedIconRegistry: true,

  useSemanticPaletteColors: true,

  useThemeSpacing: true,

  useThemeBreakpoints: true,

  useThemeShape: true,

  useThemeShadows: true,

  supportLightMode: true,

  supportDarkMode: true,

  supportSystemMode: true,

  supportRtl: true,

  supportReducedMotion: true,

  supportHighContrast: true,

  supportResponsiveTypography: true,

  supportKeyboardNavigation: true,

  createIndependentTheme: false,

  createIndependentThemeProvider: false,

  overrideApplicationThemeMode: false,

  references: {
    theme: "web/src/theme/index.js",

    palette: "web/src/theme/palette.js",

    designTokens: "web/src/theme/designTokens.js",

    workspaceTokens: "web/src/theme/workspaceTokens.js",

    typography: "web/src/theme/typography.js",

    componentOverrides: "web/src/theme/componentOverrides.js",

    iconRegistry: "web/src/theme/iconRegistry.jsx",

    themeContext: "web/src/contexts/ThemeContext.jsx",

    appProviders: "web/src/providers/AppProviders.jsx",

    notificationProvider: "web/src/components/common/NotificationProvider.jsx",
  },

  integrationVerified:
    PROJECT_INTEGRATION_VERIFICATION.themeIntegrationVerified,

  workspaceTokensVerified:
    PROJECT_INTEGRATION_VERIFICATION.workspaceTokensVerified,
});

/* =========================================================
 * 32. Project validation configuration
 *
 * Existing centralized Zod project schema remains
 * authoritative.
 *
 * Proposed UI limits are not treated as verified
 * persistence validation rules.
 * ======================================================= */

export const PROJECT_MODULE_VALIDATION_CONFIG = freezeProjectConstants({
  limits: PROJECT_VALIDATION_LIMITS,

  messages: PROJECT_CONSTANTS.validationMessages,

  schemaPath: "web/src/schemas/project.schema.js",

  requireCentralizedSchema: true,

  requireVerifiedSchemaContract: true,

  requireSchemaCompatibility: true,

  validateOnSubmit: true,

  validateCategoryTypeRelationship: true,

  validateStatusTransition: true,

  validateRevisionIdentity: true,

  validateRepositorySource: true,

  validateProjectPermissions: true,

  validateProjectAccess: true,

  allowUnknownStatus: false,

  allowUnverifiedSchemaMutation: false,

  schemaVerified: PROJECT_INTEGRATION_VERIFICATION.projectSchemaVerified,

  compatibilityVerified:
    PROJECT_INTEGRATION_VERIFICATION.projectSchemaCompatibilityVerified,
});

/* =========================================================
 * 33. Export configuration
 * ======================================================= */

export const PROJECT_MODULE_EXPORT_CONFIG = freezeProjectConstants({
  ...PROJECT_EXPORT_POLICY,

  formats: PROJECT_CONSTANTS.exportFormats,

  featureEnabled: PROJECT_FEATURE_CONFIG[PROJECT_FEATURES.EXPORT] === true,

  exportEnabled:
    PROJECT_FEATURE_CONFIG[PROJECT_FEATURES.EXPORT] === true &&
    PROJECT_CAPABILITY_CONFIG.exportProject === true,

  productionExportEnabled:
    PROJECT_FEATURE_CONFIG[PROJECT_FEATURES.EXPORT] === true &&
    PROJECT_CAPABILITY_CONFIG.productionExport === true &&
    PROJECT_INTEGRATION_VERIFICATION.productionExportVerified === true &&
    PROJECT_INTEGRATION_VERIFICATION.manufacturingValidationVerified === true,

  requireVerifiedExactGeometry: true,

  requireVerifiedManufacturingValidation: true,

  allowMockProductionExport: false,

  allowUnverifiedManufacturingExport: false,
});

/* =========================================================
 * 34. Notification configuration
 * ======================================================= */

export const PROJECT_MODULE_NOTIFICATION_CONFIG = freezeProjectConstants({
  messages: PROJECT_NOTIFICATION_MESSAGES,

  useExistingNotificationProvider: true,

  createIndependentSnackbarProvider: false,

  notifyOnOperationSuccess: true,

  notifyOnOperationError: true,

  notifyOnPermissionDenied: true,

  notifyOnUnavailableFeature: true,

  showMockDataNotice: true,

  distinguishMockSuccessMessages: true,

  suppressCancelledOperationErrors: true,

  requireSuccessfulOperationBeforeSuccessNotice: true,

  integrationVerified:
    PROJECT_INTEGRATION_VERIFICATION.notificationIntegrationVerified,
});

/* =========================================================
 * 35. Confirmation configuration
 * ======================================================= */

export const PROJECT_MODULE_CONFIRMATION_CONFIG = freezeProjectConstants({
  actions: PROJECT_CONFIRMATION_CONFIG,

  useExistingConfirmDialog: true,

  confirmDestructiveActions: true,

  confirmArchive: true,

  confirmRestore: true,

  confirmRevisionRestore: true,

  confirmDiscardChanges: true,

  requireTypedPermanentDeletionConfirmation: true,

  revalidateActionBeforeExecution: true,

  preventDuplicateSubmission: true,
});

/* =========================================================
 * 36. Project activity configuration
 * ======================================================= */

export const PROJECT_MODULE_ACTIVITY_CONFIG = freezeProjectConstants({
  ...PROJECT_ACTIVITY_CONFIG,

  types: PROJECT_CONSTANTS.activityTypes,

  requireSourceIsolation: true,

  distinguishMockActivity: true,

  allowClientGeneratedAuthoritativeAudit: false,

  allowMockActivityAsRealAudit: false,
});

/* =========================================================
 * 37. Project configuration defaults
 * ======================================================= */

export const PROJECT_CONFIG_DEFAULTS = freezeProjectConstants({
  version: PROJECT_CONFIG_VERSION,

  module: {
    id: PROJECT_MODULE_ID,

    name: PROJECT_MODULE_NAME,

    enabled: isProjectModuleEnabled(),

    developmentPhase: 3,

    uiFirst: true,

    backendImplemented: false,
  },

  application: PROJECT_APPLICATION_CONFIG,

  features: PROJECT_FEATURE_CONFIG,

  capabilities: PROJECT_CAPABILITY_CONFIG,

  creation: PROJECT_CREATION_CONFIG,

  lifecycle: PROJECT_LIFECYCLE_CONFIG,

  revision: PROJECT_VERSIONING_CONFIG,

  repository: PROJECT_MODULE_REPOSITORY_CONFIG,

  mock: PROJECT_MODULE_MOCK_CONFIG,

  search: PROJECT_MODULE_SEARCH_CONFIG,

  filters: PROJECT_MODULE_FILTER_CONFIG,

  sort: PROJECT_MODULE_SORT_CONFIG,

  pagination: PROJECT_MODULE_PAGINATION_CONFIG,

  display: PROJECT_MODULE_DISPLAY_CONFIG,

  permissions: PROJECT_MODULE_PERMISSION_CONFIG,

  routing: PROJECT_MODULE_ROUTE_CONFIG,

  workspace: PROJECT_MODULE_WORKSPACE_CONFIG,

  recovery: PROJECT_MODULE_RECOVERY_CONFIG,

  theme: PROJECT_THEME_CONFIG,

  validation: PROJECT_MODULE_VALIDATION_CONFIG,

  export: PROJECT_MODULE_EXPORT_CONFIG,

  notifications: PROJECT_MODULE_NOTIFICATION_CONFIG,

  confirmations: PROJECT_MODULE_CONFIRMATION_CONFIG,

  activity: PROJECT_MODULE_ACTIVITY_CONFIG,

  verification: PROJECT_INTEGRATION_VERIFICATION,
});

/* =========================================================
 * 38. Safe override policy
 *
 * Only presentation preferences and capability
 * restrictions may be changed through overrides.
 *
 * Security policies, verification flags, repository
 * implementations, feature activation, role mappings
 * and registered route mappings are protected.
 * ======================================================= */

export const PROJECT_CONFIG_OVERRIDE_POLICY = freezeProjectConstants({
  allowUnknownSections: false,

  allowUnknownFields: false,

  allowFeatureActivation: false,

  allowCapabilityActivation: false,

  allowVerificationOverrides: false,

  allowPermissionEscalation: false,

  allowRouteRegistration: false,

  allowRepositoryImplementationOverrides: false,

  allowRevisionProtectionOverrides: false,

  allowMockIsolationOverrides: false,

  allowedSections: [
    "creation",
    "search",
    "pagination",
    "display",
    "sort",
    "filters",
    "capabilities",
    "notifications",
  ],
});

/* =========================================================
 * 39. Override validation helpers
 * ======================================================= */

const isBoolean = (value) => typeof value === "boolean";

const isValidViewMode = (value) =>
  Object.values(PROJECT_VIEW_MODES).includes(value);

const isValidPageSize = (value) =>
  PROJECT_PAGINATION_CONFIG.pageSizeOptions.includes(value);

const isValidSortValue = (value) =>
  PROJECT_CONSTANTS.sortOptions.some((option) => option.value === value);

const PRESENTATION_OVERRIDE_VALIDATORS = Object.freeze({
  search: Object.freeze({
    debounceMs: (value) => isSafeIntegerInRange(value, 0, 2000),

    caseSensitive: isBoolean,

    ignoreDiacritics: isBoolean,
  }),

  pagination: Object.freeze({
    defaultPageSize: isValidPageSize,
  }),

  display: Object.freeze({
    defaultViewMode: isValidViewMode,

    showProjectCategory: isBoolean,

    showMaterial: isBoolean,

    showGemstone: isBoolean,

    showRevision: isBoolean,

    showUpdatedAt: isBoolean,

    showProjectActivity: isBoolean,

    showProjectStatistics: isBoolean,

    dashboardRecentProjectLimit: (value) => isSafeIntegerInRange(value, 1, 24),

    dashboardRecentActivityLimit: (value) => isSafeIntegerInRange(value, 1, 50),
  }),

  notifications: Object.freeze({
    notifyOnOperationSuccess: isBoolean,
  }),
});

/* =========================================================
 * 40. Configuration override error
 * ======================================================= */

export class ProjectConfigurationError extends Error {
  constructor(
    message,
    {
      code = PROJECT_CONFIG_ERROR_CODES.INVALID_CONFIGURATION,

      details = [],
    } = {},
  ) {
    super(message);

    this.name = "ProjectConfigurationError";

    this.code = code;

    this.details = details;
  }
}

/* =========================================================
 * 41. Validate creation default overrides
 * ======================================================= */

function validateCreationOverrides(overrides, errors) {
  if (
    !isPlainObject(overrides) ||
    Object.keys(overrides).some((key) => key !== "defaults") ||
    !isPlainObject(overrides.defaults)
  ) {
    errors.push({
      path: "creation",

      message: "Only creation.defaults may be overridden.",
    });

    return;
  }

  const defaults = overrides.defaults;

  const allowedKeys = ["category", "type"];

  Object.keys(defaults).forEach((key) => {
    if (!allowedKeys.includes(key)) {
      errors.push({
        path: `creation.defaults.${key}`,

        message: "Protected creation default.",
      });
    }
  });

  const category = defaults.category ?? PROJECT_CREATION_DEFAULTS.category;

  const type = defaults.type ?? getDefaultProjectType(category);

  if (!isProjectCategory(category) || !isProjectTypeAllowed(category, type)) {
    errors.push({
      path: "creation.defaults",

      message: "Invalid category and project type combination.",
    });
  }
}

/* =========================================================
 * 42. Validate sort overrides
 * ======================================================= */

function validateSortOverrides(overrides, errors) {
  if (
    !isPlainObject(overrides) ||
    Object.keys(overrides).some((key) => key !== "default") ||
    !isPlainObject(overrides.default)
  ) {
    errors.push({
      path: "sort",

      message: "Only sort.default.value may be overridden.",
    });

    return;
  }

  const defaultSort = overrides.default;

  if (
    Object.keys(defaultSort).some((key) => key !== "value") ||
    !isValidSortValue(defaultSort.value)
  ) {
    errors.push({
      path: "sort.default",

      message: "Invalid default sort option.",
    });
  }
}

/* =========================================================
 * 43. Validate filter overrides
 * ======================================================= */

function validateFilterOverrides(overrides, errors) {
  if (
    !isPlainObject(overrides) ||
    Object.keys(overrides).some((key) => key !== "applyMode") ||
    !["immediate", "manual"].includes(overrides.applyMode)
  ) {
    errors.push({
      path: "filters",

      message: "Filter applyMode must be immediate or manual.",
    });
  }
}

/* =========================================================
 * 44. Validate capability restrictions
 *
 * Overrides may only disable capabilities.
 * ======================================================= */

function validateCapabilityOverrides(overrides, errors) {
  if (!isPlainObject(overrides)) {
    errors.push({
      path: "capabilities",

      message: "Capability overrides must be a plain object.",
    });

    return;
  }

  Object.entries(overrides).forEach(([capability, enabled]) => {
    if (!isKnownProjectCapability(capability) || enabled !== false) {
      errors.push({
        path: `capabilities.${capability}`,

        message: "Only disabling a known capability is permitted.",
      });
    }
  });
}

/* =========================================================
 * 45. Validate presentation overrides
 * ======================================================= */

function validatePresentationOverrides(section, overrides, errors) {
  const validators = PRESENTATION_OVERRIDE_VALIDATORS[section];

  if (!validators || !isPlainObject(overrides)) {
    errors.push({
      path: section,

      message: "Invalid presentation configuration.",
    });

    return;
  }

  Object.entries(overrides).forEach(([key, value]) => {
    if (!hasOwn(validators, key) || !validators[key](value)) {
      errors.push({
        path: `${section}.${key}`,

        message: "Unknown, protected or invalid configuration value.",
      });
    }
  });
}

/* =========================================================
 * 46. Validate all configuration overrides
 * ======================================================= */

export function validateProjectConfigOverrides(overrides = {}) {
  const errors = [];

  if (!isPlainObject(overrides)) {
    return {
      valid: false,

      errors: [
        {
          path: "root",

          message: "Project overrides must be a plain object.",
        },
      ],
    };
  }

  try {
    cloneProjectConfiguration(overrides);
  } catch (error) {
    return {
      valid: false,

      errors: [
        {
          path: "root",

          message: error.message,
        },
      ],
    };
  }

  Object.entries(overrides).forEach(([section, values]) => {
    if (!PROJECT_CONFIG_OVERRIDE_POLICY.allowedSections.includes(section)) {
      errors.push({
        path: section,

        message: "This configuration section is protected.",
      });

      return;
    }

    switch (section) {
      case "creation":
        validateCreationOverrides(values, errors);

        break;

      case "sort":
        validateSortOverrides(values, errors);

        break;

      case "filters":
        validateFilterOverrides(values, errors);

        break;

      case "capabilities":
        validateCapabilityOverrides(values, errors);

        break;

      default:
        validatePresentationOverrides(section, values, errors);
    }
  });

  return {
    valid: errors.length === 0,

    errors,
  };
}

/* =========================================================
 * 47. Apply safe configuration overrides
 * ======================================================= */

function applyValidatedProjectOverrides(configuration, overrides) {
  const result = {
    ...configuration,
  };

  Object.entries(overrides).forEach(([section, values]) => {
    if (section === "creation") {
      const category =
        values.defaults.category ?? result.creation.defaults.category;

      const type = values.defaults.type ?? getDefaultProjectType(category);

      result.creation = {
        ...result.creation,

        defaults: {
          ...result.creation.defaults,

          category,

          type,
        },
      };

      return;
    }

    if (section === "sort") {
      result.sort = {
        ...result.sort,

        default: normalizeProjectSort(values.default.value),
      };

      return;
    }

    result[section] = {
      ...result[section],

      ...values,
    };
  });

  /*
   * Recalculate derived capability-dependent values
   * after applying capability restrictions.
   */

  result.revision = {
    ...result.revision,

    enabled:
      result.features[PROJECT_FEATURES.VERSIONING] === true &&
      result.capabilities.createRevision === true,

    historyEnabled:
      result.features[PROJECT_FEATURES.VERSIONING] === true &&
      result.capabilities.viewRevisionHistory === true,

    restorationEnabled:
      result.features[PROJECT_FEATURES.VERSIONING] === true &&
      result.capabilities.restoreRevision === true,
  };

  result.workspace = {
    ...result.workspace,

    workspaceImplemented: result.capabilities.openCadWorkspace === true,

    exactGeometryImplemented: result.capabilities.exactGeometry === true,
  };

  result.export = {
    ...result.export,

    exportEnabled:
      result.features[PROJECT_FEATURES.EXPORT] === true &&
      result.capabilities.exportProject === true,

    productionExportEnabled:
      result.features[PROJECT_FEATURES.EXPORT] === true &&
      result.capabilities.productionExport === true &&
      PROJECT_INTEGRATION_VERIFICATION.productionExportVerified === true &&
      PROJECT_INTEGRATION_VERIFICATION.manufacturingValidationVerified === true,
  };

  return result;
}

/* =========================================================
 * 48. Create immutable project configuration
 *
 * Invalid overrides throw an explicit configuration
 * error instead of being silently ignored.
 * ======================================================= */

export function createProjectConfig(overrides = {}) {
  const safeOverrides = cloneProjectConfiguration(overrides);

  const overrideValidation = validateProjectConfigOverrides(safeOverrides);

  if (!overrideValidation.valid) {
    throw new ProjectConfigurationError(
      "Invalid project configuration overrides.",
      {
        code: PROJECT_CONFIG_ERROR_CODES.INVALID_OVERRIDE,

        details: overrideValidation.errors,
      },
    );
  }

  const configuration = applyValidatedProjectOverrides(
    PROJECT_CONFIG_DEFAULTS,
    safeOverrides,
  );

  const validation = validateProjectConfig(configuration);

  if (!validation.valid) {
    throw new ProjectConfigurationError(
      "Project configuration validation failed.",
      {
        details: validation.errors,
      },
    );
  }

  return freezeProjectConstants(configuration);
}

/* =========================================================
 * 49. Project configuration validation
 *
 * Internal configuration consistency is checked here.
 *
 * This does not establish actual runtime, schema,
 * backend or CAD kernel compatibility.
 * ======================================================= */

export function validateProjectConfig(configuration = PROJECT_CONFIG_DEFAULTS) {
  const errors = [];

  const warnings = [];

  const addError = (code, path, message) => {
    errors.push({
      code,
      path,
      message,
    });
  };

  if (!isPlainObject(configuration)) {
    return {
      valid: false,

      errors: [
        {
          code: PROJECT_CONFIG_ERROR_CODES.INVALID_CONFIGURATION,

          path: "root",

          message: "Project configuration must be a plain object.",
        },
      ],

      warnings,
    };
  }

  const requiredSections = Object.keys(PROJECT_CONFIG_DEFAULTS).filter(
    (section) => section !== "version",
  );

  requiredSections.forEach((section) => {
    if (!isPlainObject(configuration[section])) {
      addError(
        PROJECT_CONFIG_ERROR_CODES.INVALID_CONFIGURATION,

        section,

        "Required configuration section is missing or invalid.",
      );
    }
  });

  if (errors.length > 0) {
    return {
      valid: false,
      errors,
      warnings,
    };
  }

  const constantsValidation = validateProjectConstants();

  if (!constantsValidation.valid) {
    addError(
      PROJECT_CONFIG_ERROR_CODES.INVALID_CONFIGURATION,

      "constants",

      "Centralized project constants failed validation.",
    );
  }

  /*
   * Feature activation protection.
   */

  Object.entries(configuration.features).forEach(([feature, enabled]) => {
    if (
      !hasOwn(PROJECT_FEATURE_CONFIG, feature) ||
      typeof enabled !== "boolean" ||
      (enabled === true && PROJECT_FEATURE_CONFIG[feature] !== true)
    ) {
      addError(
        PROJECT_CONFIG_ERROR_CODES.INVALID_FEATURE,

        `features.${feature}`,

        "Invalid or unauthorized feature activation.",
      );
    }
  });

  /*
   * Implementation capability protection.
   */

  Object.entries(configuration.capabilities).forEach(
    ([capability, enabled]) => {
      if (
        !isKnownProjectCapability(capability) ||
        typeof enabled !== "boolean" ||
        (enabled === true && PROJECT_CAPABILITY_CONFIG[capability] !== true)
      ) {
        addError(
          PROJECT_CONFIG_ERROR_CODES.INVALID_CAPABILITY,

          `capabilities.${capability}`,

          "Unimplemented capability cannot be enabled.",
        );
      }
    },
  );

  /*
   * Verification state protection.
   */

  Object.entries(PROJECT_INTEGRATION_VERIFICATION).forEach(
    ([key, verified]) => {
      if (configuration.verification[key] !== verified) {
        addError(
          PROJECT_CONFIG_ERROR_CODES.PROTECTED_OVERRIDE,

          `verification.${key}`,

          "Integration verification state cannot be overridden.",
        );
      }
    },
  );

  /*
   * Project creation defaults.
   */

  const creationDefaults = configuration.creation.defaults;

  if (
    !isProjectTypeAllowed(creationDefaults?.category, creationDefaults?.type) ||
    creationDefaults?.status !== PROJECT_STATUSES.DRAFT
  ) {
    addError(
      PROJECT_CONFIG_ERROR_CODES.INVALID_CREATION_DEFAULTS,

      "creation.defaults",

      "Invalid project creation defaults.",
    );
  }

  if (
    configuration.creation.allowUnverifiedSchemaMutation !== false ||
    configuration.creation.requireVerifiedSchema !== true
  ) {
    addError(
      PROJECT_CONFIG_ERROR_CODES.PROTECTED_OVERRIDE,

      "creation",

      "Project creation requires verified schema compatibility.",
    );
  }

  /*
   * Revision protection.
   */

  if (
    configuration.revision.approvedRevisionImmutable !== true ||
    configuration.revision.submittedRevisionImmutable !== true ||
    configuration.revision.restoreCreatesNewRevision !== true ||
    configuration.revision.allowRevisionHistoryOverwrite !== false ||
    configuration.lifecycle.allowApprovedRevisionMutation !== false ||
    configuration.lifecycle.allowSubmittedRevisionMutation !== false ||
    configuration.lifecycle.allowDirectStatusAssignment !== false
  ) {
    addError(
      PROJECT_CONFIG_ERROR_CODES.INVALID_REVISION_POLICY,

      "revision",

      "Approved and submitted revision protection is mandatory.",
    );
  }

  /*
   * Repository protection.
   */

  if (
    !isKnownProjectDataSource(configuration.repository.requestedSource) ||
    configuration.repository.allowSilentMockFallback !== false ||
    configuration.repository.allowMixingDataSources !== false ||
    configuration.repository.allowUnverifiedRepository !== false ||
    configuration.repository.allowCrossRepositoryMutation !== false ||
    configuration.repository.backendImplementationAvailable !== false ||
    configuration.repository.persistenceEnabled !== false
  ) {
    addError(
      PROJECT_CONFIG_ERROR_CODES.INVALID_REPOSITORY,

      "repository",

      "Repository isolation or implementation restrictions were violated.",
    );
  }

  /*
   * Mock data protection.
   */

  if (
    configuration.mock.allowBackendRequests !== false ||
    configuration.mock.allowPersistentMutations !== false ||
    configuration.mock.allowInMemoryMutations !== false ||
    configuration.mock.allowRealProjectMerge !== false ||
    configuration.mock.allowProductionExport !== false ||
    configuration.mock.requireVisibleMockNotice !== true ||
    configuration.display.showMockDataNotice !== true
  ) {
    addError(
      PROJECT_CONFIG_ERROR_CODES.UNSAFE_MOCK_CONFIGURATION,

      "mock",

      "Mock data must remain isolated, read-only and visibly identified.",
    );
  }

  /*
   * Permission protection.
   */

  if (
    configuration.permissions.unknownRolePolicy !== "deny" ||
    configuration.permissions.missingPermissionPolicy !== "deny" ||
    configuration.permissions.allowAnonymousMutation !== false ||
    configuration.permissions.allowImplicitAdminAccess !== false ||
    configuration.permissions.allowWildcardPermissions !== false ||
    configuration.permissions.requireBackendAuthorization !== true ||
    configuration.permissions.mappingVerified !== false ||
    !isPlainObject(configuration.permissions.roleMapping) ||
    Object.keys(configuration.permissions.roleMapping).length !== 0
  ) {
    addError(
      PROJECT_CONFIG_ERROR_CODES.INVALID_ROLE_MAPPING,

      "permissions",

      "Unverified role mappings and implicit permissions are not permitted.",
    );
  }

  /*
   * Routing protection.
   */

  if (
    configuration.routing.requireRegisteredRoute !== true ||
    configuration.routing.allowUnknownRoutes !== false ||
    configuration.routing.allowUnregisteredNavigation !== false ||
    configuration.routing.allowExternalNavigation !== false ||
    configuration.routing.mappingVerified !== false ||
    configuration.routing.registeredManifestVerified !== false ||
    !isPlainObject(configuration.routing.mapping) ||
    Object.keys(configuration.routing.mapping).length !== 0 ||
    !Array.isArray(configuration.routing.registeredPaths) ||
    configuration.routing.registeredPaths.length !== 0
  ) {
    addError(
      PROJECT_CONFIG_ERROR_CODES.INVALID_ROUTE_MAPPING,

      "routing",

      "Unverified or unregistered project routes cannot be enabled.",
    );
  }

  /*
   * Search and pagination.
   */

  if (!isSafeIntegerInRange(configuration.search.debounceMs, 0, 2000)) {
    addError(
      PROJECT_CONFIG_ERROR_CODES.INVALID_SEARCH,

      "search.debounceMs",

      "Search debounce must be between 0 and 2000 milliseconds.",
    );
  }

  if (
    !isValidPageSize(configuration.pagination.defaultPageSize) ||
    configuration.pagination.pageIndexBase !== 0
  ) {
    addError(
      PROJECT_CONFIG_ERROR_CODES.INVALID_PAGINATION,

      "pagination",

      "Invalid project pagination configuration.",
    );
  }

  /*
   * Workspace and recovery protection.
   */

  if (
    configuration.workspace.previewMeshIsAuthoritative !== false ||
    configuration.workspace.preserveExactGeometryAuthority !== true ||
    configuration.workspace.autoInitializeKernel !== false ||
    configuration.workspace.autoCreateGeometryWorker !== false ||
    configuration.workspace.allowEditingApprovedRevision !== false ||
    configuration.recovery.allowApprovedRevisionOverwrite !== false ||
    configuration.recovery.createIndependentAutosaveTimer !== false
  ) {
    addError(
      PROJECT_CONFIG_ERROR_CODES.PROTECTED_OVERRIDE,

      "workspace",

      "Workspace authority and recovery protections must be preserved.",
    );
  }

  /*
   * Production export protection.
   */

  if (
    configuration.export.allowMockProductionExport !== false ||
    configuration.export.allowUnverifiedManufacturingExport !== false ||
    configuration.export.requireApprovalForProductionExport !== true ||
    configuration.export.requireCurrentValidationForProductionExport !== true ||
    configuration.export.productionExportEnabled !== false
  ) {
    addError(
      PROJECT_CONFIG_ERROR_CODES.UNSAFE_EXPORT_CONFIGURATION,

      "export",

      "Production exports require verified geometry, approval and manufacturing validation.",
    );
  }

  /*
   * Centralized theme ownership.
   */

  if (
    configuration.theme.inheritApplicationTheme !== true ||
    configuration.theme.createIndependentTheme !== false ||
    configuration.theme.createIndependentThemeProvider !== false ||
    configuration.theme.overrideApplicationThemeMode !== false
  ) {
    addError(
      PROJECT_CONFIG_ERROR_CODES.PROTECTED_OVERRIDE,

      "theme",

      "Project UI must inherit the centralized application theme.",
    );
  }

  /*
   * Outstanding integration warnings.
   */

  Object.entries(PROJECT_INTEGRATION_VERIFICATION).forEach(
    ([contract, verified]) => {
      if (verified === false) {
        warnings.push({
          code: PROJECT_CONFIG_ERROR_CODES.UNVERIFIED_CONTRACT,

          contract,

          message: `${contract} remains unverified.`,
        });
      }
    },
  );

  return {
    valid: errors.length === 0,

    errors,

    warnings,

    constantsValid: constantsValidation.valid,
  };
}

/* =========================================================
 * 50. Action availability reason codes
 * ======================================================= */

export const PROJECT_ACTION_AVAILABILITY_REASONS = freezeProjectConstants({
  AVAILABLE: "available",

  UNKNOWN_ACTION: "unknown-action",

  FEATURE_DISABLED: "feature-disabled",

  CAPABILITY_UNAVAILABLE: "capability-unavailable",

  INVALID_PROJECT_STATUS: "invalid-project-status",

  ACTION_NOT_ALLOWED: "action-not-allowed",

  PERMISSION_DENIED: "permission-denied",

  PROJECT_ACCESS_DENIED: "project-access-denied",

  REPOSITORY_UNAVAILABLE: "repository-unavailable",

  REPOSITORY_READ_ONLY: "repository-read-only",

  INVALID_DATA_SOURCE: "invalid-data-source",

  MOCK_OPERATION_UNAVAILABLE: "mock-operation-unavailable",

  SCHEMA_UNVERIFIED: "schema-unverified",

  ROUTE_UNAVAILABLE: "route-unavailable",

  REVISION_LOCKED: "revision-locked",

  APPROVAL_REQUIRED: "approval-required",

  VALIDATION_REQUIRED: "validation-required",

  PRODUCTION_EXPORT_UNAVAILABLE: "production-export-unavailable",
});

/* =========================================================
 * 51. Project action classifications
 *
 * Classification describes UI behavior.
 * Actual action execution belongs to future services.
 * ======================================================= */

export const PROJECT_READ_ONLY_ACTIONS = freezeProjectConstants([
  PROJECT_ACTIONS.VIEW,
  PROJECT_ACTIONS.VIEW_HISTORY,
  PROJECT_ACTIONS.REFRESH,
]);

export const PROJECT_NAVIGATION_ACTION_ROUTES = freezeProjectConstants({
  [PROJECT_ACTIONS.CREATE]: PROJECT_ROUTE_KEYS.PROJECT_CREATE,

  [PROJECT_ACTIONS.VIEW]: PROJECT_ROUTE_KEYS.PROJECT_DETAILS,

  [PROJECT_ACTIONS.EDIT]: PROJECT_ROUTE_KEYS.PROJECT_EDIT,

  [PROJECT_ACTIONS.OPEN_WORKSPACE]: PROJECT_ROUTE_KEYS.PROJECT_WORKSPACE,

  [PROJECT_ACTIONS.VIEW_HISTORY]: PROJECT_ROUTE_KEYS.PROJECT_HISTORY,

  [PROJECT_ACTIONS.IMPORT]: PROJECT_ROUTE_KEYS.PROJECT_IMPORT,

  [PROJECT_ACTIONS.EXPORT]: PROJECT_ROUTE_KEYS.PROJECT_EXPORT,

  [PROJECT_ACTIONS.PRODUCTION_EXPORT]: PROJECT_ROUTE_KEYS.PROJECT_EXPORT,
});

export const PROJECT_REVISION_EDIT_ACTIONS = freezeProjectConstants([
  PROJECT_ACTIONS.EDIT,
  PROJECT_ACTIONS.SAVE,
  PROJECT_ACTIONS.RENAME,
  PROJECT_ACTIONS.START_DESIGN,
  PROJECT_ACTIONS.CREATE_REVISION,
  PROJECT_ACTIONS.RESTORE_REVISION,
]);

/* =========================================================
 * 52. Evaluate project action availability
 *
 * UI availability checks only.
 *
 * This function does not perform actions, grant server
 * authorization or validate manufacturing geometry.
 *
 * Unknown state is denied by default.
 * ======================================================= */

export function evaluateProjectActionAvailability(
  action,
  {
    project = null,

    identity = {},

    projectAccessVerified = false,

    repositorySource = null,

    routeParameters = {},

    requireNavigation = true,
  } = {},
  configuration = projectConfig,
) {
  const reasons = PROJECT_ACTION_AVAILABILITY_REASONS;

  const metadata = getProjectActionMetadata(action);

  const unavailable = (reason, details = {}) => ({
    action,

    available: false,

    reason,

    metadata,

    ...details,
  });

  if (!metadata) {
    return unavailable(reasons.UNKNOWN_ACTION);
  }

  if (
    PROJECT_FEATURE_CONFIG[metadata.feature] !== true ||
    configuration?.features?.[metadata.feature] !== true
  ) {
    return unavailable(reasons.FEATURE_DISABLED);
  }

  if (!isProjectCapabilityEnabled(metadata.capability, configuration)) {
    return unavailable(reasons.CAPABILITY_UNAVAILABLE);
  }

  if (
    !hasConfiguredProjectPermission(
      metadata.permission,
      identity,
      configuration,
    )
  ) {
    return unavailable(reasons.PERMISSION_DENIED);
  }

  const requiresExistingProject = ![
    PROJECT_ACTIONS.CREATE,
    PROJECT_ACTIONS.IMPORT,
    PROJECT_ACTIONS.REFRESH,
  ].includes(action);

  if (requiresExistingProject) {
    if (!project || !isProjectStatus(project.status)) {
      return unavailable(reasons.INVALID_PROJECT_STATUS);
    }

    if (projectAccessVerified !== true) {
      return unavailable(reasons.PROJECT_ACCESS_DENIED);
    }

    const allowedActions = getProjectActionsByStatus(project.status);

    /*
     * SAVE is an internal operation associated with
     * an editable project, rather than a menu item.
     */

    const statusAllowsAction =
      allowedActions.includes(action) ||
      (action === PROJECT_ACTIONS.SAVE &&
        configuration.lifecycle.editableStatuses.includes(project.status));

    if (!statusAllowsAction) {
      return unavailable(reasons.ACTION_NOT_ALLOWED);
    }

    if (
      PROJECT_REVISION_EDIT_ACTIONS.includes(action) &&
      !configuration.lifecycle.editableStatuses.includes(project.status)
    ) {
      return unavailable(reasons.REVISION_LOCKED);
    }
  }

  const resolvedSource = project
    ? getProjectRecordDataSource(project)
    : repositorySource;

  if (project && resolvedSource === PROJECT_DATA_SOURCES.UNAVAILABLE) {
    return unavailable(reasons.INVALID_DATA_SOURCE);
  }

  if (project && repositorySource && repositorySource !== resolvedSource) {
    return unavailable(reasons.INVALID_DATA_SOURCE);
  }

  const repository = resolveProjectRepository(resolvedSource, configuration);

  if (!repository.available) {
    return unavailable(reasons.REPOSITORY_UNAVAILABLE);
  }

  const readOnlyAction = PROJECT_READ_ONLY_ACTIONS.includes(action);

  if (repository.isMock && !readOnlyAction) {
    return unavailable(reasons.MOCK_OPERATION_UNAVAILABLE);
  }

  if (!readOnlyAction && !repository.canWrite) {
    return unavailable(reasons.REPOSITORY_READ_ONLY);
  }

  if (
    !readOnlyAction &&
    PROJECT_INTEGRATION_VERIFICATION.projectSchemaCompatibilityVerified !== true
  ) {
    return unavailable(reasons.SCHEMA_UNVERIFIED);
  }

  if (action === PROJECT_ACTIONS.PRODUCTION_EXPORT) {
    if (configuration.export.productionExportEnabled !== true) {
      return unavailable(reasons.PRODUCTION_EXPORT_UNAVAILABLE);
    }

    if (
      project?.status !== PROJECT_STATUSES.APPROVED ||
      !project.approvedRevisionId ||
      project.currentRevisionId !== project.approvedRevisionId
    ) {
      return unavailable(reasons.APPROVAL_REQUIRED);
    }

    if (
      project.validationStatus !== PROJECT_CONSTANTS.validationStatuses.PASSED
    ) {
      return unavailable(reasons.VALIDATION_REQUIRED);
    }
  }

  const routeKey = PROJECT_NAVIGATION_ACTION_ROUTES[action];

  let route = null;

  if (routeKey && requireNavigation) {
    route = resolveProjectRoute(routeKey, routeParameters, configuration);

    if (!route) {
      return unavailable(reasons.ROUTE_UNAVAILABLE);
    }
  }

  return {
    action,

    available: true,

    reason: reasons.AVAILABLE,

    metadata,

    route,

    repository,

    requiresConfirmation: metadata.requiresConfirmation === true,
  };
}

/* =========================================================
 * 53. Resolve available project actions
 * ======================================================= */

export function getConfiguredProjectActions(
  project,
  context = {},
  configuration = projectConfig,
) {
  if (!project || !isProjectStatus(project.status)) {
    return [];
  }

  return getProjectActionsByStatus(project.status).map((action) =>
    evaluateProjectActionAvailability(
      action,

      {
        ...context,

        project,
      },

      configuration,
    ),
  );
}

export function getEnabledConfiguredProjectActions(
  project,
  context = {},
  configuration = projectConfig,
) {
  return getConfiguredProjectActions(project, context, configuration).filter(
    (action) => action.available,
  );
}

/* =========================================================
 * 54. Evaluate lifecycle transition availability
 *
 * Existing transition definitions are reused.
 *
 * All transition requirements must be explicitly
 * satisfied by the future verified integration layer.
 * ======================================================= */

export function evaluateProjectTransitionAvailability(
  project,
  nextStatus,
  {
    identity = {},

    projectAccessVerified = false,

    satisfiedRequirements = [],

    repositorySource = null,
  } = {},
  configuration = projectConfig,
) {
  if (
    !project ||
    !isProjectStatus(project.status) ||
    !isProjectStatus(nextStatus)
  ) {
    return {
      available: false,

      reason: "invalid-project-status",

      transition: null,
    };
  }

  const transition = getProjectStatusTransition(
    project.status,

    nextStatus,

    {
      previousStatus: project.previousStatus,
    },
  );

  if (!transition) {
    return {
      available: false,

      reason: "invalid-status-transition",

      transition: null,
    };
  }

  if (PROJECT_INTEGRATION_VERIFICATION.lifecyclePolicyApproved !== true) {
    return {
      available: false,

      reason: "lifecycle-policy-unverified",

      transition,
    };
  }

  const actionAvailability = evaluateProjectActionAvailability(
    transition.action,

    {
      project,

      identity,

      projectAccessVerified,

      repositorySource,

      requireNavigation: false,
    },

    configuration,
  );

  if (!actionAvailability.available) {
    return {
      available: false,

      reason: actionAvailability.reason,

      transition,
    };
  }

  const satisfied = uniqueStrings(satisfiedRequirements);

  const missingRequirements = transition.requirements.filter(
    (requirement) => !satisfied.includes(requirement),
  );

  return {
    available: missingRequirements.length === 0,

    reason:
      missingRequirements.length === 0
        ? "available"
        : "transition-requirements-missing",

    transition,

    missingRequirements,
  };
}

/* =========================================================
 * 55. Project list configuration factory
 *
 * Produces mutable UI state from immutable
 * centralized configuration.
 * ======================================================= */

export function createConfiguredProjectListDefaults(
  configuration = projectConfig,
) {
  const defaults = createProjectListDefaults();

  return {
    ...defaults,

    filters: {
      ...createProjectFilterDefaults(),

      ...configuration.filters.defaults,
    },

    sort: normalizeProjectSort(configuration.sort.default),

    pagination: {
      page: normalizeProjectPage(configuration.pagination.defaultPage),

      pageSize: normalizeProjectPageSize(
        configuration.pagination.defaultPageSize,
      ),
    },

    viewMode: configuration.display.defaultViewMode,

    selectedIds: [],
  };
}

/* =========================================================
 * 56. Project configuration section access
 * ======================================================= */

export function getProjectConfigSection(
  section,
  configuration = projectConfig,
) {
  if (typeof section !== "string" || !hasOwn(configuration, section)) {
    return null;
  }

  return configuration[section];
}

/* =========================================================
 * 57. Existing source contract inspection
 *
 * Existing namespace adapters from projectConstants.js
 * are reused instead of guessing named exports.
 *
 * This reports available export names only.
 * It does not mark the contracts as verified.
 * ======================================================= */

export function inspectProjectSourceContracts() {
  const contractNames = ["routes", "roles", "units", "cad"];

  return Object.fromEntries(
    contractNames.map((contract) => [
      contract,

      {
        exports: getProjectApplicationContractExports(contract),

        verified: false,
      },
    ]),
  );
}

export function getVerifiedProjectContractCandidate(contract, exportName) {
  if (!isNonEmptyString(contract) || !isNonEmptyString(exportName)) {
    return {
      found: false,

      verified: false,

      value: undefined,
    };
  }

  const value = resolveProjectApplicationContract(
    normalizeString(contract),

    normalizeString(exportName),
  );

  /*
   * A found export is only a candidate for subsequent
   * contract verification.
   */

  return {
    found: value !== undefined,

    verified: false,

    value,
  };
}

/* =========================================================
 * 58. Project module integration blockers
 * ======================================================= */

export const PROJECT_CONFIG_INTEGRATION_BLOCKERS = freezeProjectConstants([
  {
    id: "project-schema",

    severity: "blocking",

    verificationKey: "projectSchemaCompatibilityVerified",

    message:
      "Verify the existing centralized project schema and reconcile category, type, status and revision fields.",

    sourcePath: "web/src/schemas/project.schema.js",
  },

  {
    id: "role-mapping",

    severity: "blocking",

    verificationKey: "roleMappingVerified",

    message:
      "Map actual application roles to project permission profiles without granting implicit permissions.",

    sourcePath: "web/src/constants/roles.js",
  },

  {
    id: "registered-routes",

    severity: "blocking",

    verificationKey: "registeredRouteManifestVerified",

    message:
      "Verify actual registered project routes before enabling navigation.",

    sourcePath: "web/src/routes/AppRoutes.jsx",
  },

  {
    id: "mock-repository",

    severity: "blocking",

    verificationKey: "mockRepositoryVerified",

    message:
      "Implement and verify an isolated project mock repository before enabling project list data.",

    sourcePath: null,
  },

  {
    id: "lifecycle-policy",

    severity: "blocking",

    verificationKey: "lifecyclePolicyApproved",

    message:
      "Reconcile proposed project lifecycle transitions with the approved project schema and business requirements.",

    sourcePath: "web/src/features/projects/constants/projectConstants.js",
  },

  {
    id: "validation-limits",

    severity: "blocking",

    verificationKey: "validationLimitsApproved",

    message:
      "Reconcile proposed UI validation limits with the centralized project schema.",

    sourcePath: "web/src/schemas/project.schema.js",
  },

  {
    id: "theme-contract",

    severity: "warning",

    verificationKey: "themeIntegrationVerified",

    message:
      "Verify the centralized Material UI theme integration and actual theme export contracts.",

    sourcePath: "web/src/theme/index.js",
  },

  {
    id: "workspace-tokens",

    severity: "warning",

    verificationKey: "workspaceTokensVerified",

    message:
      "Verify workspaceTokens.js source path and exported token structure.",

    sourcePath: "web/src/theme/workspaceTokens.js",
  },

  {
    id: "geometry-worker",

    severity: "blocking",

    verificationKey: "geometryWorkerVerified",

    message:
      "Geometry worker implementation and worker protocol require runtime verification.",

    sourcePath: "web/src/workers/geometry.worker.js",
  },

  {
    id: "exact-cad-kernel",

    severity: "blocking",

    verificationKey: "exactCadKernelVerified",

    message:
      "Exact CAD geometry operations are not verified. Preview meshes must not be treated as authoritative geometry.",

    sourcePath: "web/src/cad/kernel/kernelClient.js",
  },

  {
    id: "backend-authorization",

    severity: "blocking",

    verificationKey: "backendAuthorizationVerified",

    message:
      "Backend project ownership and authorization are not implemented in this UI-first phase.",

    sourcePath: null,
  },

  {
    id: "production-build",

    severity: "blocking",

    verificationKey: "productionBuildVerified",

    message:
      "Local application production build and module integration have not been executed.",

    sourcePath: "web/package.json",
  },
]);

export function getProjectConfigIntegrationBlockers() {
  return PROJECT_CONFIG_INTEGRATION_BLOCKERS.filter(
    (blocker) =>
      PROJECT_INTEGRATION_VERIFICATION[blocker.verificationKey] !== true,
  ).map((blocker) => ({
    ...blocker,
  }));
}

/* =========================================================
 * 59. Configuration diagnostics
 * ======================================================= */

export function getProjectConfigDiagnostics(configuration = projectConfig) {
  const validation = validateProjectConfig(configuration);

  const blockers = getProjectConfigIntegrationBlockers();

  const repository = resolveProjectRepository(
    configuration.repository.requestedSource,
    configuration,
  );

  return {
    module: PROJECT_MODULE_NAME,

    version: PROJECT_CONFIG_VERSION,

    constantsVersion: PROJECT_CONSTANTS_VERSION,

    environment: PROJECT_APPLICATION_CONFIG.environment,

    moduleEnabled: configuration.module.enabled,

    configurationValid: validation.valid,

    errors: validation.errors,

    warnings: validation.warnings,

    features: {
      ...configuration.features,
    },

    capabilities: {
      ...configuration.capabilities,
    },

    enabledCapabilities: getEnabledProjectCapabilities(configuration),

    repository,

    mock: {
      enabled: isProjectMockModeEnabled(configuration),

      featureEnabled: configuration.mock.featureEnabled,

      repositoryImplemented: configuration.mock.repositoryImplemented,

      persistentMutations: configuration.mock.allowPersistentMutations,

      backendRequests: configuration.mock.allowBackendRequests,

      productionExport: configuration.mock.allowProductionExport,
    },

    permissions: {
      mappingVerified: configuration.permissions.mappingVerified,

      configuredRoleCount: Object.keys(configuration.permissions.roleMapping)
        .length,

      unknownRolePolicy: configuration.permissions.unknownRolePolicy,

      backendAuthorizationRequired:
        configuration.permissions.requireBackendAuthorization,
    },

    routing: {
      mappingVerified: configuration.routing.mappingVerified,

      registeredPathCount: configuration.routing.registeredPaths.length,

      allowUnregisteredNavigation:
        configuration.routing.allowUnregisteredNavigation,
    },

    workspace: getProjectWorkspaceAvailability(configuration),

    revision: {
      enabled: configuration.revision.enabled,

      approvedRevisionImmutable:
        configuration.revision.approvedRevisionImmutable,

      restoreCreatesNewRevision:
        configuration.revision.restoreCreatesNewRevision,
    },

    theme: {
      centralized: configuration.theme.inheritApplicationTheme,

      workspaceTokens: configuration.theme.useCentralizedWorkspaceTokens,

      verified: configuration.theme.integrationVerified,

      workspaceTokensVerified: configuration.theme.workspaceTokensVerified,
    },

    verification: {
      ...PROJECT_INTEGRATION_VERIFICATION,
    },

    sourceContracts: inspectProjectSourceContracts(),

    constants: getProjectConstantsDiagnostics(),

    blockers,

    blockingIssueCount: blockers.filter(
      (blocker) => blocker.severity === "blocking",
    ).length,

    implementationReady: false,

    backendImplemented: false,

    productionReady: false,

    manufacturingCertified: false,

    additionalDependencies: false,

    automatedTestsDeferred: true,
  };
}

/* =========================================================
 * 60. Configuration initialization
 *
 * No side effects or runtime services are initialized.
 *
 * The default configuration is deeply immutable.
 * ======================================================= */

projectConfig = PROJECT_CONFIG_DEFAULTS;

export const PROJECT_CONFIG = projectConfig;

/* =========================================================
 * 61. Configuration service
 * ======================================================= */

export const projectConfigService = Object.freeze({
  version: PROJECT_CONFIG_VERSION,

  defaults: PROJECT_CONFIG_DEFAULTS,

  configuration: projectConfig,

  create: createProjectConfig,

  validate: validateProjectConfig,

  validateOverrides: validateProjectConfigOverrides,

  clone: cloneProjectConfiguration,

  getSection: getProjectConfigSection,

  isModuleEnabled: isProjectModuleEnabled,

  getFeatureState: getProjectFeatureState,

  getCapabilityState: getProjectCapabilityState,

  isCapabilityEnabled: isProjectCapabilityEnabled,

  getEnabledCapabilities: getEnabledProjectCapabilities,

  createProjectDefaults: createConfiguredProjectDefaults,

  createListDefaults: createConfiguredProjectListDefaults,

  resolveRepository: resolveProjectRepository,

  isMockModeEnabled: isProjectMockModeEnabled,

  isMockRecord: isMockProjectRecord,

  getRecordDataSource: getProjectRecordDataSource,

  validateRoleMapping: validateProjectRoleMapping,

  resolvePermissions: resolveConfiguredProjectPermissions,

  hasPermission: hasConfiguredProjectPermission,

  validateRouteMapping: validateProjectRouteMapping,

  resolveRouteTemplate: resolveProjectRouteTemplate,

  resolveRoute: resolveProjectRoute,

  isRouteAvailable: isProjectRouteAvailable,

  interpolateRoute: interpolateProjectRoute,

  getWorkspaceAvailability: getProjectWorkspaceAvailability,

  evaluateAction: evaluateProjectActionAvailability,

  getActions: getConfiguredProjectActions,

  getEnabledActions: getEnabledConfiguredProjectActions,

  evaluateTransition: evaluateProjectTransitionAvailability,

  inspectSourceContracts: inspectProjectSourceContracts,

  getContractCandidate: getVerifiedProjectContractCandidate,

  getIntegrationBlockers: getProjectConfigIntegrationBlockers,

  getDiagnostics: getProjectConfigDiagnostics,
});

/* =========================================================
 * 62. Default export
 * ======================================================= */

export default projectConfig;

/* =========================================================
 * 63. Implementation decisions and limitations
 *
 * 1. Existing projectConstants.js exports are reused
 *    from the delivered Step 3.1.1 source.
 *
 * 2. No existing Phase 1, Phase 2 or Phase 3 files
 *    are modified.
 *
 * 3. Existing appConfig.js remains the feature flag
 *    authority.
 *
 * 4. All unimplemented capabilities remain disabled.
 *
 * 5. Safe overrides are limited to presentation
 *    preferences and capability restrictions.
 *
 * 6. Actual role identifiers and permission mappings
 *    remain unverified. All permissions are denied
 *    until the verified mapping is implemented.
 *
 * 7. Actual project route mappings remain empty.
 *    No existing or unregistered route is enabled
 *    by this configuration module.
 *
 * 8. Mock records must carry both the mock identity
 *    marker and explicit dataSource field.
 *    Future mock fixtures must follow this convention.
 *
 * 9. Mock repository selection remains unavailable
 *    until the repository is implemented and verified.
 *
 * 10. Mock data is initially read-only. Enabling
 *     isolated in-memory demonstration mutations
 *     requires a deliberate future implementation.
 *
 * 11. Approved and submitted revision protection
 *     cannot be changed through safe overrides.
 *
 * 12. Permission and action helpers evaluate UI
 *     availability only. They are not authorization
 *     or manufacturing validation boundaries.
 *
 * 13. Theme and workspace token paths are declarative
 *     references. No unverified named theme exports
 *     are imported.
 *
 * 14. The iconRegistry.jsx path must be checked
 *     against the actual local project structure.
 *
 * 15. Configuration validation checks internal
 *     consistency. It does not prove compatibility
 *     with arbitrary external configuration objects.
 *     Use createProjectConfig() for supported overrides.
 *
 * 16. Existing schema compatibility, role mapping,
 *     route registration, CAD kernel integration,
 *     recovery and runtime behavior remain unverified.
 *
 * 17. Future implementation steps must deliberately
 *     update capability and verification declarations
 *     after actual integration checks.
 *
 * 18. No API calls, repository initialization,
 *     storage mutations, worker initialization,
 *     provider creation or kernel initialization.
 *
 * 19. No backend implementation.
 *
 * 20. No additional npm dependencies.
 *
 * 21. All test and spec files remain deferred.
 *
 * 22. Local syntax, lint, import, isolated build and
 *     production build commands have not been executed.
 * ======================================================= */

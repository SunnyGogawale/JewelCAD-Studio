/**
 * JewelCAD Studio
 * Phase 3 — Step 3.1.6
 *
 * Centralized Project Permission Utilities
 *
 * Frontend permission evaluation only.
 *
 * IMPORTANT:
 * - Frontend permissions are not backend authorization.
 * - Missing, malformed or unverified policies deny access.
 * - Approved revision protection cannot be overridden.
 * - No repository writes are performed.
 * - No role receives implicit administrator privileges.
 *
 * Integration blockers:
 * - Step 3.1.3 remains deferred.
 * - Exact existing source signatures remain unverified.
 * - PROJECT_MODULE_PERMISSION_CONFIG role mapping
 *   remains unverified.
 * - Explicit adapters are required before enabling actions.
 */

import appConfig from "../../../config/appConfig.js";

import * as applicationRoles from "../../../constants/roles.js";

import * as applicationRoutes from "../../../constants/routes.js";

import * as projectConstants from "../constants/projectConstants.js";

import * as projectConfiguration from "../config/projectConfig.js";

import * as projectValidation from "./projectValidation.js";

import {
  cloneProjectData,
  normalizeProjectIdentifier,
  normalizeProjectText,
  areProjectIdentifiersEqual,
} from "./projectUtils.js";

/* =========================================================
 * 1. Version
 * ======================================================= */

export const PROJECT_PERMISSIONS_VERSION = "1.0.0";

/* =========================================================
 * 2. Permission decision states
 * ======================================================= */

export const PROJECT_PERMISSION_STATES = Object.freeze({
  ALLOWED: "allowed",

  DENIED: "denied",

  UNAVAILABLE: "unavailable",
});

/* =========================================================
 * 3. Permission denial codes
 * ======================================================= */

export const PROJECT_PERMISSION_CODES = Object.freeze({
  ALLOWED: "PROJECT_PERMISSION_ALLOWED",

  INVALID_INPUT: "PROJECT_PERMISSION_INVALID_INPUT",

  INVALID_ACTION: "PROJECT_PERMISSION_INVALID_ACTION",

  INVALID_IDENTITY: "PROJECT_PERMISSION_INVALID_IDENTITY",

  AUTHENTICATION_REQUIRED: "PROJECT_PERMISSION_AUTHENTICATION_REQUIRED",

  IDENTITY_UNVERIFIED: "PROJECT_PERMISSION_IDENTITY_UNVERIFIED",

  ROLE_UNVERIFIED: "PROJECT_PERMISSION_ROLE_UNVERIFIED",

  ROLE_MAPPING_UNAVAILABLE: "PROJECT_PERMISSION_ROLE_MAPPING_UNAVAILABLE",

  PERMISSION_DENIED: "PROJECT_PERMISSION_DENIED",

  OWNERSHIP_REQUIRED: "PROJECT_PERMISSION_OWNERSHIP_REQUIRED",

  PROJECT_ACCESS_DENIED: "PROJECT_PERMISSION_PROJECT_ACCESS_DENIED",

  PROJECT_ACCESS_UNVERIFIED: "PROJECT_PERMISSION_PROJECT_ACCESS_UNVERIFIED",

  PROJECT_REQUIRED: "PROJECT_PERMISSION_PROJECT_REQUIRED",

  FEATURE_DISABLED: "PROJECT_PERMISSION_FEATURE_DISABLED",

  CAPABILITY_UNAVAILABLE: "PROJECT_PERMISSION_CAPABILITY_UNAVAILABLE",

  ROUTE_UNAVAILABLE: "PROJECT_PERMISSION_ROUTE_UNAVAILABLE",

  REPOSITORY_UNAVAILABLE: "PROJECT_PERMISSION_REPOSITORY_UNAVAILABLE",

  SOURCE_UNVERIFIED: "PROJECT_PERMISSION_SOURCE_UNVERIFIED",

  SOURCE_CONFLICT: "PROJECT_PERMISSION_SOURCE_CONFLICT",

  READ_ONLY_REPOSITORY: "PROJECT_PERMISSION_READ_ONLY_REPOSITORY",

  INVALID_LIFECYCLE_TRANSITION:
    "PROJECT_PERMISSION_INVALID_LIFECYCLE_TRANSITION",

  LIFECYCLE_POLICY_UNAVAILABLE:
    "PROJECT_PERMISSION_LIFECYCLE_POLICY_UNAVAILABLE",

  APPROVED_REVISION_IMMUTABLE: "PROJECT_PERMISSION_APPROVED_REVISION_IMMUTABLE",

  REVISION_UNVERIFIED: "PROJECT_PERMISSION_REVISION_UNVERIFIED",

  REVISION_CONFLICT: "PROJECT_PERMISSION_REVISION_CONFLICT",

  WORKSPACE_UNAVAILABLE: "PROJECT_PERMISSION_WORKSPACE_UNAVAILABLE",

  GEOMETRY_UNVERIFIED: "PROJECT_PERMISSION_GEOMETRY_UNVERIFIED",

  MANUFACTURING_UNVERIFIED: "PROJECT_PERMISSION_MANUFACTURING_UNVERIFIED",

  SCHEMA_UNAVAILABLE: "PROJECT_PERMISSION_SCHEMA_UNAVAILABLE",

  POLICY_UNAVAILABLE: "PROJECT_PERMISSION_POLICY_UNAVAILABLE",

  CONTRACT_UNAVAILABLE: "PROJECT_PERMISSION_CONTRACT_UNAVAILABLE",

  POLICY_EVALUATION_FAILED: "PROJECT_PERMISSION_POLICY_EVALUATION_FAILED",

  ACTION_HANDLER_UNAVAILABLE: "PROJECT_PERMISSION_ACTION_HANDLER_UNAVAILABLE",

  BACKEND_AUTHORIZATION_REQUIRED:
    "PROJECT_PERMISSION_BACKEND_AUTHORIZATION_REQUIRED",
});

/* =========================================================
 * 4. UI permission defaults
 *
 * These are presentation defaults, not business rules.
 * ======================================================= */

export const PROJECT_PERMISSION_DEFAULTS = Object.freeze({
  denyByDefault: true,

  hideUnauthorizedActions: true,

  showUnavailableActions: true,

  allowImplicitAdminAccess: false,

  allowAnonymousAccess: false,

  allowUnverifiedIdentity: false,

  allowUnverifiedRoleMapping: false,

  allowApprovedRevisionMutation: false,

  allowMixedRepositorySources: false,

  allowUnverifiedManufacturing: false,

  requireBackendAuthorization: true,

  maximumActions: 200,

  maximumRoles: 50,

  maximumPermissions: 500,
});

/* =========================================================
 * 5. Denial messages
 * ======================================================= */

const CODES = PROJECT_PERMISSION_CODES;

const STATES = PROJECT_PERMISSION_STATES;

export const PROJECT_PERMISSION_MESSAGES = Object.freeze({
  [CODES.ALLOWED]: "This action is available.",

  [CODES.INVALID_INPUT]: "Invalid project permission request.",

  [CODES.INVALID_ACTION]: "This project action is not recognized.",

  [CODES.INVALID_IDENTITY]: "A valid user identity is required.",

  [CODES.AUTHENTICATION_REQUIRED]: "Sign in to continue.",

  [CODES.IDENTITY_UNVERIFIED]: "Your identity could not be verified.",

  [CODES.ROLE_UNVERIFIED]: "Your project role could not be verified.",

  [CODES.ROLE_MAPPING_UNAVAILABLE]:
    "Project role permissions are not configured.",

  [CODES.PERMISSION_DENIED]:
    "You do not have permission to perform this action.",

  [CODES.OWNERSHIP_REQUIRED]:
    "This action requires verified project ownership.",

  [CODES.PROJECT_ACCESS_DENIED]: "You do not have access to this project.",

  [CODES.PROJECT_ACCESS_UNVERIFIED]: "Project access could not be verified.",

  [CODES.PROJECT_REQUIRED]: "Select a valid project to continue.",

  [CODES.FEATURE_DISABLED]: "This feature is currently disabled.",

  [CODES.CAPABILITY_UNAVAILABLE]:
    "This functionality is not currently available.",

  [CODES.ROUTE_UNAVAILABLE]: "The requested project page is not available.",

  [CODES.REPOSITORY_UNAVAILABLE]: "The project repository is unavailable.",

  [CODES.SOURCE_UNVERIFIED]: "The project data source could not be verified.",

  [CODES.SOURCE_CONFLICT]:
    "This action cannot mix different project data sources.",

  [CODES.READ_ONLY_REPOSITORY]: "The selected repository is read-only.",

  [CODES.INVALID_LIFECYCLE_TRANSITION]:
    "This project status transition is not permitted.",

  [CODES.LIFECYCLE_POLICY_UNAVAILABLE]:
    "Project lifecycle policies are unavailable.",

  [CODES.APPROVED_REVISION_IMMUTABLE]:
    "Approved project revisions cannot be modified.",

  [CODES.REVISION_UNVERIFIED]:
    "Project revision information could not be verified.",

  [CODES.REVISION_CONFLICT]:
    "The project revision has changed. Refresh and try again.",

  [CODES.WORKSPACE_UNAVAILABLE]: "The CAD workspace is currently unavailable.",

  [CODES.GEOMETRY_UNVERIFIED]:
    "CAD geometry must be verified before continuing.",

  [CODES.MANUFACTURING_UNVERIFIED]:
    "Manufacturing requirements have not been verified.",

  [CODES.SCHEMA_UNAVAILABLE]: "Project validation is not currently available.",

  [CODES.POLICY_UNAVAILABLE]:
    "The required project permission policy is unavailable.",

  [CODES.CONTRACT_UNAVAILABLE]:
    "A required project integration is unavailable.",

  [CODES.POLICY_EVALUATION_FAILED]:
    "Project permissions could not be evaluated safely.",

  [CODES.ACTION_HANDLER_UNAVAILABLE]: "This action has not been implemented.",

  [CODES.BACKEND_AUTHORIZATION_REQUIRED]:
    "Server authorization is required before completing this action.",
});

/* =========================================================
 * 6. Internal helpers
 * ======================================================= */

const BLOCKED_KEYS = new Set(["__proto__", "prototype", "constructor"]);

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

function isSafeKey(value) {
  return isNonEmptyString(value) && !BLOCKED_KEYS.has(value);
}

function hasOwn(object, key) {
  return (
    object !== null &&
    object !== undefined &&
    Object.prototype.hasOwnProperty.call(object, key)
  );
}

function isPromiseLike(value) {
  return (
    value !== null && value !== undefined && typeof value.then === "function"
  );
}

function getOwnValue(object, key) {
  if (object === null || typeof object !== "object" || !isSafeKey(key)) {
    return undefined;
  }

  const descriptor = Object.getOwnPropertyDescriptor(object, key);

  return descriptor && hasOwn(descriptor, "value")
    ? descriptor.value
    : undefined;
}

/* =========================================================
 * 7. Permission error class
 * ======================================================= */

export class ProjectPermissionError extends Error {
  constructor(code = CODES.PERMISSION_DENIED, message) {
    super(
      message ??
        PROJECT_PERMISSION_MESSAGES[code] ??
        PROJECT_PERMISSION_MESSAGES[CODES.PERMISSION_DENIED],
    );

    this.name = "ProjectPermissionError";

    this.code = code;
  }
}

/* =========================================================
 * 8. Permission messages
 * ======================================================= */

export function getProjectPermissionMessage(code) {
  return (
    PROJECT_PERMISSION_MESSAGES[code] ??
    PROJECT_PERMISSION_MESSAGES[CODES.PERMISSION_DENIED]
  );
}

/* =========================================================
 * 9. Permission decision factory
 *
 * An allowed decision means frontend availability only.
 * ======================================================= */

export function createProjectPermissionDecision({
  action = null,

  allowed = false,

  code = CODES.PERMISSION_DENIED,

  checks = [],

  ...options
} = {}) {
  const permitted = allowed === true;
  const unavailableFlag = options.unavailable === true;

  const decisionCode = permitted
    ? CODES.ALLOWED
    : code === CODES.ALLOWED
      ? CODES.PERMISSION_DENIED
      : code;

  return Object.freeze({
    action,

    allowed: permitted,

    denied: !permitted,

    unavailable: !permitted && unavailableFlag === true,

    state: permitted
      ? STATES.ALLOWED
      : unavailableFlag
        ? STATES.UNAVAILABLE
        : STATES.DENIED,

    code: decisionCode,

    message: getProjectPermissionMessage(decisionCode),

    checks: Object.freeze(
      checks.map((check) =>
        Object.freeze({
          ...check,
        }),
      ),
    ),

    frontendOnly: true,

    backendAuthorized: false,

    mutationAuthorized: false,

    repositoryWritePerformed: false,
  });
}

function deny(action, code, checks = []) {
  return createProjectPermissionDecision({
    action,
    code,
    checks,
  });
}

function unavailable(action, code, checks = []) {
  return createProjectPermissionDecision({
    action,
    code,
    checks,
    unavailable: true,
  });
}

function allow(action, checks = []) {
  return createProjectPermissionDecision({
    action,
    checks,
    allowed: true,
  });
}

/* =========================================================
 * 10. Permission decision inspection
 * ======================================================= */

export function isProjectPermissionAllowed(decision) {
  return (
    decision?.allowed === true &&
    decision?.state === STATES.ALLOWED &&
    decision?.code === CODES.ALLOWED &&
    decision?.frontendOnly === true &&
    decision?.backendAuthorized === false
  );
}

export function isProjectPermissionDenied(decision) {
  return !isProjectPermissionAllowed(decision);
}

/* =========================================================
 * 11. Permission assertion
 *
 * Only asserts frontend permission.
 * ======================================================= */

export function assertProjectUiPermission(decision) {
  if (!isProjectPermissionAllowed(decision)) {
    throw new ProjectPermissionError(decision?.code ?? CODES.PERMISSION_DENIED);
  }

  return decision;
}

/* =========================================================
 * 12. Source module integration
 *
 * Namespace imports avoid assuming unavailable
 * named export contracts.
 * ======================================================= */

export function getProjectPermissionSourceModules() {
  return Object.freeze({
    appConfig,

    roles: applicationRoles,

    routes: applicationRoutes,

    constants: projectConstants,

    configuration: projectConfiguration,

    validation: projectValidation,
  });
}

/* =========================================================
 * 13. Known centralized permission configuration
 *
 * The role mapping was previously delivered with
 * mappingVerified: false.
 *
 * Missing verification must not enable permissions.
 * ======================================================= */

export function getCentralizedProjectPermissionConfig() {
  const configuration = projectConfiguration.PROJECT_MODULE_PERMISSION_CONFIG;

  return isPlainObject(configuration) ? configuration : null;
}

export function inspectProjectRoleMapping() {
  const configuration = getCentralizedProjectPermissionConfig();

  const mapping = configuration?.roleMapping;

  const mappingAvailable =
    isPlainObject(mapping) && Object.keys(mapping).length > 0;

  return Object.freeze({
    configurationAvailable: configuration !== null,

    mappingAvailable,

    mappingVerified:
      mappingAvailable && configuration?.mappingVerified === true,

    roleCount: mappingAvailable ? Object.keys(mapping).length : 0,

    sourceContractVerified: false,
  });
}

/* =========================================================
 * 14. Application feature flags
 *
 * Only explicit true enables a feature.
 * Missing flags remain disabled.
 * ======================================================= */

export function isProjectApplicationFeatureEnabled(feature) {
  if (!isSafeKey(feature)) {
    return false;
  }

  return getOwnValue(appConfig?.features, feature) === true;
}

export function evaluateProjectFeatureFlags(features) {
  if (!Array.isArray(features) || !features.every(isSafeKey)) {
    return Object.freeze({
      allowed: false,

      code: CODES.INVALID_INPUT,

      disabledFeatures: Object.freeze([]),
    });
  }

  const disabledFeatures = [...new Set(features)].filter(
    (feature) => !isProjectApplicationFeatureEnabled(feature),
  );

  return Object.freeze({
    allowed: disabledFeatures.length === 0,

    code:
      disabledFeatures.length === 0 ? CODES.ALLOWED : CODES.FEATURE_DISABLED,

    disabledFeatures: Object.freeze(disabledFeatures),
  });
}

/* =========================================================
 * 15. Permission identifier normalization
 *
 * Role and permission identifiers remain case-sensitive.
 * No role names are invented or translated.
 * ======================================================= */

export function normalizeProjectPermissionIdentifier(value) {
  const normalized = normalizeProjectIdentifier(value);

  if (
    normalized === null ||
    normalized === "*" ||
    BLOCKED_KEYS.has(normalized)
  ) {
    return null;
  }

  return normalized;
}

function normalizeIdentifierList(values, maximumItems) {
  if (!Array.isArray(values) || values.length > maximumItems) {
    return null;
  }

  const normalized = values.map(normalizeProjectPermissionIdentifier);

  if (normalized.some((value) => value === null)) {
    return null;
  }

  return [...new Set(normalized)];
}

/* =========================================================
 * 16. Role normalization
 * ======================================================= */

export function normalizeProjectRoles(roles) {
  return normalizeIdentifierList(
    roles,

    PROJECT_PERMISSION_DEFAULTS.maximumRoles,
  );
}

/* =========================================================
 * 17. Permission normalization
 * ======================================================= */

export function normalizeProjectPermissions(permissions) {
  return normalizeIdentifierList(
    permissions,

    PROJECT_PERMISSION_DEFAULTS.maximumPermissions,
  );
}

/* =========================================================
 * 18. Explicit integration adapter contract
 *
 * These are new permission-layer adapter contracts.
 *
 * They do not claim to match existing projectConfig.js,
 * projectValidation.js or roles.js function signatures.
 *
 * Each adapter must delegate to the actual centralized
 * source after its contract has been verified.
 * ======================================================= */

export const PROJECT_PERMISSION_ADAPTER_KEYS = Object.freeze([
  "verifyIdentity",

  "resolveIdentity",

  "verifyRoles",

  "resolveActionPolicy",

  "verifyRoleMapping",

  "evaluatePermission",

  "evaluateOwnership",

  "evaluateProjectAccess",

  "evaluateActionAvailability",

  "evaluateCapability",

  "evaluateRepository",

  "evaluateDataIsolation",

  "evaluateRevision",

  "evaluateLifecycleTransition",

  "evaluateRoute",

  "evaluateWorkspace",

  "evaluateGeometry",

  "evaluateManufacturing",

  "evaluateSchemaAvailability",
]);

export function createProjectPermissionAdapters(adapters = {}) {
  if (!isPlainObject(adapters)) {
    throw new ProjectPermissionError(CODES.INVALID_INPUT);
  }

  const normalized = Object.create(null);

  for (const [name, handler] of Object.entries(adapters)) {
    if (
      !PROJECT_PERMISSION_ADAPTER_KEYS.includes(name) ||
      typeof handler !== "function"
    ) {
      throw new ProjectPermissionError(
        CODES.CONTRACT_UNAVAILABLE,

        `Invalid permission adapter: ${name}.`,
      );
    }

    normalized[name] = handler;
  }

  return Object.freeze(normalized);
}

export const EMPTY_PROJECT_PERMISSION_ADAPTERS =
  createProjectPermissionAdapters();

/* =========================================================
 * 19. Adapter execution
 *
 * Only synchronous adapters are accepted by the
 * frontend permission evaluator.
 *
 * Promise results, missing handlers and exceptions
 * cannot grant permission.
 * ======================================================= */

function executeAdapter(adapters, name, context) {
  const handler = getOwnValue(adapters, name);

  if (typeof handler !== "function") {
    return {
      success: false,

      unavailable: true,

      code: CODES.CONTRACT_UNAVAILABLE,

      value: null,
    };
  }

  try {
    const value = handler(context);

    if (isPromiseLike(value)) {
      Promise.resolve(value).catch(() => {});

      return {
        success: false,

        unavailable: true,

        code: CODES.CONTRACT_UNAVAILABLE,

        value: null,
      };
    }

    return {
      success: true,

      unavailable: false,

      code: CODES.ALLOWED,

      value,
    };
  } catch {
    return {
      success: false,

      unavailable: true,

      code: CODES.POLICY_EVALUATION_FAILED,

      value: null,
    };
  }
}

/* =========================================================
 * 20. Adapter decision validation
 *
 * Adapter responses must use this explicit contract:
 *
 * {
 *   verified: true,
 *   allowed: true | false
 * }
 *
 * Truthy values alone are insufficient.
 * ======================================================= */

export function isVerifiedProjectAdapterDecision(value) {
  return (
    isPlainObject(value) &&
    value.verified === true &&
    typeof value.allowed === "boolean"
  );
}

function evaluateAdapterCheck(
  adapters,
  name,
  context,
  {
    deniedCode = CODES.PERMISSION_DENIED,

    unavailableCode = CODES.CONTRACT_UNAVAILABLE,
  } = {},
) {
  const result = executeAdapter(adapters, name, context);

  if (!result.success) {
    return {
      name,

      passed: false,

      unavailable: true,

      code:
        result.code === CODES.POLICY_EVALUATION_FAILED
          ? result.code
          : unavailableCode,
    };
  }

  if (!isVerifiedProjectAdapterDecision(result.value)) {
    return {
      name,

      passed: false,

      unavailable: true,

      code: unavailableCode,
    };
  }

  return {
    name,

    passed: result.value.allowed === true,

    unavailable: false,

    code: result.value.allowed === true ? CODES.ALLOWED : deniedCode,
  };
}

/* =========================================================
 * 21. Identity resolution
 *
 * The identity adapter must derive identity from
 * the application's trusted authentication state.
 *
 * Form values or project records must not establish
 * authenticated identity.
 * ======================================================= */

export function resolveProjectPermissionIdentity(
  identity,
  { adapters = EMPTY_PROJECT_PERMISSION_ADAPTERS } = {},
) {
  if (identity === null || identity === undefined) {
    return {
      success: false,

      code: CODES.AUTHENTICATION_REQUIRED,

      identity: null,
    };
  }

  const verified = evaluateAdapterCheck(
    adapters,

    "verifyIdentity",

    {
      identity,
    },

    {
      deniedCode: CODES.IDENTITY_UNVERIFIED,

      unavailableCode: CODES.IDENTITY_UNVERIFIED,
    },
  );

  if (!verified.passed) {
    return {
      success: false,

      code: verified.code,

      identity: null,
    };
  }

  const resolved = executeAdapter(
    adapters,

    "resolveIdentity",

    {
      identity,
    },
  );

  if (
    !resolved.success ||
    !isPlainObject(resolved.value) ||
    resolved.value.verified !== true ||
    resolved.value.authenticated !== true
  ) {
    return {
      success: false,

      code: CODES.IDENTITY_UNVERIFIED,

      identity: null,
    };
  }

  const userId = normalizeProjectIdentifier(resolved.value.userId);

  const roles = normalizeProjectRoles(resolved.value.roles);

  if (userId === null || roles === null || roles.length === 0) {
    return {
      success: false,

      code: CODES.INVALID_IDENTITY,

      identity: null,
    };
  }

  const normalizedIdentity = Object.freeze({
    userId,

    roles: Object.freeze(roles),

    authenticated: true,

    verified: true,
  });

  const roleCheck = evaluateAdapterCheck(
    adapters,

    "verifyRoles",

    {
      identity: normalizedIdentity,

      roles,

      roleModule: applicationRoles,
    },

    {
      deniedCode: CODES.ROLE_UNVERIFIED,

      unavailableCode: CODES.ROLE_UNVERIFIED,
    },
  );

  if (!roleCheck.passed) {
    return {
      success: false,

      code: roleCheck.code,

      identity: null,
    };
  }

  return {
    success: true,

    code: CODES.ALLOWED,

    identity: normalizedIdentity,
  };
}

/* =========================================================
 * 22. Role mapping evaluation
 *
 * Centralized configuration must explicitly verify
 * the mapping before any permission is granted.
 * ======================================================= */

export function evaluateProjectRoleMapping(
  identity,
  { adapters = EMPTY_PROJECT_PERMISSION_ADAPTERS } = {},
) {
  const mapping = inspectProjectRoleMapping();

  if (!mapping.mappingAvailable || !mapping.mappingVerified) {
    return unavailable(
      null,

      CODES.ROLE_MAPPING_UNAVAILABLE,
    );
  }

  const check = evaluateAdapterCheck(
    adapters,

    "verifyRoleMapping",

    {
      identity,

      configuration: getCentralizedProjectPermissionConfig(),

      roleModule: applicationRoles,
    },

    {
      deniedCode: CODES.ROLE_MAPPING_UNAVAILABLE,

      unavailableCode: CODES.ROLE_MAPPING_UNAVAILABLE,
    },
  );

  return check.passed
    ? allow(null, [check])
    : unavailable(
        null,

        check.code,

        [check],
      );
}

/* =========================================================
 * 23. Action registry
 *
 * Reuses the centralized PROJECT_ACTIONS registry.
 * No duplicate action identifiers are defined.
 * ======================================================= */

export function getProjectActionRegistry() {
  const registry = projectConstants.PROJECT_ACTIONS;

  if (!isPlainObject(registry)) {
    return null;
  }

  return registry;
}

export function getRegisteredProjectActions() {
  const registry = getProjectActionRegistry();

  if (!registry) {
    return [];
  }

  return [
    ...new Set(
      Object.values(registry).filter(
        (value) => normalizeProjectPermissionIdentifier(value) !== null,
      ),
    ),
  ];
}

export function isRegisteredProjectAction(action) {
  return (
    normalizeProjectPermissionIdentifier(action) !== null &&
    getRegisteredProjectActions().includes(action)
  );
}

export function resolveRegisteredProjectAction(key) {
  if (!isSafeKey(key)) {
    return null;
  }

  const action = getOwnValue(
    getProjectActionRegistry(),

    key,
  );

  return isRegisteredProjectAction(action) ? action : null;
}

/* =========================================================
 * 24. Action policy adapter contract
 *
 * A verified policy must explicitly classify:
 *
 * - Project requirement.
 * - Repository write requirement.
 * - Existing revision mutation.
 * - Ownership requirement.
 * - Lifecycle transition requirement.
 * - Route requirement.
 * - Workspace requirement.
 * - Geometry requirement.
 * - Manufacturing requirement.
 * - Schema requirement.
 *
 * These fields are adapter-level metadata, not
 * replacements for centralized business policies.
 * ======================================================= */

const REQUIRED_POLICY_BOOLEAN_FIELDS = Object.freeze([
  "requiresProject",

  "requiresWrite",

  "mutatesExistingRevision",

  "requiresOwnership",

  "requiresTransition",

  "requiresRoute",

  "requiresWorkspace",

  "requiresGeometry",

  "requiresManufacturing",

  "requiresSchema",
]);

export function normalizeProjectActionPolicy(policy) {
  if (
    !isPlainObject(policy) ||
    policy.verified !== true ||
    !isRegisteredProjectAction(policy.action)
  ) {
    return null;
  }

  const validBooleans = REQUIRED_POLICY_BOOLEAN_FIELDS.every(
    (field) => hasOwn(policy, field) && typeof policy[field] === "boolean",
  );

  if (!validBooleans) {
    return null;
  }

  const permissions = normalizeProjectPermissions(policy.permissions);

  if (
    permissions === null ||
    permissions.length === 0 ||
    !["all", "any"].includes(policy.permissionMode) ||
    !Array.isArray(policy.features) ||
    !policy.features.every(isSafeKey) ||
    !Array.isArray(policy.capabilities) ||
    !policy.capabilities.every(isSafeKey)
  ) {
    return null;
  }

  /*
   * A revision mutation must be a repository write
   * against an existing project.
   */

  if (
    policy.mutatesExistingRevision &&
    (!policy.requiresProject || !policy.requiresWrite)
  ) {
    return null;
  }

  if (
    policy.requiresTransition &&
    (!policy.requiresProject || !policy.requiresWrite)
  ) {
    return null;
  }

  if (policy.requiresOwnership && !policy.requiresProject) {
    return null;
  }

  if (policy.requiresManufacturing && !policy.requiresGeometry) {
    return null;
  }

  if (policy.requiresWrite && !policy.requiresSchema) {
    return null;
  }

  if (policy.requiresRoute && !isNonEmptyString(policy.route)) {
    return null;
  }

  const normalized = {
    verified: true,

    action: policy.action,

    permissions: Object.freeze(permissions),

    permissionMode: policy.permissionMode,

    features: Object.freeze([...new Set(policy.features)]),

    capabilities: Object.freeze([...new Set(policy.capabilities)]),

    route: policy.requiresRoute ? policy.route : null,
  };

  for (const field of REQUIRED_POLICY_BOOLEAN_FIELDS) {
    normalized[field] = policy[field];
  }

  return Object.freeze(normalized);
}

/* =========================================================
 * 25. Resolve centralized action policy
 * ======================================================= */

export function resolveProjectActionPolicy(
  action,
  { adapters = EMPTY_PROJECT_PERMISSION_ADAPTERS } = {},
) {
  if (!isRegisteredProjectAction(action)) {
    return {
      success: false,

      code: CODES.INVALID_ACTION,

      policy: null,
    };
  }

  const result = executeAdapter(
    adapters,

    "resolveActionPolicy",

    {
      action,

      constants: projectConstants,

      configuration: projectConfiguration,
    },
  );

  if (!result.success) {
    return {
      success: false,

      code: CODES.POLICY_UNAVAILABLE,

      policy: null,
    };
  }

  const policy = normalizeProjectActionPolicy(result.value);

  if (policy === null || policy.action !== action) {
    return {
      success: false,

      code: CODES.POLICY_UNAVAILABLE,

      policy: null,
    };
  }

  return {
    success: true,

    code: CODES.ALLOWED,

    policy,
  };
}

/* =========================================================
 * 26. Evaluate individual permission
 *
 * Does not trust permissions stored directly in
 * a project record or UI form.
 * ======================================================= */

function evaluateResolvedPermission(permission, identity, adapters) {
  const normalized = normalizeProjectPermissionIdentifier(permission);

  if (normalized === null) {
    return deny(
      null,

      CODES.PERMISSION_DENIED,
    );
  }

  const check = evaluateAdapterCheck(
    adapters,

    "evaluatePermission",

    {
      permission: normalized,

      identity,

      configuration: projectConfiguration,

      validation: projectValidation,
    },

    {
      deniedCode: CODES.PERMISSION_DENIED,

      unavailableCode: CODES.ROLE_MAPPING_UNAVAILABLE,
    },
  );

  if (check.passed) {
    return allow(null, [check]);
  }

  return check.unavailable
    ? unavailable(
        null,

        check.code,

        [check],
      )
    : deny(
        null,

        check.code,

        [check],
      );
}

export function evaluateProjectPermission(
  permission,
  {
    identity,

    adapters = EMPTY_PROJECT_PERMISSION_ADAPTERS,
  } = {},
) {
  const resolved = resolveProjectPermissionIdentity(
    identity,

    {
      adapters,
    },
  );

  if (!resolved.success) {
    return deny(
      null,

      resolved.code,
    );
  }

  const mapping = evaluateProjectRoleMapping(
    resolved.identity,

    {
      adapters,
    },
  );

  if (!mapping.allowed) {
    return mapping;
  }

  return evaluateResolvedPermission(
    permission,

    resolved.identity,

    adapters,
  );
}

/* =========================================================
 * 27. Multiple permission evaluation
 *
 * Empty permission arrays never grant access.
 *
 * Any unavailable permission evaluation fails closed,
 * including when permissionMode is "any".
 * ======================================================= */

function evaluateResolvedPermissionSet(
  permissions,
  {
    mode,

    identity,

    adapters,
  },
) {
  const normalized = normalizeProjectPermissions(permissions);

  if (
    normalized === null ||
    normalized.length === 0 ||
    !["all", "any"].includes(mode)
  ) {
    return deny(
      null,

      CODES.PERMISSION_DENIED,
    );
  }

  const decisions = normalized.map((permission) =>
    evaluateResolvedPermission(
      permission,

      identity,

      adapters,
    ),
  );

  const checks = decisions.flatMap((decision) => decision.checks);

  const unavailableDecision = decisions.find(
    (decision) => decision.unavailable,
  );

  if (unavailableDecision) {
    return unavailable(
      null,

      unavailableDecision.code,

      checks,
    );
  }

  const allowed =
    mode === "all"
      ? decisions.every(isProjectPermissionAllowed)
      : decisions.some(isProjectPermissionAllowed);

  return allowed
    ? allow(null, checks)
    : deny(
        null,

        CODES.PERMISSION_DENIED,

        checks,
      );
}

export function evaluateProjectPermissionSet(
  permissions,
  {
    mode = "all",

    identity,

    adapters = EMPTY_PROJECT_PERMISSION_ADAPTERS,
  } = {},
) {
  const resolved = resolveProjectPermissionIdentity(
    identity,

    {
      adapters,
    },
  );

  if (!resolved.success) {
    return deny(
      null,

      resolved.code,
    );
  }

  const mapping = evaluateProjectRoleMapping(
    resolved.identity,

    {
      adapters,
    },
  );

  if (!mapping.allowed) {
    return mapping;
  }

  return evaluateResolvedPermissionSet(
    permissions,

    {
      mode,

      identity: resolved.identity,

      adapters,
    },
  );
}

/* =========================================================
 * 28. Boolean permission helpers
 * ======================================================= */

export function hasProjectPermission(permission, options = {}) {
  return isProjectPermissionAllowed(
    evaluateProjectPermission(
      permission,

      options,
    ),
  );
}

export function hasAllProjectPermissions(permissions, options = {}) {
  return isProjectPermissionAllowed(
    evaluateProjectPermissionSet(
      permissions,

      {
        ...options,

        mode: "all",
      },
    ),
  );
}

export function hasAnyProjectPermission(permissions, options = {}) {
  return isProjectPermissionAllowed(
    evaluateProjectPermissionSet(
      permissions,

      {
        ...options,

        mode: "any",
      },
    ),
  );
}

/* =========================================================
 * 29. Ownership identifier comparison
 *
 * This is an identifier comparison only.
 * It does not establish verified ownership.
 * ======================================================= */

export function matchesProjectOwnerIdentifier(ownerId, userId) {
  return areProjectIdentifiersEqual(
    ownerId,

    userId,
  );
}

/* =========================================================
 * 30. Verified ownership evaluation
 * ======================================================= */

export function evaluateProjectOwnership(
  project,
  {
    identity,

    adapters = EMPTY_PROJECT_PERMISSION_ADAPTERS,
  } = {},
) {
  if (!isPlainObject(project)) {
    return deny(
      null,

      CODES.PROJECT_REQUIRED,
    );
  }

  const resolved = resolveProjectPermissionIdentity(
    identity,

    {
      adapters,
    },
  );

  if (!resolved.success) {
    return deny(
      null,

      resolved.code,
    );
  }

  const check = evaluateAdapterCheck(
    adapters,

    "evaluateOwnership",

    {
      project,

      identity: resolved.identity,

      validation: projectValidation,
    },

    {
      deniedCode: CODES.OWNERSHIP_REQUIRED,

      unavailableCode: CODES.PROJECT_ACCESS_UNVERIFIED,
    },
  );

  if (check.passed) {
    return allow(null, [check]);
  }

  return check.unavailable
    ? unavailable(
        null,

        check.code,

        [check],
      )
    : deny(
        null,

        check.code,

        [check],
      );
}

/* =========================================================
 * 31. Verified project access
 *
 * Ownership does not automatically grant every
 * project action.
 * ======================================================= */

export function evaluateProjectAccess(
  project,
  {
    identity,

    adapters = EMPTY_PROJECT_PERMISSION_ADAPTERS,
  } = {},
) {
  if (!isPlainObject(project)) {
    return deny(
      null,

      CODES.PROJECT_REQUIRED,
    );
  }

  const resolved = resolveProjectPermissionIdentity(
    identity,

    {
      adapters,
    },
  );

  if (!resolved.success) {
    return deny(
      null,

      resolved.code,
    );
  }

  const check = evaluateAdapterCheck(
    adapters,

    "evaluateProjectAccess",

    {
      project,

      identity: resolved.identity,
    },

    {
      deniedCode: CODES.PROJECT_ACCESS_DENIED,

      unavailableCode: CODES.PROJECT_ACCESS_UNVERIFIED,
    },
  );

  if (check.passed) {
    return allow(null, [check]);
  }

  return check.unavailable
    ? unavailable(
        null,

        check.code,

        [check],
      )
    : deny(
        null,

        check.code,

        [check],
      );
}

/* =========================================================
 * 32. Repository evaluation
 *
 * Required adapter response:
 *
 * {
 *   verified: true,
 *   allowed: true,
 *   source: string,
 *   writable: boolean
 * }
 *
 * Source names are resolved from centralized
 * configuration, not duplicated here.
 * ======================================================= */

function evaluateRepositoryContext(context, adapters) {
  if (!isNonEmptyString(context.repositorySource)) {
    return {
      name: "evaluateRepository",

      passed: false,

      unavailable: true,

      code: CODES.SOURCE_UNVERIFIED,
    };
  }

  const result = executeAdapter(
    adapters,

    "evaluateRepository",

    context,
  );

  const repository = result.value;

  if (
    !result.success ||
    !isVerifiedProjectAdapterDecision(repository) ||
    !isNonEmptyString(repository.source) ||
    typeof repository.writable !== "boolean"
  ) {
    return {
      name: "evaluateRepository",

      passed: false,

      unavailable: true,

      code: CODES.REPOSITORY_UNAVAILABLE,
    };
  }

  if (repository.source !== context.repositorySource) {
    return {
      name: "evaluateRepository",

      passed: false,

      unavailable: false,

      code: CODES.SOURCE_CONFLICT,
    };
  }

  if (!repository.allowed) {
    return {
      name: "evaluateRepository",

      passed: false,

      unavailable: true,

      code: CODES.REPOSITORY_UNAVAILABLE,
    };
  }

  if (context.policy.requiresWrite && repository.writable !== true) {
    return {
      name: "evaluateRepository",

      passed: false,

      unavailable: false,

      code: CODES.READ_ONLY_REPOSITORY,
    };
  }

  return {
    name: "evaluateRepository",

    passed: true,

    unavailable: false,

    code: CODES.ALLOWED,
  };
}

/* =========================================================
 * 33. Data source isolation
 *
 * Required adapter response:
 *
 * {
 *   verified: true,
 *   allowed: true,
 *   source: string
 * }
 *
 * The verified record source must exactly match
 * the selected repository source.
 * ======================================================= */

function evaluateDataIsolationContext(context, adapters) {
  const result = executeAdapter(
    adapters,

    "evaluateDataIsolation",

    context,
  );

  const isolation = result.value;

  if (
    !result.success ||
    !isVerifiedProjectAdapterDecision(isolation) ||
    !isNonEmptyString(isolation.source)
  ) {
    return {
      name: "evaluateDataIsolation",

      passed: false,

      unavailable: true,

      code: CODES.SOURCE_UNVERIFIED,
    };
  }

  const passed =
    isolation.allowed === true && isolation.source === context.repositorySource;

  return {
    name: "evaluateDataIsolation",

    passed,

    unavailable: false,

    code: passed ? CODES.ALLOWED : CODES.SOURCE_CONFLICT,
  };
}

/* =========================================================
 * 34. Approved revision protection
 *
 * Required revision adapter response:
 *
 * {
 *   verified: true,
 *   allowed: true | false,
 *   approved: boolean,
 *   immutable: boolean,
 *   revisionId: string,
 *   conflict: boolean
 * }
 *
 * No administrator override is permitted.
 * ======================================================= */

function evaluateRevisionContext(context, adapters) {
  const result = executeAdapter(
    adapters,

    "evaluateRevision",

    context,
  );

  const revision = result.value;

  if (
    !result.success ||
    !isVerifiedProjectAdapterDecision(revision) ||
    typeof revision.approved !== "boolean" ||
    typeof revision.immutable !== "boolean" ||
    typeof revision.conflict !== "boolean" ||
    normalizeProjectIdentifier(revision.revisionId) === null
  ) {
    return {
      name: "evaluateRevision",

      passed: false,

      unavailable: true,

      code: CODES.REVISION_UNVERIFIED,
    };
  }

  /*
   * Approved revisions must always be immutable.
   * Inconsistent metadata is rejected.
   */

  if (revision.approved && !revision.immutable) {
    return {
      name: "evaluateRevision",

      passed: false,

      unavailable: true,

      code: CODES.REVISION_UNVERIFIED,
    };
  }

  /*
   * Existing project writes require an explicit
   * expected revision for frontend conflict checks.
   *
   * Actual atomic concurrency enforcement belongs
   * to the repository and backend.
   */

  if (
    context.policy.requiresWrite &&
    normalizeProjectIdentifier(context.expectedRevisionId) === null
  ) {
    return {
      name: "evaluateRevision",

      passed: false,

      unavailable: true,

      code: CODES.REVISION_UNVERIFIED,
    };
  }

  if (
    revision.conflict ||
    (context.expectedRevisionId !== null &&
      context.expectedRevisionId !== undefined &&
      !areProjectIdentifiersEqual(
        context.expectedRevisionId,

        revision.revisionId,
      ))
  ) {
    return {
      name: "evaluateRevision",

      passed: false,

      unavailable: false,

      code: CODES.REVISION_CONFLICT,
    };
  }

  if (
    context.policy.mutatesExistingRevision &&
    (revision.approved || revision.immutable)
  ) {
    return {
      name: "evaluateRevision",

      passed: false,

      unavailable: false,

      code: CODES.APPROVED_REVISION_IMMUTABLE,
    };
  }

  return {
    name: "evaluateRevision",

    passed: revision.allowed === true,

    unavailable: false,

    code: revision.allowed === true ? CODES.ALLOWED : CODES.PERMISSION_DENIED,
  };
}

/* =========================================================
 * 35. Public revision protection evaluator
 *
 * Does not grant general project access.
 * ======================================================= */

export function evaluateProjectRevisionProtection(
  project,
  {
    identity,

    action,

    expectedRevisionId = null,

    adapters = EMPTY_PROJECT_PERMISSION_ADAPTERS,
  } = {},
) {
  if (!isPlainObject(project)) {
    return deny(
      action,

      CODES.PROJECT_REQUIRED,
    );
  }

  const resolved = resolveProjectPermissionIdentity(
    identity,

    {
      adapters,
    },
  );

  if (!resolved.success) {
    return deny(
      action,

      resolved.code,
    );
  }

  const policyResult = resolveProjectActionPolicy(
    action,

    {
      adapters,
    },
  );

  if (!policyResult.success) {
    return unavailable(
      action,

      policyResult.code,
    );
  }

  const check = evaluateRevisionContext(
    {
      action,

      project,

      identity: resolved.identity,

      policy: policyResult.policy,

      expectedRevisionId,
    },

    adapters,
  );

  if (check.passed) {
    return allow(action, [check]);
  }

  return check.unavailable
    ? unavailable(
        action,

        check.code,

        [check],
      )
    : deny(
        action,

        check.code,

        [check],
      );
}

/* =========================================================
 * 36. Lifecycle transition evaluation
 *
 * No transition table is duplicated.
 *
 * Delegates to the centralized lifecycle policy
 * through an explicitly verified adapter.
 * ======================================================= */

function evaluateLifecycleContext(context, adapters) {
  if (!isNonEmptyString(context.targetStatus)) {
    return {
      name: "evaluateLifecycleTransition",

      passed: false,

      unavailable: false,

      code: CODES.INVALID_LIFECYCLE_TRANSITION,
    };
  }

  return evaluateAdapterCheck(
    adapters,

    "evaluateLifecycleTransition",

    context,

    {
      deniedCode: CODES.INVALID_LIFECYCLE_TRANSITION,

      unavailableCode: CODES.LIFECYCLE_POLICY_UNAVAILABLE,
    },
  );
}

/* =========================================================
 * 37. Capability evaluation
 *
 * A feature flag alone does not establish
 * implementation readiness.
 * ======================================================= */

function evaluateCapabilityContext(context, adapters) {
  const checks = [];

  for (const capability of context.policy.capabilities) {
    checks.push(
      evaluateAdapterCheck(
        adapters,

        "evaluateCapability",

        {
          ...context,

          capability,
        },

        {
          deniedCode: CODES.CAPABILITY_UNAVAILABLE,

          unavailableCode: CODES.CAPABILITY_UNAVAILABLE,
        },
      ),
    );
  }

  return checks;
}

/* =========================================================
 * 38. Route availability
 *
 * A route constant does not establish that a route
 * is actually registered in AppRoutes.jsx.
 * ======================================================= */

function evaluateRouteContext(context, adapters) {
  return evaluateAdapterCheck(
    adapters,

    "evaluateRoute",

    {
      ...context,

      route: context.policy.route,

      routes: applicationRoutes,
    },

    {
      deniedCode: CODES.ROUTE_UNAVAILABLE,

      unavailableCode: CODES.ROUTE_UNAVAILABLE,
    },
  );
}

/* =========================================================
 * 39. Workspace availability
 * ======================================================= */

function evaluateWorkspaceContext(context, adapters) {
  return evaluateAdapterCheck(
    adapters,

    "evaluateWorkspace",

    context,

    {
      deniedCode: CODES.WORKSPACE_UNAVAILABLE,

      unavailableCode: CODES.WORKSPACE_UNAVAILABLE,
    },
  );
}

/* =========================================================
 * 40. Geometry availability
 *
 * Geometry preview availability is not equivalent
 * to exact CAD geometry validation.
 * ======================================================= */

function evaluateGeometryContext(context, adapters) {
  return evaluateAdapterCheck(
    adapters,

    "evaluateGeometry",

    context,

    {
      deniedCode: CODES.GEOMETRY_UNVERIFIED,

      unavailableCode: CODES.GEOMETRY_UNVERIFIED,
    },
  );
}

/* =========================================================
 * 41. Manufacturing availability
 *
 * UI permission must not imply manufacturing
 * certification or production readiness.
 * ======================================================= */

function evaluateManufacturingContext(context, adapters) {
  return evaluateAdapterCheck(
    adapters,

    "evaluateManufacturing",

    context,

    {
      deniedCode: CODES.MANUFACTURING_UNVERIFIED,

      unavailableCode: CODES.MANUFACTURING_UNVERIFIED,
    },
  );
}

/* =========================================================
 * 42. Schema availability
 *
 * Step 3.1.3 remains deferred.
 *
 * Repository writes remain unavailable unless
 * a verified schema adapter confirms availability.
 * ======================================================= */

function evaluateSchemaContext(context, adapters) {
  return evaluateAdapterCheck(
    adapters,

    "evaluateSchemaAvailability",

    context,

    {
      deniedCode: CODES.SCHEMA_UNAVAILABLE,

      unavailableCode: CODES.SCHEMA_UNAVAILABLE,
    },
  );
}

/* =========================================================
 * 43. Permission context normalization
 *
 * Caller-provided "verified" flags are not accepted
 * as evidence of access or ownership.
 * ======================================================= */

export function createProjectPermissionContext({
  action,

  project = null,

  identity = null,

  repositorySource = null,

  targetStatus = null,

  expectedRevisionId = null,

  payload = null,
} = {}) {
  return {
    action,

    project,

    identity,

    repositorySource,

    targetStatus,

    expectedRevisionId,

    payload,
  };
}

/* =========================================================
 * 44. Main action permission evaluator
 *
 * Evaluation sequence:
 *
 * 01. Registered action.
 * 02. Verified action policy.
 * 03. Verified identity and roles.
 * 04. Verified centralized role mapping.
 * 05. Required permissions.
 * 06. Feature flags.
 * 07. Implementation capabilities.
 * 08. Project access.
 * 09. Ownership, when required.
 * 10. Repository availability.
 * 11. Data source isolation.
 * 12. Revision protection.
 * 13. Lifecycle transition.
 * 14. Schema availability.
 * 15. Registered route.
 * 16. CAD workspace availability.
 * 17. Geometry validation.
 * 18. Manufacturing validation.
 * 19. Centralized action availability.
 *
 * Every required check must pass.
 * ======================================================= */

export function evaluateProjectActionPermission(
  input,
  { adapters = EMPTY_PROJECT_PERMISSION_ADAPTERS } = {},
) {
  if (!isPlainObject(input)) {
    return deny(
      null,

      CODES.INVALID_INPUT,
    );
  }

  const context = createProjectPermissionContext(input);

  const { action } = context;

  const checks = [];

  function recordCheck(check) {
    checks.push(check);

    if (check.passed) {
      return null;
    }

    return check.unavailable
      ? unavailable(
          action,

          check.code,

          checks,
        )
      : deny(
          action,

          check.code,

          checks,
        );
  }

  try {
    /* -----------------------------------------------
     * 01. Registered action
     * --------------------------------------------- */

    if (!isRegisteredProjectAction(action)) {
      return deny(
        action,

        CODES.INVALID_ACTION,
      );
    }

    /* -----------------------------------------------
     * 02. Centralized action policy
     * --------------------------------------------- */

    const policyResult = resolveProjectActionPolicy(
      action,

      {
        adapters,
      },
    );

    if (!policyResult.success) {
      return unavailable(
        action,

        policyResult.code,

        checks,
      );
    }

    const policy = policyResult.policy;

    /* -----------------------------------------------
     * 03. Identity and role verification
     * --------------------------------------------- */

    const identityResult = resolveProjectPermissionIdentity(
      context.identity,

      {
        adapters,
      },
    );

    if (!identityResult.success) {
      return deny(
        action,

        identityResult.code,

        checks,
      );
    }

    const identity = identityResult.identity;

    /* -----------------------------------------------
     * 04. Role mapping
     * --------------------------------------------- */

    const mapping = evaluateProjectRoleMapping(
      identity,

      {
        adapters,
      },
    );

    checks.push(...mapping.checks);

    if (!mapping.allowed) {
      return unavailable(
        action,

        mapping.code,

        checks,
      );
    }

    /* -----------------------------------------------
     * 05. Required permissions
     * --------------------------------------------- */

    const permission = evaluateResolvedPermissionSet(
      policy.permissions,

      {
        mode: policy.permissionMode,

        identity,

        adapters,
      },
    );

    checks.push(...permission.checks);

    if (!permission.allowed) {
      return permission.unavailable
        ? unavailable(
            action,

            permission.code,

            checks,
          )
        : deny(
            action,

            permission.code,

            checks,
          );
    }

    /* -----------------------------------------------
     * 06. Application feature flags
     * --------------------------------------------- */

    const features = evaluateProjectFeatureFlags(policy.features);

    const featureFailure = recordCheck({
      name: "featureFlags",

      passed: features.allowed,

      unavailable: !features.allowed,

      code: features.code,
    });

    if (featureFailure) {
      return featureFailure;
    }

    /*
     * Build a detached context for policy adapters.
     * No source project mutation is required.
     */

    const evaluationContext = {
      ...context,

      project:
        context.project === null ? null : cloneProjectData(context.project),

      payload:
        context.payload === null ? null : cloneProjectData(context.payload),

      identity,

      policy,

      sources: getProjectPermissionSourceModules(),
    };

    /* -----------------------------------------------
     * 07. Implementation capabilities
     * --------------------------------------------- */

    const capabilities = evaluateCapabilityContext(
      evaluationContext,

      adapters,
    );

    for (const check of capabilities) {
      const failed = recordCheck(check);

      if (failed) {
        return failed;
      }
    }

    /* -----------------------------------------------
     * 08. Project access
     * --------------------------------------------- */

    if (policy.requiresProject) {
      if (!isPlainObject(evaluationContext.project)) {
        return deny(
          action,

          CODES.PROJECT_REQUIRED,

          checks,
        );
      }

      const failed = recordCheck(
        evaluateAdapterCheck(
          adapters,

          "evaluateProjectAccess",

          evaluationContext,

          {
            deniedCode: CODES.PROJECT_ACCESS_DENIED,

            unavailableCode: CODES.PROJECT_ACCESS_UNVERIFIED,
          },
        ),
      );

      if (failed) {
        return failed;
      }
    }

    /* -----------------------------------------------
     * 09. Ownership
     * --------------------------------------------- */

    if (policy.requiresOwnership) {
      const failed = recordCheck(
        evaluateAdapterCheck(
          adapters,

          "evaluateOwnership",

          evaluationContext,

          {
            deniedCode: CODES.OWNERSHIP_REQUIRED,

            unavailableCode: CODES.PROJECT_ACCESS_UNVERIFIED,
          },
        ),
      );

      if (failed) {
        return failed;
      }
    }

    /* -----------------------------------------------
     * 10. Repository availability
     * --------------------------------------------- */

    const repositoryFailure = recordCheck(
      evaluateRepositoryContext(
        evaluationContext,

        adapters,
      ),
    );

    if (repositoryFailure) {
      return repositoryFailure;
    }

    /* -----------------------------------------------
     * 11. Repository source isolation
     * --------------------------------------------- */

    const sourceFailure = recordCheck(
      evaluateDataIsolationContext(
        evaluationContext,

        adapters,
      ),
    );

    if (sourceFailure) {
      return sourceFailure;
    }

    /* -----------------------------------------------
     * 12. Revision protection
     * --------------------------------------------- */

    if (policy.requiresProject) {
      const failed = recordCheck(
        evaluateRevisionContext(
          evaluationContext,

          adapters,
        ),
      );

      if (failed) {
        return failed;
      }
    }

    /* -----------------------------------------------
     * 13. Lifecycle transitions
     * --------------------------------------------- */

    if (policy.requiresTransition) {
      const failed = recordCheck(
        evaluateLifecycleContext(
          evaluationContext,

          adapters,
        ),
      );

      if (failed) {
        return failed;
      }
    }

    /* -----------------------------------------------
     * 14. Schema availability
     * --------------------------------------------- */

    if (policy.requiresSchema) {
      const failed = recordCheck(
        evaluateSchemaContext(
          evaluationContext,

          adapters,
        ),
      );

      if (failed) {
        return failed;
      }
    }

    /* -----------------------------------------------
     * 15. Registered route
     * --------------------------------------------- */

    if (policy.requiresRoute) {
      const failed = recordCheck(
        evaluateRouteContext(
          evaluationContext,

          adapters,
        ),
      );

      if (failed) {
        return failed;
      }
    }

    /* -----------------------------------------------
     * 16. CAD workspace
     * --------------------------------------------- */

    if (policy.requiresWorkspace) {
      const failed = recordCheck(
        evaluateWorkspaceContext(
          evaluationContext,

          adapters,
        ),
      );

      if (failed) {
        return failed;
      }
    }

    /* -----------------------------------------------
     * 17. Geometry validation
     * --------------------------------------------- */

    if (policy.requiresGeometry) {
      const failed = recordCheck(
        evaluateGeometryContext(
          evaluationContext,

          adapters,
        ),
      );

      if (failed) {
        return failed;
      }
    }

    /* -----------------------------------------------
     * 18. Manufacturing validation
     * --------------------------------------------- */

    if (policy.requiresManufacturing) {
      const failed = recordCheck(
        evaluateManufacturingContext(
          evaluationContext,

          adapters,
        ),
      );

      if (failed) {
        return failed;
      }
    }

    /* -----------------------------------------------
     * 19. Centralized action availability
     *
     * Final delegation prevents this utility from
     * replacing existing project business policies.
     * --------------------------------------------- */

    const actionFailure = recordCheck(
      evaluateAdapterCheck(
        adapters,

        "evaluateActionAvailability",

        evaluationContext,

        {
          deniedCode: CODES.PERMISSION_DENIED,

          unavailableCode: CODES.CAPABILITY_UNAVAILABLE,
        },
      ),
    );

    if (actionFailure) {
      return actionFailure;
    }

    return allow(
      action,

      checks,
    );
  } catch {
    return unavailable(
      action,

      CODES.POLICY_EVALUATION_FAILED,

      checks,
    );
  }
}

/* =========================================================
 * 45. Boolean action permission helper
 * ======================================================= */

export function canPerformProjectAction(context, options = {}) {
  return isProjectPermissionAllowed(
    evaluateProjectActionPermission(
      context,

      options,
    ),
  );
}

/* =========================================================
 * 46. Registry-key action evaluation
 *
 * Consumers supply an existing PROJECT_ACTIONS key.
 *
 * No CREATE, EDIT, DELETE or other key is assumed
 * to exist without checking the centralized registry.
 * ======================================================= */

export function evaluateProjectActionByKey(
  actionKey,
  context = {},
  options = {},
) {
  const action = resolveRegisteredProjectAction(actionKey);

  if (action === null) {
    return unavailable(
      null,

      CODES.INVALID_ACTION,
    );
  }

  return evaluateProjectActionPermission(
    {
      ...context,

      action,
    },

    options,
  );
}

export function canPerformProjectActionByKey(
  actionKey,
  context = {},
  options = {},
) {
  return isProjectPermissionAllowed(
    evaluateProjectActionByKey(
      actionKey,

      context,

      options,
    ),
  );
}

/* =========================================================
 * 47. Lifecycle permission helper
 *
 * Action must come from the centralized registry.
 * The supplied action must actually require a
 * lifecycle transition.
 * ======================================================= */

export function evaluateProjectTransitionPermission(
  context,
  { adapters = EMPTY_PROJECT_PERMISSION_ADAPTERS } = {},
) {
  if (!isPlainObject(context) || !isNonEmptyString(context.targetStatus)) {
    return deny(
      context?.action ?? null,

      CODES.INVALID_LIFECYCLE_TRANSITION,
    );
  }

  const policy = resolveProjectActionPolicy(
    context.action,

    {
      adapters,
    },
  );

  if (!policy.success || policy.policy.requiresTransition !== true) {
    return unavailable(
      context.action,

      CODES.LIFECYCLE_POLICY_UNAVAILABLE,
    );
  }

  return evaluateProjectActionPermission(
    context,

    {
      adapters,
    },
  );
}

/* =========================================================
 * 48. Specialized capability evaluation
 *
 * Prevents an unrelated read action from being
 * treated as workspace or manufacturing permission.
 * ======================================================= */

function evaluateSpecializedProjectAction(
  context,
  requiredPolicyField,
  unavailableCode,
  { adapters = EMPTY_PROJECT_PERMISSION_ADAPTERS } = {},
) {
  if (!isPlainObject(context)) {
    return deny(
      null,

      CODES.INVALID_INPUT,
    );
  }

  const policy = resolveProjectActionPolicy(
    context.action,

    {
      adapters,
    },
  );

  if (!policy.success || policy.policy[requiredPolicyField] !== true) {
    return unavailable(
      context.action,

      unavailableCode,
    );
  }

  return evaluateProjectActionPermission(
    context,

    {
      adapters,
    },
  );
}

/* =========================================================
 * 49. CAD workspace permission
 * ======================================================= */

export function evaluateProjectWorkspacePermission(context, options = {}) {
  return evaluateSpecializedProjectAction(
    context,

    "requiresWorkspace",

    CODES.WORKSPACE_UNAVAILABLE,

    options,
  );
}

/* =========================================================
 * 50. Geometry action permission
 * ======================================================= */

export function evaluateProjectGeometryPermission(context, options = {}) {
  return evaluateSpecializedProjectAction(
    context,

    "requiresGeometry",

    CODES.GEOMETRY_UNVERIFIED,

    options,
  );
}

/* =========================================================
 * 51. Manufacturing action permission
 * ======================================================= */

export function evaluateProjectManufacturingPermission(context, options = {}) {
  return evaluateSpecializedProjectAction(
    context,

    "requiresManufacturing",

    CODES.MANUFACTURING_UNVERIFIED,

    options,
  );
}

/* =========================================================
 * 52. Evaluate all registered project actions
 * ======================================================= */

export function evaluateRegisteredProjectActions(
  context = {},
  { adapters = EMPTY_PROJECT_PERMISSION_ADAPTERS } = {},
) {
  const actions = getRegisteredProjectActions();

  if (actions.length > PROJECT_PERMISSION_DEFAULTS.maximumActions) {
    return [];
  }

  return actions.map((action) =>
    evaluateProjectActionPermission(
      {
        ...context,

        action,
      },

      {
        adapters,
      },
    ),
  );
}

/* =========================================================
 * 53. Evaluate selected project actions
 * ======================================================= */

export function evaluateSelectedProjectActions(
  actions,
  context = {},
  options = {},
) {
  if (
    !Array.isArray(actions) ||
    actions.length > PROJECT_PERMISSION_DEFAULTS.maximumActions
  ) {
    return [];
  }

  return [...new Set(actions)].map((action) =>
    evaluateProjectActionPermission(
      {
        ...context,

        action,
      },

      options,
    ),
  );
}

/* =========================================================
 * 54. Permission summary
 * ======================================================= */

export function summarizeProjectPermissions(decisions) {
  if (!Array.isArray(decisions)) {
    return Object.freeze({
      total: 0,

      allowed: 0,

      denied: 0,

      unavailable: 0,

      frontendOnly: true,
    });
  }

  const allowed = decisions.filter(isProjectPermissionAllowed).length;

  const unavailableCount = decisions.filter(
    (decision) =>
      !isProjectPermissionAllowed(decision) && decision?.unavailable === true,
  ).length;

  return Object.freeze({
    total: decisions.length,

    allowed,

    denied: decisions.length - allowed - unavailableCount,

    unavailable: unavailableCount,

    frontendOnly: true,
  });
}

/* =========================================================
 * 55. Permission decision index
 * ======================================================= */

export function indexProjectPermissionDecisions(decisions) {
  if (!Array.isArray(decisions)) {
    return new Map();
  }

  const index = new Map();

  for (const decision of decisions) {
    if (!isRegisteredProjectAction(decision?.action)) {
      continue;
    }

    if (index.has(decision.action)) {
      throw new ProjectPermissionError(
        CODES.INVALID_INPUT,

        "Duplicate project permission decisions.",
      );
    }

    index.set(
      decision.action,

      decision,
    );
  }

  return index;
}

/* =========================================================
 * 56. UI visibility policy
 *
 * Unauthorized actions are hidden by default.
 * Unimplemented actions remain visible but disabled
 * when the presentation configuration permits it.
 * ======================================================= */

export function resolveProjectActionPresentation(
  decision,
  {
    hideUnauthorizedActions = PROJECT_PERMISSION_DEFAULTS.hideUnauthorizedActions,

    showUnavailableActions = PROJECT_PERMISSION_DEFAULTS.showUnavailableActions,
  } = {},
) {
  const allowed = isProjectPermissionAllowed(decision);

  const unavailableAction = !allowed && decision?.unavailable === true;

  const visible = allowed
    ? true
    : unavailableAction
      ? showUnavailableActions === true
      : hideUnauthorizedActions !== true;

  return Object.freeze({
    visible,

    hidden: !visible,

    disabled: !allowed,

    allowed,

    unavailable: unavailableAction,

    disabledReason: allowed
      ? null
      : getProjectPermissionMessage(decision?.code ?? CODES.PERMISSION_DENIED),

    code: decision?.code ?? CODES.PERMISSION_DENIED,

    frontendOnly: true,
  });
}

/* =========================================================
 * 57. Material UI button properties
 *
 * The caller must respect the hidden property
 * when rendering the button.
 * ======================================================= */

export function getProjectPermissionButtonProps(decision, options = {}) {
  const presentation = resolveProjectActionPresentation(
    decision,

    options,
  );

  return {
    hidden: presentation.hidden,

    disabled: presentation.disabled,

    "aria-disabled": presentation.disabled,

    title: presentation.disabledReason ?? undefined,

    "data-permission-state": decision?.state ?? STATES.DENIED,

    "data-permission-code": presentation.code,
  };
}

/* =========================================================
 * 58. Material UI tooltip properties
 * ======================================================= */

export function getProjectPermissionTooltipProps(decision) {
  const allowed = isProjectPermissionAllowed(decision);

  return {
    title: allowed
      ? ""
      : getProjectPermissionMessage(decision?.code ?? CODES.PERMISSION_DENIED),

    disableHoverListener: allowed,

    disableFocusListener: allowed,

    disableTouchListener: allowed,
  };
}

/* =========================================================
 * 59. Permission guard display model
 *
 * Suitable for EmptyState, ErrorState and
 * access-restricted project views.
 * ======================================================= */

export function createProjectPermissionGuardModel(decision) {
  const allowed = isProjectPermissionAllowed(decision);

  const unavailableAction = !allowed && decision?.unavailable === true;

  return Object.freeze({
    allowed,

    showContent: allowed,

    showRestrictedState: !allowed && !unavailableAction,

    showUnavailableState: unavailableAction,

    title: allowed
      ? ""
      : unavailableAction
        ? "Feature unavailable"
        : "Access restricted",

    description: allowed
      ? ""
      : getProjectPermissionMessage(decision?.code ?? CODES.PERMISSION_DENIED),

    severity: allowed ? "success" : unavailableAction ? "info" : "warning",

    code: decision?.code ?? CODES.PERMISSION_DENIED,
  });
}

/* =========================================================
 * 60. Guarded frontend action handler
 *
 * Permissions are evaluated again immediately before
 * invoking the supplied action handler.
 *
 * The current context must be resolved at click time.
 * A stale render-time permission decision is insufficient.
 *
 * The handler must independently perform authoritative
 * repository/backend authorization before any real write.
 * ======================================================= */

export function createGuardedProjectActionHandler({
  action,

  getContext,

  handler,

  onDenied,

  adapters = EMPTY_PROJECT_PERMISSION_ADAPTERS,
} = {}) {
  if (
    !isRegisteredProjectAction(action) ||
    typeof getContext !== "function" ||
    typeof handler !== "function"
  ) {
    throw new ProjectPermissionError(CODES.ACTION_HANDLER_UNAVAILABLE);
  }

  return async function guardedProjectAction(eventContext) {
    let currentContext;

    try {
      currentContext = await getContext(eventContext);
    } catch {
      const decision = unavailable(
        action,

        CODES.POLICY_EVALUATION_FAILED,
      );

      if (typeof onDenied === "function") {
        await onDenied(decision);
      }

      return false;
    }

    if (!isPlainObject(currentContext)) {
      const decision = deny(
        action,

        CODES.INVALID_INPUT,
      );

      if (typeof onDenied === "function") {
        await onDenied(decision);
      }

      return false;
    }

    const decision = evaluateProjectActionPermission(
      {
        ...currentContext,

        action,
      },

      {
        adapters,
      },
    );

    if (!isProjectPermissionAllowed(decision)) {
      if (typeof onDenied === "function") {
        await onDenied(decision);
      }

      return false;
    }

    /*
     * This invokes a UI action, not an authorized
     * repository mutation.
     */

    return handler(
      eventContext,

      {
        action,

        permission: decision,

        context: currentContext,

        backendAuthorized: false,

        requiresAuthoritativeAuthorization: true,
      },
    );
  };
}

/* =========================================================
 * 61. ActionMenu descriptor adapter
 *
 * Reuses the previously delivered ActionMenu
 * descriptor fields:
 *
 * id, label, hidden, disabled, disabledReason,
 * onClick.
 *
 * No ActionMenu component import is required.
 * ======================================================= */

export function createProjectPermissionActionMenuItem(
  descriptor,
  {
    context = {},

    getContext,

    onDenied,

    adapters = EMPTY_PROJECT_PERMISSION_ADAPTERS,

    hideUnauthorizedActions = PROJECT_PERMISSION_DEFAULTS.hideUnauthorizedActions,

    showUnavailableActions = PROJECT_PERMISSION_DEFAULTS.showUnavailableActions,
  } = {},
) {
  if (
    !isPlainObject(descriptor) ||
    !isRegisteredProjectAction(descriptor.action) ||
    !isNonEmptyString(descriptor.label)
  ) {
    return null;
  }

  const decision = evaluateProjectActionPermission(
    {
      ...context,

      action: descriptor.action,
    },

    {
      adapters,
    },
  );

  const presentation = resolveProjectActionPresentation(
    decision,

    {
      hideUnauthorizedActions,

      showUnavailableActions,
    },
  );

  const handlerAvailable =
    typeof descriptor.onClick === "function" &&
    typeof getContext === "function";

  const disabled =
    presentation.disabled || descriptor.disabled === true || !handlerAvailable;

  const disabledReason =
    presentation.disabledReason ??
    (!handlerAvailable
      ? getProjectPermissionMessage(CODES.ACTION_HANDLER_UNAVAILABLE)
      : (descriptor.disabledReason ?? null));

  return {
    ...descriptor,

    id: descriptor.id ?? descriptor.action,

    label: normalizeProjectText(
      descriptor.label,

      {
        collapseWhitespace: true,
      },
    ),

    hidden: presentation.hidden || descriptor.hidden === true,

    disabled,

    disabledReason,

    onClick: disabled
      ? undefined
      : createGuardedProjectActionHandler({
          action: descriptor.action,

          getContext,

          handler: descriptor.onClick,

          onDenied,

          adapters,
        }),
  };
}

/* =========================================================
 * 62. Build project ActionMenu items
 *
 * Flat action descriptors only.
 * Nested groups and submenus require separate
 * recursive permission integration.
 * ======================================================= */

export function createProjectPermissionActionMenuItems(
  descriptors,
  options = {},
) {
  if (
    !Array.isArray(descriptors) ||
    descriptors.length > PROJECT_PERMISSION_DEFAULTS.maximumActions
  ) {
    return [];
  }

  const items = [];

  const identifiers = new Set();

  for (const descriptor of descriptors) {
    const item = createProjectPermissionActionMenuItem(
      descriptor,

      options,
    );

    if (!item || item.hidden) {
      continue;
    }

    if (identifiers.has(item.id)) {
      throw new ProjectPermissionError(
        CODES.INVALID_INPUT,

        "Duplicate project action menu identifier.",
      );
    }

    identifiers.add(item.id);

    items.push(item);
  }

  return items;
}

/* =========================================================
 * 63. ActionMenu availability summary
 * ======================================================= */

export function getProjectActionMenuAvailability(items) {
  const actions = Array.isArray(items) ? items : [];

  const visibleActions = actions.filter((item) => item?.hidden !== true);

  const enabledActions = visibleActions.filter(
    (item) => item?.disabled === false && typeof item.onClick === "function",
  );

  return Object.freeze({
    total: actions.length,

    visible: visibleActions.length,

    enabled: enabledActions.length,

    disabled: visibleActions.length - enabledActions.length,

    menuDisabled: enabledActions.length === 0,

    hasVisibleActions: visibleActions.length > 0,
  });
}

/* =========================================================
 * 64. Bulk project action permission
 *
 * Every selected project must pass independently.
 *
 * No partial bulk authorization is granted.
 * Mixed source collections are rejected.
 * ======================================================= */

export function evaluateBulkProjectActionPermission(
  projects,
  {
    action,

    identity,

    repositorySource,

    getExpectedRevisionId,

    getProjectPayload,

    targetStatus = null,

    adapters = EMPTY_PROJECT_PERMISSION_ADAPTERS,
  } = {},
) {
  if (
    !Array.isArray(projects) ||
    projects.length === 0 ||
    !isRegisteredProjectAction(action)
  ) {
    return {
      allowed: false,

      code: CODES.INVALID_INPUT,

      decisions: [],

      frontendOnly: true,

      backendAuthorized: false,
    };
  }

  const decisions = [];

  try {
    for (const project of projects) {
      const expectedRevisionId =
        typeof getExpectedRevisionId === "function"
          ? getExpectedRevisionId(project)
          : null;

      const payload =
        typeof getProjectPayload === "function"
          ? getProjectPayload(project)
          : null;

      const decision = evaluateProjectActionPermission(
        {
          action,

          project,

          identity,

          repositorySource,

          expectedRevisionId,

          targetStatus,

          payload,
        },

        {
          adapters,
        },
      );

      decisions.push(decision);
    }
  } catch {
    return {
      allowed: false,

      code: CODES.POLICY_EVALUATION_FAILED,

      decisions,

      frontendOnly: true,

      backendAuthorized: false,
    };
  }

  const failed = decisions.find(isProjectPermissionDenied);

  return {
    allowed: failed === undefined,

    code: failed?.code ?? CODES.ALLOWED,

    decisions,

    summary: summarizeProjectPermissions(decisions),

    frontendOnly: true,

    backendAuthorized: false,

    atomicRepositoryWriteVerified: false,
  };
}

/* =========================================================
 * 65. Project collection access filtering
 *
 * UI filtering only.
 *
 * Confidential records must already be excluded
 * by the authoritative repository.
 * ======================================================= */

export function filterProjectsByUiPermission(
  projects,
  {
    action,

    identity,

    repositorySource,

    adapters = EMPTY_PROJECT_PERMISSION_ADAPTERS,
  } = {},
) {
  if (!Array.isArray(projects) || !isRegisteredProjectAction(action)) {
    return [];
  }

  const policy = resolveProjectActionPolicy(
    action,

    {
      adapters,
    },
  );

  /*
   * Collection visibility must use a read action
   * against an existing project.
   */

  if (
    !policy.success ||
    !policy.policy.requiresProject ||
    policy.policy.requiresWrite
  ) {
    return [];
  }

  return projects.filter((project) =>
    canPerformProjectAction(
      {
        action,

        project,

        identity,

        repositorySource,
      },

      {
        adapters,
      },
    ),
  );
}

/* =========================================================
 * 66. Permission presentation theme
 *
 * Uses centralized Material UI semantic palette.
 * No duplicate role/status color definitions.
 * ======================================================= */

export function resolveProjectPermissionTheme(theme) {
  if (!theme || !theme.palette) {
    return null;
  }

  return {
    mode: theme.palette.mode,

    allowed: theme.palette.success?.main,

    denied: theme.palette.warning?.main,

    unavailable: theme.palette.info?.main,

    error: theme.palette.error?.main,

    disabled: theme.palette.action?.disabled,

    disabledBackground: theme.palette.action?.disabledBackground,

    textPrimary: theme.palette.text?.primary,

    textSecondary: theme.palette.text?.secondary,

    surface: theme.palette.background?.paper,

    divider: theme.palette.divider,

    workspace: theme.jewelcad?.workspace ?? null,

    themeIntegrationVerified: false,
  };
}

/* =========================================================
 * 67. Material UI permission styles
 * ======================================================= */

export function createProjectPermissionStyles() {
  return {
    restrictedContainer: {
      minWidth: 0,

      bgcolor: "background.paper",

      color: "text.primary",

      border: 1,

      borderColor: "divider",

      borderRadius: 2,

      p: {
        xs: 2,

        sm: 3,
      },
    },

    restrictedIcon: {
      color: "warning.main",
    },

    unavailableIcon: {
      color: "info.main",
    },

    allowedIcon: {
      color: "success.main",
    },

    description: {
      color: "text.secondary",

      overflowWrap: "anywhere",
    },

    disabledAction: {
      color: "text.disabled",
    },

    focusVisible: {
      "&:focus-visible": {
        outline: "2px solid",

        outlineColor: "primary.main",

        outlineOffset: 2,
      },
    },
  };
}

/* =========================================================
 * 68. Adapter diagnostics
 *
 * Adapter presence does not prove correct behavior.
 * ======================================================= */

export function inspectProjectPermissionAdapters(
  adapters = EMPTY_PROJECT_PERMISSION_ADAPTERS,
) {
  const entries = PROJECT_PERMISSION_ADAPTER_KEYS.map((name) => ({
    name,

    configured:
      typeof getOwnValue(
        adapters,

        name,
      ) === "function",
  }));

  return {
    total: entries.length,

    configured: entries.filter((entry) => entry.configured).length,

    missing: entries
      .filter((entry) => !entry.configured)
      .map((entry) => entry.name),

    adapters: entries,

    behaviorVerified: false,
  };
}

/* =========================================================
 * 69. Existing source contract diagnostics
 *
 * The following names were identified in previous
 * Phase 3 source delivery.
 *
 * Their exact signatures remain unverified.
 * They are inspected but not invoked automatically.
 * ======================================================= */

export function inspectProjectPermissionContracts() {
  const knownConfigurationContracts = [
    "resolveProjectRepository",

    "getProjectRecordDataSource",

    "hasConfiguredProjectPermission",

    "evaluateProjectActionAvailability",

    "evaluateProjectTransitionAvailability",

    "getProjectWorkspaceAvailability",
  ];

  const knownValidationContracts = [
    "validateProjectOwnership",

    "validateProjectPermission",

    "validateProjectAction",

    "validateProjectDataIsolation",

    "validateProjectMutation",
  ];

  const configurationContracts = Object.fromEntries(
    knownConfigurationContracts.map((name) => [
      name,

      typeof projectConfiguration[name] === "function",
    ]),
  );

  const validationContracts = Object.fromEntries(
    knownValidationContracts.map((name) => [
      name,

      typeof projectValidation[name] === "function",
    ]),
  );

  return {
    constantsExports: Object.keys(projectConstants),

    configurationExports: Object.keys(projectConfiguration),

    validationExports: Object.keys(projectValidation),

    roleExports: Object.keys(applicationRoles),

    routeExports: Object.keys(applicationRoutes),

    configurationContracts,

    validationContracts,

    actionRegistryAvailable: getProjectActionRegistry() !== null,

    registeredActions: getRegisteredProjectActions(),

    roleMapping: inspectProjectRoleMapping(),

    applicationConfigurationAvailable:
      appConfig !== null && appConfig !== undefined,

    applicationFeatureFlagsAvailable: isPlainObject(appConfig?.features),

    exactSignaturesVerified: false,

    sourceCompatibilityVerified: false,
  };
}

/* =========================================================
 * 70. Integration blockers
 * ======================================================= */

export const PROJECT_PERMISSION_INTEGRATION_BLOCKERS = Object.freeze([
  Object.freeze({
    id: "project-schema",

    severity: "blocking",

    path: "web/src/schemas/project.schema.js",

    message:
      "Step 3.1.3 remains deferred. Project ownership, revision and lifecycle field contracts require verification.",
  }),

  Object.freeze({
    id: "role-mapping",

    severity: "blocking",

    path: "web/src/features/projects/config/projectConfig.js",

    message:
      "Centralized role mapping must be populated and verified before project permissions become available.",
  }),

  Object.freeze({
    id: "application-role-contract",

    severity: "blocking",

    path: "web/src/constants/roles.js",

    message:
      "Actual application role identifiers and role mapping contracts must be inspected.",
  }),

  Object.freeze({
    id: "action-policy-contract",

    severity: "blocking",

    path: "web/src/features/projects/constants/projectConstants.js",

    message:
      "Every action must be mapped to its verified centralized permission, lifecycle and revision mutation policy.",
  }),

  Object.freeze({
    id: "validation-adapters",

    severity: "blocking",

    path: "web/src/features/projects/utils/projectValidation.js",

    message:
      "Existing validation signatures must be connected through explicit permission adapters.",
  }),

  Object.freeze({
    id: "identity-verification",

    severity: "blocking",

    path: null,

    message:
      "Trusted authentication state and identity verification are not implemented by this utility.",
  }),

  Object.freeze({
    id: "repository-source",

    severity: "blocking",

    path: null,

    message:
      "Mock and real repository source verification requires the upcoming repository implementation.",
  }),

  Object.freeze({
    id: "registered-routes",

    severity: "blocking",

    path: "web/src/routes/AppRoutes.jsx",

    message:
      "Project and CAD workspace routes must be registered and verified before navigation is enabled.",
  }),

  Object.freeze({
    id: "revision-protection",

    severity: "blocking",

    path: null,

    message:
      "Approved revision protection depends on correct action classification and trusted revision metadata. Atomic repository enforcement is pending.",
  }),

  Object.freeze({
    id: "geometry-verification",

    severity: "blocking",

    path: null,

    message:
      "CAD kernel and geometry validation capabilities must be verified before enabling geometry-dependent actions.",
  }),

  Object.freeze({
    id: "manufacturing-verification",

    severity: "blocking",

    path: null,

    message:
      "Manufacturing validation and production export authorization are not implemented.",
  }),

  Object.freeze({
    id: "backend-authorization",

    severity: "blocking",

    path: null,

    message:
      "Authoritative backend authorization is required for real project access and mutations.",
  }),

  Object.freeze({
    id: "action-menu-integration",

    severity: "verification",

    path: "web/src/components/common/ActionMenu.jsx",

    message:
      "Flat action descriptor compatibility and guarded click behavior require runtime verification.",
  }),

  Object.freeze({
    id: "runtime-verification",

    severity: "verification",

    path: null,

    message:
      "Syntax, lint, module loading, production build and browser verification have not been executed.",
  }),
]);

/* =========================================================
 * 71. Permission diagnostics
 * ======================================================= */

export function getProjectPermissionDiagnostics({
  adapters = EMPTY_PROJECT_PERMISSION_ADAPTERS,
} = {}) {
  const contracts = inspectProjectPermissionContracts();

  const adapterDiagnostics = inspectProjectPermissionAdapters(adapters);

  return {
    version: PROJECT_PERMISSIONS_VERSION,

    defaults: PROJECT_PERMISSION_DEFAULTS,

    contracts,

    adapters: adapterDiagnostics,

    capabilities: {
      denyByDefault: true,

      roleVerificationAdapters: true,

      roleMappingProtection: true,

      permissionSetEvaluation: true,

      ownershipEvaluation: true,

      projectAccessEvaluation: true,

      centralizedActionPolicies: true,

      featureFlagEvaluation: true,

      capabilityEvaluation: true,

      repositorySourceIsolation: true,

      readOnlyRepositoryProtection: true,

      approvedRevisionProtection: true,

      revisionConflictPreflight: true,

      lifecycleTransitionDelegation: true,

      schemaAvailabilityChecks: true,

      routeAvailabilityChecks: true,

      workspacePermissionChecks: true,

      geometryPermissionChecks: true,

      manufacturingPermissionChecks: true,

      permissionBasedUiPresentation: true,

      actionMenuDescriptorAdapter: true,

      guardedActionHandlers: true,

      bulkPermissionEvaluation: true,

      materialUiThemeCompatibility: true,
    },

    verification: {
      roleMappingVerified: contracts.roleMapping.mappingVerified,

      sourceSignaturesVerified: false,

      identityProviderVerified: false,

      projectSchemaVerified: false,

      repositoryVerified: false,

      revisionEnforcementVerified: false,

      actionPolicyBehaviorVerified: false,

      routeRegistrationVerified: false,

      geometryVerified: false,

      manufacturingVerified: false,

      actionMenuIntegrationVerified: false,

      lintVerified: false,

      buildVerified: false,

      runtimeVerified: false,
    },

    blockers: PROJECT_PERMISSION_INTEGRATION_BLOCKERS.map((blocker) => ({
      ...blocker,
    })),

    blockingIssueCount: PROJECT_PERMISSION_INTEGRATION_BLOCKERS.filter(
      (blocker) => blocker.severity === "blocking",
    ).length,

    frontendOnly: true,

    backendAuthorizationImplemented: false,

    repositoryMutationImplemented: false,

    approvedRevisionBackendEnforcement: false,

    manufacturingCertified: false,

    implementationReady: false,

    productionReady: false,

    additionalDependencies: false,

    automatedTestsDeferred: true,
  };
}

/* =========================================================
 * 72. Configurable permission service
 *
 * Each service instance owns its adapter configuration.
 * No mutable global permission state is introduced.
 * ======================================================= */

export function createProjectPermissionService({ adapters = {} } = {}) {
  const configuredAdapters = createProjectPermissionAdapters(adapters);

  const withAdapters = (options = {}) => ({
    ...options,

    adapters: configuredAdapters,
  });

  return Object.freeze({
    version: PROJECT_PERMISSIONS_VERSION,

    adapters: configuredAdapters,

    getMessage: getProjectPermissionMessage,

    getSourceModules: getProjectPermissionSourceModules,

    getCentralizedConfiguration: getCentralizedProjectPermissionConfig,

    getRoleMapping: inspectProjectRoleMapping,

    normalizeIdentifier: normalizeProjectPermissionIdentifier,

    normalizeRoles: normalizeProjectRoles,

    normalizePermissions: normalizeProjectPermissions,

    getRegisteredActions: getRegisteredProjectActions,

    isRegisteredAction: isRegisteredProjectAction,

    resolveRegisteredAction: resolveRegisteredProjectAction,

    isFeatureEnabled: isProjectApplicationFeatureEnabled,

    evaluateFeatures: evaluateProjectFeatureFlags,

    resolveIdentity: (identity) =>
      resolveProjectPermissionIdentity(
        identity,

        withAdapters(),
      ),

    resolveActionPolicy: (action) =>
      resolveProjectActionPolicy(
        action,

        withAdapters(),
      ),

    evaluatePermission: (permission, options) =>
      evaluateProjectPermission(
        permission,

        withAdapters(options),
      ),

    evaluatePermissionSet: (permissions, options) =>
      evaluateProjectPermissionSet(
        permissions,

        withAdapters(options),
      ),

    hasPermission: (permission, options) =>
      hasProjectPermission(
        permission,

        withAdapters(options),
      ),

    hasAllPermissions: (permissions, options) =>
      hasAllProjectPermissions(
        permissions,

        withAdapters(options),
      ),

    hasAnyPermission: (permissions, options) =>
      hasAnyProjectPermission(
        permissions,

        withAdapters(options),
      ),

    matchesOwnerIdentifier: matchesProjectOwnerIdentifier,

    evaluateOwnership: (project, options) =>
      evaluateProjectOwnership(
        project,

        withAdapters(options),
      ),

    evaluateAccess: (project, options) =>
      evaluateProjectAccess(
        project,

        withAdapters(options),
      ),

    evaluateRevision: (project, options) =>
      evaluateProjectRevisionProtection(
        project,

        withAdapters(options),
      ),

    evaluateAction: (context) =>
      evaluateProjectActionPermission(
        context,

        withAdapters(),
      ),

    canPerformAction: (context) =>
      canPerformProjectAction(
        context,

        withAdapters(),
      ),

    evaluateActionByKey: (actionKey, context) =>
      evaluateProjectActionByKey(
        actionKey,

        context,

        withAdapters(),
      ),

    canPerformActionByKey: (actionKey, context) =>
      canPerformProjectActionByKey(
        actionKey,

        context,

        withAdapters(),
      ),

    evaluateTransition: (context) =>
      evaluateProjectTransitionPermission(
        context,

        withAdapters(),
      ),

    evaluateWorkspace: (context) =>
      evaluateProjectWorkspacePermission(
        context,

        withAdapters(),
      ),

    evaluateGeometry: (context) =>
      evaluateProjectGeometryPermission(
        context,

        withAdapters(),
      ),

    evaluateManufacturing: (context) =>
      evaluateProjectManufacturingPermission(
        context,

        withAdapters(),
      ),

    evaluateAllActions: (context) =>
      evaluateRegisteredProjectActions(
        context,

        withAdapters(),
      ),

    evaluateSelectedActions: (actions, context) =>
      evaluateSelectedProjectActions(
        actions,

        context,

        withAdapters(),
      ),

    evaluateBulkAction: (projects, options) =>
      evaluateBulkProjectActionPermission(
        projects,

        withAdapters(options),
      ),

    filterProjects: (projects, options) =>
      filterProjectsByUiPermission(
        projects,

        withAdapters(options),
      ),

    summarize: summarizeProjectPermissions,

    indexDecisions: indexProjectPermissionDecisions,

    isAllowed: isProjectPermissionAllowed,

    isDenied: isProjectPermissionDenied,

    assertUiPermission: assertProjectUiPermission,

    resolvePresentation: resolveProjectActionPresentation,

    getButtonProps: getProjectPermissionButtonProps,

    getTooltipProps: getProjectPermissionTooltipProps,

    createGuardModel: createProjectPermissionGuardModel,

    createGuardedHandler: (options) =>
      createGuardedProjectActionHandler(withAdapters(options)),

    createActionMenuItem: (descriptor, options) =>
      createProjectPermissionActionMenuItem(
        descriptor,

        withAdapters(options),
      ),

    createActionMenuItems: (descriptors, options) =>
      createProjectPermissionActionMenuItems(
        descriptors,

        withAdapters(options),
      ),

    getActionMenuAvailability: getProjectActionMenuAvailability,

    resolveTheme: resolveProjectPermissionTheme,

    createStyles: createProjectPermissionStyles,

    getDiagnostics: () => getProjectPermissionDiagnostics(withAdapters()),
  });
}

/* =========================================================
 * 73. Default permission service
 *
 * No unverified adapters are installed.
 * All actions remain denied or unavailable until
 * the required integrations are configured.
 * ======================================================= */

export const projectPermissionService = createProjectPermissionService();

/* =========================================================
 * 74. Default export
 * ======================================================= */

export default projectPermissionService;

/* =========================================================
 * 75. Implementation limitations and decisions
 *
 * 01. This module implements frontend permission
 *     evaluation, not authoritative authorization.
 *
 * 02. Exact existing role, route, configuration
 *     and validation signatures were not recovered.
 *
 * 03. Namespace imports and explicit adapters avoid
 *     guessing unavailable named export signatures.
 *
 * 04. Adapter contracts are newly introduced
 *     integration contracts for this permission layer.
 *
 * 05. No adapters are automatically marked verified.
 *
 * 06. Existing centralized role mapping remains
 *     unavailable until populated and verified.
 *
 * 07. No administrator role receives implicit access.
 *
 * 08. Anonymous identities cannot perform project
 *     actions under the current default service.
 *
 * 09. Mock project access also requires a deliberately
 *     configured mock identity and verified policies.
 *
 * 10. Action identifiers are reused from the existing
 *     PROJECT_ACTIONS registry.
 *
 * 11. Creation, viewing, editing, duplication, deletion,
 *     archive, restore, import and export permissions
 *     use the same centralized action evaluator.
 *
 * 12. No lifecycle transition table is duplicated.
 *
 * 13. Approved revision mutation is denied when the
 *     verified action policy classifies the operation
 *     as an existing revision mutation.
 *
 * 14. Correct action classification is mandatory.
 *     Incorrect or malicious adapters can undermine
 *     frontend permission decisions.
 *
 * 15. Existing project writes require an explicit
 *     expected revision identifier.
 *
 * 16. Frontend revision checks cannot prevent
 *     concurrent repository writes.
 *
 * 17. Repository isolation depends on trusted
 *     source-verification adapters.
 *
 * 18. Feature flags and implementation capabilities
 *     are evaluated separately.
 *
 * 19. Project routes must be verified against actual
 *     route registration, not route constants alone.
 *
 * 20. Geometry permission does not establish exact
 *     geometry validity or manufacturing suitability.
 *
 * 21. ActionMenu integration supports flat actions.
 *     Nested menu permission integration is pending.
 *
 * 22. Action handlers re-evaluate current permissions
 *     immediately before invocation.
 *
 * 23. Action handlers must independently enforce
 *     authoritative authorization for real writes.
 *
 * 24. Permission decisions are not security tokens
 *     and must never be submitted as proof of access.
 *
 * 25. Bulk permission evaluation does not guarantee
 *     atomic repository execution.
 *
 * 26. UI filtering is not a substitute for server-side
 *     access filtering or confidential data protection.
 *
 * 27. Centralized Material UI semantic colors and
 *     workspace metadata are reused.
 *
 * 28. Step 3.1.3 remains deferred.
 *
 * 29. No previous source files are modified.
 *
 * 30. No additional npm dependencies.
 *
 * 31. No backend implementation.
 *
 * 32. All test and spec files remain deferred.
 *
 * 33. Local verification commands have not been run.
 * ======================================================= */

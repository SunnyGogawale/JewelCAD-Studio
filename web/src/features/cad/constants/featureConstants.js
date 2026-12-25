// JewelCAD Studio — Phase 6.3.2. Immutable, detached identifiers only.
// No operation dispatch, command registration, runtime activation or mutation.
// New feature-local identifiers are not aliases for kernel/command contracts.
import {
  FEATURE_CONFIG_CONTRACT_VERSION,
  FEATURE_CONFIG_MODE,
  FEATURE_CONFIG_PHASE,
  FEATURE_COORDINATES,
  FEATURE_SUPPORTED_CATEGORIES,
  FEATURE_LIFECYCLE_POLICY,
  FEATURE_PARAMETER_POLICY,
  FEATURE_SUPPRESSION_POLICY,
  FEATURE_REGENERATION_POLICY,
  FEATURE_REVISION_POLICY,
  FEATURE_RESTRICTIONS,
  FEATURE_CONFIG_BLOCKERS,
  FEATURE_CONFIG_GATES,
  featureConfigDiagnostics,
} from "../config/featureConfig.js";
import {
  GEOMETRY_REFERENCE_TYPE,
  GEOMETRY_REFERENCES_CONTRACT_VERSION,
  GEOMETRY_REFERENCES_GATES,
} from "../geometry/geometryReferences.js";
import {
  canonicalSerialize,
  immutableCopy,
} from "../geometry/geometryUtils.js";

const own = Object.hasOwn;
const freeze = Object.freeze;
const EMPTY = freeze([]);
const MAX_INSPECTION_BYTES = 16384;
export const FEATURE_CONSTANTS_VERSION = "1.0.0";
export const FEATURE_CONSTANTS_CONTRACT_VERSION = 1;
export const FEATURE_CONSTANTS_PHASE = "6.3.2";
export const FEATURE_CONSTANTS_MODE = "contract-only";

// These categories and lifecycle labels are pinned to the reviewed 6.3.1 policy.
export const FEATURE_CATEGORY = freeze({
  PRIMITIVE: "primitive",
  EXTRUDE: "extrude",
  REVOLVE: "revolve",
  SWEEP: "sweep",
  LOFT: "loft",
  BOOLEAN: "boolean",
  FILLET: "fillet",
  CHAMFER: "chamfer",
  SHELL: "shell",
  OFFSET: "offset",
});
export const FEATURE_LIFECYCLE_STATUS = freeze({
  DRAFT: "draft",
  DECLARED: "declared",
  STRUCTURALLY_VALIDATED: "structurally-validated",
  INVALID: "invalid",
  STALE: "stale",
  ARCHIVED: "archived",
  DISPOSED: "disposed",
});
export const FEATURE_LIFECYCLE_TRANSITIONS =
  FEATURE_LIFECYCLE_POLICY.transitions;
export const FEATURE_VALIDATION_STATUS = freeze({
  VALID: "valid",
  INVALID: "invalid",
  BLOCKED: "blocked",
  STALE: "stale",
  UNVERIFIED: "unverified",
});

// Intent labels, not executable CAD operation IDs.
export const FEATURE_OPERATION = freeze({
  INSPECT: "inspect",
  DECLARE_PROPOSAL: "declare-proposal",
  VALIDATE_STRUCTURE: "validate-structure",
  REVISE_PROPOSAL: "revise-proposal",
  ARCHIVE_PROPOSAL: "archive-proposal",
  DISPOSE_PROPOSAL: "dispose-proposal",
  SUPPRESS_PROPOSAL: "suppress-proposal",
  RESTORE_PROPOSAL: "restore-proposal",
  PLAN_REGENERATION: "plan-regeneration",
});

// Scalar types follow 6.3.1. Parameter kinds are semantic labels only;
// they do not define per-operation payload fields or parameter cardinality.
export const FEATURE_PARAMETER_TYPE = freeze({
  NUMBER: "number",
  BOOLEAN: "boolean",
  STRING: "string",
});
export const FEATURE_PARAMETER_KIND = freeze({
  LENGTH: "length",
  RADIUS: "radius",
  ANGLE: "angle",
  COORDINATE: "coordinate",
  DEGREE: "degree",
  LABEL: "label",
});

// Canonical edge direction in the future graph: dependent -> prerequisite.
// No inverse edge is registered automatically.
export const FEATURE_DEPENDENCY_RELATIONSHIP = freeze({
  DEPENDS_ON: "depends-on",
});
export const FEATURE_DEPENDENCY_STATUS = freeze({
  DECLARED: "declared",
  MISSING: "missing",
  STALE: "stale",
  INVALID: "invalid",
});
export const FEATURE_SUPPRESSION_STATUS = freeze({
  ACTIVE: "active",
  SUPPRESSED: "suppressed",
});
export const FEATURE_SUPPRESSION_TRANSITIONS =
  FEATURE_SUPPRESSION_POLICY.transitions;
export const FEATURE_REGENERATION_STATUS = freeze({
  UNPLANNED: "unplanned",
  PLANNED: "planned",
  BLOCKED: "blocked",
  STALE: "stale",
  INVALID: "invalid",
});

// Exact namespace values reused from the audited 6.2.11 export.
// A namespace identifier alone never resolves a reference.
export const FEATURE_REFERENCE_TYPE = freeze({ ...GEOMETRY_REFERENCE_TYPE });
export const FEATURE_REFERENCE_STATUS = freeze({
  DECLARED: "declared",
  UNRESOLVED: "unresolved",
  STRUCTURALLY_VALIDATED: "structurally-validated",
  MISSING: "missing",
  STALE: "stale",
  INVALID: "invalid",
});

// Local revision field-name vocabulary for future descriptors, not a
// verified workspace token schema or an authenticated content token.
export const FEATURE_REVISION_FIELD = freeze({
  REVISION: "revision",
  EXPECTED_FEATURE_REVISION: "expectedFeatureRevision",
  WORKSPACE_REVISION: "workspaceRevision",
  EXPECTED_WORKSPACE_REVISION: "expectedWorkspaceRevision",
  DEPENDENCY_REVISION: "dependencyRevision",
  EXPECTED_DEPENDENCY_REVISION: "expectedDependencyRevision",
});
export const FEATURE_VALIDATION_CODE = freeze({
  OK: "FEATURE_STRUCTURAL_VALIDATION_OK",
  UNKNOWN_GROUP: "FEATURE_UNKNOWN_CONSTANT_GROUP",
  INVALID_IDENTIFIER: "FEATURE_INVALID_CONSTANT_IDENTIFIER",
  INVALID_ENUM: "FEATURE_INVALID_CONSTANT_ENUM",
  DUPLICATE_IDENTIFIER: "FEATURE_DUPLICATE_CONSTANT_IDENTIFIER",
  CONTRACT_MISMATCH: "FEATURE_CONSTANT_CONTRACT_MISMATCH",
  INVALID_TRANSITION: "FEATURE_INVALID_LIFECYCLE_TRANSITION",
  INVALID_DEPENDENCY: "FEATURE_INVALID_DEPENDENCY",
  DEPENDENCY_CYCLE: "FEATURE_DEPENDENCY_CYCLE",
  INVALID_REFERENCE: "FEATURE_INVALID_REFERENCE",
  STALE_REVISION: "FEATURE_STALE_REVISION",
  INVALID_PARAMETER: "FEATURE_INVALID_PARAMETER",
  RESOURCE_LIMIT: "FEATURE_RESOURCE_LIMIT",
  EXECUTION_RESTRICTED: "FEATURE_EXECUTION_RESTRICTED",
});
export const FEATURE_DIAGNOSTIC_CODE = freeze({
  LOCAL_PASS: "FEATURE_CONSTANTS_LOCAL_PASS",
  LOCAL_FAILURE: "FEATURE_CONSTANTS_LOCAL_FAILURE",
  CONFIG_CONTRACT: "FEATURE_CONFIG_CONTRACT_MISMATCH",
  CONFIG_CATEGORIES: "FEATURE_CONFIG_CATEGORY_MISMATCH",
  CONFIG_LIFECYCLE: "FEATURE_CONFIG_LIFECYCLE_MISMATCH",
  CONFIG_PARAMETERS: "FEATURE_CONFIG_PARAMETER_MISMATCH",
  CONFIG_SUPPRESSION: "FEATURE_CONFIG_SUPPRESSION_MISMATCH",
  CONFIG_POLICIES: "FEATURE_CONFIG_POLICY_MISMATCH",
  REFERENCE_CONTRACT: "FEATURE_REFERENCE_NAMESPACE_MISMATCH",
  RESTRICTIONS: "FEATURE_RESTRICTION_CONTRACT_MISMATCH",
  GATES: "FEATURE_ACCEPTANCE_GATE_MISMATCH",
  BLOCKERS: "FEATURE_PRESERVED_BLOCKER_MISMATCH",
  UPSTREAM_PENDING: "FEATURE_UPSTREAM_INTEGRATION_PENDING",
});
export const FEATURE_DIAGNOSTIC_SEVERITY = freeze({
  INFO: "info",
  WARNING: "warning",
  ERROR: "error",
  BLOCKED: "blocked",
});

// Always-denied snapshot pinned to the reviewed configuration. Compatibility
// checks reject drift rather than adopting permissive upstream values.
export const FEATURE_CONSTANTS_RESTRICTIONS = freeze(
  Object.fromEntries(
    [
      "kernelInitialization",
      "kernelExecution",
      "openCascadeInitialization",
      "openCascadeExecution",
      "wasmCompilation",
      "wasmExecution",
      "geometryWorkerExecution",
      "nativeAllocation",
      "nativeResourceAllocation",
      "nativeHandleAllocation",
      "nativeResourceRelease",
      "runtimeSessionCreation",
      "exactCadModeling",
      "cadExecution",
      "geometryExecution",
      "topologyExecution",
      "geometryGeneration",
      "topologyGeneration",
      "materialization",
      "geometryMaterialization",
      "topologyMaterialization",
      "featureExecution",
      "booleanExecution",
      "tessellationExecution",
      "regenerationExecution",
      "suppressionExecution",
      "registryMutation",
      "geometryRegistryMutation",
      "topologyRegistryMutation",
      "historyRecording",
      "workspaceMutation",
      "zustandMutation",
      "commandRegistration",
      "commandExecution",
      "proposalCommit",
      "transactionExecution",
      "rollbackExecution",
      "undoExecution",
      "redoExecution",
      "snappingExecution",
      "constraintSolving",
      "recoveryExecution",
      "automaticRetry",
      "nativeMeasurements",
      "geometryMeasurementExecution",
      "boundsComputationExecution",
      "materialVolumeCalculation",
      "persistentTopologyNaming",
      "manufacturingValidation",
      "geometryExport",
      "projectPersistence",
      "projectIntegration",
      "backendIntegration",
      "runtimeAuthorization",
      "technicalAcceptance",
    ].map((key) => [key, false]),
  ),
);

export const FEATURE_CONSTANTS_GATES = freeze({
  phase3DeferredSteps: 5,
  phase4TechnicalAcceptanceGranted: false,
  phase5TechnicalAcceptanceGranted: false,
  phase57_4WorkspaceIntegrationVerified: false,
  phase61TechnicalAcceptanceGranted: false,
  phase62TechnicalAcceptanceGranted: false,
  phase63TechnicalAcceptanceGranted: false,
  sourceDeliveryVerified: false,
  dependencyCompatibilityVerified: false,
  integrationVerified: false,
  runtimeVerified: false,
  executionAuthorized: false,
  workspaceMutationAuthorized: false,
  technicalAcceptance: "pending",
});
export const FEATURE_CONSTANTS_BLOCKERS = freeze([
  "PHASE_3_FIVE_STEPS_DEFERRED",
  "PHASE_4_TECHNICAL_ACCEPTANCE_PENDING",
  "PHASE_5_7_4_WORKSPACE_INTEGRATION_BLOCKED",
  "PHASE_5_TECHNICAL_ACCEPTANCE_PENDING",
  "PHASE_6_1_AUDIT_REMEDIATION_PENDING",
  "GEOMETRY_CONFIG_SOURCE_UNVERIFIED",
  "GEOMETRY_CONSTANTS_SOURCE_UNVERIFIED",
  "GEOMETRY_TYPES_SOURCE_UNVERIFIED",
  "KERNEL_SOURCE_CONTRACTS_UNVERIFIED",
  "GEOMETRY_UTILS_VERSION_EXPORT_UNAVAILABLE",
  "PROJECT_LINT_FORMAT_BUILD_UNVERIFIED",
  "PHASE_6_2_ACCEPTANCE_PENDING",
  "GEOMETRY_CONFIG_NUMERIC_CONTRACT_MISMATCH",
  "PHASE_6_2_A01_DESCRIPTOR_SCHEMA_PENDING",
  "PHASE_6_2_A02_IDENTITY_CONTRACT_PENDING",
  "PHASE_6_3_INTEGRATION_UNVERIFIED",
]);

export const FEATURE_CONSTANT_GROUPS = freeze({
  category: FEATURE_CATEGORY,
  lifecycle: FEATURE_LIFECYCLE_STATUS,
  validation: FEATURE_VALIDATION_STATUS,
  operation: FEATURE_OPERATION,
  parameterType: FEATURE_PARAMETER_TYPE,
  parameterKind: FEATURE_PARAMETER_KIND,
  dependencyRelationship: FEATURE_DEPENDENCY_RELATIONSHIP,
  dependencyStatus: FEATURE_DEPENDENCY_STATUS,
  suppression: FEATURE_SUPPRESSION_STATUS,
  regeneration: FEATURE_REGENERATION_STATUS,
  referenceType: FEATURE_REFERENCE_TYPE,
  referenceStatus: FEATURE_REFERENCE_STATUS,
  revisionField: FEATURE_REVISION_FIELD,
  validationCode: FEATURE_VALIDATION_CODE,
  diagnosticCode: FEATURE_DIAGNOSTIC_CODE,
  diagnosticSeverity: FEATURE_DIAGNOSTIC_SEVERITY,
});

const GROUP_VALUES = freeze(
  Object.fromEntries(
    Object.entries(FEATURE_CONSTANT_GROUPS).map(([group, entries]) => [
      group,
      freeze(Object.values(entries)),
    ]),
  ),
);
const V = FEATURE_VALIDATION_CODE;
const D = FEATURE_DIAGNOSTIC_CODE;
const report = (data) => freeze({ ...data, ...FEATURE_CONSTANTS_GATES });
const result = (issues) =>
  report({
    valid: issues.length === 0,
    issues: freeze(issues),
  });

export function getFeatureConstantGroups() {
  return FEATURE_CONSTANT_GROUPS;
}
export function getFeatureConstantGroup(group) {
  return typeof group === "string" && own(FEATURE_CONSTANT_GROUPS, group)
    ? FEATURE_CONSTANT_GROUPS[group]
    : null;
}
export function getFeatureConstant(group, key) {
  const entries = getFeatureConstantGroup(group);
  return entries && typeof key === "string" && own(entries, key)
    ? entries[key]
    : null;
}
export function getFeatureConstantValues(group) {
  return typeof group === "string" && own(GROUP_VALUES, group)
    ? GROUP_VALUES[group]
    : EMPTY;
}
export function getFeatureConstantKey(group, value) {
  const entries = getFeatureConstantGroup(group);
  if (!entries || typeof value !== "string") return null;
  return Object.keys(entries).find((key) => entries[key] === value) ?? null;
}
export function isFeatureConstantIdentifier(group, value) {
  return (
    typeof value === "string" && getFeatureConstantValues(group).includes(value)
  );
}
export function isFeatureCategory(value) {
  return isFeatureConstantIdentifier("category", value);
}
export function isFeatureLifecycleStatus(value) {
  return isFeatureConstantIdentifier("lifecycle", value);
}
export function isFeatureOperation(value) {
  return isFeatureConstantIdentifier("operation", value);
}
export function isFeatureReferenceType(value) {
  return isFeatureConstantIdentifier("referenceType", value);
}
export function isFeatureConstantExecutable() {
  return false;
}

function permits(group, transitions, from, to) {
  return (
    isFeatureConstantIdentifier(group, from) &&
    isFeatureConstantIdentifier(group, to) &&
    own(transitions, from) &&
    Array.isArray(transitions[from]) &&
    transitions[from].includes(to)
  );
}
export function canTransitionFeatureLifecycle(from, to) {
  return permits("lifecycle", FEATURE_LIFECYCLE_TRANSITIONS, from, to);
}
export function canTransitionFeatureSuppression(from, to) {
  return permits("suppression", FEATURE_SUPPRESSION_TRANSITIONS, from, to);
}

const same = (a, b) => {
  try {
    return (
      canonicalSerialize(a, MAX_INSPECTION_BYTES) ===
      canonicalSerialize(b, MAX_INSPECTION_BYTES)
    );
  } catch {
    return false;
  }
};
const sameValues = (a, b) =>
  Array.isArray(a) && Array.isArray(b) && same([...a].sort(), [...b].sort());

export function validateFeatureConstantIdentifier(group, value) {
  if (!getFeatureConstantGroup(group)) return result([V.UNKNOWN_GROUP]);
  return result(
    isFeatureConstantIdentifier(group, value) ? [] : [V.INVALID_IDENTIFIER],
  );
}

// Validate exact v1 keys and values, with uniqueness scoped to one enum.
export function validateFeatureConstantEnum(group, candidate) {
  const expected = getFeatureConstantGroup(group);
  if (!expected) return result([V.UNKNOWN_GROUP]);
  try {
    const copy = immutableCopy(candidate, MAX_INSPECTION_BYTES);
    if (!copy || typeof copy !== "object" || Array.isArray(copy)) {
      return result([V.INVALID_ENUM]);
    }
    const values = Object.values(copy);
    if (values.some((value) => typeof value !== "string" || !value.length)) {
      return result([V.INVALID_ENUM]);
    }
    if (new Set(values).size !== values.length) {
      return result([V.DUPLICATE_IDENTIFIER]);
    }
    return result(same(copy, expected) ? [] : [V.CONTRACT_MISMATCH]);
  } catch {
    return result([V.INVALID_ENUM]);
  }
}
export function validateFeatureConstants(candidate = FEATURE_CONSTANT_GROUPS) {
  try {
    const copy = immutableCopy(candidate, MAX_INSPECTION_BYTES);
    if (
      !copy ||
      typeof copy !== "object" ||
      Array.isArray(copy) ||
      !sameValues(Object.keys(copy), Object.keys(FEATURE_CONSTANT_GROUPS))
    ) {
      return result([V.CONTRACT_MISMATCH]);
    }
    const issues = new Set();
    for (const group of Object.keys(FEATURE_CONSTANT_GROUPS)) {
      for (const issue of validateFeatureConstantEnum(group, copy[group])
        .issues) {
        issues.add(issue);
      }
    }
    return result([...issues]);
  } catch {
    return result([V.INVALID_ENUM]);
  }
}

const EXPECTED_COORDINATES = freeze({
  handedness: "right",
  upAxis: "Y",
  lengthUnit: "mm",
  angleUnit: "rad",
});
const EXPECTED_REFERENCES = freeze({
  GEOMETRY: "geometry",
  TOPOLOGY: "topology",
  FEATURE: "feature",
  OBJECT: "object",
  SKETCH: "sketch",
});
const expectedLifecycle = {
  draft: ["declared", "invalid", "disposed"],
  declared: [
    "structurally-validated",
    "invalid",
    "stale",
    "archived",
    "disposed",
  ],
  "structurally-validated": ["invalid", "stale", "archived", "disposed"],
  invalid: ["archived", "disposed"],
  stale: ["archived", "disposed"],
  archived: ["disposed"],
  disposed: [],
};

export function validateFeatureConstantsCompatibility() {
  const issues = [];
  if (
    FEATURE_CONFIG_CONTRACT_VERSION !== 1 ||
    FEATURE_CONFIG_MODE !== "contract-only" ||
    FEATURE_CONFIG_PHASE !== "6.3.1" ||
    !same(FEATURE_COORDINATES, EXPECTED_COORDINATES) ||
    !featureConfigDiagnostics().structurallyValid
  )
    issues.push(D.CONFIG_CONTRACT);
  if (!sameValues(GROUP_VALUES.category, FEATURE_SUPPORTED_CATEGORIES))
    issues.push(D.CONFIG_CATEGORIES);
  if (
    !sameValues(GROUP_VALUES.lifecycle, Object.keys(expectedLifecycle)) ||
    !same(FEATURE_LIFECYCLE_TRANSITIONS, expectedLifecycle) ||
    FEATURE_LIFECYCLE_POLICY.initial !== "draft" ||
    !same(FEATURE_LIFECYCLE_POLICY.terminal, ["disposed"]) ||
    FEATURE_LIFECYCLE_POLICY.structuralValidationGrantsExecution !== false
  )
    issues.push(D.CONFIG_LIFECYCLE);
  if (
    !sameValues(
      GROUP_VALUES.parameterType,
      FEATURE_PARAMETER_POLICY.scalarTypes,
    ) ||
    FEATURE_PARAMETER_POLICY.expressionsEnabled !== false ||
    FEATURE_PARAMETER_POLICY.nativeHandlesAllowed !== false
  )
    issues.push(D.CONFIG_PARAMETERS);
  if (
    !sameValues(GROUP_VALUES.suppression, FEATURE_SUPPRESSION_POLICY.states) ||
    !same(FEATURE_SUPPRESSION_TRANSITIONS, {
      active: ["suppressed"],
      suppressed: ["active"],
    }) ||
    FEATURE_SUPPRESSION_POLICY.detachedProposalOnly !== true ||
    FEATURE_SUPPRESSION_POLICY.mutateWorkspace !== false
  )
    issues.push(D.CONFIG_SUPPRESSION);
  if (
    FEATURE_REGENERATION_POLICY.planOnly !== true ||
    FEATURE_REGENERATION_POLICY.allowExecution !== false ||
    FEATURE_REGENERATION_POLICY.allowCommit !== false ||
    FEATURE_REGENERATION_POLICY.maxConcurrentExecutions !== 0 ||
    FEATURE_REVISION_POLICY.rejectStaleReferences !== true ||
    FEATURE_REVISION_POLICY.preserveIdentifierAndCategory !== true ||
    FEATURE_REVISION_POLICY.automaticRevisionMutation !== false
  )
    issues.push(D.CONFIG_POLICIES);
  if (
    GEOMETRY_REFERENCES_CONTRACT_VERSION !== 1 ||
    !same(FEATURE_REFERENCE_TYPE, EXPECTED_REFERENCES) ||
    GEOMETRY_REFERENCES_GATES.referenceResolutionVerified !== false ||
    GEOMETRY_REFERENCES_GATES.executionAuthorized !== false ||
    GEOMETRY_REFERENCES_GATES.technicalAcceptance !== "pending"
  )
    issues.push(D.REFERENCE_CONTRACT);
  if (!same(FEATURE_RESTRICTIONS, FEATURE_CONSTANTS_RESTRICTIONS))
    issues.push(D.RESTRICTIONS);
  if (!same(FEATURE_CONFIG_GATES, FEATURE_CONSTANTS_GATES))
    issues.push(D.GATES);
  if (!same(FEATURE_CONFIG_BLOCKERS, FEATURE_CONSTANTS_BLOCKERS))
    issues.push(D.BLOCKERS);
  return result(issues);
}

export function featureConstantsDiagnostics(modules = {}) {
  const constants = validateFeatureConstants();
  const compatibility = validateFeatureConstantsCompatibility();
  const upstream = featureConfigDiagnostics(modules);
  const structurallyValid = constants.valid && compatibility.valid;
  return report({
    code: structurallyValid ? D.LOCAL_PASS : D.LOCAL_FAILURE,
    structurallyValid,
    localCompatibilityVerified: compatibility.valid,
    upstreamIssue: D.UPSTREAM_PENDING,
    constants,
    compatibility,
    upstream,
    groupCount: Object.keys(FEATURE_CONSTANT_GROUPS).length,
    identifierCount: Object.values(GROUP_VALUES).reduce(
      (n, values) => n + values.length,
      0,
    ),
    blockers: FEATURE_CONSTANTS_BLOCKERS,
  });
}

export function runFeatureConstantsSelfChecks() {
  const checks = [];
  const check = (name, run) => {
    let passed = false;
    try {
      passed = run() === true;
    } catch {
      /* fail closed */
    }
    checks.push(freeze({ name, passed }));
  };
  check("constants-schema", () => validateFeatureConstants().valid);
  check(
    "configuration-compatibility",
    () => validateFeatureConstantsCompatibility().valid,
  );
  check(
    "group-count",
    () => Object.keys(getFeatureConstantGroups()).length === 16,
  );
  check(
    "category-coverage",
    () => getFeatureConstantValues("category").length === 10,
  );
  check(
    "immutable-groups",
    () =>
      Object.isFrozen(FEATURE_CONSTANT_GROUPS) &&
      Object.values(FEATURE_CONSTANT_GROUPS).every(Object.isFrozen),
  );
  check("immutable-values", () =>
    Object.isFrozen(getFeatureConstantValues("category")),
  );
  check(
    "group-lookup",
    () => getFeatureConstantGroup("category") === FEATURE_CATEGORY,
  );
  check(
    "unknown-group",
    () =>
      getFeatureConstantGroup("unknown") === null &&
      getFeatureConstantValues("unknown").length === 0,
  );
  check(
    "constant-lookup",
    () => getFeatureConstant("category", "EXTRUDE") === "extrude",
  );
  check(
    "reverse-lookup",
    () => getFeatureConstantKey("category", "extrude") === "EXTRUDE",
  );
  check(
    "unknown-key",
    () => getFeatureConstant("category", "extrude") === null,
  );
  check(
    "prototype-keys",
    () =>
      getFeatureConstantGroup("__proto__") === null &&
      getFeatureConstant("category", "constructor") === null,
  );
  check(
    "invalid-identifier",
    () => !validateFeatureConstantIdentifier("category", "EXTRUDE").valid,
  );
  check(
    "known-identifier",
    () => validateFeatureConstantIdentifier("category", "extrude").valid,
  );
  check(
    "invalid-group",
    () => !validateFeatureConstantIdentifier("unknown", "extrude").valid,
  );
  check(
    "category-domain",
    () => isFeatureCategory("primitive") && !isFeatureCategory("draft"),
  );
  check(
    "operation-domain",
    () =>
      isFeatureOperation("plan-regeneration") && !isFeatureOperation("extrude"),
  );
  check(
    "validation-vs-lifecycle",
    () =>
      isFeatureLifecycleStatus("structurally-validated") &&
      !isFeatureLifecycleStatus("valid"),
  );
  check("lifecycle-transition", () =>
    canTransitionFeatureLifecycle("draft", "declared"),
  );
  check(
    "illegal-transition",
    () => !canTransitionFeatureLifecycle("draft", "structurally-validated"),
  );
  check(
    "terminal-transition",
    () => !canTransitionFeatureLifecycle("disposed", "draft"),
  );
  check("suppression", () =>
    canTransitionFeatureSuppression("active", "suppressed"),
  );
  check("restoration", () =>
    canTransitionFeatureSuppression("suppressed", "active"),
  );
  check(
    "suppression-domain",
    () =>
      !isFeatureLifecycleStatus("suppressed") &&
      !canTransitionFeatureSuppression("active", "disposed"),
  );
  check(
    "regeneration-planning-only",
    () =>
      isFeatureConstantIdentifier("regeneration", "planned") &&
      !isFeatureConstantIdentifier("regeneration", "executing"),
  );
  check(
    "references",
    () =>
      isFeatureReferenceType("topology") &&
      isFeatureReferenceType("feature") &&
      !isFeatureReferenceType("native-handle"),
  );
  check(
    "dependency-relationship",
    () =>
      isFeatureConstantIdentifier("dependencyRelationship", "depends-on") &&
      !isFeatureConstantIdentifier("dependencyRelationship", "required-by"),
  );
  check(
    "reference-not-runtime-resolved",
    () => !isFeatureConstantIdentifier("referenceStatus", "resolved"),
  );
  check(
    "exact-enum",
    () =>
      validateFeatureConstantEnum("category", { ...FEATURE_CATEGORY }).valid,
  );
  check("duplicate-enum", () =>
    validateFeatureConstantEnum("category", {
      ...FEATURE_CATEGORY,
      EXTRUDE: "primitive",
    }).issues.includes(V.DUPLICATE_IDENTIFIER),
  );
  check(
    "tampered-enum",
    () =>
      !validateFeatureConstantEnum("category", {
        ...FEATURE_CATEGORY,
        EXTRA: "unverified-operation",
      }).valid,
  );
  check(
    "array-enum-rejected",
    () => !validateFeatureConstantEnum("category", ["primitive"]).valid,
  );
  check(
    "unknown-group-rejected",
    () =>
      !validateFeatureConstants({ ...FEATURE_CONSTANT_GROUPS, extra: {} })
        .valid,
  );
  check("missing-group-rejected", () => {
    const copy = { ...FEATURE_CONSTANT_GROUPS };
    delete copy.referenceType;
    return !validateFeatureConstants(copy).valid;
  });
  check("accessor-rejected", () => {
    let invoked = false;
    const candidate = {
      get PRIMITIVE() {
        invoked = true;
        return "primitive";
      },
    };
    return (
      !validateFeatureConstantEnum("category", candidate).valid && !invoked
    );
  });
  check(
    "resource-cap",
    () =>
      !validateFeatureConstantEnum("category", {
        EXTRA: "x".repeat(MAX_INSPECTION_BYTES + 1),
      }).valid,
  );
  check("intra-group-uniqueness", () =>
    Object.values(GROUP_VALUES).every(
      (values) => new Set(values).size === values.length,
    ),
  );
  check(
    "restriction-denial",
    () =>
      Object.values(FEATURE_CONSTANTS_RESTRICTIONS).every(
        (value) => value === false,
      ) && !isFeatureConstantExecutable(),
  );
  check("preserved-blockers", () =>
    same(FEATURE_CONSTANTS_BLOCKERS, FEATURE_CONFIG_BLOCKERS),
  );
  check("pending-acceptance", () => {
    const d = featureConstantsDiagnostics();
    return (
      d.structurallyValid &&
      d.localCompatibilityVerified &&
      d.technicalAcceptance === "pending" &&
      !d.executionAuthorized &&
      !d.integrationVerified &&
      !d.workspaceMutationAuthorized &&
      d.phase3DeferredSteps === 5 &&
      d.upstreamIssue === D.UPSTREAM_PENDING
    );
  });
  const passedCount = checks.filter((item) => item.passed).length;
  return report({
    passed: passedCount === checks.length,
    total: checks.length,
    passedCount,
    failedCount: checks.length - passedCount,
    checks: freeze(checks),
  });
}

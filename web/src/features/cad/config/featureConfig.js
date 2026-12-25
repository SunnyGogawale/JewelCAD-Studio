// JewelCAD Studio — 6.3.1. Detached feature policy only.
// Reviewed runtime imports: Phase 6.2.4 and 6.2.5.
// Recovered 6.2.1–6.2.3 drafts are reference evidence, not runtime bindings.
// Public inspectors accept ordinary data or reviewed module namespaces, not proxies.
import {
  GEOMETRY_UTILS_COORDINATES,
  GEOMETRY_UTILS_LIMITS,
  canonicalSerialize,
  immutableCopy,
} from "../geometry/geometryUtils.js";
import {
  GEOMETRY_VALIDATION_CONTRACT_VERSION,
  GEOMETRY_VALIDATION_POLICY,
  GEOMETRY_VALIDATION_GATES,
} from "../geometry/geometryValidation.js";

const own = Object.hasOwn;
const freeze = (value) => {
  if (value !== null && typeof value === "object") {
    Object.values(value).forEach(freeze);
    Object.freeze(value);
  }
  return value;
};
const field = (value, key) => {
  if (!value || typeof value !== "object") return undefined;
  const d = Object.getOwnPropertyDescriptor(value, key);
  return d?.enumerable && own(d, "value") ? d.value : undefined;
};

export const FEATURE_CONFIG_VERSION = "1.0.0";
export const FEATURE_CONFIG_CONTRACT_VERSION = 1;
export const FEATURE_CONFIG_PHASE = "6.3.1";
export const FEATURE_CONFIG_MODE = "contract-only";

export const FEATURE_COORDINATES = freeze({ ...GEOMETRY_UTILS_COORDINATES });

// Exact identifiers found in both recovered geometry config/constants drafts.
// These describe feature categories, not registered kernel operations.
export const FEATURE_SUPPORTED_CATEGORIES = freeze([
  "primitive",
  "extrude",
  "revolve",
  "sweep",
  "loft",
  "boolean",
  "fillet",
  "chamfer",
  "shell",
  "offset",
]);

// Local feature lifecycle; not a geometry or command-status adapter.
export const FEATURE_LIFECYCLE_POLICY = freeze({
  initial: "draft",
  transitions: {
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
  },
  terminal: ["disposed"],
  structuralValidationGrantsExecution: false,
});

export const FEATURE_GRAPH_POLICY = freeze({
  directed: true,
  acyclic: true,
  rejectSelfDependency: true,
  rejectDuplicateIdentifiers: true,
  rejectDuplicateEdges: true,
  requireExistingDependencies: true,
  requireSameWorkspace: true,
  requireExpectedDependencyRevision: true,
  dependencyFirstOrdering: true,
  deterministicTieBreak: "identifier-code-unit-order",
  allowImplicitDependencyCreation: false,
});

export const FEATURE_REVISION_POLICY = freeze({
  initialRevision: 0,
  maximumRevision: Number.MAX_SAFE_INTEGER,
  requireExpectedFeatureRevision: true,
  requireExpectedWorkspaceRevision: true,
  requireExpectedDependencyRevision: true,
  requireSequentialRevision: true,
  rejectStaleReferences: true,
  preserveIdentifierAndCategory: true,
  automaticRevisionMutation: false,
  authenticatedContentTokensVerified: false,
});

const numerical = GEOMETRY_VALIDATION_POLICY;
export const FEATURE_PARAMETER_POLICY = freeze({
  scalarTypes: ["number", "boolean", "string"],
  minimumLength: numerical.minLength,
  maximumLength: numerical.maxLength,
  minimumRadius: numerical.minRadius,
  maximumRadius: numerical.maxRadius,
  minimumNonZeroAngleMagnitude: numerical.minAngle,
  maximumAngleMagnitude: 2 * Math.PI,
  maximumCoordinateMagnitude: 100000,
  maximumIdentifierLength: 128,
  maximumLabelLength: 256,
  maximumDegree: numerical.maxDegree,
  finiteNumbersRequired: true,
  rejectUnknownParameterFields: true,
  rejectNonSerializableData: true,
  expressionsEnabled: false,
  nativeHandlesAllowed: false,
  implicitUnitConversion: false,
});

export const FEATURE_TOLERANCES = freeze({
  linear: numerical.tolerance,
  angular: numerical.tolerance,
  pointEquality: numerical.tolerance,
  zeroLength: 1e-9,
  exactKernelTolerance: null,
  manufacturingTolerance: null,
});

const geometryLimits = GEOMETRY_UTILS_LIMITS;
export const FEATURE_RESOURCE_LIMITS = freeze({
  features: geometryLimits.features,
  references: geometryLimits.references,
  dependencies: geometryLimits.dependencies,
  dependencyEdges: geometryLimits.dependencyEdges,
  dependencyDepth: geometryLimits.dependencyDepth,
  descriptorBytes: geometryLimits.descriptorBytes,
  snapshotBytes: geometryLimits.snapshotBytes,
  metadataBytes: geometryLimits.metadataBytes,
  payloadDepth: geometryLimits.payloadDepth,
  payloadNodes: geometryLimits.payloadNodes,
  operations: geometryLimits.operations,
  // New, conservative feature-local policy ceilings, not kernel capacities.
  parametersPerFeature: 64,
  regenerationPlanSteps: geometryLimits.operations,
  historyEntries: 1000,
  diagnosticIssues: 64,
});

export const FEATURE_SUPPRESSION_POLICY = freeze({
  states: ["active", "suppressed"],
  transitions: { active: ["suppressed"], suppressed: ["active"] },
  detachedProposalOnly: true,
  requireDependencyImpactReview: true,
  requireExpectedRevision: true,
  cascadeAutomatically: false,
  deleteGeometry: false,
  mutateWorkspace: false,
});

export const FEATURE_REGENERATION_POLICY = freeze({
  planOnly: true,
  requireDependencyFirstOrder: true,
  requireRevisionRecheck: true,
  requireValidDependencies: true,
  rejectSuppressedDependencyWithoutResolution: true,
  requireResourceBudget: true,
  maxConcurrentExecutions: 0,
  allowAutomaticRetry: false,
  allowExecution: false,
  allowCommit: false,
});

export const FEATURE_RESTRICTIONS = freeze({
  kernelInitialization: false,
  kernelExecution: false,
  openCascadeInitialization: false,
  openCascadeExecution: false,
  wasmCompilation: false,
  wasmExecution: false,
  geometryWorkerExecution: false,
  nativeAllocation: false,
  nativeResourceAllocation: false,
  nativeHandleAllocation: false,
  nativeResourceRelease: false,
  runtimeSessionCreation: false,
  exactCadModeling: false,
  cadExecution: false,
  geometryExecution: false,
  topologyExecution: false,
  geometryGeneration: false,
  topologyGeneration: false,
  materialization: false,
  geometryMaterialization: false,
  topologyMaterialization: false,
  featureExecution: false,
  booleanExecution: false,
  tessellationExecution: false,
  regenerationExecution: false,
  suppressionExecution: false,
  registryMutation: false,
  geometryRegistryMutation: false,
  topologyRegistryMutation: false,
  historyRecording: false,
  workspaceMutation: false,
  zustandMutation: false,
  commandRegistration: false,
  commandExecution: false,
  proposalCommit: false,
  transactionExecution: false,
  rollbackExecution: false,
  undoExecution: false,
  redoExecution: false,
  snappingExecution: false,
  constraintSolving: false,
  recoveryExecution: false,
  automaticRetry: false,
  nativeMeasurements: false,
  geometryMeasurementExecution: false,
  boundsComputationExecution: false,
  materialVolumeCalculation: false,
  persistentTopologyNaming: false,
  manufacturingValidation: false,
  geometryExport: false,
  projectPersistence: false,
  projectIntegration: false,
  backendIntegration: false,
  runtimeAuthorization: false,
  technicalAcceptance: false,
});

// Preserve the previously reported blockers, even after draft recovery.
export const FEATURE_CONFIG_BLOCKERS = freeze([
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

export const FEATURE_CONFIG_GATES = freeze({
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

export const FEATURE_CONFIG = freeze({
  version: FEATURE_CONFIG_VERSION,
  contractVersion: FEATURE_CONFIG_CONTRACT_VERSION,
  phase: FEATURE_CONFIG_PHASE,
  mode: FEATURE_CONFIG_MODE,
  coordinates: FEATURE_COORDINATES,
  categories: FEATURE_SUPPORTED_CATEGORIES,
  lifecycle: FEATURE_LIFECYCLE_POLICY,
  graph: FEATURE_GRAPH_POLICY,
  revision: FEATURE_REVISION_POLICY,
  parameters: FEATURE_PARAMETER_POLICY,
  tolerances: FEATURE_TOLERANCES,
  resourceLimits: FEATURE_RESOURCE_LIMITS,
  suppression: FEATURE_SUPPRESSION_POLICY,
  regeneration: FEATURE_REGENERATION_POLICY,
  restrictions: FEATURE_RESTRICTIONS,
  blockers: FEATURE_CONFIG_BLOCKERS,
  gates: FEATURE_CONFIG_GATES,
});

export function getFeatureConfig() {
  return FEATURE_CONFIG;
}
export function getFeatureConfigSection(key) {
  return typeof key === "string" && own(FEATURE_CONFIG, key)
    ? FEATURE_CONFIG[key]
    : null;
}
export function getFeatureResourceLimit(key) {
  return typeof key === "string" && own(FEATURE_RESOURCE_LIMITS, key)
    ? FEATURE_RESOURCE_LIMITS[key]
    : null;
}
export function getFeatureTolerance(key) {
  return typeof key === "string" && own(FEATURE_TOLERANCES, key)
    ? FEATURE_TOLERANCES[key]
    : null;
}
export function isSupportedFeatureCategory(category) {
  return FEATURE_SUPPORTED_CATEGORIES.includes(category);
}
function permits(transitions, from, to) {
  return (
    typeof from === "string" &&
    typeof to === "string" &&
    own(transitions, from) &&
    transitions[from].includes(to)
  );
}
export function isFeatureLifecycleTransitionAllowed(from, to) {
  return permits(FEATURE_LIFECYCLE_POLICY.transitions, from, to);
}
export function isFeatureSuppressionTransitionAllowed(from, to) {
  return permits(FEATURE_SUPPRESSION_POLICY.transitions, from, to);
}
export function isFeatureExecutionEnabled() {
  return false;
}

const report = (data) => freeze({ ...data, ...FEATURE_CONFIG_GATES });
const sameData = (a, b) => {
  try {
    return canonicalSerialize(a, 16384) === canonicalSerialize(b, 16384);
  } catch {
    return false;
  }
};

// Fixed v1 configuration, not an override or activation API.
export function validateFeatureConfig(candidate = FEATURE_CONFIG) {
  const valid = sameData(candidate, FEATURE_CONFIG);
  return report({
    valid,
    structurallyValid: valid,
    issues: valid ? [] : ["FEATURE_CONFIG_SCHEMA_OR_POLICY_MISMATCH"],
  });
}

// Partial usage reports verify only the supplied counters.
export function validateFeatureResourceBudget(input) {
  try {
    const usage = immutableCopy(input, 4096);
    if (!usage || typeof usage !== "object" || Array.isArray(usage)) {
      throw new TypeError("INVALID_BUDGET");
    }
    const keys = Object.keys(usage);
    if (!keys.length) throw new TypeError("EMPTY_BUDGET");
    const issues = [];
    for (const key of keys) {
      if (!own(FEATURE_RESOURCE_LIMITS, key)) {
        issues.push("UNSUPPORTED_RESOURCE_COUNTER");
      } else if (
        !Number.isSafeInteger(usage[key]) ||
        usage[key] < 0 ||
        usage[key] > FEATURE_RESOURCE_LIMITS[key]
      ) {
        issues.push("RESOURCE_LIMIT." + key);
      }
    }
    return report({
      valid: issues.length === 0,
      complete:
        issues.length === 0 &&
        keys.length === Object.keys(FEATURE_RESOURCE_LIMITS).length,
      issues: [...new Set(issues)],
    });
  } catch {
    return report({
      valid: false,
      complete: false,
      issues: ["INVALID_BUDGET"],
    });
  }
}

const expectedCoordinates = freeze({
  handedness: "right",
  upAxis: "Y",
  lengthUnit: "mm",
  angleUnit: "rad",
});
const reviewedLimits = freeze({
  features: 1000,
  references: 1000,
  dependencies: 1000,
  dependencyEdges: 20000,
  dependencyDepth: 64,
  descriptorBytes: 1048576,
  snapshotBytes: 1048576,
  metadataBytes: 16384,
  payloadDepth: 20,
  payloadNodes: 100000,
  operations: 100,
});
const numericDraft = freeze({
  minimumLength: 0.001,
  maximumLength: 100000,
  minimumRadius: 0.001,
  maximumRadius: 50000,
  minimumAngle: 1e-6,
  maximumAngle: 2 * Math.PI,
  maximumCoordinateMagnitude: 100000,
  maximumCurveDegree: 10,
  maximumSurfaceDegree: 10,
});
// Existing 6.2.4/6.2.5 binders expect these different names.
// Inspect both contracts; never alias or normalize the mismatch.
const numericBinder = freeze({
  minLength: 0.001,
  maxLength: 100000,
  maxCoordinate: 100000,
  minRadius: 0.001,
  maxRadius: 50000,
  minAngle: 1e-6,
  maxCurveDegree: 10,
  maxSurfaceDegree: 10,
});

function matches(value, expected) {
  return Object.entries(expected).every(
    ([key, item]) => field(value, key) === item,
  );
}
function valuesMatch(value, expected, arrayExpected) {
  try {
    const copy = immutableCopy(value, 4096);
    if (
      !copy ||
      typeof copy !== "object" ||
      Array.isArray(copy) !== arrayExpected
    )
      return false;
    const values = arrayExpected ? copy : Object.values(copy);
    return sameData([...values].sort(), [...expected].sort());
  } catch {
    return false;
  }
}
function restrictionsMatch(value, keys) {
  try {
    const copy = immutableCopy(value, 4096);
    return (
      copy &&
      !Array.isArray(copy) &&
      typeof copy === "object" &&
      keys.every((key) => own(copy, key) && copy[key] === false) &&
      Object.values(copy).every((item) => item === false)
    );
  } catch {
    return false;
  }
}

// Optional namespaces must already have been reviewed by the caller.
// Only inspect own data exports; never call upstream functions or activate modules.
export function inspectFeatureConfigDependencies(modules = {}) {
  const issues = [];
  const localCompatible =
    sameData(FEATURE_COORDINATES, expectedCoordinates) &&
    matches(geometryLimits, reviewedLimits) &&
    matches(numerical, {
      minLength: 0.001,
      maxLength: 100000,
      minRadius: 0.001,
      maxRadius: 50000,
      minAngle: 1e-6,
      tolerance: 1e-6,
      maxDegree: 10,
    }) &&
    GEOMETRY_VALIDATION_CONTRACT_VERSION === 1 &&
    matches(GEOMETRY_VALIDATION_GATES, {
      executionAuthorized: false,
      runtimeVerified: false,
      technicalAcceptance: "pending",
    });
  if (!localCompatible) issues.push("LOCAL_DEPENDENCY_CONTRACT_MISMATCH");
  try {
    const config = field(modules, "config");
    const constants = field(modules, "constants");
    const types = field(modules, "types");
    const kernel = field(modules, "kernel");

    if (!config) issues.push("GEOMETRY_CONFIG_NAMESPACE_UNAVAILABLE");
    else {
      if (
        field(config, "GEOMETRY_CONTRACT_VERSION") !== 1 ||
        !sameData(field(config, "GEOMETRY_COORDINATES"), expectedCoordinates) ||
        !valuesMatch(
          field(config, "GEOMETRY_SUPPORTED_FEATURE_TYPES"),
          FEATURE_SUPPORTED_CATEGORIES,
          true,
        )
      )
        issues.push("GEOMETRY_CONFIG_SHAPE");
      const numeric = field(config, "GEOMETRY_NUMERIC_CONFIG");
      if (!matches(numeric, numericDraft))
        issues.push("GEOMETRY_DRAFT_NUMERIC_POLICY");
      if (!matches(numeric, numericBinder))
        issues.push("GEOMETRY_BINDER_NUMERIC_POLICY");
      if (!matches(field(config, "GEOMETRY_TOLERANCES"), FEATURE_TOLERANCES))
        issues.push("GEOMETRY_TOLERANCES");
      const mapping = field(config, "GEOMETRY_RESOURCE_BUDGET_KEYS");
      const limits = field(config, "GEOMETRY_RESOURCE_LIMITS");
      const mapped = Object.keys(reviewedLimits).map((key) =>
        field(mapping, key),
      );
      if (
        new Set(mapped).size !== mapped.length ||
        !Object.entries(reviewedLimits).every(
          ([key, value]) =>
            typeof field(mapping, key) === "string" &&
            field(limits, field(mapping, key)) === value,
        )
      )
        issues.push("GEOMETRY_RESOURCE_MAPPING");
      if (
        !restrictionsMatch(field(config, "GEOMETRY_RESTRICTIONS"), [
          "kernelInitialization",
          "kernelExecution",
          "openCascadeExecution",
          "wasmExecution",
          "geometryWorkerExecution",
          "exactCadModeling",
          "geometryGeneration",
          "topologyGeneration",
          "featureExecution",
          "booleanExecution",
          "tessellationExecution",
          "nativeHandleAllocation",
          "workspaceMutation",
          "zustandMutation",
          "commandExecution",
          "transactionExecution",
          "historyRecording",
          "undoExecution",
          "redoExecution",
          "geometryExport",
          "manufacturingValidation",
          "projectPersistence",
          "projectIntegration",
          "backendIntegration",
          "technicalAcceptance",
          "runtimeSessionCreation",
          "nativeResourceAllocation",
          "nativeResourceRelease",
          "geometryMaterialization",
          "topologyMaterialization",
          "geometryRegistryMutation",
          "topologyRegistryMutation",
          "geometryMeasurementExecution",
          "boundsComputationExecution",
          "persistentTopologyNaming",
          "recoveryExecution",
          "automaticRetry",
          "runtimeAuthorization",
        ])
      )
        issues.push("GEOMETRY_RESTRICTIONS");
    }
    if (!constants) issues.push("GEOMETRY_CONSTANTS_NAMESPACE_UNAVAILABLE");
    else if (
      field(constants, "GEOMETRY_CONSTANTS_CONTRACT_VERSION") !== 1 ||
      !sameData(
        field(constants, "GEOMETRY_COORDINATE_SYSTEM"),
        expectedCoordinates,
      ) ||
      !valuesMatch(
        field(constants, "GEOMETRY_FEATURE_TYPE"),
        FEATURE_SUPPORTED_CATEGORIES,
        false,
      )
    )
      issues.push("GEOMETRY_CONSTANTS_SHAPE");

    if (!types) issues.push("GEOMETRY_TYPES_NAMESPACE_UNAVAILABLE");
    else if (
      field(types, "GEOMETRY_TYPES_CONTRACT_VERSION") !== 1 ||
      !sameData(
        field(types, "GEOMETRY_TYPES_COORDINATES"),
        expectedCoordinates,
      ) ||
      ![
        "validateGeometryDescriptor",
        "validateGeometryReference",
        "validateGeometryRevisionToken",
        "serializeGeometryData",
      ].every((key) => typeof field(types, key) === "function")
    )
      issues.push("GEOMETRY_TYPES_SHAPE");

    // This is the expected kernel-utils interface from the audited 6.2.4
    // binder, not a claim that the unavailable kernel source exports it.
    if (!kernel) issues.push("KERNEL_UTILS_NAMESPACE_UNAVAILABLE");
    else if (
      !sameData(
        field(kernel, "CAD_KERNEL_UTILS_COORDINATES"),
        expectedCoordinates,
      ) ||
      typeof field(kernel, "isCadKernelFiniteNumber") !== "function"
    )
      issues.push("KERNEL_UTILS_EXPECTED_SHAPE");
  } catch {
    issues.push("UNREADABLE_UPSTREAM_CONTRACT");
  }
  return report({
    localCompatible,
    observedShapeCompatible: issues.length === 0,
    geometryUtilsVersionVerified: false,
    issues,
    blockers: FEATURE_CONFIG_BLOCKERS,
  });
}

export function featureConfigDiagnostics(modules = {}) {
  const config = validateFeatureConfig();
  const dependencies = inspectFeatureConfigDependencies(modules);
  return report({
    code: "FEATURE_CONFIG_LOCAL_DIAGNOSTICS",
    structurallyValid: config.valid && dependencies.localCompatible,
    configuration: config,
    dependencies,
    blockers: FEATURE_CONFIG_BLOCKERS,
  });
}

export function runFeatureConfigSelfChecks() {
  const checks = [];
  const check = (name, run) => {
    let passed = false;
    try {
      passed = run() === true;
    } catch {
      /* fail closed */
    }
    checks.push({ name, passed });
  };
  check("configuration", () => validateFeatureConfig().valid);
  check(
    "immutable",
    () =>
      Object.isFrozen(FEATURE_CONFIG) &&
      Object.isFrozen(FEATURE_LIFECYCLE_POLICY.transitions.draft),
  );
  check("coordinates", () =>
    sameData(FEATURE_COORDINATES, expectedCoordinates),
  );
  check(
    "category-count",
    () => new Set(FEATURE_SUPPORTED_CATEGORIES).size === 10,
  );
  check("supported-category", () => isSupportedFeatureCategory("extrude"));
  check("unknown-category", () => !isSupportedFeatureCategory("unknown"));
  check("valid-transition", () =>
    isFeatureLifecycleTransitionAllowed("draft", "declared"),
  );
  check(
    "invalid-transition",
    () => !isFeatureLifecycleTransitionAllowed("draft", "disposed-now"),
  );
  check(
    "terminal-transition",
    () => !isFeatureLifecycleTransitionAllowed("disposed", "draft"),
  );
  check(
    "no-prototype-transition",
    () => !isFeatureLifecycleTransitionAllowed("constructor", "draft"),
  );
  check("suppression", () =>
    isFeatureSuppressionTransitionAllowed("active", "suppressed"),
  );
  check("restoration", () =>
    isFeatureSuppressionTransitionAllowed("suppressed", "active"),
  );
  check(
    "no-auto-cascade",
    () => !FEATURE_SUPPRESSION_POLICY.cascadeAutomatically,
  );
  check(
    "graph-policy",
    () =>
      FEATURE_GRAPH_POLICY.acyclic &&
      FEATURE_GRAPH_POLICY.rejectSelfDependency &&
      FEATURE_GRAPH_POLICY.rejectDuplicateEdges,
  );
  check(
    "revision-policy",
    () =>
      FEATURE_REVISION_POLICY.requireSequentialRevision &&
      FEATURE_REVISION_POLICY.requireExpectedWorkspaceRevision &&
      FEATURE_REVISION_POLICY.rejectStaleReferences,
  );
  check(
    "no-runtime",
    () =>
      !isFeatureExecutionEnabled() &&
      FEATURE_REGENERATION_POLICY.maxConcurrentExecutions === 0 &&
      !FEATURE_REGENERATION_POLICY.allowCommit,
  );
  check("restrictions", () =>
    Object.values(FEATURE_RESTRICTIONS).every((v) => v === false),
  );
  check(
    "section-access",
    () =>
      getFeatureConfigSection("graph") === FEATURE_GRAPH_POLICY &&
      getFeatureConfigSection("constructor") === null,
  );
  check(
    "safe-limit",
    () =>
      getFeatureResourceLimit("features") === 1000 &&
      getFeatureResourceLimit("__proto__") === null,
  );
  check(
    "tolerance",
    () =>
      getFeatureTolerance("linear") === 1e-6 &&
      getFeatureTolerance("exactKernelTolerance") === null,
  );
  check(
    "budget-boundary",
    () => validateFeatureResourceBudget({ features: 1000 }).valid,
  );
  check(
    "budget-overflow",
    () => !validateFeatureResourceBudget({ features: 1001 }).valid,
  );
  check(
    "partial-budget",
    () => !validateFeatureResourceBudget({ features: 1 }).complete,
  );
  check(
    "complete-budget",
    () =>
      validateFeatureResourceBudget(
        Object.fromEntries(
          Object.keys(FEATURE_RESOURCE_LIMITS).map((key) => [key, 0]),
        ),
      ).complete,
  );
  check(
    "unknown-budget",
    () => !validateFeatureResourceBudget({ unsupported: 1 }).valid,
  );
  check(
    "invalid-budget",
    () =>
      !validateFeatureResourceBudget({ features: Infinity }).valid &&
      !validateFeatureResourceBudget({ features: -1 }).valid &&
      !validateFeatureResourceBudget({ features: 0.5 }).valid &&
      !validateFeatureResourceBudget({}).valid,
  );
  check(
    "tampered-gate",
    () =>
      !validateFeatureConfig({
        ...FEATURE_CONFIG,
        gates: { ...FEATURE_CONFIG_GATES, executionAuthorized: true },
      }).valid,
  );
  check(
    "unknown-config-field",
    () => !validateFeatureConfig({ ...FEATURE_CONFIG, enabled: true }).valid,
  );
  check("accessor-rejection", () => {
    let called = false;
    const input = {
      get features() {
        called = true;
        return 1;
      },
    };
    return !validateFeatureResourceBudget(input).valid && !called;
  });
  check(
    "upstream-local-contracts",
    () => inspectFeatureConfigDependencies().localCompatible,
  );
  check(
    "missing-upstream",
    () => !inspectFeatureConfigDependencies().observedShapeCompatible,
  );
  check("pending-gates", () => {
    const diagnostic = featureConfigDiagnostics();
    return (
      diagnostic.technicalAcceptance === "pending" &&
      diagnostic.phase3DeferredSteps === 5 &&
      diagnostic.integrationVerified === false &&
      diagnostic.executionAuthorized === false
    );
  });
  const passedCount = checks.filter((item) => item.passed).length;
  return report({
    passed: passedCount === checks.length,
    total: checks.length,
    passedCount,
    failedCount: checks.length - passedCount,
    checks,
  });
}

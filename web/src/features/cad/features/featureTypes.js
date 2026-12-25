// JewelCAD Studio 6.3.3 — detached feature descriptor contracts.
// Ordinary serializable data only; no proxies, native handles or workspace stores.
// Factories create frozen data, never CAD features or executable plans.
import {
  FEATURE_COORDINATES,
  FEATURE_PARAMETER_POLICY,
  FEATURE_RESOURCE_LIMITS,
  FEATURE_REVISION_POLICY,
  validateFeatureResourceBudget,
} from "../config/featureConfig.js";
import {
  FEATURE_CONSTANTS_CONTRACT_VERSION,
  FEATURE_CONSTANTS_GATES,
  FEATURE_CONSTANTS_RESTRICTIONS,
  FEATURE_CONSTANTS_BLOCKERS,
  FEATURE_LIFECYCLE_STATUS,
  FEATURE_SUPPRESSION_STATUS,
  FEATURE_REGENERATION_STATUS,
  FEATURE_VALIDATION_STATUS,
  FEATURE_DEPENDENCY_RELATIONSHIP,
  FEATURE_VALIDATION_CODE,
  isFeatureCategory,
  isFeatureLifecycleStatus,
  isFeatureReferenceType,
  isFeatureConstantIdentifier,
  canTransitionFeatureLifecycle,
  canTransitionFeatureSuppression,
  validateFeatureConstantsCompatibility,
  featureConstantsDiagnostics,
} from "../constants/featureConstants.js";
import {
  GEOMETRY_VALIDATION_CONTRACT_VERSION,
  GEOMETRY_VALIDATION_GATES,
  validateGeometryReference,
} from "../geometry/geometryValidation.js";
import {
  canonicalSerialize,
  immutableCopy,
  nextRevision,
} from "../geometry/geometryUtils.js";

const freeze = Object.freeze;
const own = Object.hasOwn;
const V = FEATURE_VALIDATION_CODE;
const P = FEATURE_PARAMETER_POLICY;
const L = FEATURE_RESOURCE_LIMITS;
const S = FEATURE_LIFECYCLE_STATUS;
const A = FEATURE_SUPPRESSION_STATUS;
const R = FEATURE_REGENERATION_STATUS;
export const FEATURE_TYPES_CONTRACT_VERSION = 1;
export const FEATURE_TYPES_VERSION = "1.0.0";
export const FEATURE_TYPES_PHASE = "6.3.3";
export const FEATURE_TYPES_MODE = "contract-only";

const BASE_GATES = freeze({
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
export const FEATURE_TYPES_GATES = freeze({
  ...BASE_GATES,
  materialized: false,
  referenceResolutionVerified: false,
  dependencyGraphVerified: false,
  parameterSemanticsVerified: false,
  authenticatedContentTokensVerified: false,
  regenerationExecuted: false,
});
export const FEATURE_TYPES_RESTRICTIONS = FEATURE_CONSTANTS_RESTRICTIONS;
export const FEATURE_TYPES_BLOCKERS = freeze([
  ...FEATURE_CONSTANTS_BLOCKERS,
  "FEATURE_TYPES_PARAMETER_SEMANTICS_UNVERIFIED",
  "FEATURE_TYPES_GRAPH_RESOLUTION_UNVERIFIED",
]);

// Feature-local v1 field lists. These are not kernel or workspace schemas.
const INPUT_FIELDS = freeze([
  "id",
  "category",
  "label",
  "owner",
  "parameters",
  "dependencies",
  "references",
  "metadata",
]);
export const FEATURE_DESCRIPTOR_FIELDS = freeze([
  ...INPUT_FIELDS,
  "revision",
  "lifecycleStatus",
  "validationStatus",
  "suppressionStatus",
  "regenerationStatus",
  "coordinates",
  "contractVersion",
  "materialized",
  "executionAuthorized",
]);
export const FEATURE_OWNER_FIELDS = freeze([
  "workspaceId",
  "workspaceRevision",
]);
export const FEATURE_PARAMETER_FIELDS = freeze(["id", "type", "kind", "value"]);
export const FEATURE_REFERENCE_FIELDS = freeze([
  "id",
  "type",
  "revision",
  "contractVersion",
  "resolved",
]);
export const FEATURE_REFERENCE_DESCRIPTOR_FIELDS = freeze([
  "reference",
  "owner",
]);
export const FEATURE_DEPENDENCY_FIELDS = freeze([
  "relationship",
  "reference",
  "owner",
]);
export const FEATURE_EXPECTATION_FIELDS = freeze([
  "workspaceId",
  "expectedFeatureRevision",
  "expectedWorkspaceRevision",
]);
export const FEATURE_SUPPRESSION_DESCRIPTOR_FIELDS = freeze([
  "featureId",
  "expectation",
  "from",
  "to",
  "contractVersion",
  "dependencyImpactReviewed",
  "committed",
  "executionAuthorized",
]);
export const FEATURE_REGENERATION_DESCRIPTOR_FIELDS = freeze([
  "featureId",
  "expectation",
  "steps",
  "status",
  "contractVersion",
  "dependencyOrderVerified",
  "dependenciesResolved",
  "committed",
  "executionAuthorized",
]);

class Fault extends Error {
  constructor(code, path) {
    super(code);
    this.code = code;
    this.path = path;
  }
}
function need(condition, code, path) {
  if (!condition) throw new Fault(code, path);
}
function exact(value, fields, path) {
  need(
    value !== null &&
      typeof value === "object" &&
      !Array.isArray(value) &&
      Object.keys(value).length === fields.length &&
      fields.every((k) => own(value, k)),
    V.CONTRACT_MISMATCH,
    path,
  );
}
function copy(value, maxBytes, path) {
  try {
    return immutableCopy(value, maxBytes);
  } catch {
    throw new Fault(V.CONTRACT_MISMATCH, path);
  }
}
function same(a, b) {
  try {
    return (
      canonicalSerialize(a, L.descriptorBytes) ===
      canonicalSerialize(b, L.descriptorBytes)
    );
  } catch {
    return false;
  }
}
function hasControlCharacters(value) {
  for (const character of value) {
    const codePoint = character.codePointAt(0);
    if (codePoint < 32 || codePoint === 127) return true;
  }
  return false;
}
export const isFeatureIdentifier = (value) =>
  typeof value === "string" &&
  value.length > 0 &&
  value.length <= P.maximumIdentifierLength &&
  value.trim() === value &&
  !hasControlCharacters(value);
export const isFeatureRevision = (value) =>
  Number.isSafeInteger(value) &&
  value >= FEATURE_REVISION_POLICY.initialRevision &&
  value <= FEATURE_REVISION_POLICY.maximumRevision;

function id(value, path) {
  need(isFeatureIdentifier(value), V.INVALID_IDENTIFIER, path);
}
function revision(value, path) {
  need(isFeatureRevision(value), V.STALE_REVISION, path);
}
function array(value, limit, path) {
  need(Array.isArray(value), V.CONTRACT_MISMATCH, path);
  need(value.length <= limit, V.RESOURCE_LIMIT, path);
}
function owner(value, path) {
  exact(value, FEATURE_OWNER_FIELDS, path);
  id(value.workspaceId, path);
  revision(value.workspaceRevision, path);
}
function sameOwner(a, b) {
  return (
    a.workspaceId === b.workspaceId &&
    a.workspaceRevision === b.workspaceRevision
  );
}
function budget(usage, path) {
  need(
    validateFeatureResourceBudget(usage).valid === true,
    V.RESOURCE_LIMIT,
    path,
  );
}
function denyFlags(value, names, path) {
  need(
    names.every((key) => value[key] === false),
    V.EXECUTION_RESTRICTED,
    path,
  );
}
function ensureContracts() {
  need(
    FEATURE_CONSTANTS_CONTRACT_VERSION === 1 &&
      GEOMETRY_VALIDATION_CONTRACT_VERSION === 1 &&
      same(FEATURE_CONSTANTS_GATES, BASE_GATES) &&
      Object.values(FEATURE_TYPES_RESTRICTIONS).every(
        (value) => value === false,
      ) &&
      GEOMETRY_VALIDATION_GATES.executionAuthorized === false &&
      GEOMETRY_VALIDATION_GATES.technicalAcceptance === "pending" &&
      validateFeatureConstantsCompatibility().valid === true,
    V.CONTRACT_MISMATCH,
    "$.upstream",
  );
}

// A local structural pass is deliberately not complete integration validity.
function inspect(scope, run) {
  let issue = null;
  let details = {};
  try {
    ensureContracts();
    details = run() ?? {};
  } catch (error) {
    issue = freeze({
      code: error instanceof Fault ? error.code : V.CONTRACT_MISMATCH,
      path: error instanceof Fault ? error.path : "$",
      severity: "error",
    });
  }
  return freeze({
    scope,
    contractVersion: FEATURE_TYPES_CONTRACT_VERSION,
    structurallyValid: issue === null,
    valid: false,
    complete: false,
    errorCount: issue ? 1 : 0,
    issues: freeze(issue ? [issue] : []),
    blockerCount: FEATURE_TYPES_BLOCKERS.length,
    blockers: FEATURE_TYPES_BLOCKERS,
    ...details,
    ...FEATURE_TYPES_GATES,
  });
}
function checked(result, value) {
  if (!result.structurallyValid) throw new TypeError(result.issues[0].code);
  return value;
}

function isValidNumericParameterValue(kind, value) {
  switch (kind) {
    case null:
      return true;
    case "length":
      return value >= P.minimumLength && value <= P.maximumLength;
    case "radius":
      return value >= P.minimumRadius && value <= P.maximumRadius;
    case "angle":
      return (
        value === 0 ||
        (Math.abs(value) >= P.minimumNonZeroAngleMagnitude &&
          Math.abs(value) <= P.maximumAngleMagnitude)
      );
    case "coordinate":
      return Math.abs(value) <= P.maximumCoordinateMagnitude;
    case "degree":
      return Number.isInteger(value) && value >= 1 && value <= P.maximumDegree;
    default:
      return false;
  }
}
function parameter(p, path) {
  exact(p, FEATURE_PARAMETER_FIELDS, path);
  id(p.id, path);
  need(
    isFeatureConstantIdentifier("parameterType", p.type) &&
      typeof p.value === p.type,
    V.INVALID_PARAMETER,
    path,
  );
  // Null kind is an unclassified scalar. Operation-specific schemas are deferred.
  need(
    p.kind === null || isFeatureConstantIdentifier("parameterKind", p.kind),
    V.INVALID_PARAMETER,
    path,
  );
  if (p.type === "string") {
    need(
      p.value.length <= P.maximumLabelLength &&
        (p.kind === null || (p.kind === "label" && p.value.trim().length > 0)),
      V.INVALID_PARAMETER,
      path,
    );
    return;
  }
  if (p.type === "boolean") {
    need(p.kind === null, V.INVALID_PARAMETER, path);
    return;
  }
  const n = p.value;
  need(Number.isFinite(n) && p.kind !== "label", V.INVALID_PARAMETER, path);
  need(isValidNumericParameterValue(p.kind, n), V.INVALID_PARAMETER, path);
}
function reference(r, path) {
  exact(r, FEATURE_REFERENCE_FIELDS, path);
  need(
    isFeatureReferenceType(r.type) &&
      r.contractVersion === 1 &&
      r.resolved === false,
    V.INVALID_REFERENCE,
    path,
  );
  const upstream = validateGeometryReference(r);
  need(
    upstream.structurallyValid === true && upstream.errorCount === 0,
    V.INVALID_REFERENCE,
    path,
  );
}
function referenceDescriptor(value, path, dependency = false) {
  exact(
    value,
    dependency
      ? FEATURE_DEPENDENCY_FIELDS
      : FEATURE_REFERENCE_DESCRIPTOR_FIELDS,
    path,
  );
  owner(value.owner, `${path}.owner`);
  reference(value.reference, `${path}.reference`);
  if (dependency) {
    need(
      value.relationship === FEATURE_DEPENDENCY_RELATIONSHIP.DEPENDS_ON &&
        value.reference.type === "feature",
      V.INVALID_DEPENDENCY,
      path,
    );
  } else {
    // Feature-to-feature edges must use dependencies, not bypass the graph.
    need(value.reference.type !== "feature", V.INVALID_REFERENCE, path);
  }
}

export function validateFeatureParameter(input) {
  return inspect("parameter", () => parameter(copy(input, 4096, "$"), "$"));
}
export function createFeatureParameter(input) {
  const p = copy(input, 4096, "$");
  return checked(validateFeatureParameter(p), p);
}
export function validateFeatureReference(input) {
  return inspect("reference", () => reference(copy(input, 4096, "$"), "$"));
}
export function createFeatureReference(referenceId, referenceType, referenceRevision) {
  const r = copy(
    {
      id: referenceId,
      type: referenceType,
      revision: referenceRevision,
      contractVersion: 1,
      resolved: false,
    },
    4096,
    "$",
  );
  return checked(validateFeatureReference(r), r);
}
export function validateFeatureDependency(input) {
  return inspect("dependency", () =>
    referenceDescriptor(copy(input, 8192, "$"), "$", true),
  );
}
export function createFeatureDependency(dependencyReference, dependencyOwner) {
  const d = copy(
    {
      relationship: FEATURE_DEPENDENCY_RELATIONSHIP.DEPENDS_ON,
      reference: dependencyReference,
      owner: dependencyOwner,
    },
    8192,
    "$",
  );
  return checked(validateFeatureDependency(d), d);
}
export function validateFeatureReferenceDescriptor(input) {
  return inspect("reference-descriptor", () =>
    referenceDescriptor(copy(input, 8192, "$"), "$"),
  );
}
export function createFeatureReferenceDescriptor(descriptorReference, descriptorOwner) {
  const r = copy(
    { reference: descriptorReference, owner: descriptorOwner },
    8192,
    "$",
  );
  return checked(validateFeatureReferenceDescriptor(r), r);
}

function descriptor(d, workspace) {
  exact(d, FEATURE_DESCRIPTOR_FIELDS, "$");
  id(d.id, "$.id");
  need(
    isFeatureCategory(d.category) &&
      isFeatureLifecycleStatus(d.lifecycleStatus),
    V.CONTRACT_MISMATCH,
    "$",
  );
  need(
    typeof d.label === "string" &&
      d.label.trim().length > 0 &&
      d.label.length <= P.maximumLabelLength,
    V.INVALID_IDENTIFIER,
    "$.label",
  );
  revision(d.revision, "$.revision");
  owner(d.owner, "$.owner");
  if (workspace !== undefined) {
    owner(workspace, "$.workspace");
    need(sameOwner(d.owner, workspace), V.STALE_REVISION, "$.owner");
  }
  need(
    d.contractVersion === 1 && same(d.coordinates, FEATURE_COORDINATES),
    V.CONTRACT_MISMATCH,
    "$.coordinates",
  );
  denyFlags(d, ["materialized", "executionAuthorized"], "$");
  need(
    d.validationStatus === FEATURE_VALIDATION_STATUS.UNVERIFIED &&
      isFeatureConstantIdentifier("suppression", d.suppressionStatus) &&
      isFeatureConstantIdentifier("regeneration", d.regenerationStatus) &&
      d.regenerationStatus !== R.PLANNED,
    V.CONTRACT_MISMATCH,
    "$.status",
  );

  array(d.parameters, L.parametersPerFeature, "$.parameters");
  array(d.dependencies, L.dependencies, "$.dependencies");
  array(d.references, L.references, "$.references");
  exact(d.metadata, ["description"], "$.metadata");
  need(
    typeof d.metadata.description === "string" &&
      d.metadata.description.length <= P.maximumLabelLength,
    V.CONTRACT_MISMATCH,
    "$.metadata",
  );
  budget(
    {
      features: 1,
      parametersPerFeature: d.parameters.length,
      dependencies: d.dependencies.length,
      dependencyEdges: d.dependencies.length,
      references: d.references.length + d.dependencies.length,
      metadataBytes: new TextEncoder().encode(
        canonicalSerialize(d.metadata, L.metadataBytes),
      ).length,
      descriptorBytes: new TextEncoder().encode(
        canonicalSerialize(d, L.descriptorBytes),
      ).length,
    },
    "$",
  );

  const parameterIds = new Set(),
    refs = new Set();
  for (const p of d.parameters) {
    parameter(p, "$.parameters");
    need(!parameterIds.has(p.id), V.DUPLICATE_IDENTIFIER, "$.parameters");
    parameterIds.add(p.id);
  }
  for (const [items, dependency] of [
    [d.dependencies, true],
    [d.references, false],
  ]) {
    const path = dependency ? "$.dependencies" : "$.references";
    for (const entry of items) {
      referenceDescriptor(entry, path, dependency);
      need(sameOwner(entry.owner, d.owner), V.STALE_REVISION, path);
      if (dependency)
        need(entry.reference.id !== d.id, V.DEPENDENCY_CYCLE, path);
      const key = JSON.stringify([entry.reference.type, entry.reference.id]);
      need(!refs.has(key), V.DUPLICATE_IDENTIFIER, path);
      refs.add(key);
    }
  }
  return d;
}
function readDescriptor(input, workspace) {
  return descriptor(
    copy(input, L.descriptorBytes, "$"),
    workspace === undefined ? undefined : copy(workspace, 4096, "$.workspace"),
  );
}
export function validateFeatureDescriptor(input, workspace) {
  return inspect("feature-descriptor", () => {
    readDescriptor(input, workspace);
    return { workspaceSnapshotMatched: workspace !== undefined };
  });
}
export function createFeatureDescriptor(input) {
  const source = copy(input, L.descriptorBytes, "$");
  exact(source, INPUT_FIELDS, "$");
  const d = copy(
    {
      ...source,
      revision: FEATURE_REVISION_POLICY.initialRevision,
      lifecycleStatus: S.DRAFT,
      validationStatus: FEATURE_VALIDATION_STATUS.UNVERIFIED,
      suppressionStatus: A.ACTIVE,
      regenerationStatus: R.UNPLANNED,
      coordinates: FEATURE_COORDINATES,
      contractVersion: 1,
      materialized: false,
      executionAuthorized: false,
    },
    L.descriptorBytes,
    "$",
  );
  return checked(validateFeatureDescriptor(d), d);
}
export function serializeFeatureDescriptor(input) {
  const d = copy(input, L.descriptorBytes, "$");
  checked(validateFeatureDescriptor(d), d);
  return canonicalSerialize(d, L.descriptorBytes);
}
export function validateFeatureDescriptorCollection(input, workspace) {
  return inspect("feature-collection", () => {
    const collection = copy(input, L.snapshotBytes, "$");
    const w = copy(workspace, 4096, "$.workspace");
    owner(w, "$.workspace");
    array(collection, L.features, "$");
    const ids = new Set();
    let references = 0,
      dependencies = 0;
    // Preflight total work before inspecting any individual reference.
    for (const d of collection) {
      exact(d, FEATURE_DESCRIPTOR_FIELDS, "$");
      id(d.id, "$.id");
      array(d.dependencies, L.dependencies, "$.dependencies");
      array(d.references, L.references, "$.references");
      need(!ids.has(d.id), V.DUPLICATE_IDENTIFIER, "$");
      ids.add(d.id);
      references += d.references.length + d.dependencies.length;
      dependencies += d.dependencies.length;
    }
    budget(
      {
        features: collection.length,
        references,
        dependencies,
        dependencyEdges: dependencies,
        snapshotBytes: new TextEncoder().encode(
          canonicalSerialize(collection, L.snapshotBytes),
        ).length,
      },
      "$",
    );
    for (const d of collection) descriptor(d, w);
    return { workspaceSnapshotMatched: true, featureCount: collection.length };
  });
}

// Expected revisions are caller-supplied snapshot comparisons, not live locks.
function expectation(value, d) {
  exact(value, FEATURE_EXPECTATION_FIELDS, "$.expectation");
  id(value.workspaceId, "$.expectation");
  revision(value.expectedFeatureRevision, "$.expectation");
  revision(value.expectedWorkspaceRevision, "$.expectation");
  need(
    value.workspaceId === d.owner.workspaceId &&
      value.expectedFeatureRevision === d.revision &&
      value.expectedWorkspaceRevision === d.owner.workspaceRevision,
    V.STALE_REVISION,
    "$.expectation",
  );
}
export function validateFeatureRevisionExpectation(input, expected) {
  return inspect("revision-expectation", () => {
    const d = readDescriptor(input);
    expectation(copy(expected, 4096, "$.expectation"), d);
    return { revisionSnapshotMatched: true };
  });
}
export function validateFeatureRevisionProposal(current, candidate, expected) {
  return inspect("revision-proposal", () => {
    const a = readDescriptor(current);
    const b = readDescriptor(candidate);
    const e = copy(expected, 4096, "$.expectation");
    expectation(e, a);
    need(
      a.id === b.id && a.category === b.category && sameOwner(a.owner, b.owner),
      V.CONTRACT_MISMATCH,
      "$.candidate",
    );
    let next;
    try {
      next = nextRevision(a.revision, e.expectedFeatureRevision);
    } catch {
      throw new Fault(V.STALE_REVISION, "$.candidate.revision");
    }
    need(b.revision === next, V.STALE_REVISION, "$.candidate.revision");
    need(
      a.lifecycleStatus !== S.DISPOSED &&
        (a.lifecycleStatus === b.lifecycleStatus
          ? a.lifecycleStatus === S.DRAFT || a.lifecycleStatus === S.DECLARED
          : canTransitionFeatureLifecycle(
              a.lifecycleStatus,
              b.lifecycleStatus,
            )),
      V.INVALID_TRANSITION,
      "$.candidate.lifecycleStatus",
    );
    // Suppression and planning have separate detached proposal contracts.
    need(
      a.suppressionStatus === b.suppressionStatus &&
        a.regenerationStatus === R.UNPLANNED &&
        b.regenerationStatus === R.UNPLANNED,
      V.CONTRACT_MISMATCH,
      "$.candidate",
    );
    return { revisionSnapshotMatched: true };
  });
}

function proposalTarget(d) {
  need(
    [S.DRAFT, S.DECLARED, S.STRUCTURALLY_VALIDATED].includes(d.lifecycleStatus),
    V.INVALID_TRANSITION,
    "$.feature.lifecycleStatus",
  );
}
export function validateFeatureSuppressionDescriptor(input, current) {
  return inspect("suppression-proposal", () => {
    const p = copy(input, L.descriptorBytes, "$");
    const d = readDescriptor(current);
    exact(p, FEATURE_SUPPRESSION_DESCRIPTOR_FIELDS, "$");
    expectation(p.expectation, d);
    proposalTarget(d);
    need(
      p.featureId === d.id &&
        p.contractVersion === 1 &&
        p.from === d.suppressionStatus &&
        canTransitionFeatureSuppression(p.from, p.to),
      V.INVALID_TRANSITION,
      "$",
    );
    denyFlags(
      p,
      ["dependencyImpactReviewed", "committed", "executionAuthorized"],
      "$",
    );
    return { revisionSnapshotMatched: true };
  });
}
export function createFeatureSuppressionDescriptor(current, expected, to) {
  const d = readDescriptor(current);
  const p = copy(
    {
      featureId: d.id,
      expectation: expected,
      from: d.suppressionStatus,
      to,
      contractVersion: 1,
      dependencyImpactReviewed: false,
      committed: false,
      executionAuthorized: false,
    },
    L.descriptorBytes,
    "$",
  );
  return checked(validateFeatureSuppressionDescriptor(p, d), p);
}

// A proposed order is supplied by the caller. This does not resolve a graph,
// compute a topological ordering, authorize regeneration or execute any step.
export function validateFeatureRegenerationDescriptor(input, current) {
  return inspect("regeneration-plan-descriptor", () => {
    const p = copy(input, L.descriptorBytes, "$");
    const d = readDescriptor(current);
    exact(p, FEATURE_REGENERATION_DESCRIPTOR_FIELDS, "$");
    expectation(p.expectation, d);
    proposalTarget(d);
    need(
      d.suppressionStatus === A.ACTIVE &&
        d.regenerationStatus === R.UNPLANNED &&
        p.featureId === d.id &&
        p.contractVersion === 1 &&
        p.status === R.PLANNED,
      V.CONTRACT_MISMATCH,
      "$",
    );
    denyFlags(
      p,
      [
        "dependencyOrderVerified",
        "dependenciesResolved",
        "committed",
        "executionAuthorized",
      ],
      "$",
    );
    array(p.steps, L.regenerationPlanSteps, "$.steps");
    budget(
      {
        regenerationPlanSteps: p.steps.length,
        operations: p.steps.length,
        references: p.steps.length,
      },
      "$.steps",
    );
    need(p.steps.length > 0, V.INVALID_DEPENDENCY, "$.steps");
    const seen = new Map();
    for (const step of p.steps) {
      reference(step, "$.steps");
      need(
        step.type === "feature" && !seen.has(step.id),
        V.INVALID_DEPENDENCY,
        "$.steps",
      );
      seen.set(step.id, step.revision);
    }
    const last = p.steps[p.steps.length - 1];
    need(
      last.id === d.id && last.revision === d.revision,
      V.STALE_REVISION,
      "$.steps",
    );
    for (const dependency of d.dependencies) {
      need(
        seen.get(dependency.reference.id) === dependency.reference.revision,
        V.INVALID_DEPENDENCY,
        "$.steps",
      );
    }
    return {
      revisionSnapshotMatched: true,
      declaredDirectDependenciesIncluded: true,
    };
  });
}
export function createFeatureRegenerationDescriptor(current, expected, steps) {
  const d = readDescriptor(current);
  const p = copy(
    {
      featureId: d.id,
      expectation: expected,
      steps,
      status: R.PLANNED,
      contractVersion: 1,
      dependencyOrderVerified: false,
      dependenciesResolved: false,
      committed: false,
      executionAuthorized: false,
    },
    L.descriptorBytes,
    "$",
  );
  return checked(validateFeatureRegenerationDescriptor(p, d), p);
}

export function validateFeatureTypesCompatibility() {
  return inspect("feature-types-compatibility", () => ({
    localCompatibilityVerified: true,
  }));
}
export function featureTypesDiagnostics(modules = {}) {
  const compatibility = validateFeatureTypesCompatibility();
  return freeze({
    code: compatibility.structurallyValid
      ? "FEATURE_TYPES_LOCAL_PASS"
      : "FEATURE_TYPES_LOCAL_FAILURE",
    structurallyValid: compatibility.structurallyValid,
    compatibility,
    upstream: featureConstantsDiagnostics(modules),
    blockers: FEATURE_TYPES_BLOCKERS,
    ...FEATURE_TYPES_GATES,
  });
}

// eslint-disable-next-line max-lines-per-function -- checks share fixtures and result aggregation.
export function runFeatureTypesSelfChecks() {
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
  const w = { workspaceId: "w", workspaceRevision: 2 };
  const e = {
    workspaceId: "w",
    expectedWorkspaceRevision: 2,
    expectedFeatureRevision: 0,
  };
  const raw = () => ({
    id: "f",
    category: "extrude",
    label: "Extrude",
    owner: { ...w },
    parameters: [{ id: "height", type: "number", kind: "length", value: 5 }],
    dependencies: [],
    references: [],
    metadata: { description: "" },
  });
  const make = () => createFeatureDescriptor(raw());
  const ok = (r) => r.structurallyValid === true && r.valid === false;
  const bad = (r) => r.structurallyValid === false;
  const rejects = (run) => {
    try {
      run();
      return false;
    } catch {
      return true;
    }
  };
  check("compatibility", () => ok(validateFeatureTypesCompatibility()));
  check(
    "factory-initial",
    () => make().revision === 0 && make().lifecycleStatus === S.DRAFT,
  );
  check("descriptor", () => ok(validateFeatureDescriptor(make(), w)));
  check("immutable", () => {
    const d = make();
    return (
      Object.isFrozen(d) &&
      Object.isFrozen(d.owner) &&
      Object.isFrozen(d.parameters[0])
    );
  });
  check("detached-copy", () => {
    const input = raw();
    const d = createFeatureDescriptor(input);
    input.parameters[0].value = 9;
    return d.parameters[0].value === 5;
  });
  check("serialization", () =>
    ok(
      validateFeatureDescriptor(JSON.parse(serializeFeatureDescriptor(make()))),
    ),
  );
  check("unknown-field", () =>
    bad(validateFeatureDescriptor({ ...make(), cadExecution: true })),
  );
  check("factory-override", () =>
    rejects(() => createFeatureDescriptor({ ...raw(), revision: 5 })),
  );
  check("owner-extra-field", () =>
    bad(validateFeatureDescriptor({ ...make(), owner: { ...w, extra: true } })),
  );
  check(
    "id",
    () => !isFeatureIdentifier(" padded ") && isFeatureIdentifier("f"),
  );
  check(
    "revision",
    () =>
      !isFeatureRevision(-1) && !isFeatureRevision(1.5) && isFeatureRevision(0),
  );
  check("category", () =>
    rejects(() => createFeatureDescriptor({ ...raw(), category: "invalid" })),
  );
  check("coordinate", () =>
    bad(
      validateFeatureDescriptor({
        ...make(),
        coordinates: { ...FEATURE_COORDINATES, upAxis: "Z" },
      }),
    ),
  );
  check("authorization", () =>
    bad(validateFeatureDescriptor({ ...make(), executionAuthorized: true })),
  );
  check("materialization", () =>
    bad(validateFeatureDescriptor({ ...make(), materialized: true })),
  );
  check("validation-claim", () =>
    bad(validateFeatureDescriptor({ ...make(), validationStatus: "valid" })),
  );
  check("unattached-plan-claim", () =>
    bad(
      validateFeatureDescriptor({ ...make(), regenerationStatus: R.PLANNED }),
    ),
  );
  check("workspace-isolation", () =>
    bad(validateFeatureDescriptor(make(), { ...w, workspaceId: "other" })),
  );
  check("workspace-stale", () =>
    bad(validateFeatureDescriptor(make(), { ...w, workspaceRevision: 3 })),
  );
  check("parameter-length", () =>
    ok(validateFeatureParameter(raw().parameters[0])),
  );
  check("parameter-range", () =>
    bad(validateFeatureParameter({ ...raw().parameters[0], value: 0 })),
  );
  check("parameter-type", () =>
    bad(validateFeatureParameter({ ...raw().parameters[0], value: "5" })),
  );
  check("parameter-boolean", () =>
    ok(
      validateFeatureParameter({
        id: "closed",
        type: "boolean",
        kind: null,
        value: true,
      }),
    ),
  );
  check("parameter-angle", () =>
    ok(
      validateFeatureParameter({
        id: "a",
        type: "number",
        kind: "angle",
        value: -Math.PI,
      }),
    ),
  );
  check("parameter-angle-limit", () =>
    bad(
      validateFeatureParameter({
        id: "a",
        type: "number",
        kind: "angle",
        value: 7,
      }),
    ),
  );
  check("parameter-degree", () =>
    bad(
      validateFeatureParameter({
        id: "d",
        type: "number",
        kind: "degree",
        value: 1.5,
      }),
    ),
  );
  check("parameter-invalid-number", () =>
    bad(validateFeatureParameter({ ...raw().parameters[0], value: Infinity })),
  );
  check("parameter-duplicate", () => {
    const r = raw();
    r.parameters.push(r.parameters[0]);
    return rejects(() => createFeatureDescriptor(r));
  });
  check("parameter-budget", () => {
    const r = raw();
    r.parameters = Array.from(
      { length: L.parametersPerFeature + 1 },
      (_, i) => ({ id: `p${i}`, type: "number", kind: null, value: i }),
    );
    return rejects(() => createFeatureDescriptor(r));
  });
  check("metadata-schema", () =>
    rejects(() =>
      createFeatureDescriptor({
        ...raw(),
        metadata: { executionAuthorized: true },
      }),
    ),
  );
  check("accessor", () => {
    let called = false;
    const input = {
      ...raw(),
      get label() {
        called = true;
        return "X";
      },
    };
    return rejects(() => createFeatureDescriptor(input)) && !called;
  });
  check("reference-shape", () =>
    ok(validateFeatureReference(createFeatureReference("g", "geometry", 1))),
  );
  check("reference-unresolved", () =>
    bad(
      validateFeatureReference({
        ...createFeatureReference("g", "geometry", 1),
        resolved: true,
      }),
    ),
  );
  check("reference-duplicate-revision", () =>
    rejects(() =>
      createFeatureDescriptor({
        ...raw(),
        references: [
          createFeatureReferenceDescriptor(
            createFeatureReference("g", "geometry", 1),
            w,
          ),
          createFeatureReferenceDescriptor(
            createFeatureReference("g", "geometry", 2),
            w,
          ),
        ],
      }),
    ),
  );
  check("reference-namespace", () =>
    rejects(() => createFeatureReference("g", "native-handle", 1)),
  );
  check("topology-reference", () =>
    ok(
      validateFeatureReferenceDescriptor(
        createFeatureReferenceDescriptor(
          createFeatureReference("t", "topology", 0),
          w,
        ),
      ),
    ),
  );
  const dep = () =>
    createFeatureDependency(createFeatureReference("base", "feature", 1), w);
  check("dependency", () => ok(validateFeatureDependency(dep())));
  check("dependency-self", () => {
    const r = raw();
    r.dependencies = [
      createFeatureDependency(createFeatureReference("f", "feature", 0), w),
    ];
    return rejects(() => createFeatureDescriptor(r));
  });
  check("dependency-duplicate", () =>
    rejects(() =>
      createFeatureDescriptor({ ...raw(), dependencies: [dep(), dep()] }),
    ),
  );
  check("dependency-workspace", () =>
    rejects(() =>
      createFeatureDescriptor({
        ...raw(),
        dependencies: [
          createFeatureDependency(
            createFeatureReference("base", "feature", 1),
            { ...w, workspaceId: "other" },
          ),
        ],
      }),
    ),
  );
  check("feature-reference-bypass", () =>
    rejects(() =>
      createFeatureReferenceDescriptor(
        createFeatureReference("base", "feature", 1),
        w,
      ),
    ),
  );
  check("collection", () =>
    ok(validateFeatureDescriptorCollection([make()], w)),
  );
  check("collection-duplicate", () =>
    bad(validateFeatureDescriptorCollection([make(), make()], w)),
  );
  check("collection-aggregate-budget", () => {
    const references = Array.from({ length: 501 }, (_, i) => ({
      owner: w,
      reference: {
        id: `g${i}`,
        type: "geometry",
        revision: 0,
        contractVersion: 1,
        resolved: false,
      },
    }));
    const a = { ...make(), references },
      b = { ...a, id: "f2" };
    const r = validateFeatureDescriptorCollection([a, b], w);
    return bad(r) && r.issues[0].code === V.RESOURCE_LIMIT;
  });
  check("collection-workspace", () =>
    bad(
      validateFeatureDescriptorCollection([make()], {
        ...w,
        workspaceRevision: 3,
      }),
    ),
  );
  check("expectation", () => ok(validateFeatureRevisionExpectation(make(), e)));
  check("stale-expectation", () =>
    bad(
      validateFeatureRevisionExpectation(make(), {
        ...e,
        expectedFeatureRevision: 1,
      }),
    ),
  );
  check("revision-proposal", () => {
    const d = make();
    return ok(
      validateFeatureRevisionProposal(
        d,
        { ...d, revision: 1, lifecycleStatus: S.DECLARED },
        e,
      ),
    );
  });
  check("revision-gap", () => {
    const d = make();
    return bad(validateFeatureRevisionProposal(d, { ...d, revision: 2 }, e));
  });
  check("revision-overflow", () => {
    const d = { ...make(), revision: Number.MAX_SAFE_INTEGER };
    return bad(
      validateFeatureRevisionProposal(d, d, {
        ...e,
        expectedFeatureRevision: d.revision,
      }),
    );
  });
  check("identity-change", () => {
    const d = make();
    return bad(
      validateFeatureRevisionProposal(d, { ...d, id: "other", revision: 1 }, e),
    );
  });
  check("category-change", () => {
    const d = make();
    return bad(
      validateFeatureRevisionProposal(
        d,
        { ...d, category: "loft", revision: 1 },
        e,
      ),
    );
  });
  check("lifecycle-jump", () => {
    const d = make();
    return bad(
      validateFeatureRevisionProposal(
        d,
        { ...d, revision: 1, lifecycleStatus: S.STRUCTURALLY_VALIDATED },
        e,
      ),
    );
  });
  check("suppression-proposal", () => {
    const d = make();
    const p = createFeatureSuppressionDescriptor(d, e, A.SUPPRESSED);
    return (
      ok(validateFeatureSuppressionDescriptor(p, d)) &&
      d.suppressionStatus === A.ACTIVE
    );
  });
  check("suppression-stale", () =>
    rejects(() =>
      createFeatureSuppressionDescriptor(
        make(),
        { ...e, expectedWorkspaceRevision: 4 },
        A.SUPPRESSED,
      ),
    ),
  );
  check("suppression-no-op", () =>
    rejects(() => createFeatureSuppressionDescriptor(make(), e, A.ACTIVE)),
  );
  check("suppression-impact-claim", () => {
    const d = make();
    const p = createFeatureSuppressionDescriptor(d, e, A.SUPPRESSED);
    return bad(
      validateFeatureSuppressionDescriptor(
        { ...p, dependencyImpactReviewed: true },
        d,
      ),
    );
  });
  const plannedFeature = () =>
    createFeatureDescriptor({ ...raw(), dependencies: [dep()] });
  const order = () => [
    createFeatureReference("base", "feature", 1),
    createFeatureReference("f", "feature", 0),
  ];
  check("plan-descriptor", () => {
    const d = plannedFeature();
    const p = createFeatureRegenerationDescriptor(d, e, order());
    return (
      ok(validateFeatureRegenerationDescriptor(p, d)) &&
      !p.dependencyOrderVerified &&
      !p.committed
    );
  });
  check("plan-direct-dependency-missing", () =>
    rejects(() =>
      createFeatureRegenerationDescriptor(plannedFeature(), e, [order()[1]]),
    ),
  );
  check("plan-target-not-last", () =>
    rejects(() =>
      createFeatureRegenerationDescriptor(
        plannedFeature(),
        e,
        order().reverse(),
      ),
    ),
  );
  check("plan-stale-dependency", () =>
    rejects(() =>
      createFeatureRegenerationDescriptor(plannedFeature(), e, [
        createFeatureReference("base", "feature", 2),
        order()[1],
      ]),
    ),
  );
  check("plan-duplicate", () =>
    rejects(() =>
      createFeatureRegenerationDescriptor(plannedFeature(), e, [
        order()[0],
        ...order(),
      ]),
    ),
  );
  check("plan-suppressed", () =>
    rejects(() =>
      createFeatureRegenerationDescriptor(
        { ...plannedFeature(), suppressionStatus: A.SUPPRESSED },
        e,
        order(),
      ),
    ),
  );
  check("plan-blocked-status", () =>
    rejects(() =>
      createFeatureRegenerationDescriptor(
        { ...plannedFeature(), regenerationStatus: R.BLOCKED },
        e,
        order(),
      ),
    ),
  );
  check("plan-execution-claim", () => {
    const d = plannedFeature();
    const p = createFeatureRegenerationDescriptor(d, e, order());
    return bad(
      validateFeatureRegenerationDescriptor(
        { ...p, executionAuthorized: true },
        d,
      ),
    );
  });
  check("plan-budget", () =>
    rejects(() =>
      createFeatureRegenerationDescriptor(make(), e, [
        ...Array.from({ length: L.regenerationPlanSteps }, (_, i) =>
          createFeatureReference(`s${i}`, "feature", 0),
        ),
        order()[1],
      ]),
    ),
  );
  check("pending-acceptance", () => {
    const d = featureTypesDiagnostics();
    return (
      d.structurallyValid &&
      d.technicalAcceptance === "pending" &&
      !d.executionAuthorized &&
      !d.integrationVerified &&
      !d.dependencyGraphVerified &&
      !d.referenceResolutionVerified &&
      d.phase3DeferredSteps === 5
    );
  });
  const passedCount = checks.filter((item) => item.passed).length;
  return freeze({
    passed: passedCount === checks.length,
    total: checks.length,
    passedCount,
    failedCount: checks.length - passedCount,
    checks: freeze(checks),
    ...FEATURE_TYPES_GATES,
  });
}

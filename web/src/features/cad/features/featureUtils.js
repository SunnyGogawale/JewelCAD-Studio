// JewelCAD Studio 6.3.4 — detached feature utilities only.
// No graph resolution, registry access, workspace mutation or CAD execution.
// Inputs must be ordinary serializable data, not proxies or live objects.
import {
  FEATURE_RESOURCE_LIMITS,
  FEATURE_PARAMETER_POLICY,
  validateFeatureResourceBudget,
} from "../config/featureConfig.js";
import { FEATURE_VALIDATION_CODE } from "../constants/featureConstants.js";
import {
  FEATURE_TYPES_CONTRACT_VERSION,
  FEATURE_TYPES_GATES,
  FEATURE_TYPES_RESTRICTIONS,
  FEATURE_TYPES_BLOCKERS,
  FEATURE_EXPECTATION_FIELDS,
  isFeatureIdentifier,
  isFeatureRevision,
  createFeatureDescriptor,
  createFeatureParameter,
  createFeatureReference,
  createFeatureDependency,
  validateFeatureDescriptor,
  validateFeatureDescriptorCollection,
  validateFeatureReference,
  validateFeatureDependency,
  validateFeatureRevisionExpectation,
  validateFeatureTypesCompatibility,
  featureTypesDiagnostics,
} from "./featureTypes.js";
import {
  canonicalSerialize,
  immutableCopy,
  nextRevision,
} from "../geometry/geometryUtils.js";

const freeze = Object.freeze;
const own = Object.hasOwn;
const V = FEATURE_VALIDATION_CODE;
const L = FEATURE_RESOURCE_LIMITS;
const P = FEATURE_PARAMETER_POLICY;
const encoder = new TextEncoder();
export const FEATURE_UTILS_VERSION = "1.0.0";
export const FEATURE_UTILS_CONTRACT_VERSION = 1;
export const FEATURE_UTILS_PHASE = "6.3.4";
export const FEATURE_UTILS_MODE = "contract-only";

// Exact reviewed 6.3.3 flags. An upstream change is a compatibility failure.
const EXPECTED_GATES = freeze({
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
  materialized: false,
  referenceResolutionVerified: false,
  dependencyGraphVerified: false,
  parameterSemanticsVerified: false,
  authenticatedContentTokensVerified: false,
  regenerationExecuted: false,
});
export const FEATURE_UTILS_GATES = freeze({
  ...EXPECTED_GATES,
  liveRevisionVerified: false,
  dependencyOrderingVerified: false,
});
export const FEATURE_UTILS_RESTRICTIONS = FEATURE_TYPES_RESTRICTIONS;
export const FEATURE_UTILS_BLOCKERS = freeze([
  ...FEATURE_TYPES_BLOCKERS,
  "FEATURE_UTILS_UNAUTHENTICATED_REVISION_TOKENS_ONLY",
]);

// Local conservative caps: the upstream serializer limits any string to 16384
// code units. Token content is exact canonical text, never a truncated digest.
export const FEATURE_UTILS_LIMITS = freeze({
  maxIdentifiers: L.features,
  maxParameters: L.parametersPerFeature,
  maxDescriptorBytes: L.descriptorBytes,
  maxCollectionBytes: L.snapshotBytes,
  maxContentTokenBytes: Math.min(16384, L.descriptorBytes),
  maxTokenBytes: Math.min(65536, L.descriptorBytes),
});
const U = FEATURE_UTILS_LIMITS;
export const FEATURE_REVISION_TOKEN_FIELDS = freeze([
  "featureId",
  "category",
  "featureRevision",
  "workspaceId",
  "workspaceRevision",
  "contractVersion",
  "contentToken",
  "authenticated",
]);
// New local utility diagnostic codes, not imported kernel aliases.
export const FEATURE_UTILS_CODE = freeze({
  LOCAL_PASS: "FEATURE_UTILS_LOCAL_PASS",
  LOCAL_FAILURE: "FEATURE_UTILS_LOCAL_FAILURE",
  CONTENT_MISMATCH: "FEATURE_REVISION_CONTENT_MISMATCH",
  UNAUTHENTICATED_TOKEN: "FEATURE_UNAUTHENTICATED_TOKEN",
});

class Fault extends Error {
  constructor(code, path = "$") {
    super(code);
    this.code = code;
    this.path = path;
  }
}
function need(condition, code, path) {
  if (!condition) throw new Fault(code, path);
}
function data(value, maxBytes, path = "$") {
  try {
    return immutableCopy(value, maxBytes);
  } catch {
    throw new Fault(V.CONTRACT_MISMATCH, path);
  }
}
function canonical(value, maxBytes, path = "$") {
  try {
    return canonicalSerialize(value, maxBytes);
  } catch {
    throw new Fault(V.RESOURCE_LIMIT, path);
  }
}
function same(a, b) {
  try {
    return (
      canonicalSerialize(a, U.maxDescriptorBytes) ===
      canonicalSerialize(b, U.maxDescriptorBytes)
    );
  } catch {
    return false;
  }
}
function exact(value, keys, path) {
  need(
    value !== null &&
      typeof value === "object" &&
      !Array.isArray(value) &&
      Object.keys(value).length === keys.length &&
      keys.every((key) => own(value, key)),
    V.CONTRACT_MISMATCH,
    path,
  );
}
function array(value, limit, path) {
  need(Array.isArray(value), V.CONTRACT_MISMATCH, path);
  need(value.length <= limit, V.RESOURCE_LIMIT, path);
}
function budget(usage, path = "$") {
  need(
    validateFeatureResourceBudget(usage).valid === true,
    V.RESOURCE_LIMIT,
    path,
  );
}
function checked(report, path = "$") {
  // Upstream feature reports keep valid/complete false while blockers remain.
  need(
    report.structurallyValid === true && report.errorCount === 0,
    report.issues?.[0]?.code ?? V.CONTRACT_MISMATCH,
    path,
  );
}
function ensureContracts() {
  need(
    FEATURE_TYPES_CONTRACT_VERSION === 1 &&
      same(FEATURE_TYPES_GATES, EXPECTED_GATES) &&
      Object.values(FEATURE_UTILS_RESTRICTIONS).every((v) => v === false) &&
      validateFeatureTypesCompatibility().structurallyValid === true,
    V.CONTRACT_MISMATCH,
    "$.upstream",
  );
}
function inspection(scope, run) {
  let issue = null,
    details = {};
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
    contractVersion: FEATURE_UTILS_CONTRACT_VERSION,
    structurallyValid: issue === null,
    valid: false,
    complete: false,
    errorCount: issue ? 1 : 0,
    issues: freeze(issue ? [issue] : []),
    blockerCount: FEATURE_UTILS_BLOCKERS.length,
    blockers: FEATURE_UTILS_BLOCKERS,
    ...details,
    ...FEATURE_UTILS_GATES,
  });
}

// Identity normalization is lossless: no trimming, case folding or coercion.
export function normalizeFeatureIdentifier(value) {
  need(isFeatureIdentifier(value), V.INVALID_IDENTIFIER, "$.id");
  return value;
}
export function normalizeFeatureRevision(value) {
  need(isFeatureRevision(value), V.STALE_REVISION, "$.revision");
  return value === 0 ? 0 : value;
}
export function compareFeatureIdentifiers(a, b) {
  const left = normalizeFeatureIdentifier(a),
    right = normalizeFeatureIdentifier(b);
  return left === right ? 0 : left < right ? -1 : 1;
}
export function compareFeatureRevisions(a, b) {
  const left = normalizeFeatureRevision(a),
    right = normalizeFeatureRevision(b);
  return left === right ? 0 : left < right ? -1 : 1;
}
export function nextFeatureRevision(current, expected) {
  normalizeFeatureRevision(current);
  normalizeFeatureRevision(expected);
  let next;
  try {
    next = nextRevision(current, expected);
  } catch {
    throw new Fault(V.STALE_REVISION, "$.revision");
  }
  return normalizeFeatureRevision(next);
}

// Returns a detached validated copy, not a live workspace feature.
export function copyFeatureDescriptor(input, workspace) {
  const d = data(input, U.maxDescriptorBytes);
  checked(validateFeatureDescriptor(d, workspace));
  return d;
}
export function canonicalSerializeFeatureDescriptor(input, workspace) {
  return canonical(
    copyFeatureDescriptor(input, workspace),
    U.maxDescriptorBytes,
  );
}
export function createFeatureRevisionExpectation(input, workspace) {
  const d = copyFeatureDescriptor(input, workspace);
  const expected = freeze({
    workspaceId: d.owner.workspaceId,
    expectedFeatureRevision: d.revision,
    expectedWorkspaceRevision: d.owner.workspaceRevision,
  });
  exact(expected, FEATURE_EXPECTATION_FIELDS, "$.expectation");
  checked(validateFeatureRevisionExpectation(d, expected), "$.expectation");
  return expected;
}

export function compareFeatureDescriptors(left, right) {
  return inspection("feature-comparison", () => {
    const a = copyFeatureDescriptor(left),
      b = copyFeatureDescriptor(right);
    const sameIdentifier = a.id === b.id;
    const sameCategory = a.category === b.category;
    const sameWorkspace = a.owner.workspaceId === b.owner.workspaceId;
    const sameIdentity = sameIdentifier && sameCategory && sameWorkspace;
    const sameWorkspaceRevision =
      sameWorkspace && a.owner.workspaceRevision === b.owner.workspaceRevision;
    const sameFeatureRevision = sameIdentity && a.revision === b.revision;
    const sameRevision = sameFeatureRevision && sameWorkspaceRevision;
    const contentEqual = same(a, b);
    return {
      sameIdentifier,
      sameCategory,
      sameWorkspace,
      sameIdentity,
      sameWorkspaceRevision,
      sameFeatureRevision,
      sameRevision,
      contentEqual,
      sameRevisionContentConflict: sameRevision && !contentEqual,
      revisionComparison:
        sameIdentity && sameWorkspaceRevision
          ? compareFeatureRevisions(a.revision, b.revision)
          : null,
    };
  });
}

function identifiers(input) {
  const ids = data(input, U.maxCollectionBytes, "$.ids");
  array(ids, U.maxIdentifiers, "$.ids");
  for (const id of ids) normalizeFeatureIdentifier(id);
  return ids;
}
export function findDuplicateFeatureIdentifiers(input) {
  const ids = identifiers(input),
    seen = new Set(),
    duplicates = new Set();
  for (const id of ids) {
    if (seen.has(id)) duplicates.add(id);
    seen.add(id);
  }
  return freeze([...duplicates].sort(compareFeatureIdentifiers));
}
export function sortFeatureIdentifiers(input) {
  const ids = identifiers(input);
  need(new Set(ids).size === ids.length, V.DUPLICATE_IDENTIFIER, "$.ids");
  // Code-unit order is deterministic, NOT a dependency-first order.
  return freeze([...ids].sort(compareFeatureIdentifiers));
}

export function normalizeFeatureParameter(input) {
  return createFeatureParameter(input);
}
export function normalizeFeatureParameters(input) {
  const params = data(input, U.maxDescriptorBytes, "$.parameters");
  array(params, U.maxParameters, "$.parameters");
  budget({ parametersPerFeature: params.length }, "$.parameters");
  const seen = new Set(),
    normalized = [];
  for (const param of params) {
    const p = normalizeFeatureParameter(param);
    need(!seen.has(p.id), V.DUPLICATE_IDENTIFIER, "$.parameters");
    seen.add(p.id);
    normalized.push(p);
  }
  // Order is preserved; no operation-specific parameter aliases or defaults.
  return freeze(normalized);
}
export function inspectFeatureParameters(input) {
  return inspection("parameter-inspection", () => {
    const params = normalizeFeatureParameters(input);
    const types = { number: 0, boolean: 0, string: 0 };
    for (const p of params) types[p.type]++;
    return {
      parameterCount: params.length,
      parameterIds: freeze(params.map((p) => p.id)),
      scalarTypeCounts: freeze(types),
      unclassifiedCount: params.filter((p) => p.kind === null).length,
    };
  });
}
export function getFeatureParameterById(input, id) {
  normalizeFeatureIdentifier(id);
  const params = normalizeFeatureParameters(input);
  return params.find((p) => p.id === id) ?? null;
}

function readReference(input) {
  const r = data(input, 4096, "$.reference");
  checked(validateFeatureReference(r), "$.reference");
  return r;
}
function referenceComparison(a, b) {
  const sameNamespace = a.type === b.type;
  const sameIdentifier = a.id === b.id;
  const sameTarget = sameNamespace && sameIdentifier;
  return {
    sameNamespace,
    sameIdentifier,
    sameTarget,
    sameReferenceRevision: sameTarget && a.revision === b.revision,
    referenceRevisionComparison: sameTarget
      ? compareFeatureRevisions(a.revision, b.revision)
      : null,
  };
}
export function compareFeatureReferences(left, right) {
  return inspection("reference-comparison", () =>
    referenceComparison(readReference(left), readReference(right)),
  );
}
export function compareFeatureDependencyReferences(left, right) {
  return inspection("dependency-comparison", () => {
    const a = data(left, 8192, "$.left"),
      b = data(right, 8192, "$.right");
    checked(validateFeatureDependency(a), "$.left");
    checked(validateFeatureDependency(b), "$.right");
    const comparison = referenceComparison(a.reference, b.reference);
    const sameWorkspace = a.owner.workspaceId === b.owner.workspaceId;
    const sameWorkspaceRevision =
      sameWorkspace && a.owner.workspaceRevision === b.owner.workspaceRevision;
    const sameRelationship = a.relationship === b.relationship;
    const sameDependencyIdentity =
      sameWorkspace && sameRelationship && comparison.sameTarget;
    return {
      ...comparison,
      sameWorkspace,
      sameWorkspaceRevision,
      sameRelationship,
      sameDependencyIdentity,
      sameRevision:
        sameDependencyIdentity &&
        sameWorkspaceRevision &&
        comparison.sameReferenceRevision,
      dependencyRevisionComparison:
        sameDependencyIdentity && sameWorkspaceRevision
          ? comparison.referenceRevisionComparison
          : null,
    };
  });
}

// Collection utilities use caller-supplied ownership context, never a registry.
export function copyFeatureCollection(input, workspace) {
  const collection = data(input, U.maxCollectionBytes, "$.collection");
  array(collection, L.features, "$.collection");
  checked(
    validateFeatureDescriptorCollection(collection, workspace),
    "$.collection",
  );
  return collection;
}
export function sortFeatureDescriptors(input, workspace) {
  const collection = copyFeatureCollection(input, workspace);
  return freeze(
    [...collection].sort((a, b) => compareFeatureIdentifiers(a.id, b.id)),
  );
}
export function getFeatureDescriptorById(input, workspace, id) {
  normalizeFeatureIdentifier(id);
  return (
    copyFeatureCollection(input, workspace).find((d) => d.id === id) ?? null
  );
}
export function inspectFeatureCollection(input, workspace) {
  return inspection("collection-inspection", () => {
    const collection = copyFeatureCollection(input, workspace);
    let parameters = 0,
      dependencies = 0,
      references = 0;
    for (const d of collection) {
      parameters += d.parameters.length;
      dependencies += d.dependencies.length;
      references += d.references.length;
    }
    return {
      featureCount: collection.length,
      parameterCount: parameters,
      dependencyCount: dependencies,
      directReferenceCount: references,
      totalReferenceCount: references + dependencies,
      featureIds: sortFeatureIdentifiers(collection.map((d) => d.id)),
      snapshotBytes: encoder.encode(canonical(collection, U.maxCollectionBytes))
        .length,
      workspaceSnapshotMatched: true,
    };
  });
}

// Exact canonical content is used instead of a collision-prone short hash.
// Token construction is deliberately bounded and unauthenticated. Oversized
// content fails rather than being truncated, hashed or silently accepted.
export function createFeatureRevisionToken(input, workspace) {
  const d = copyFeatureDescriptor(input, workspace);
  const contentToken = canonical(d, U.maxContentTokenBytes, "$.contentToken");
  return data(
    {
      featureId: d.id,
      category: d.category,
      featureRevision: d.revision,
      workspaceId: d.owner.workspaceId,
      workspaceRevision: d.owner.workspaceRevision,
      contractVersion: FEATURE_UTILS_CONTRACT_VERSION,
      contentToken,
      authenticated: false,
    },
    U.maxTokenBytes,
    "$.token",
  );
}
export function validateFeatureRevisionToken(input, token, workspace) {
  return inspection("revision-token-comparison", () => {
    const d = copyFeatureDescriptor(input, workspace);
    const t = data(token, U.maxTokenBytes, "$.token");
    exact(t, FEATURE_REVISION_TOKEN_FIELDS, "$.token");
    need(
      t.authenticated === false,
      V.EXECUTION_RESTRICTED,
      "$.token.authenticated",
    );
    need(
      t.contractVersion === FEATURE_UTILS_CONTRACT_VERSION &&
        typeof t.contentToken === "string" &&
        t.contentToken.length > 0 &&
        encoder.encode(t.contentToken).length <= U.maxContentTokenBytes,
      V.CONTRACT_MISMATCH,
      "$.token",
    );
    need(
      t.featureId === d.id &&
        t.category === d.category &&
        t.workspaceId === d.owner.workspaceId,
      V.CONTRACT_MISMATCH,
      "$.token",
    );
    need(
      t.featureRevision === d.revision &&
        t.workspaceRevision === d.owner.workspaceRevision,
      V.STALE_REVISION,
      "$.token",
    );
    const content = canonical(d, U.maxContentTokenBytes, "$.contentToken");
    need(
      t.contentToken === content,
      FEATURE_UTILS_CODE.CONTENT_MISMATCH,
      "$.token.contentToken",
    );
    return {
      revisionSnapshotMatched: true,
      contentTokenMatched: true,
      authenticated: false,
      tokenNotice: FEATURE_UTILS_CODE.UNAUTHENTICATED_TOKEN,
      workspaceSnapshotMatched: workspace !== undefined,
    };
  });
}

export function validateFeatureUtilsCompatibility() {
  return inspection("feature-utils-compatibility", () => ({
    localCompatibilityVerified: true,
  }));
}
export function featureUtilsDiagnostics(modules = {}) {
  const compatibility = validateFeatureUtilsCompatibility();
  return freeze({
    code: compatibility.structurallyValid
      ? FEATURE_UTILS_CODE.LOCAL_PASS
      : FEATURE_UTILS_CODE.LOCAL_FAILURE,
    structurallyValid: compatibility.structurallyValid,
    compatibility,
    upstream: featureTypesDiagnostics(modules),
    limits: FEATURE_UTILS_LIMITS,
    blockers: FEATURE_UTILS_BLOCKERS,
    ...FEATURE_UTILS_GATES,
  });
}

export function runFeatureUtilsSelfChecks() {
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
  const param = (id = "height", value = 5) => ({
    id,
    type: "number",
    kind: "length",
    value,
  });
  const make = (id = "f") =>
    createFeatureDescriptor({
      id,
      category: "extrude",
      label: "Extrude",
      owner: w,
      parameters: [param()],
      dependencies: [],
      references: [],
      metadata: { description: "" },
    });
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
  check("compatibility", () => ok(validateFeatureUtilsCompatibility()));
  check(
    "identifier-preserved",
    () => normalizeFeatureIdentifier("Feature-01") === "Feature-01",
  );
  check("identifier-padding", () =>
    rejects(() => normalizeFeatureIdentifier(" f ")),
  );
  check("identifier-non-string", () =>
    rejects(() => normalizeFeatureIdentifier(1)),
  );
  check("identifier-limit", () =>
    rejects(() =>
      normalizeFeatureIdentifier("x".repeat(P.maximumIdentifierLength + 1)),
    ),
  );
  check(
    "identifier-order",
    () =>
      compareFeatureIdentifiers("A", "a") === -1 &&
      compareFeatureIdentifiers("10", "2") === -1,
  );
  check("revision-normalization", () =>
    Object.is(normalizeFeatureRevision(-0), 0),
  );
  check(
    "revision-invalid",
    () =>
      rejects(() => normalizeFeatureRevision(1.5)) &&
      rejects(() => normalizeFeatureRevision(-1)),
  );
  check(
    "revision-comparison",
    () =>
      compareFeatureRevisions(2, 1) === 1 &&
      compareFeatureRevisions(1, 1) === 0,
  );
  check("next-revision", () => nextFeatureRevision(2, 2) === 3);
  check("stale-next-revision", () => rejects(() => nextFeatureRevision(2, 1)));
  check("revision-overflow", () =>
    rejects(() =>
      nextFeatureRevision(Number.MAX_SAFE_INTEGER, Number.MAX_SAFE_INTEGER),
    ),
  );
  check("descriptor-copy", () => {
    const d = make();
    const c = copyFeatureDescriptor(d, w);
    return d !== c && Object.isFrozen(c.parameters[0]) && same(c, d);
  });
  check("descriptor-reject-capability", () =>
    rejects(() =>
      copyFeatureDescriptor({ ...make(), executionAuthorized: true }),
    ),
  );
  check("descriptor-stale-workspace", () =>
    rejects(() =>
      copyFeatureDescriptor(make(), { ...w, workspaceRevision: 3 }),
    ),
  );
  check("canonical-content", () => {
    const d = make();
    const reordered = Object.fromEntries(Object.entries(d).reverse());
    return (
      canonicalSerializeFeatureDescriptor(d) ===
      canonicalSerializeFeatureDescriptor(reordered)
    );
  });
  check("revision-expectation", () => {
    const e = createFeatureRevisionExpectation(make());
    return e.expectedFeatureRevision === 0 && e.expectedWorkspaceRevision === 2;
  });
  check("identity-equality", () => {
    const r = compareFeatureDescriptors(make(), make());
    return ok(r) && r.sameIdentity && r.sameRevision && r.contentEqual;
  });
  check("identity-different", () => {
    const r = compareFeatureDescriptors(make(), make("other"));
    return ok(r) && !r.sameIdentity && r.revisionComparison === null;
  });
  check(
    "category-identity",
    () =>
      !compareFeatureDescriptors(make(), { ...make(), category: "loft" })
        .sameIdentity,
  );
  check("revision-conflict", () => {
    const r = compareFeatureDescriptors(make(), {
      ...make(),
      label: "Changed",
    });
    return ok(r) && r.sameRevisionContentConflict && !r.contentEqual;
  });
  check(
    "different-workspace",
    () =>
      !compareFeatureDescriptors(make(), {
        ...make(),
        owner: { ...w, workspaceId: "other" },
      }).sameIdentity,
  );
  check(
    "revision-order",
    () =>
      compareFeatureDescriptors(make(), { ...make(), revision: 1 })
        .revisionComparison === -1,
  );
  check(
    "workspace-revision-order-unverified",
    () =>
      compareFeatureDescriptors(make(), {
        ...make(),
        owner: { ...w, workspaceRevision: 3 },
      }).revisionComparison === null,
  );
  check("duplicate-identifiers", () =>
    same(findDuplicateFeatureIdentifiers(["b", "a", "b", "a", "b"]), [
      "a",
      "b",
    ]),
  );
  check("identifier-sort", () =>
    same(sortFeatureIdentifiers(["z", "A", "a"]), ["A", "a", "z"]),
  );
  check("identifier-sort-duplicate", () =>
    rejects(() => sortFeatureIdentifiers(["x", "x"])),
  );
  check("identifier-budget", () =>
    rejects(() =>
      sortFeatureIdentifiers(
        Array.from({ length: U.maxIdentifiers + 1 }, (_, i) => "i" + i),
      ),
    ),
  );
  check(
    "parameter-normalize",
    () => normalizeFeatureParameter(param()).value === 5,
  );
  check("parameter-no-coercion", () =>
    rejects(() => normalizeFeatureParameter({ ...param(), value: "5" })),
  );
  check("parameter-order-preserved", () =>
    same(
      normalizeFeatureParameters([param("z"), param("a")]).map((p) => p.id),
      ["z", "a"],
    ),
  );
  check("parameter-duplicate", () =>
    rejects(() => normalizeFeatureParameters([param(), param()])),
  );
  check("parameter-budget", () =>
    rejects(() =>
      normalizeFeatureParameters(
        Array.from({ length: U.maxParameters + 1 }, (_, i) => param("p" + i)),
      ),
    ),
  );
  check("parameter-inspection", () => {
    const r = inspectFeatureParameters([
      param(),
      {
        id: "flag",
        type: "boolean",
        kind: null,
        value: true,
      },
    ]);
    return (
      ok(r) &&
      r.parameterCount === 2 &&
      r.scalarTypeCounts.boolean === 1 &&
      r.unclassifiedCount === 1
    );
  });
  check(
    "parameter-lookup",
    () =>
      getFeatureParameterById([param()], "height").value === 5 &&
      getFeatureParameterById([param()], "missing") === null,
  );
  const ref = (id = "g", type = "geometry", rev = 1) =>
    createFeatureReference(id, type, rev);
  check("reference-equality", () => {
    const r = compareFeatureReferences(ref(), ref());
    return (
      ok(r) &&
      r.sameTarget &&
      r.sameReferenceRevision &&
      !r.referenceResolutionVerified
    );
  });
  check(
    "reference-namespace",
    () => !compareFeatureReferences(ref(), ref("g", "topology")).sameTarget,
  );
  check(
    "reference-stale",
    () =>
      compareFeatureReferences(ref(), ref("g", "geometry", 2))
        .referenceRevisionComparison === -1,
  );
  check("reference-resolved-claim", () =>
    bad(compareFeatureReferences({ ...ref(), resolved: true }, ref())),
  );
  const dep = (rev = 1, owner = w) =>
    createFeatureDependency(ref("base", "feature", rev), owner);
  check(
    "dependency-equality",
    () => compareFeatureDependencyReferences(dep(), dep()).sameRevision,
  );
  check(
    "dependency-revision",
    () =>
      compareFeatureDependencyReferences(dep(), dep(2))
        .dependencyRevisionComparison === -1,
  );
  check(
    "dependency-owner",
    () =>
      !compareFeatureDependencyReferences(
        dep(),
        dep(1, { ...w, workspaceId: "other" }),
      ).sameDependencyIdentity,
  );
  check("collection-copy", () =>
    Object.isFrozen(copyFeatureCollection([make()], w)),
  );
  check("collection-sort", () =>
    same(
      sortFeatureDescriptors([make("z"), make("a")], w).map((d) => d.id),
      ["a", "z"],
    ),
  );
  check("collection-duplicate", () =>
    rejects(() => copyFeatureCollection([make(), make()], w)),
  );
  check("collection-inspection", () => {
    const r = inspectFeatureCollection([make()], w);
    return (
      ok(r) &&
      r.featureCount === 1 &&
      r.parameterCount === 1 &&
      r.workspaceSnapshotMatched
    );
  });
  check(
    "collection-lookup",
    () =>
      getFeatureDescriptorById([make()], w, "f").id === "f" &&
      getFeatureDescriptorById([make()], w, "missing") === null,
  );
  check("collection-workspace", () =>
    bad(inspectFeatureCollection([make()], { ...w, workspaceRevision: 3 })),
  );
  check("token-immutable", () =>
    Object.isFrozen(createFeatureRevisionToken(make())),
  );
  check("token-content", () => {
    const d = make();
    const t = createFeatureRevisionToken(d);
    return (
      t.contentToken === canonicalSerializeFeatureDescriptor(d) &&
      !t.authenticated
    );
  });
  check("token-match", () => {
    const d = make();
    const r = validateFeatureRevisionToken(d, createFeatureRevisionToken(d), w);
    return (
      ok(r) &&
      r.contentTokenMatched &&
      r.revisionSnapshotMatched &&
      !r.authenticated &&
      !r.liveRevisionVerified
    );
  });
  check("token-stale", () => {
    const d = make();
    return bad(
      validateFeatureRevisionToken(
        { ...d, revision: 1 },
        createFeatureRevisionToken(d),
      ),
    );
  });
  check("token-owner", () => {
    const d = make();
    return bad(
      validateFeatureRevisionToken(
        { ...d, owner: { ...w, workspaceId: "other" } },
        createFeatureRevisionToken(d),
      ),
    );
  });
  check("token-content-tamper", () => {
    const d = make();
    const r = validateFeatureRevisionToken(
      { ...d, label: "Changed" },
      createFeatureRevisionToken(d),
    );
    return bad(r) && r.issues[0].code === FEATURE_UTILS_CODE.CONTENT_MISMATCH;
  });
  check("token-authentication-claim", () => {
    const d = make();
    return bad(
      validateFeatureRevisionToken(d, {
        ...createFeatureRevisionToken(d),
        authenticated: true,
      }),
    );
  });
  check("token-extra-field", () => {
    const d = make();
    return bad(
      validateFeatureRevisionToken(d, {
        ...createFeatureRevisionToken(d),
        executionAuthorized: true,
      }),
    );
  });
  check("token-content-budget", () => {
    const d = {
      ...make(),
      parameters: Array.from({ length: U.maxParameters }, (_, i) => ({
        id: "p" + i,
        type: "string",
        kind: null,
        value: "x".repeat(P.maximumLabelLength),
      })),
    };
    return rejects(() => createFeatureRevisionToken(d));
  });
  check("accessor-rejected", () => {
    let called = false;
    const d = {
      ...make(),
      get label() {
        called = true;
        return "X";
      },
    };
    return rejects(() => copyFeatureDescriptor(d)) && !called;
  });
  check("pending", () => {
    const d = featureUtilsDiagnostics();
    return (
      d.structurallyValid &&
      d.technicalAcceptance === "pending" &&
      d.phase3DeferredSteps === 5 &&
      !d.executionAuthorized &&
      !d.integrationVerified &&
      !d.liveRevisionVerified &&
      !d.dependencyOrderingVerified
    );
  });
  const passedCount = checks.filter((item) => item.passed).length;
  return freeze({
    passed: passedCount === checks.length,
    total: checks.length,
    passedCount,
    failedCount: checks.length - passedCount,
    checks: freeze(checks),
    ...FEATURE_UTILS_GATES,
  });
}

// JewelCAD Studio 6.3.6 — detached, immutable feature registry views.
// No live registry, stores, native resources, commands, commits or persistence.
import {
  FEATURE_COORDINATES,
  FEATURE_RESOURCE_LIMITS,
  FEATURE_REVISION_POLICY,
  validateFeatureResourceBudget,
} from "../config/featureConfig.js";
import {
  FEATURE_CATEGORY,
  FEATURE_LIFECYCLE_STATUS,
  FEATURE_REFERENCE_TYPE,
  isFeatureCategory,
  isFeatureLifecycleStatus,
  isFeatureReferenceType,
} from "../constants/featureConstants.js";
import {
  isFeatureIdentifier,
  isFeatureRevision,
  validateFeatureRevisionProposal,
  createFeatureDescriptor,
  createFeatureReference,
  createFeatureDependency,
  createFeatureReferenceDescriptor,
} from "./featureTypes.js";
import {
  FEATURE_UTILS_GATES,
  compareFeatureIdentifiers,
  nextFeatureRevision,
  createFeatureRevisionExpectation,
} from "./featureUtils.js";
import {
  FEATURE_VALIDATION_CONTRACT_VERSION,
  FEATURE_VALIDATION_GATES,
  FEATURE_VALIDATION_RESTRICTIONS,
  FEATURE_VALIDATION_BLOCKERS,
  validateFeatureCollection,
  validateFeatureValidationCompatibility,
  featureValidationDiagnostics,
} from "./featureValidation.js";
import {
  canonicalSerialize,
  immutableCopy,
} from "../geometry/geometryUtils.js";

const freeze = Object.freeze,
  own = Object.hasOwn,
  EMPTY = freeze([]);
const L = FEATURE_RESOURCE_LIMITS,
  encoder = new TextEncoder();
export const FEATURE_REGISTRY_VERSION = "1.0.0";
export const FEATURE_REGISTRY_CONTRACT_VERSION = 1;
export const FEATURE_REGISTRY_PHASE = "6.3.6";
export const FEATURE_REGISTRY_MODE = "contract-only";
export const FEATURE_REGISTRY_GATES = freeze({
  ...FEATURE_VALIDATION_GATES,
  registryIntegrationVerified: false,
  authoritativeRegistryRevisionVerified: false,
});
export const FEATURE_REGISTRY_RESTRICTIONS = FEATURE_VALIDATION_RESTRICTIONS;
export const FEATURE_REGISTRY_BLOCKERS = freeze([
  ...FEATURE_VALIDATION_BLOCKERS,
  "FEATURE_LIVE_REGISTRY_REVISION_UNVERIFIED",
]);
export const FEATURE_REGISTRY_LIMITS = freeze({
  maxFeatures: L.features,
  maxReferenceUses: L.references,
  maxDependencyEdges: L.dependencyEdges,
  maxDependencyDepth: L.dependencyDepth,
  maxSnapshotBytes: L.snapshotBytes,
  maxIndexProjectionBytes: L.snapshotBytes,
});
export const FEATURE_REGISTRY_SNAPSHOT_FIELDS = freeze([
  "contractVersion",
  "registryRevision",
  "workspace",
  "coordinates",
  "features",
  "referenceSnapshots",
  ...Object.keys(FEATURE_REGISTRY_GATES),
]);
export const FEATURE_REGISTRY_CODE = freeze({
  OK: "FEATURE_REGISTRY_INSPECTION_OK",
  CONTRACT: "FEATURE_REGISTRY_CONTRACT_MISMATCH",
  INPUT: "FEATURE_REGISTRY_INVALID_OR_OVERSIZED_INPUT",
  WORKSPACE: "FEATURE_REGISTRY_WORKSPACE_MISMATCH",
  REVISION: "FEATURE_REGISTRY_STALE_REVISION",
  CONTENT: "FEATURE_REGISTRY_SNAPSHOT_CONTENT_MISMATCH",
  VALIDATION: "FEATURE_REGISTRY_VALIDATION_REJECTED",
  DUPLICATE: "FEATURE_REGISTRY_DUPLICATE_IDENTIFIER",
  BUDGET: "FEATURE_REGISTRY_RESOURCE_LIMIT",
  REMOVAL: "FEATURE_REGISTRY_REMOVAL_UNVERIFIED",
  DESCRIPTOR_REVISION: "FEATURE_REGISTRY_DESCRIPTOR_REVISION_REJECTED",
  REFERENCE_CONTEXT: "FEATURE_REGISTRY_REFERENCE_CONTEXT_CHANGE_UNVERIFIED",
  UNCHANGED: "FEATURE_REGISTRY_UNCHANGED",
});
const C = FEATURE_REGISTRY_CODE,
  P = FEATURE_REGISTRY_LIMITS;
class Fault extends Error {
  constructor(code) {
    super(code);
    this.code = code;
  }
}
function need(condition, code) {
  if (!condition) throw new Fault(code);
}
function canonical(input, max = P.maxSnapshotBytes) {
  return canonicalSerialize(input, max);
}
function size(input, max = P.maxSnapshotBytes) {
  try {
    return encoder.encode(canonical(input, max)).length;
  } catch {
    throw new Fault(C.BUDGET);
  }
}
function same(a, b) {
  try {
    return canonical(a) === canonical(b);
  } catch {
    return false;
  }
}
function exact(value, fields) {
  return (
    value !== null &&
    typeof value === "object" &&
    !Array.isArray(value) &&
    Object.keys(value).length === fields.length &&
    fields.every((k) => own(value, k))
  );
}
function matchesGates(value, gates) {
  return (
    value !== null &&
    typeof value === "object" &&
    Object.entries(gates).every(([k, v]) => own(value, k) && value[k] === v)
  );
}
function compatible() {
  return (
    FEATURE_VALIDATION_CONTRACT_VERSION === 1 &&
    same(FEATURE_VALIDATION_GATES, {
      ...FEATURE_UTILS_GATES,
      crossDomainGraphVerified: false,
      operationPayloadBindingVerified: false,
    }) &&
    FEATURE_VALIDATION_GATES.executionAuthorized === false &&
    FEATURE_VALIDATION_GATES.workspaceMutationAuthorized === false &&
    FEATURE_VALIDATION_GATES.technicalAcceptance === "pending" &&
    Object.values(FEATURE_REGISTRY_RESTRICTIONS).every((v) => v === false) &&
    validateFeatureValidationCompatibility().structurallyValid === true
  );
}
function context(input) {
  let w;
  try {
    w = immutableCopy(input, 4096);
  } catch {
    throw new Fault(C.WORKSPACE);
  }
  need(
    exact(w, ["workspaceId", "workspaceRevision"]) &&
      isFeatureIdentifier(w.workspaceId) &&
      isFeatureRevision(w.workspaceRevision),
    C.WORKSPACE,
  );
  return w;
}
function errorCode(error) {
  return error instanceof Fault ? error.code : C.INPUT;
}
function result(code, registry = null, report = null) {
  return freeze({
    code,
    acceptedForInspection: registry !== null,
    valid: false,
    complete: false,
    changed: false,
    registry,
    report,
    blockers: FEATURE_REGISTRY_BLOCKERS,
    ...FEATURE_REGISTRY_GATES,
  });
}
function comparison(code, matched, changed = false) {
  return freeze({
    code,
    compatibleForInspection: matched,
    changed,
    authenticated: false,
    valid: false,
    complete: false,
    blockers: FEATURE_REGISTRY_BLOCKERS,
    ...FEATURE_REGISTRY_GATES,
  });
}
function checkBudget(usage) {
  need(validateFeatureResourceBudget(usage).valid === true, C.BUDGET);
}
function append(index, key, value) {
  if (!index.has(key)) index.set(key, []);
  index.get(key).push(value);
}
function lockArrays(index) {
  for (const rows of index.values()) freeze(rows);
}
const refKey = (type, id, revision) => JSON.stringify([type, id, revision]);
const idsOf = (rows) =>
  freeze(
    [...new Set(rows.map((r) => r.sourceId))].sort(compareFeatureIdentifiers),
  );

function buildIndexes(features) {
  const byId = new Map(),
    byCategory = new Map(),
    byLifecycle = new Map();
  const forward = new Map(),
    reverse = new Map(),
    uses = new Map(),
    referencedBy = new Map();
  const allUses = [];
  for (const d of features) {
    byId.set(d.id, d);
    append(byCategory, d.category, d);
    append(byLifecycle, d.lifecycleStatus, d);
    const rows = [];
    for (const [kind, entries] of [
      ["dependency", d.dependencies],
      ["reference", d.references],
    ]) {
      entries.forEach((entry, ordinal) => {
        const ref = entry.reference;
        const row = freeze({
          sourceId: d.id,
          sourceRevision: d.revision,
          kind,
          ordinal,
          relationship: kind === "dependency" ? entry.relationship : null,
          reference: ref,
        });
        rows.push(row);
        allUses.push(row);
        need(allUses.length <= P.maxReferenceUses, C.BUDGET);
        append(referencedBy, refKey(ref.type, ref.id, ref.revision), row);
        if (kind === "dependency") {
          append(forward, d.id, row);
          append(reverse, ref.id, row);
        }
      });
    }
    uses.set(d.id, freeze(rows));
  }
  const forwardIds = new Map(),
    reverseIds = new Map(),
    referencerIds = new Map();
  for (const [id, rows] of forward) {
    forwardIds.set(
      id,
      freeze(rows.map((r) => r.reference.id).sort(compareFeatureIdentifiers)),
    );
    rows.sort((a, b) =>
      compareFeatureIdentifiers(a.reference.id, b.reference.id),
    );
  }
  for (const [id, rows] of reverse) reverseIds.set(id, idsOf(rows));
  for (const [key, rows] of referencedBy) referencerIds.set(key, idsOf(rows));
  [byCategory, byLifecycle, forward, reverse, referencedBy].forEach(lockArrays);
  // Measure a nonduplicated serialized projection, not JavaScript heap usage.
  const indexProjectionBytes = size(
    {
      ids: features.map((d) => d.id),
      categories: [...byCategory].map(([key, rows]) => [
        key,
        rows.map((d) => d.id),
      ]),
      lifecycle: [...byLifecycle].map(([key, rows]) => [
        key,
        rows.map((d) => d.id),
      ]),
      referenceUses: allUses,
    },
    P.maxIndexProjectionBytes,
  );
  return {
    byId,
    byCategory,
    byLifecycle,
    forward,
    reverse,
    uses,
    forwardIds,
    reverseIds,
    referencerIds,
    indexProjectionBytes,
  };
}

function makeRegistry(snapshot, report, snapshotBytes) {
  const index = buildIndexes(snapshot.features);
  const ids = freeze(snapshot.features.map((d) => d.id));
  const stats = freeze({
    features: ids.length,
    categories: index.byCategory.size,
    lifecycleStatuses: index.byLifecycle.size,
    parameters: report.stats.parameters,
    references: report.stats.references,
    dependencies: report.stats.dependencies,
    dependencyEdges: report.stats.dependencyEdges,
    dependencyDepth: report.stats.dependencyDepth,
    matchedExternalReferences: report.stats.matchedExternalReferences,
    unverifiedExternalReferences: report.stats.unverifiedExternalReferences,
    snapshotBytes,
    indexProjectionBytes: index.indexProjectionBytes,
  });
  // Requiring this exact frozen snapshot is a local identity guard only.
  // An old registry cannot know whether a newer live workspace exists.
  const current = (expected) => expected === snapshot;
  const find = (map, key, expected) =>
    current(expected) ? (map.get(key) ?? EMPTY) : EMPTY;
  function getDescriptor(id, expectedSnapshot, expectedFeatureRevision) {
    if (!current(expectedSnapshot) || !isFeatureIdentifier(id)) return null;
    const d = index.byId.get(id);
    if (
      !d ||
      (expectedFeatureRevision !== undefined &&
        (!isFeatureRevision(expectedFeatureRevision) ||
          d.revision !== expectedFeatureRevision))
    )
      return null;
    return d;
  }
  function compareSnapshot(input) {
    // Content equivalence is explicit. A copied snapshot is not a selector guard.
    try {
      const s = immutableCopy(input, P.maxSnapshotBytes);
      need(
        exact(s, FEATURE_REGISTRY_SNAPSHOT_FIELDS) &&
          s.contractVersion === FEATURE_REGISTRY_CONTRACT_VERSION &&
          matchesGates(s, FEATURE_REGISTRY_GATES),
        C.CONTRACT,
      );
      need(same(context(s.workspace), snapshot.workspace), C.WORKSPACE);
      need(
        isFeatureRevision(s.registryRevision) &&
          s.registryRevision === snapshot.registryRevision,
        C.REVISION,
      );
      need(same(s, snapshot), C.CONTENT);
      return comparison(C.OK, true);
    } catch (error) {
      return comparison(errorCode(error), false);
    }
  }
  function inspectSuccessor(input, expectedSnapshot) {
    // A read-only comparison against a captured baseline, not registration.
    if (!current(expectedSnapshot)) return comparison(C.REVISION, false);
    const equivalent = compareSnapshot(input);
    if (equivalent.compatibleForInspection)
      return comparison(C.UNCHANGED, true);
    try {
      let revision;
      try {
        revision = nextFeatureRevision(
          snapshot.registryRevision,
          snapshot.registryRevision,
        );
      } catch {
        throw new Fault(C.REVISION);
      }
      const candidate = validateFeatureRegistrySnapshot(
        input,
        snapshot.workspace,
        revision,
      );
      if (!candidate.acceptedForInspection)
        return comparison(candidate.code, false);
      const next = candidate.registry;
      // No implicit rebasing of external reference evidence.
      need(
        same(next.snapshot.referenceSnapshots, snapshot.referenceSnapshots),
        C.REFERENCE_CONTEXT,
      );
      let changed = next.snapshot.features.length !== snapshot.features.length;
      for (const old of snapshot.features) {
        const d = next.getDescriptor(old.id, next.snapshot);
        need(d !== null, C.REMOVAL);
        if (same(d, old)) continue;
        changed = true;
        const checked = validateFeatureRevisionProposal(
          old,
          d,
          createFeatureRevisionExpectation(old),
        );
        need(
          checked.structurallyValid === true &&
            checked.errorCount === 0 &&
            matchesGates(checked, {
              executionAuthorized: false,
              workspaceMutationAuthorized: false,
              runtimeVerified: false,
              technicalAcceptance: "pending",
              materialized: false,
            }),
          C.DESCRIPTOR_REVISION,
        );
      }
      for (const d of next.snapshot.features) {
        if (!index.byId.has(d.id)) {
          need(
            d.revision === FEATURE_REVISION_POLICY.initialRevision &&
              d.lifecycleStatus === FEATURE_LIFECYCLE_STATUS.DRAFT,
            C.DESCRIPTOR_REVISION,
          );
        }
      }
      need(changed, C.REVISION);
      return comparison(C.OK, true, true);
    } catch (error) {
      return comparison(errorCode(error), false);
    }
  }
  return freeze({
    snapshot,
    validationReport: report,
    stats,
    blockers: FEATURE_REGISTRY_BLOCKERS,
    getDescriptor,
    getFeatureIds: (expected) => (current(expected) ? ids : EMPTY),
    getFeatures: (expected) => (current(expected) ? snapshot.features : EMPTY),
    getByCategory: (category, expected) =>
      isFeatureCategory(category)
        ? find(index.byCategory, category, expected)
        : EMPTY,
    getByLifecycleStatus: (status, expected) =>
      isFeatureLifecycleStatus(status)
        ? find(index.byLifecycle, status, expected)
        : EMPTY,
    getDependencyIds: (id, expected) =>
      isFeatureIdentifier(id) ? find(index.forwardIds, id, expected) : EMPTY,
    getDependentIds: (id, expected) =>
      isFeatureIdentifier(id) ? find(index.reverseIds, id, expected) : EMPTY,
    getDependencyEdges: (id, expected) =>
      isFeatureIdentifier(id) ? find(index.forward, id, expected) : EMPTY,
    getDependentEdges: (id, expected) =>
      isFeatureIdentifier(id) ? find(index.reverse, id, expected) : EMPTY,
    getReferenceUses: (id, expected) =>
      isFeatureIdentifier(id) ? find(index.uses, id, expected) : EMPTY,
    getReferencerIds: (type, id, revision, expected) =>
      isFeatureReferenceType(type) &&
      isFeatureIdentifier(id) &&
      isFeatureRevision(revision)
        ? find(index.referencerIds, refKey(type, id, revision), expected)
        : EMPTY,
    compareSnapshot,
    inspectSuccessor,
    ...FEATURE_REGISTRY_GATES,
  });
}

export function createFeatureRegistry(
  input,
  workspace,
  referenceSnapshots = {},
  registryRevision = 0,
) {
  let report = null;
  try {
    need(compatible(), C.CONTRACT);
    const w = context(workspace);
    need(isFeatureRevision(registryRevision), C.REVISION);
    const detached = immutableCopy(
      { features: input, referenceSnapshots },
      P.maxSnapshotBytes,
    );
    need(Array.isArray(detached.features), C.INPUT);
    need(detached.features.length <= P.maxFeatures, C.BUDGET);
    const seen = new Set();
    for (const d of detached.features) {
      need(
        d !== null &&
          typeof d === "object" &&
          !Array.isArray(d) &&
          isFeatureIdentifier(d.id),
        C.INPUT,
      );
      need(!seen.has(d.id), C.DUPLICATE);
      seen.add(d.id);
    }
    const features = freeze(
      [...detached.features].sort((a, b) =>
        compareFeatureIdentifiers(a.id, b.id),
      ),
    );
    report = validateFeatureCollection(
      features,
      w,
      detached.referenceSnapshots,
    );
    need(
      report.scope === "feature-collection" &&
        report.contractVersion === FEATURE_VALIDATION_CONTRACT_VERSION &&
        report.structurallyValid === true &&
        report.errorCount === 0 &&
        report.analysisComplete === true &&
        report.valid === false &&
        report.complete === false &&
        report.evidence.workspaceSnapshotMatched === true &&
        report.evidence.detachedCycleCheckCompleted === true &&
        report.evidence.detachedFeatureGraphValid === true &&
        report.stats.features === features.length &&
        matchesGates(report, FEATURE_VALIDATION_GATES) &&
        same(report.blockers, FEATURE_VALIDATION_BLOCKERS),
      C.VALIDATION,
    );
    const snapshot = freeze({
      contractVersion: FEATURE_REGISTRY_CONTRACT_VERSION,
      registryRevision: registryRevision === 0 ? 0 : registryRevision,
      workspace: w,
      coordinates: FEATURE_COORDINATES,
      features,
      referenceSnapshots: detached.referenceSnapshots,
      ...FEATURE_REGISTRY_GATES,
    });
    const snapshotBytes = size(snapshot);
    checkBudget({
      features: features.length,
      references: report.stats.references,
      dependencies: report.stats.dependencies,
      dependencyEdges: report.stats.dependencyEdges,
      dependencyDepth: report.stats.dependencyDepth,
      snapshotBytes,
    });
    return result(C.OK, makeRegistry(snapshot, report, snapshotBytes), report);
  } catch (error) {
    return result(errorCode(error), null, report);
  }
}

// Revalidate a serialized snapshot under explicit caller-declared expectations.
// Acceptance creates a new detached view, never authenticates its revision.
export function validateFeatureRegistrySnapshot(
  input,
  expectedWorkspace,
  expectedRegistryRevision,
) {
  try {
    const w = context(expectedWorkspace);
    const s = immutableCopy(input, P.maxSnapshotBytes);
    need(
      exact(s, FEATURE_REGISTRY_SNAPSHOT_FIELDS) &&
        s.contractVersion === FEATURE_REGISTRY_CONTRACT_VERSION &&
        matchesGates(s, FEATURE_REGISTRY_GATES) &&
        same(s.coordinates, FEATURE_COORDINATES),
      C.CONTRACT,
    );
    need(same(context(s.workspace), w), C.WORKSPACE);
    need(
      isFeatureRevision(expectedRegistryRevision) &&
        s.registryRevision === expectedRegistryRevision,
      C.REVISION,
    );
    const checked = createFeatureRegistry(
      s.features,
      w,
      s.referenceSnapshots,
      expectedRegistryRevision,
    );
    if (!checked.acceptedForInspection) return checked;
    // Reject noncanonical feature ordering rather than silently repairing it.
    return same(s, checked.registry.snapshot)
      ? checked
      : result(C.CONTENT, null, checked.report);
  } catch (error) {
    return result(errorCode(error));
  }
}
export function featureRegistryDiagnostics(modules = {}) {
  const localCompatibilityVerified = compatible();
  return freeze({
    code: localCompatibilityVerified ? C.OK : C.CONTRACT,
    structurallyValid: localCompatibilityVerified,
    localCompatibilityVerified,
    coordinates: FEATURE_COORDINATES,
    limits: P,
    blockers: FEATURE_REGISTRY_BLOCKERS,
    upstream: featureValidationDiagnostics(modules),
    ...FEATURE_REGISTRY_GATES,
  });
}

export function runFeatureRegistrySelfChecks() {
  const checks = [],
    w = { workspaceId: "w", workspaceRevision: 2 };
  const ref = (id, type = "feature", revision = 0) =>
    createFeatureReference(id, type, revision);
  const dep = (id, revision = 0) =>
    createFeatureDependency(ref(id, "feature", revision), w);
  const direct = (id, type = "geometry", revision = 0) =>
    createFeatureReferenceDescriptor(ref(id, type, revision), w);
  const make = (
    id = "a",
    dependencies = [],
    references = [],
    category = FEATURE_CATEGORY.EXTRUDE,
  ) =>
    createFeatureDescriptor({
      id,
      category,
      label: id,
      owner: w,
      parameters: [],
      dependencies,
      references,
      metadata: { description: "" },
    });
  const point = {
    id: "p",
    type: "point",
    subtype: null,
    revision: 0,
    owner: w,
    coordinates: FEATURE_COORDINATES,
    parameters: { position: { x: 0, y: 0, z: 0 } },
    dependencies: [],
    contractVersion: 1,
    materialized: false,
  };
  const create = (f = [make()], refs = {}, revision = 0) =>
    createFeatureRegistry(f, w, refs, revision);
  const view = (f, refs, revision) => create(f, refs, revision).registry;
  const ok = (r) =>
    r.acceptedForInspection === true &&
    !r.executionAuthorized &&
    r.technicalAcceptance === "pending";
  const bad = (r) => r.acceptedForInspection === false && r.registry === null;
  const check = (name, fn) => {
    let passed = false;
    try {
      passed = fn() === true;
    } catch {
      /* fail closed */
    }
    checks.push(freeze({ name, passed }));
  };
  check("compatibility", () => featureRegistryDiagnostics().structurallyValid);
  check("empty registry", () => ok(create([])));
  check("initial revision", () => view().snapshot.registryRevision === 0);
  check(
    "declared revision",
    () => view([make()], {}, 4).snapshot.registryRevision === 4,
  );
  check("invalid revision", () => bad(create([make()], {}, -1)));
  check("revision overflow", () =>
    bad(create([make()], {}, Number.MAX_SAFE_INTEGER + 1)),
  );
  check("deterministic order", () => {
    const r = view([make("z"), make("A"), make("a")]);
    return same(r.getFeatureIds(r.snapshot), ["A", "a", "z"]);
  });
  check("deterministic snapshot", () =>
    same(
      view([make("b"), make("a")]).snapshot,
      view([make("a"), make("b")]).snapshot,
    ),
  );
  check(
    "duplicate identifier",
    () => create([make(), make()]).code === C.DUPLICATE,
  );
  check("prototype-like identifier", () => {
    const r = view([make("__proto__")]);
    return r.getDescriptor("__proto__", r.snapshot).id === "__proto__";
  });
  check("invalid identifier", () => bad(create([{ ...make(), id: " a " }])));
  check("feature lookup", () => {
    const r = view();
    return r.getDescriptor("a", r.snapshot, 0).id === "a";
  });
  check("revision protected lookup", () => {
    const r = view();
    return r.getDescriptor("a", r.snapshot, 1) === null;
  });
  check("missing lookup", () => {
    const r = view();
    return r.getDescriptor("b", r.snapshot) === null;
  });
  check("guard required", () => view().getDescriptor("a") === null);
  check("independent snapshot guard", () => {
    const r = view();
    return r.getDescriptor("a", view().snapshot) === null;
  });
  check("copy not a selector guard", () => {
    const r = view();
    return r.getFeatureIds({ ...r.snapshot }).length === 0;
  });
  check("category index", () => {
    const r = view([
      make("c"),
      make("b", [], [], FEATURE_CATEGORY.PRIMITIVE),
      make("a"),
    ]);
    return same(
      r.getByCategory("extrude", r.snapshot).map((d) => d.id),
      ["a", "c"],
    );
  });
  check("unknown category", () => {
    const r = view();
    return r.getByCategory("unknown", r.snapshot).length === 0;
  });
  check("lifecycle index", () => {
    const r = view([make("a"), { ...make("b"), lifecycleStatus: "declared" }]);
    return r.getByLifecycleStatus("declared", r.snapshot)[0].id === "b";
  });
  check("unknown lifecycle", () => {
    const r = view();
    return r.getByLifecycleStatus("active", r.snapshot).length === 0;
  });
  check("forward dependencies", () => {
    const r = view([make("c", [dep("b"), dep("a")]), make("b"), make("a")]);
    return same(r.getDependencyIds("c", r.snapshot), ["a", "b"]);
  });
  check("reverse dependencies", () => {
    const r = view([make("c", [dep("a")]), make("b", [dep("a")]), make("a")]);
    return same(r.getDependentIds("a", r.snapshot), ["b", "c"]);
  });
  check("forward edge revision", () => {
    const r = view([{ ...make("a"), revision: 1 }, make("b", [dep("a", 1)])]);
    return r.getDependencyEdges("b", r.snapshot)[0].reference.revision === 1;
  });
  check("reverse edge ownership", () => {
    const r = view([make("a"), make("b", [dep("a")])]);
    return r.getDependentEdges("a", r.snapshot)[0].sourceId === "b";
  });
  check("missing edge lookup", () => {
    const r = view();
    return r.getDependencyIds("missing", r.snapshot).length === 0;
  });
  check("reference occurrence", () => {
    const r = view([make("a", [], [direct("p")])]);
    return r.getReferenceUses("a", r.snapshot)[0].kind === "reference";
  });
  check("reference namespace isolation", () => {
    const r = view([
      make("a", [], [direct("x"), direct("x", "topology")]),
      make("b", [], [direct("x")]),
    ]);
    return (
      same(r.getReferencerIds("geometry", "x", 0, r.snapshot), ["a", "b"]) &&
      same(r.getReferencerIds("topology", "x", 0, r.snapshot), ["a"])
    );
  });
  check("reference revision isolation", () => {
    const r = view([
      make("a", [], [direct("x")]),
      make("b", [], [direct("x", "geometry", 1)]),
    ]);
    return same(r.getReferencerIds("geometry", "x", 1, r.snapshot), ["b"]);
  });
  check("dependency reference index", () => {
    const r = view([make("a"), make("b", [dep("a")])]);
    return same(
      r.getReferencerIds(FEATURE_REFERENCE_TYPE.FEATURE, "a", 0, r.snapshot),
      ["b"],
    );
  });
  check("cyclic graph rejected", () =>
    bad(create([make("a", [dep("b")]), make("b", [dep("a")])])),
  );
  check("missing prerequisite rejected", () =>
    bad(create([make("a", [dep("b")])])),
  );
  check("stale prerequisite rejected", () =>
    bad(create([make("a"), make("b", [dep("a", 1)])])),
  );
  check("cross workspace rejected", () =>
    bad(create([{ ...make(), owner: { ...w, workspaceId: "other" } }])),
  );
  check("stale owner revision rejected", () =>
    bad(create([{ ...make(), owner: { ...w, workspaceRevision: 1 } }])),
  );
  check("geometry evidence captured", () => {
    const r = view([make("a", [], [direct("p")])], { geometries: [point] });
    return (
      r.stats.matchedExternalReferences === 1 && !r.referenceResolutionVerified
    );
  });
  check("missing supplied geometry rejected", () =>
    bad(create([make("a", [], [direct("p")])], { geometries: [] })),
  );
  check("omitted geometry remains pending", () => {
    const r = view([make("a", [], [direct("p")])]);
    return (
      r.stats.unverifiedExternalReferences === 1 && !r.validationReport.valid
    );
  });
  check("immutable snapshot", () => {
    const r = view([make("a"), make("b", [dep("a")])]);
    return (
      Object.isFrozen(r.snapshot) &&
      Object.isFrozen(r.snapshot.features) &&
      Object.isFrozen(r.getDependencyEdges("b", r.snapshot)[0].reference)
    );
  });
  check("immutable input copy", () => {
    const a = { ...make(), label: "original" };
    const r = view([a]);
    a.label = "changed";
    return r.snapshot.features[0].label === "original";
  });
  check("immutable selectors", () => {
    const r = view();
    return (
      Object.isFrozen(r.getFeatureIds(r.snapshot)) &&
      Object.isFrozen(r.getByCategory("extrude", r.snapshot))
    );
  });
  check("no exposed mutable indexes", () => {
    const r = view();
    return !Object.values(r).some((v) => v instanceof Map || v instanceof Set);
  });
  check("snapshot content match", () => {
    const r = view();
    return r.compareSnapshot(JSON.parse(canonical(r.snapshot)))
      .compatibleForInspection;
  });
  check("same revision content conflict", () => {
    const r = view();
    return (
      r.compareSnapshot({
        ...r.snapshot,
        features: [{ ...make(), label: "changed" }],
      }).code === C.CONTENT
    );
  });
  check("snapshot revision mismatch", () => {
    const r = view();
    return (
      r.compareSnapshot({ ...r.snapshot, registryRevision: 1 }).code ===
      C.REVISION
    );
  });
  check("snapshot workspace mismatch", () => {
    const r = view();
    return (
      r.compareSnapshot({
        ...r.snapshot,
        workspace: { ...w, workspaceId: "other" },
      }).code === C.WORKSPACE
    );
  });
  check("snapshot authorization claim", () => {
    const r = view();
    return bad(
      validateFeatureRegistrySnapshot(
        { ...r.snapshot, executionAuthorized: true },
        w,
        0,
      ),
    );
  });
  check("snapshot coordinate drift", () => {
    const r = view();
    return bad(
      validateFeatureRegistrySnapshot(
        { ...r.snapshot, coordinates: { ...FEATURE_COORDINATES, upAxis: "Z" } },
        w,
        0,
      ),
    );
  });
  check("snapshot unknown field", () => {
    const r = view();
    return bad(
      validateFeatureRegistrySnapshot(
        { ...r.snapshot, nativeHandle: null },
        w,
        0,
      ),
    );
  });
  check("snapshot reference evidence conflict", () => {
    const r = view();
    return (
      r.compareSnapshot({
        ...r.snapshot,
        referenceSnapshots: { geometries: [] },
      }).code === C.CONTENT
    );
  });
  check("snapshot revalidation", () => {
    const r = view();
    const a = validateFeatureRegistrySnapshot(r.snapshot, w, 0);
    return ok(a) && a.registry !== r && same(a.registry.snapshot, r.snapshot);
  });
  check("snapshot noncanonical order", () => {
    const r = view([make("a"), make("b")]);
    return bad(
      validateFeatureRegistrySnapshot(
        { ...r.snapshot, features: [...r.snapshot.features].reverse() },
        w,
        0,
      ),
    );
  });
  check("unchanged successor", () => {
    const r = view();
    return r.inspectSuccessor(r.snapshot, r.snapshot).code === C.UNCHANGED;
  });
  check("sequential successor", () => {
    const r = view();
    const n = view([{ ...make(), revision: 1, label: "updated" }], {}, 1);
    return (
      r.inspectSuccessor(n.snapshot, r.snapshot).compatibleForInspection &&
      r.snapshot.registryRevision === 0
    );
  });
  check("successor guard", () => {
    const r = view();
    return !r.inspectSuccessor(r.snapshot, { ...r.snapshot })
      .compatibleForInspection;
  });
  check("revision jump successor", () => {
    const r = view();
    const n = view([{ ...make(), revision: 1 }], {}, 2);
    return !r.inspectSuccessor(n.snapshot, r.snapshot).compatibleForInspection;
  });
  check("descriptor same revision conflict", () => {
    const r = view();
    const n = view([{ ...make(), label: "changed" }], {}, 1);
    return (
      r.inspectSuccessor(n.snapshot, r.snapshot).code === C.DESCRIPTOR_REVISION
    );
  });
  check("descriptor category change", () => {
    const r = view();
    const n = view([{ ...make(), category: "loft", revision: 1 }], {}, 1);
    return (
      r.inspectSuccessor(n.snapshot, r.snapshot).code === C.DESCRIPTOR_REVISION
    );
  });
  check("removal blocked", () => {
    const r = view();
    return (
      r.inspectSuccessor(view([], {}, 1).snapshot, r.snapshot).code ===
      C.REMOVAL
    );
  });
  check("initial draft addition inspection", () => {
    const r = view();
    return r.inspectSuccessor(
      view([make(), make("b")], {}, 1).snapshot,
      r.snapshot,
    ).compatibleForInspection;
  });
  check("new noninitial revision rejected", () => {
    const r = view();
    return (
      r.inspectSuccessor(
        view([make(), { ...make("b"), revision: 2 }], {}, 1).snapshot,
        r.snapshot,
      ).code === C.DESCRIPTOR_REVISION
    );
  });
  check("new nondraft revision rejected", () => {
    const r = view();
    return (
      r.inspectSuccessor(
        view([make(), { ...make("b"), lifecycleStatus: "declared" }], {}, 1)
          .snapshot,
        r.snapshot,
      ).code === C.DESCRIPTOR_REVISION
    );
  });
  check("reference evidence change blocked", () => {
    const r = view();
    return (
      r.inspectSuccessor(
        view([make(), make("b")], { geometries: [] }, 1).snapshot,
        r.snapshot,
      ).code === C.REFERENCE_CONTEXT
    );
  });
  check("empty revision advance rejected", () => {
    const r = view();
    return (
      r.inspectSuccessor(view([make()], {}, 1).snapshot, r.snapshot).code ===
      C.REVISION
    );
  });
  check("feature count bound", () =>
    bad(create(Array(P.maxFeatures + 1).fill({}))),
  );
  check("aggregate snapshot budget", () => {
    const base = make(),
      parameters = Array.from({ length: L.parametersPerFeature }, (_, i) => ({
        id: "p" + i,
        type: "string",
        kind: null,
        value: "x".repeat(256),
      }));
    return bad(
      create(
        Array.from({ length: 60 }, (_, i) => ({
          ...base,
          id: "f" + i,
          parameters,
        })),
      ),
    );
  });
  check("oversize input rejected", () =>
    bad(create([{ ...make(), label: "x".repeat(20000) }])),
  );
  check("accessor rejected", () => {
    let called = false;
    const d = {
      ...make(),
      get label() {
        called = true;
        return "x";
      },
    };
    return bad(create([d])) && !called;
  });
  check("resource statistics", () => {
    const r = view([make("a"), make("b", [dep("a")])]);
    return (
      r.stats.dependencyEdges === 1 &&
      r.stats.dependencyDepth === 1 &&
      r.stats.snapshotBytes > 0 &&
      r.stats.indexProjectionBytes > 0
    );
  });
  check("snapshot byte accounting", () => {
    const r = view();
    return (
      r.stats.snapshotBytes === encoder.encode(canonical(r.snapshot)).length
    );
  });
  check("no mutation API", () => {
    const r = view();
    return (
      !own(r, "register") &&
      !own(r, "commit") &&
      !own(r, "remove") &&
      !own(r, "execute")
    );
  });
  check("preserved gates", () => {
    const r = featureRegistryDiagnostics();
    return (
      r.structurallyValid &&
      r.phase3DeferredSteps === 5 &&
      r.technicalAcceptance === "pending" &&
      !r.authoritativeRegistryRevisionVerified &&
      !r.registryIntegrationVerified &&
      !r.executionAuthorized
    );
  });
  const passedCount = checks.filter((c) => c.passed).length;
  return freeze({
    passed: passedCount === checks.length,
    total: checks.length,
    passedCount,
    failedCount: checks.length - passedCount,
    checks: freeze(checks),
    ...FEATURE_REGISTRY_GATES,
  });
}

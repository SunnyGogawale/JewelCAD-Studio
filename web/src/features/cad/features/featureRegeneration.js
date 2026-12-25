// JewelCAD Studio 6.3.9 — detached regeneration planning, never execution.
// Dirty requests are caller declarations, not changes to live feature status.
import {
  FEATURE_REGENERATION_POLICY,
  FEATURE_RESOURCE_LIMITS,
  validateFeatureResourceBudget,
} from "../config/featureConfig.js";
import {
  FEATURE_REGENERATION_STATUS,
  FEATURE_SUPPRESSION_STATUS,
  FEATURE_LIFECYCLE_STATUS,
} from "../constants/featureConstants.js";
import {
  isFeatureIdentifier,
  FEATURE_REGENERATION_DESCRIPTOR_FIELDS,
  validateFeatureRevisionExpectation,
  validateFeatureRegenerationDescriptor,
  createFeatureRegenerationDescriptor,
  createFeatureDescriptor,
  createFeatureReference,
  createFeatureDependency,
  createFeatureReferenceDescriptor,
  createFeatureSuppressionDescriptor,
} from "./featureTypes.js";
import {
  compareFeatureIdentifiers,
  createFeatureRevisionExpectation,
} from "./featureUtils.js";
import { createFeatureRegistry } from "./featureRegistry.js";
import {
  FEATURE_DEPENDENCY_GRAPH_CONTRACT_VERSION,
  FEATURE_DEPENDENCY_GRAPH_GATES,
  createFeatureDependencyGraph,
  validateFeatureDependencyGraphSnapshot,
} from "./featureDependencyGraph.js";
import {
  FEATURE_SUPPRESSION_CONTRACT_VERSION,
  FEATURE_SUPPRESSION_GATES,
  FEATURE_SUPPRESSION_RESTRICTIONS,
  FEATURE_SUPPRESSION_BLOCKERS,
  createFeatureSuppressionManager,
  validateFeatureSuppressionSnapshot,
  featureSuppressionDiagnostics,
} from "./featureSuppression.js";
import {
  canonicalSerialize,
  immutableCopy,
} from "../geometry/geometryUtils.js";

const freeze = Object.freeze,
  own = Object.hasOwn,
  EMPTY = freeze([]);
const L = FEATURE_RESOURCE_LIMITS,
  R = FEATURE_REGENERATION_STATUS;
const A = FEATURE_SUPPRESSION_STATUS,
  S = FEATURE_LIFECYCLE_STATUS;
const encoder = new TextEncoder();
export const FEATURE_REGENERATION_VERSION = "1.0.0";
export const FEATURE_REGENERATION_CONTRACT_VERSION = 1;
export const FEATURE_REGENERATION_PHASE = "6.3.9";
export const FEATURE_REGENERATION_MODE = "contract-only";
export const FEATURE_REGENERATION_GATES = freeze({
  ...FEATURE_SUPPRESSION_GATES,
  dirtyStateRuntimeVerified: false,
  regenerationPlanningIntegrationVerified: false,
  regenerationReadinessVerified: false,
  regenerationExecuted: false,
  regenerationCommitted: false,
});
export const FEATURE_REGENERATION_RESTRICTIONS =
  FEATURE_SUPPRESSION_RESTRICTIONS;
export const FEATURE_REGENERATION_BLOCKERS = freeze([
  ...FEATURE_SUPPRESSION_BLOCKERS,
  "FEATURE_REGENERATION_LIVE_DIRTY_STATE_UNVERIFIED",
  "FEATURE_REGENERATION_RUNTIME_READINESS_UNVERIFIED",
]);
export const FEATURE_REGENERATION_LIMITS = freeze({
  maxDirtyRequests: Math.min(L.features, L.operations),
  maxAffectedFeatures: L.features,
  maxAggregatePlanSteps: Math.min(
    L.regenerationPlanSteps,
    L.operations,
    L.references,
  ),
  maxDescriptorBytes: L.descriptorBytes,
  maxSnapshotBytes: L.snapshotBytes,
  maxProjectionBytes: L.snapshotBytes,
  maxReportBytes: L.snapshotBytes,
});
export const FEATURE_DIRTY_REQUEST_FIELDS = freeze([
  "featureId",
  "expectation",
]);
export const FEATURE_REGENERATION_SNAPSHOT_FIELDS = freeze([
  "contractVersion",
  "suppressionSnapshot",
  "dirtyRequests",
  "dirtyImpacts",
  "records",
  "dependencyFirstPlanIds",
  "uniqueDeclaredStepIds",
  ...Object.keys(FEATURE_REGENERATION_GATES),
]);
export const FEATURE_REGENERATION_CODE = freeze({
  OK: "FEATURE_REGENERATION_INSPECTION_OK",
  CONTRACT: "FEATURE_REGENERATION_CONTRACT_MISMATCH",
  INPUT: "FEATURE_REGENERATION_INVALID_INPUT",
  GRAPH: "FEATURE_REGENERATION_GRAPH_REJECTED",
  SUPPRESSION: "FEATURE_REGENERATION_SUPPRESSION_SNAPSHOT_REJECTED",
  STALE: "FEATURE_REGENERATION_STALE_SNAPSHOT",
  CONTENT: "FEATURE_REGENERATION_SNAPSHOT_CONTENT_MISMATCH",
  FEATURE: "FEATURE_REGENERATION_FEATURE_NOT_FOUND",
  DUPLICATE: "FEATURE_REGENERATION_DUPLICATE_DIRTY_REQUEST",
  EXPECTATION: "FEATURE_REGENERATION_REVISION_EXPECTATION_REJECTED",
  IMPACT: "FEATURE_REGENERATION_IMPACT_REJECTED",
  BUDGET: "FEATURE_REGENERATION_RESOURCE_LIMIT",
  PLAN: "FEATURE_REGENERATION_PROPOSAL_REJECTED",
  SUPPRESSED: "FEATURE_REGENERATION_SUPPRESSED_FEATURE",
  PENDING_SUPPRESSION: "FEATURE_REGENERATION_SUPPRESSION_REVIEW_PENDING",
  LIFECYCLE: "FEATURE_REGENERATION_LIFECYCLE_INELIGIBLE",
  STATUS: "FEATURE_REGENERATION_STATUS_INELIGIBLE",
  REFERENCES: "FEATURE_REGENERATION_NONFEATURE_REFERENCES_UNVERIFIED",
});
const C = FEATURE_REGENERATION_CODE,
  P = FEATURE_REGENERATION_LIMITS;
const GATES = FEATURE_REGENERATION_GATES,
  BLOCKERS = FEATURE_REGENERATION_BLOCKERS;
class Fault extends Error {
  constructor(code) {
    super(code);
    this.code = code;
  }
}
function need(ok, code) {
  if (!ok) throw new Fault(code);
}
function errorCode(error) {
  return error instanceof Fault ? error.code : C.INPUT;
}
function same(a, b) {
  try {
    return (
      canonicalSerialize(a, P.maxSnapshotBytes) ===
      canonicalSerialize(b, P.maxSnapshotBytes)
    );
  } catch {
    return false;
  }
}
function size(value, max = P.maxSnapshotBytes) {
  try {
    return encoder.encode(canonicalSerialize(value, max)).length;
  } catch {
    throw new Fault(C.BUDGET);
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
function gatesMatch(value, gates) {
  return (
    value !== null &&
    typeof value === "object" &&
    Object.entries(gates).every(([k, v]) => own(value, k) && value[k] === v)
  );
}
function compatible() {
  return (
    FEATURE_DEPENDENCY_GRAPH_CONTRACT_VERSION === 1 &&
    FEATURE_SUPPRESSION_CONTRACT_VERSION === 1 &&
    same(FEATURE_SUPPRESSION_GATES, {
      ...FEATURE_DEPENDENCY_GRAPH_GATES,
      dependencyImpactReviewed: false,
      suppressionReviewVerified: false,
      restorationReadinessVerified: false,
      suppressionExecuted: false,
      restorationExecuted: false,
    }) &&
    GATES.executionAuthorized === false &&
    GATES.workspaceMutationAuthorized === false &&
    GATES.regenerationExecuted === false &&
    GATES.technicalAcceptance === "pending" &&
    Object.values(FEATURE_REGENERATION_RESTRICTIONS).every(
      (v) => v === false,
    ) &&
    same(FEATURE_REGENERATION_POLICY, {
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
    })
  );
}
function result(status, manager = null) {
  return freeze({
    code: status,
    acceptedForInspection: manager !== null,
    structurallyValid: manager !== null,
    manager,
    valid: false,
    complete: false,
    blockers: BLOCKERS,
    ...GATES,
  });
}
function inspection(status, details = {}) {
  const r = freeze({
    code: status,
    acceptedForInspection: status === C.OK,
    structurallyValid: status === C.OK,
    ...details,
    valid: false,
    complete: false,
    authenticated: false,
    committed: false,
    blockers: BLOCKERS,
    ...GATES,
  });
  try {
    size(r, P.maxReportBytes);
    return r;
  } catch {
    return freeze({
      code: C.BUDGET,
      acceptedForInspection: false,
      structurallyValid: false,
      valid: false,
      complete: false,
      authenticated: false,
      committed: false,
      blockers: BLOCKERS,
      ...GATES,
    });
  }
}
function checked(report, failure) {
  need(
    report?.structurallyValid === true &&
      report.errorCount === 0 &&
      report.valid === false &&
      report.complete === false &&
      gatesMatch(report, {
        executionAuthorized: false,
        runtimeVerified: false,
        materialized: false,
        workspaceMutationAuthorized: false,
        technicalAcceptance: "pending",
      }),
    failure,
  );
}
function budget(usage) {
  need(validateFeatureResourceBudget(usage).valid === true, C.BUDGET);
}

// Local blockers are conservative planning exclusions, not lifecycle mutations.
function blockedReasons(d, pending) {
  const reasons = [];
  if (d.suppressionStatus === A.SUPPRESSED) reasons.push(C.SUPPRESSED);
  if (pending.has(d.id)) reasons.push(C.PENDING_SUPPRESSION);
  if (
    ![S.DRAFT, S.DECLARED, S.STRUCTURALLY_VALIDATED].includes(d.lifecycleStatus)
  )
    reasons.push(C.LIFECYCLE);
  if (d.regenerationStatus !== R.UNPLANNED) reasons.push(C.STATUS);
  // Nonfeature references are not edges in the confirmed feature DAG.
  // No native resolution or implicit ordering is inferred for them.
  if (d.references.length > 0) reasons.push(C.REFERENCES);
  return freeze(reasons);
}
function dirtyRequests(input, descriptors) {
  const rows = immutableCopy(input, P.maxSnapshotBytes);
  need(Array.isArray(rows), C.INPUT);
  need(rows.length <= P.maxDirtyRequests, C.BUDGET);
  const seen = new Set();
  for (const r of rows) {
    need(
      exact(r, FEATURE_DIRTY_REQUEST_FIELDS) &&
        isFeatureIdentifier(r.featureId),
      C.INPUT,
    );
    need(!seen.has(r.featureId), C.DUPLICATE);
    const d = descriptors.get(r.featureId);
    need(d !== undefined, C.FEATURE);
    checked(
      validateFeatureRevisionExpectation(d, r.expectation),
      C.EXPECTATION,
    );
    seen.add(r.featureId);
  }
  return freeze(
    [...rows].sort((a, b) =>
      compareFeatureIdentifiers(a.featureId, b.featureId),
    ),
  );
}
function buildProjection(graph, suppression, requests, descriptors) {
  const gs = graph.snapshot,
    order = graph.getTopologicalOrder(gs);
  const pending = new Set(suppression.getProposalIds(suppression.snapshot));
  const reasons = new Map(
    [...descriptors].map(([id, d]) => [id, blockedReasons(d, pending)]),
  );
  const affected = new Set(),
    impacts = [],
    records = [],
    uniqueSteps = new Set(),
    planIds = [];
  let steps = 0,
    remaining = P.maxProjectionBytes - 4;
  function append(arr, item) {
    remaining -= size(item, P.maxProjectionBytes) + (arr.length ? 1 : 0);
    need(remaining >= 0, C.BUDGET);
    arr.push(item);
  }
  for (const r of requests) {
    const info = graph.inspectFeatureImpact(r.featureId, gs, r.expectation);
    need(
      info.acceptedForInspection === true &&
        info.structurallyValid === true &&
        info.revisionSnapshotMatched === true &&
        info.localImpactInspected === true &&
        info.featureId === r.featureId &&
        info.featureRevision === descriptors.get(r.featureId).revision &&
        gatesMatch(info, FEATURE_DEPENDENCY_GRAPH_GATES),
      C.IMPACT,
    );
    for (const id of info.affectedFeatureIds) affected.add(id);
    need(affected.size <= P.maxAffectedFeatures, C.BUDGET);
    append(
      impacts,
      freeze({
        featureId: r.featureId,
        directDependentIds: info.directDependentIds,
        transitiveDependentIds: info.transitiveDependentIds,
        affectedFeatureIds: info.affectedFeatureIds,
      }),
    );
  }
  for (const id of order) {
    if (!affected.has(id)) continue;
    const d = descriptors.get(id);
    // Complete ancestor closure, not merely the dirty subgraph.
    // The graph is rebuilt from bounded, cycle-checked registry data.
    const closure = new Set(graph.getTransitiveDependencyIds(id, gs));
    closure.add(id);
    const sequence = freeze(order.filter((key) => closure.has(key)));
    const last = sequence[sequence.length - 1];
    need(last === id && sequence.length === closure.size, C.IMPACT);
    const seen = new Set();
    for (const key of sequence) {
      need(
        graph.getDependencyIds(key, gs).every((parent) => seen.has(parent)),
        C.IMPACT,
      );
      seen.add(key);
    }
    const blockedBy = freeze(
      sequence
        .filter((key) => reasons.get(key).length > 0)
        .map((key) => freeze({ featureId: key, reasons: reasons.get(key) })),
    );
    let proposal = null;
    if (blockedBy.length === 0) {
      // Charge every repeated step occurrence across the whole plan collection.
      steps += sequence.length;
      need(steps <= P.maxAggregatePlanSteps, C.BUDGET);
      const refs = sequence.map((key) =>
        createFeatureReference(key, "feature", descriptors.get(key).revision),
      );
      proposal = createFeatureRegenerationDescriptor(
        d,
        createFeatureRevisionExpectation(d),
        refs,
      );
      checked(validateFeatureRegenerationDescriptor(proposal, d), C.PLAN);
      size(proposal, P.maxDescriptorBytes);
      planIds.push(id);
      for (const key of sequence) uniqueSteps.add(key);
    }
    append(
      records,
      freeze({
        featureId: id,
        status: proposal ? R.PLANNED : R.BLOCKED,
        declaredPrerequisiteIds: freeze(sequence.slice(0, -1)),
        blockedBy,
        proposal,
        localDependencyOrderInspected: true,
        regenerationReady: false,
      }),
    );
  }
  need(records.length === affected.size, C.IMPACT);
  budget({
    regenerationPlanSteps: steps,
    operations: steps,
    references: steps,
  });
  return freeze({
    dirtyImpacts: freeze(impacts),
    records: freeze(records),
    dependencyFirstPlanIds: freeze(planIds),
    uniqueDeclaredStepIds: freeze(order.filter((id) => uniqueSteps.has(id))),
    aggregatePlanSteps: steps,
  });
}
function makeManager(snapshot, projection, snapshotBytes) {
  const byId = new Map(snapshot.records.map((r) => [r.featureId, r]));
  const impacts = new Map(snapshot.dirtyImpacts.map((r) => [r.featureId, r]));
  const current = (expected) => expected === snapshot;
  const lookup = (map, id, expected) =>
    current(expected) && isFeatureIdentifier(id) ? (map.get(id) ?? null) : null;
  const blockedIds = freeze(
    snapshot.records
      .filter((r) => r.status === R.BLOCKED)
      .map((r) => r.featureId),
  );
  const stats = freeze({
    dirtyRequests: snapshot.dirtyRequests.length,
    affectedFeatures: snapshot.records.length,
    plannedFeatures: snapshot.dependencyFirstPlanIds.length,
    blockedFeatures: blockedIds.length,
    aggregatePlanSteps: projection.aggregatePlanSteps,
    uniqueDeclaredSteps: snapshot.uniqueDeclaredStepIds.length,
    snapshotBytes,
  });
  function inspectProposal(input, expected) {
    try {
      need(current(expected), C.STALE);
      const p = immutableCopy(input, P.maxDescriptorBytes);
      need(exact(p, FEATURE_REGENERATION_DESCRIPTOR_FIELDS), C.PLAN);
      const r = lookup(byId, p.featureId, expected);
      need(r?.proposal && same(p, r.proposal), C.PLAN);
      return inspection(C.OK, {
        proposal: r.proposal,
        localDependencyOrderInspected: true,
        regenerationReady: false,
      });
    } catch (error) {
      return inspection(errorCode(error));
    }
  }
  function compareSnapshot(input) {
    try {
      const s = immutableCopy(input, P.maxSnapshotBytes);
      need(
        exact(s, FEATURE_REGENERATION_SNAPSHOT_FIELDS) &&
          s.contractVersion === FEATURE_REGENERATION_CONTRACT_VERSION &&
          gatesMatch(s, GATES),
        C.CONTRACT,
      );
      need(same(s.suppressionSnapshot, snapshot.suppressionSnapshot), C.STALE);
      need(same(s, snapshot), C.CONTENT);
      return inspection(C.OK, { snapshotContentMatched: true });
    } catch (error) {
      return inspection(errorCode(error));
    }
  }
  return freeze({
    snapshot,
    stats,
    blockers: BLOCKERS,
    getDirtyRequests: (expected) =>
      current(expected) ? snapshot.dirtyRequests : EMPTY,
    getDirtyImpact: (id, expected) => lookup(impacts, id, expected),
    getRecords: (expected) => (current(expected) ? snapshot.records : EMPTY),
    getRecord: (id, expected) => lookup(byId, id, expected),
    getProposal: (id, expected) => lookup(byId, id, expected)?.proposal ?? null,
    getBlockedFeatureIds: (expected) =>
      current(expected) ? blockedIds : EMPTY,
    getDependencyFirstPlanIds: (expected) =>
      current(expected) ? snapshot.dependencyFirstPlanIds : EMPTY,
    getUniqueDeclaredStepIds: (expected) =>
      current(expected) ? snapshot.uniqueDeclaredStepIds : EMPTY,
    inspectProposal,
    compareSnapshot,
    ...GATES,
  });
}

// Supply a captured, revalidated suppression snapshot even when its proposal
// collection is empty. Pending suppression/restoration is never applied.
export function createFeatureRegenerationManager(
  graphSnapshot,
  expectedWorkspace,
  expectedRegistryRevision,
  suppressionSnapshot,
  requests = [],
) {
  try {
    need(compatible(), C.CONTRACT);
    const g = validateFeatureDependencyGraphSnapshot(
      graphSnapshot,
      expectedWorkspace,
      expectedRegistryRevision,
    );
    need(
      g.acceptedForInspection === true &&
        g.structurallyValid === true &&
        g.graph !== null &&
        gatesMatch(g, FEATURE_DEPENDENCY_GRAPH_GATES),
      C.GRAPH,
    );
    const graph = g.graph;
    const s = validateFeatureSuppressionSnapshot(
      suppressionSnapshot,
      graph.snapshot,
      expectedWorkspace,
      expectedRegistryRevision,
    );
    need(
      s.acceptedForInspection === true &&
        s.structurallyValid === true &&
        s.manager !== null &&
        gatesMatch(s, FEATURE_SUPPRESSION_GATES),
      C.SUPPRESSION,
    );
    const suppression = s.manager;
    const descriptors = new Map(
      graph.snapshot.registrySnapshot.features.map((d) => [d.id, d]),
    );
    const rows = dirtyRequests(requests, descriptors);
    const projection = buildProjection(graph, suppression, rows, descriptors);
    const snapshot = freeze({
      contractVersion: FEATURE_REGENERATION_CONTRACT_VERSION,
      suppressionSnapshot: suppression.snapshot,
      dirtyRequests: rows,
      dirtyImpacts: projection.dirtyImpacts,
      records: projection.records,
      dependencyFirstPlanIds: projection.dependencyFirstPlanIds,
      uniqueDeclaredStepIds: projection.uniqueDeclaredStepIds,
      ...GATES,
    });
    const snapshotBytes = size(snapshot);
    budget({ snapshotBytes });
    return result(C.OK, makeManager(snapshot, projection, snapshotBytes));
  } catch (error) {
    return result(errorCode(error));
  }
}
export function validateFeatureRegenerationSnapshot(
  input,
  expectedGraphSnapshot,
  expectedSuppressionSnapshot,
  expectedWorkspace,
  expectedRegistryRevision,
) {
  try {
    const s = immutableCopy(input, P.maxSnapshotBytes);
    need(
      exact(s, FEATURE_REGENERATION_SNAPSHOT_FIELDS) &&
        s.contractVersion === FEATURE_REGENERATION_CONTRACT_VERSION &&
        gatesMatch(s, GATES),
      C.CONTRACT,
    );
    need(
      same(s.suppressionSnapshot, expectedSuppressionSnapshot) &&
        same(s.suppressionSnapshot.graphSnapshot, expectedGraphSnapshot),
      C.STALE,
    );
    const rebuilt = createFeatureRegenerationManager(
      expectedGraphSnapshot,
      expectedWorkspace,
      expectedRegistryRevision,
      expectedSuppressionSnapshot,
      s.dirtyRequests,
    );
    if (!rebuilt.acceptedForInspection) return rebuilt;
    return same(s, rebuilt.manager.snapshot) ? rebuilt : result(C.CONTENT);
  } catch (error) {
    return result(errorCode(error));
  }
}
export function featureRegenerationDiagnostics(modules = {}) {
  const upstream = featureSuppressionDiagnostics(modules);
  const localCompatibilityVerified =
    compatible() && upstream.structurallyValid === true;
  return freeze({
    code: localCompatibilityVerified ? C.OK : C.CONTRACT,
    structurallyValid: localCompatibilityVerified,
    localCompatibilityVerified,
    limits: P,
    blockers: BLOCKERS,
    upstream,
    ...GATES,
  });
}

// eslint-disable-next-line max-lines-per-function -- checks share fixtures and result aggregation.
export function runFeatureRegenerationSelfChecks() {
  const checks = [],
    w = { workspaceId: "w", workspaceRevision: 2 };
  const dep = (id) =>
    createFeatureDependency(createFeatureReference(id, "feature", 0), w);
  const make = (id = "a", dependencies = []) =>
    createFeatureDescriptor({
      id,
      category: "extrude",
      label: id,
      owner: w,
      parameters: [],
      dependencies,
      references: [],
      metadata: { description: "" },
    });
  const req = (d) => ({
    featureId: d.id,
    expectation: createFeatureRevisionExpectation(d),
  });
  const sup = (d, to = A.SUPPRESSED) =>
    createFeatureSuppressionDescriptor(
      d,
      createFeatureRevisionExpectation(d),
      to,
    );
  const blocked = (d) => ({ ...d, suppressionStatus: A.SUPPRESSED });
  const chain = () => [make("c", [dep("b")]), make("b", [dep("a")]), make()];
  const diamond = () => [
    make("d", [dep("b"), dep("c")]),
    make("c", [dep("a")]),
    make("b", [dep("a")]),
    make(),
  ];
  const context = (rows, proposals = [], revision = 0) => {
    const r = createFeatureRegistry(rows, w, {}, revision);
    const g = createFeatureDependencyGraph(
      r.registry?.snapshot ?? null,
      w,
      revision,
    ).graph;
    const s = createFeatureSuppressionManager(
      g?.snapshot ?? null,
      w,
      revision,
      proposals,
    ).manager;
    return {
      graph: g?.snapshot ?? null,
      suppression: s?.snapshot ?? null,
      revision,
    };
  };
  const create = (
    rows = [make()],
    requests = [],
    proposals = [],
    revision = 0,
  ) => {
    const c = context(rows, proposals, revision);
    return createFeatureRegenerationManager(
      c.graph,
      w,
      c.revision,
      c.suppression,
      requests,
    );
  };
  const view = (rows, requests, proposals, revision) =>
    create(rows, requests, proposals, revision).manager;
  const ok = (r) =>
    r.acceptedForInspection === true && !r.valid && !r.executionAuthorized;
  const bad = (r) =>
    r.acceptedForInspection === false && r.structurallyValid === false;
  const ids = (p) => p.steps.map((step) => step.id);
  const check = (name, fn) => {
    let passed = false;
    try {
      passed = fn() === true;
    } catch {
      /* fail closed */
    }
    checks.push(freeze({ name, passed }));
  };
  check(
    "compatibility",
    () => featureRegenerationDiagnostics().structurallyValid,
  );
  check("empty graph", () => ok(create([])));
  check("empty dirty collection", () => view().stats.affectedFeatures === 0);
  check("single dirty request", () => ok(create([make()], [req(make())])));
  check("single target descriptor", () => {
    const m = view([make()], [req(make())]);
    return same(ids(m.getProposal("a", m.snapshot)), ["a"]);
  });
  check("dirty input detached", () => {
    const q = req(make()),
      m = view([make()], [q]);
    q.featureId = "different";
    return m.getDirtyRequests(m.snapshot)[0].featureId === "a";
  });
  check(
    "duplicate dirty request",
    () => create([make()], [req(make()), req(make())]).code === C.DUPLICATE,
  );
  check(
    "missing dirty feature",
    () => create([make()], [req(make("missing"))]).code === C.FEATURE,
  );
  check("extra dirty field", () =>
    bad(create([make()], [{ ...req(make()), dirty: true }])),
  );
  check("foreign dirty owner", () => {
    const q = req(make());
    return (
      create(
        [make()],
        [{ ...q, expectation: { ...q.expectation, workspaceId: "other" } }],
      ).code === C.EXPECTATION
    );
  });
  check(
    "stale dirty revision",
    () =>
      create([{ ...make(), revision: 1 }], [req(make())]).code ===
      C.EXPECTATION,
  );
  check("stale workspace revision", () => {
    const q = req(make());
    return (
      create(
        [make()],
        [
          {
            ...q,
            expectation: { ...q.expectation, expectedWorkspaceRevision: 1 },
          },
        ],
      ).code === C.EXPECTATION
    );
  });
  check("chain direct and transitive impact", () => {
    const m = view(chain(), [req(make())]),
      i = m.getDirtyImpact("a", m.snapshot);
    return (
      same(i.directDependentIds, ["b"]) &&
      same(i.transitiveDependentIds, ["b", "c"])
    );
  });
  check("chain dependency-first targets", () => {
    const m = view(chain(), [req(make())]);
    return same(m.getDependencyFirstPlanIds(m.snapshot), ["a", "b", "c"]);
  });
  check("complete ancestor closure", () => {
    const c = make("c", [dep("b")]),
      m = view(chain(), [req(c)]);
    return (
      same(m.getDependencyFirstPlanIds(m.snapshot), ["c"]) &&
      same(ids(m.getProposal("c", m.snapshot)), ["a", "b", "c"])
    );
  });
  check("diamond deduplicated ancestors", () => {
    const m = view(diamond(), [req(make())]);
    return same(ids(m.getProposal("d", m.snapshot)), ["a", "b", "c", "d"]);
  });
  check("overlapping dirty roots", () => {
    const m = view(chain(), [req(make()), req(make("b", [dep("a")]))]);
    return m.stats.affectedFeatures === 3 && m.stats.aggregatePlanSteps === 6;
  });
  check("canonical dirty order", () => {
    const rows = chain(),
      a = req(rows[1]),
      b = req(rows[2]);
    return same(view(rows, [a, b]).snapshot, view(rows, [b, a]).snapshot);
  });
  check("unrelated feature excluded", () => {
    const m = view([...chain(), make("z")], [req(make())]);
    return m.getRecord("z", m.snapshot) === null;
  });
  check("aggregate steps charged", () => {
    const m = view(diamond(), [req(make())]);
    return (
      m.stats.aggregatePlanSteps === 9 && m.stats.uniqueDeclaredSteps === 4
    );
  });
  check("suppressed root excluded", () => {
    const a = blocked(make()),
      m = view([a], [req(a)]);
    return (
      m.getProposal("a", m.snapshot) === null &&
      same(m.getBlockedFeatureIds(m.snapshot), ["a"])
    );
  });
  check("suppressed prerequisite excluded", () => {
    const a = blocked(make()),
      b = make("b", [dep("a")]),
      m = view([a, b], [req(b)]);
    return m
      .getRecord("b", m.snapshot)
      .blockedBy[0].reasons.includes(C.SUPPRESSED);
  });
  check("suppressed dependent excluded", () => {
    const a = make(),
      b = blocked(make("b", [dep("a")])),
      m = view([a, b], [req(a)]);
    return (
      same(m.getDependencyFirstPlanIds(m.snapshot), ["a"]) &&
      same(m.getBlockedFeatureIds(m.snapshot), ["b"])
    );
  });
  check("pending suppression blocks closure", () => {
    const m = view(chain(), [req(make())], [sup(make())]);
    return (
      m.stats.plannedFeatures === 0 &&
      m
        .getRecord("c", m.snapshot)
        .blockedBy[0].reasons.includes(C.PENDING_SUPPRESSION)
    );
  });
  check("pending restoration does not restore", () => {
    const a = blocked(make()),
      m = view([a], [req(a)], [sup(a, A.ACTIVE)]);
    return same(m.getRecord("a", m.snapshot).blockedBy[0].reasons, [
      C.SUPPRESSED,
      C.PENDING_SUPPRESSION,
    ]);
  });
  check("unrelated suppression does not block", () => {
    const a = make(),
      z = make("z"),
      m = view([a, z], [req(a)], [sup(z)]);
    return m.stats.plannedFeatures === 1;
  });
  check("invalid lifecycle blocks", () => {
    const a = { ...make(), lifecycleStatus: S.ARCHIVED },
      m = view([a], [req(a)]);
    return m
      .getRecord("a", m.snapshot)
      .blockedBy[0].reasons.includes(C.LIFECYCLE);
  });
  check("stale regeneration status blocks", () => {
    const a = { ...make(), regenerationStatus: R.STALE },
      m = view([a], [req(a)]);
    return m.getRecord("a", m.snapshot).blockedBy[0].reasons.includes(C.STATUS);
  });
  check("nonfeature references block", () => {
    const a = {
        ...make(),
        references: [
          createFeatureReferenceDescriptor(
            createFeatureReference("g", "geometry", 0),
            w,
          ),
        ],
      },
      m = view([a], [req(a)]);
    return m
      .getRecord("a", m.snapshot)
      .blockedBy[0].reasons.includes(C.REFERENCES);
  });
  check("proposal flags remain false", () => {
    const m = view([make()], [req(make())]),
      p = m.getProposal("a", m.snapshot);
    return (
      !p.dependencyOrderVerified &&
      !p.dependenciesResolved &&
      !p.committed &&
      !p.executionAuthorized
    );
  });
  check("exact proposal inspection", () => {
    const m = view([make()], [req(make())]);
    return ok(m.inspectProposal(m.getProposal("a", m.snapshot), m.snapshot));
  });
  check("wrong proposal order", () => {
    const m = view(chain(), [req(make())]),
      p = m.getProposal("c", m.snapshot);
    return bad(
      m.inspectProposal({ ...p, steps: [...p.steps].reverse() }, m.snapshot),
    );
  });
  check("incomplete ancestor closure rejected", () => {
    const m = view(chain(), [req(make())]),
      p = m.getProposal("c", m.snapshot);
    return bad(
      m.inspectProposal({ ...p, steps: p.steps.slice(1) }, m.snapshot),
    );
  });
  check("forged dependency resolution rejected", () => {
    const m = view([make()], [req(make())]);
    return bad(
      m.inspectProposal(
        { ...m.getProposal("a", m.snapshot), dependenciesResolved: true },
        m.snapshot,
      ),
    );
  });
  check("forged execution rejected", () => {
    const m = view([make()], [req(make())]);
    return bad(
      m.inspectProposal(
        { ...m.getProposal("a", m.snapshot), executionAuthorized: true },
        m.snapshot,
      ),
    );
  });
  check("forged commit rejected", () => {
    const m = view([make()], [req(make())]);
    return bad(
      m.inspectProposal(
        { ...m.getProposal("a", m.snapshot), committed: true },
        m.snapshot,
      ),
    );
  });
  check("stale selector guard", () => {
    const m = view([make()], [req(make())]);
    return m.getProposal("a", { ...m.snapshot }) === null;
  });
  check(
    "missing selector guard",
    () => view([make()], [req(make())]).getRecords().length === 0,
  );
  check("foreign selector guard", () => {
    const m = view([make()], [req(make())]);
    return (
      m.getDirtyImpact("a", view([make()], [req(make())]).snapshot) === null
    );
  });
  check("unknown selector", () => {
    const m = view();
    return m.getRecord("missing", m.snapshot) === null;
  });
  check("snapshot revalidation", () => {
    const m = view([make()], [req(make())]),
      s = m.snapshot.suppressionSnapshot;
    return ok(
      validateFeatureRegenerationSnapshot(m.snapshot, s.graphSnapshot, s, w, 0),
    );
  });
  check("snapshot content equality", () => {
    const m = view([make()], [req(make())]);
    return ok(
      m.compareSnapshot(
        JSON.parse(canonicalSerialize(m.snapshot, P.maxSnapshotBytes)),
      ),
    );
  });
  check("snapshot tampered records", () => {
    const m = view([make()], [req(make())]);
    return m.compareSnapshot({ ...m.snapshot, records: [] }).code === C.CONTENT;
  });
  check("snapshot altered dirty requests", () => {
    const m = view([make()], [req(make())]),
      s = m.snapshot.suppressionSnapshot;
    return bad(
      validateFeatureRegenerationSnapshot(
        { ...m.snapshot, dirtyRequests: [] },
        s.graphSnapshot,
        s,
        w,
        0,
      ),
    );
  });
  check("snapshot stale registry", () => {
    const m = view(),
      s = m.snapshot.suppressionSnapshot;
    return bad(
      validateFeatureRegenerationSnapshot(m.snapshot, s.graphSnapshot, s, w, 1),
    );
  });
  check("snapshot stale workspace", () => {
    const m = view(),
      s = m.snapshot.suppressionSnapshot;
    return bad(
      validateFeatureRegenerationSnapshot(
        m.snapshot,
        s.graphSnapshot,
        s,
        { ...w, workspaceRevision: 3 },
        0,
      ),
    );
  });
  check("snapshot changed suppression", () => {
    const m = view([make()], [req(make())]),
      s = context([make()], [sup(make())]);
    return (
      validateFeatureRegenerationSnapshot(
        m.snapshot,
        s.graph,
        s.suppression,
        w,
        0,
      ).code === C.STALE
    );
  });
  check("graph mismatch", () => {
    const a = context([make()]),
      b = context([{ ...make(), label: "changed" }]);
    return bad(createFeatureRegenerationManager(a.graph, w, 0, b.suppression));
  });
  check("missing suppression snapshot", () => {
    const c = context([make()]);
    return (
      createFeatureRegenerationManager(c.graph, w, 0, null).code ===
      C.SUPPRESSION
    );
  });
  check("missing graph snapshot", () =>
    bad(createFeatureRegenerationManager(null, w, 0, null)),
  );
  check("cycle rejected upstream", () =>
    bad(create([make("a", [dep("b")]), make("b", [dep("a")])], [])),
  );
  check("request count budget", () =>
    bad(create([make()], Array(P.maxDirtyRequests + 1).fill(req(make())))),
  );
  check("aggregate plan budget", () => {
    const rows = Array.from({ length: 15 }, (_, i) =>
      make(`f${i}`, i ? [dep(`f${i - 1}`)] : []),
    );
    return create(rows, [req(rows[0])]).code === C.BUDGET;
  });
  check("oversized dirty input", () =>
    bad(
      create(
        [make()],
        [{ ...req(make()), extra: "x".repeat(P.maxSnapshotBytes + 1) }],
      ),
    ),
  );
  check("accessor rejected", () => {
    let called = false;
    const q = {
      ...req(make()),
      get featureId() {
        called = true;
        return "a";
      },
    };
    return bad(create([make()], [q])) && !called;
  });
  check("snapshot immutable", () => {
    const m = view([make()], [req(make())]);
    return (
      Object.isFrozen(m) &&
      Object.isFrozen(m.snapshot) &&
      Object.isFrozen(m.getProposal("a", m.snapshot).steps)
    );
  });
  check("source descriptor unchanged", () => {
    const a = make(),
      m = view([a], [req(a)]);
    return (
      a.regenerationStatus === R.UNPLANNED &&
      m.snapshot.suppressionSnapshot.graphSnapshot.registrySnapshot.features[0]
        .regenerationStatus === R.UNPLANNED
    );
  });
  check("byte accounting", () => {
    const m = view([make()], [req(make())]);
    return m.stats.snapshotBytes === size(m.snapshot);
  });
  check("no execution API", () => {
    const m = view();
    return (
      !own(m, "regenerate") &&
      !own(m, "execute") &&
      !own(m, "commit") &&
      !own(m, "retry")
    );
  });
  check("preserved restrictions and gates", () => {
    const r = featureRegenerationDiagnostics();
    return (
      r.structurallyValid &&
      r.phase3DeferredSteps === 5 &&
      r.technicalAcceptance === "pending" &&
      !r.executionAuthorized &&
      !r.regenerationExecuted &&
      !r.regenerationCommitted &&
      !r.regenerationReadinessVerified &&
      Object.values(FEATURE_REGENERATION_RESTRICTIONS).every((v) => v === false)
    );
  });
  const passedCount = checks.filter((c) => c.passed).length;
  return freeze({
    passed: passedCount === checks.length,
    total: checks.length,
    passedCount,
    failedCount: checks.length - passedCount,
    checks: freeze(checks),
    ...GATES,
  });
}

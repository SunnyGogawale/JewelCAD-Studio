// JewelCAD Studio 6.3.8 — detached suppression proposal and review inspection.
// No applied suppression, restoration, cascade, geometry deletion or regeneration.
import {
  FEATURE_SUPPRESSION_POLICY,
  FEATURE_RESOURCE_LIMITS,
  validateFeatureResourceBudget,
} from "../config/featureConfig.js";
import {
  FEATURE_SUPPRESSION_STATUS,
  isFeatureConstantIdentifier,
  canTransitionFeatureSuppression,
} from "../constants/featureConstants.js";
import {
  isFeatureIdentifier,
  FEATURE_SUPPRESSION_DESCRIPTOR_FIELDS,
  validateFeatureRevisionExpectation,
  validateFeatureSuppressionDescriptor,
  createFeatureSuppressionDescriptor,
  createFeatureDescriptor,
  createFeatureReference,
  createFeatureDependency,
} from "./featureTypes.js";
import {
  compareFeatureIdentifiers,
  createFeatureRevisionExpectation,
} from "./featureUtils.js";
import {
  FEATURE_REGISTRY_GATES,
  createFeatureRegistry,
} from "./featureRegistry.js";
import {
  FEATURE_DEPENDENCY_GRAPH_CONTRACT_VERSION,
  FEATURE_DEPENDENCY_GRAPH_GATES,
  FEATURE_DEPENDENCY_GRAPH_RESTRICTIONS,
  FEATURE_DEPENDENCY_GRAPH_BLOCKERS,
  createFeatureDependencyGraph,
  validateFeatureDependencyGraphSnapshot,
  featureDependencyGraphDiagnostics,
} from "./featureDependencyGraph.js";
import {
  canonicalSerialize,
  immutableCopy,
} from "../geometry/geometryUtils.js";

const freeze = Object.freeze,
  own = Object.hasOwn,
  EMPTY = freeze([]);
const A = FEATURE_SUPPRESSION_STATUS,
  L = FEATURE_RESOURCE_LIMITS;
const encoder = new TextEncoder();
export const FEATURE_SUPPRESSION_VERSION = "1.0.0";
export const FEATURE_SUPPRESSION_CONTRACT_VERSION = 1;
export const FEATURE_SUPPRESSION_PHASE = "6.3.8";
export const FEATURE_SUPPRESSION_MODE = "contract-only";
export const FEATURE_SUPPRESSION_GATES = freeze({
  ...FEATURE_DEPENDENCY_GRAPH_GATES,
  dependencyImpactReviewed: false,
  suppressionReviewVerified: false,
  restorationReadinessVerified: false,
  suppressionExecuted: false,
  restorationExecuted: false,
});
export const FEATURE_SUPPRESSION_RESTRICTIONS =
  FEATURE_DEPENDENCY_GRAPH_RESTRICTIONS;
export const FEATURE_SUPPRESSION_BLOCKERS = freeze([
  ...FEATURE_DEPENDENCY_GRAPH_BLOCKERS,
  "FEATURE_SUPPRESSION_REVIEW_AUTHORIZATION_UNVERIFIED",
  "FEATURE_RESTORATION_READINESS_UNVERIFIED",
]);
export const FEATURE_SUPPRESSION_LIMITS = freeze({
  maxProposals: Math.min(L.operations, L.features),
  maxDescriptorBytes: L.descriptorBytes,
  maxSnapshotBytes: L.snapshotBytes,
  maxImpactProjectionBytes: L.snapshotBytes,
  maxReviewBytes: L.snapshotBytes,
  maxReportBytes: L.snapshotBytes,
});
export const FEATURE_SUPPRESSION_SNAPSHOT_FIELDS = freeze([
  "contractVersion",
  "graphSnapshot",
  "proposals",
  ...Object.keys(FEATURE_SUPPRESSION_GATES),
]);
export const FEATURE_SUPPRESSION_REVIEW_FIELDS = freeze([
  "contractVersion",
  "snapshot",
  "proposal",
  "impact",
  "readiness",
  "dependencyImpactReviewRequired",
  "committed",
  ...Object.keys(FEATURE_SUPPRESSION_GATES),
]);
export const FEATURE_SUPPRESSION_CODE = freeze({
  OK: "FEATURE_SUPPRESSION_INSPECTION_OK",
  CONTRACT: "FEATURE_SUPPRESSION_CONTRACT_MISMATCH",
  INPUT: "FEATURE_SUPPRESSION_INVALID_OR_OVERSIZED_INPUT",
  GRAPH: "FEATURE_SUPPRESSION_GRAPH_REJECTED",
  STALE: "FEATURE_SUPPRESSION_STALE_SNAPSHOT",
  CONTENT: "FEATURE_SUPPRESSION_SNAPSHOT_CONTENT_MISMATCH",
  FEATURE: "FEATURE_SUPPRESSION_FEATURE_NOT_FOUND",
  DUPLICATE: "FEATURE_SUPPRESSION_DUPLICATE_FEATURE_PROPOSAL",
  EXPECTATION: "FEATURE_SUPPRESSION_REVISION_EXPECTATION_REJECTED",
  TRANSITION: "FEATURE_SUPPRESSION_TRANSITION_REJECTED",
  PROPOSAL: "FEATURE_SUPPRESSION_PROPOSAL_REJECTED",
  IMPACT: "FEATURE_SUPPRESSION_IMPACT_REJECTED",
  REVIEW: "FEATURE_SUPPRESSION_REVIEW_EVIDENCE_MISMATCH",
  BUDGET: "FEATURE_SUPPRESSION_RESOURCE_LIMIT",
  SUPPRESSION_PENDING: "FEATURE_SUPPRESSION_DEPENDENCY_REVIEW_PENDING",
  RESTORATION_OBSTRUCTED:
    "FEATURE_RESTORATION_DECLARED_PREREQUISITE_OBSTRUCTION",
  RESTORATION_PENDING: "FEATURE_RESTORATION_RUNTIME_READINESS_PENDING",
});
const C = FEATURE_SUPPRESSION_CODE,
  P = FEATURE_SUPPRESSION_LIMITS;
const GATES = FEATURE_SUPPRESSION_GATES,
  BLOCKERS = FEATURE_SUPPRESSION_BLOCKERS;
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
function readinessCode(restoration, impact) {
  if (!restoration) return C.SUPPRESSION_PENDING;
  if (impact.rootPrerequisiteObstructionRemains) return C.RESTORATION_OBSTRUCTED;
  return C.RESTORATION_PENDING;
}
function canonical(value, max = P.maxSnapshotBytes) {
  return canonicalSerialize(value, max);
}
function same(a, b) {
  try {
    return canonical(a) === canonical(b);
  } catch {
    return false;
  }
}
function size(value, max = P.maxSnapshotBytes) {
  try {
    return encoder.encode(canonical(value, max)).length;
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
function matchesGates(value, gates) {
  return (
    value !== null &&
    typeof value === "object" &&
    Object.entries(gates).every(([k, v]) => own(value, k) && value[k] === v)
  );
}
function compatible() {
  return (
    FEATURE_DEPENDENCY_GRAPH_CONTRACT_VERSION === 1 &&
    same(FEATURE_DEPENDENCY_GRAPH_GATES, {
      ...FEATURE_REGISTRY_GATES,
      liveGraphRevisionVerified: false,
      suppressionImpactRuntimeVerified: false,
    }) &&
    FEATURE_DEPENDENCY_GRAPH_GATES.executionAuthorized === false &&
    FEATURE_DEPENDENCY_GRAPH_GATES.workspaceMutationAuthorized === false &&
    FEATURE_DEPENDENCY_GRAPH_GATES.technicalAcceptance === "pending" &&
    Object.values(FEATURE_SUPPRESSION_RESTRICTIONS).every((v) => v === false) &&
    same(FEATURE_SUPPRESSION_POLICY, {
      states: [A.ACTIVE, A.SUPPRESSED],
      transitions: { active: [A.SUPPRESSED], suppressed: [A.ACTIVE] },
      detachedProposalOnly: true,
      requireDependencyImpactReview: true,
      requireExpectedRevision: true,
      cascadeAutomatically: false,
      deleteGeometry: false,
      mutateWorkspace: false,
    })
  );
}
function result(status, manager = null, graphReport = null) {
  return freeze({
    code: status,
    acceptedForInspection: manager !== null,
    structurallyValid: manager !== null,
    manager,
    graphReport,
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
      matchesGates(report, {
        materialized: false,
        executionAuthorized: false,
        runtimeVerified: false,
        workspaceMutationAuthorized: false,
        technicalAcceptance: "pending",
      }),
    failure,
  );
}
function checkBudget(usage) {
  need(validateFeatureResourceBudget(usage).valid === true, C.BUDGET);
}
function descriptorMap(graph) {
  // The graph has rebuilt and revalidated this immutable registry snapshot.
  return new Map(
    graph.snapshot.registrySnapshot.features.map((d) => [d.id, d]),
  );
}
function readProposal(input) {
  let p;
  try {
    p = immutableCopy(input, P.maxDescriptorBytes);
  } catch {
    throw new Fault(C.PROPOSAL);
  }
  need(
    exact(p, FEATURE_SUPPRESSION_DESCRIPTOR_FIELDS) &&
      isFeatureIdentifier(p.featureId),
    C.PROPOSAL,
  );
  return p;
}
function inspectRecord(p, graph, descriptors) {
  const d = descriptors.get(p.featureId);
  need(d !== undefined, C.FEATURE);
  checked(validateFeatureRevisionExpectation(d, p.expectation), C.EXPECTATION);
  checked(validateFeatureSuppressionDescriptor(p, d), C.PROPOSAL);
  const impact = graph.inspectSuppressionImpact(p, graph.snapshot);
  need(
    impact.acceptedForInspection === true &&
      impact.structurallyValid === true &&
      impact.valid === false &&
      impact.complete === false &&
      matchesGates(impact, FEATURE_DEPENDENCY_GRAPH_GATES) &&
      impact.featureId === p.featureId &&
      impact.featureRevision === d.revision &&
      impact.from === p.from &&
      impact.hypotheticalTo === p.to &&
      impact.revisionSnapshotMatched === true &&
      impact.localImpactInspected === true &&
      impact.suppressionTransitionStructurallyValid === true &&
      impact.dependencyImpactReviewRequired === true &&
      impact.dependencyImpactReviewed === false &&
      impact.committed === false &&
      impact.cascadeAutomatically === false &&
      impact.geometryDeleted === false &&
      typeof impact.rootPrerequisiteObstructionRemains === "boolean",
    C.IMPACT,
  );
  const restoration = p.to === A.ACTIVE;
  const readiness = freeze({
    code: readinessCode(restoration, impact),
    restorationRequested: restoration,
    declaredPrerequisiteObstructionRemains:
      impact.rootPrerequisiteObstructionRemains,
    restorationReady: false,
    restorationReadinessVerified: false,
    dependencyImpactReviewRequired: true,
    dependencyImpactReviewed: false,
    automaticCascadeAuthorized: false,
    geometryDeletionAuthorized: false,
    regenerationAuthorized: false,
    executionAuthorized: false,
  });
  return freeze({ proposal: p, impact, readiness });
}
function makeManager(
  snapshot,
  graph,
  descriptors,
  records,
  snapshotBytes,
  impactProjectionBytes,
) {
  const byId = new Map(records.map((r) => [r.proposal.featureId, r]));
  const ids = freeze(records.map((r) => r.proposal.featureId));
  const suppressionIds = freeze(
    records
      .filter((r) => r.proposal.to === A.SUPPRESSED)
      .map((r) => r.proposal.featureId),
  );
  const restorationIds = freeze(
    records
      .filter((r) => r.proposal.to === A.ACTIVE)
      .map((r) => r.proposal.featureId),
  );
  const stats = freeze({
    proposals: ids.length,
    suppressionProposals: suppressionIds.length,
    restorationProposals: restorationIds.length,
    snapshotBytes,
    impactProjectionBytes,
  });
  // Exact captured identity, not an authoritative live workspace lock.
  const current = (expected) => expected === snapshot;
  const lookup = (id, expected) =>
    current(expected) && isFeatureIdentifier(id)
      ? (byId.get(id) ?? null)
      : null;
  function inspectProposal(input, expected) {
    try {
      need(current(expected), C.STALE);
      const r = inspectRecord(readProposal(input), graph, descriptors);
      return inspection(C.OK, {
        ...r,
        localImpactInspected: true,
        dependencyImpactReviewRequired: true,
      });
    } catch (error) {
      return inspection(errorCode(error));
    }
  }
  function propose(id, to, expectation, expected) {
    try {
      need(current(expected), C.STALE);
      need(isFeatureIdentifier(id) && descriptors.has(id), C.FEATURE);
      need(!byId.has(id), C.DUPLICATE);
      need(records.length < P.maxProposals, C.BUDGET);
      const d = descriptors.get(id);
      need(
        canTransitionFeatureSuppression(d.suppressionStatus, to),
        C.TRANSITION,
      );
      checked(
        validateFeatureRevisionExpectation(d, expectation),
        C.EXPECTATION,
      );
      let p;
      try {
        p = createFeatureSuppressionDescriptor(d, expectation, to);
      } catch {
        throw new Fault(C.PROPOSAL);
      }
      // Return only a candidate record; never add it to the captured snapshot.
      return inspectProposal(p, expected);
    } catch (error) {
      return inspection(errorCode(error));
    }
  }
  function getImpactReview(id, expected) {
    const r = lookup(id, expected);
    if (!r) return null;
    // Include exact captured data, not an invented hash or a live approval token.
    const packet = freeze({
      contractVersion: FEATURE_SUPPRESSION_CONTRACT_VERSION,
      snapshot,
      proposal: r.proposal,
      impact: r.impact,
      readiness: r.readiness,
      dependencyImpactReviewRequired: true,
      committed: false,
      ...GATES,
    });
    try {
      size(packet, P.maxReviewBytes);
      return packet;
    } catch {
      return null;
    }
  }
  function inspectImpactReview(input, expected) {
    try {
      need(current(expected), C.STALE);
      const r = immutableCopy(input, P.maxReviewBytes);
      need(
        exact(r, FEATURE_SUPPRESSION_REVIEW_FIELDS) &&
          matchesGates(r, GATES) &&
          r.contractVersion === FEATURE_SUPPRESSION_CONTRACT_VERSION &&
          r.committed === false &&
          r.dependencyImpactReviewRequired === true,
        C.REVIEW,
      );
      need(same(r.snapshot, snapshot), C.STALE);
      const p = readProposal(r.proposal);
      const packet = getImpactReview(p.featureId, expected);
      need(packet !== null && same(r, packet), C.REVIEW);
      // Evidence matches, but no human review, permission or commit is granted.
      return inspection(C.OK, {
        featureId: p.featureId,
        reviewEvidenceMatched: true,
        localImpactInspected: true,
        dependencyImpactReviewRequired: true,
      });
    } catch (error) {
      return inspection(errorCode(error));
    }
  }
  function compareSnapshot(input) {
    try {
      const s = immutableCopy(input, P.maxSnapshotBytes);
      need(
        exact(s, FEATURE_SUPPRESSION_SNAPSHOT_FIELDS) &&
          s.contractVersion === FEATURE_SUPPRESSION_CONTRACT_VERSION &&
          matchesGates(s, GATES),
        C.CONTRACT,
      );
      need(same(s.graphSnapshot, snapshot.graphSnapshot), C.STALE);
      need(same(s, snapshot), C.CONTENT);
      return inspection(C.OK, { snapshotContentMatched: true });
    } catch (error) {
      return inspection(errorCode(error));
    }
  }
  const getByTargetStatus = (to, expected) => {
    if (!current(expected) || !isFeatureConstantIdentifier("suppression", to)) {
      return EMPTY;
    }
    return to === A.SUPPRESSED ? suppressionIds : restorationIds;
  };
  return freeze({
    snapshot,
    stats,
    blockers: BLOCKERS,
    getProposalIds: (expected) => (current(expected) ? ids : EMPTY),
    getProposals: (expected) =>
      current(expected) ? snapshot.proposals : EMPTY,
    getProposal: (id, expected) => lookup(id, expected)?.proposal ?? null,
    getImpact: (id, expected) => lookup(id, expected)?.impact ?? null,
    getReadiness: (id, expected) => lookup(id, expected)?.readiness ?? null,
    getByTargetStatus,
    proposeSuppression: (id, expectation, expected) =>
      propose(id, A.SUPPRESSED, expectation, expected),
    proposeRestoration: (id, expectation, expected) =>
      propose(id, A.ACTIVE, expectation, expected),
    inspectProposal,
    getImpactReview,
    inspectImpactReview,
    compareSnapshot,
    ...GATES,
  });
}

// All supplied proposals are independently inspected against the same graph.
// No combined-state simulation, implicit cascade, commit or proposal execution.
export function createFeatureSuppressionManager(
  graphSnapshot,
  expectedWorkspace,
  expectedRegistryRevision,
  proposals = [],
) {
  let graphReport = null;
  try {
    need(compatible(), C.CONTRACT);
    const rebuilt = validateFeatureDependencyGraphSnapshot(
      graphSnapshot,
      expectedWorkspace,
      expectedRegistryRevision,
    );
    graphReport = rebuilt.report;
    need(
      rebuilt.acceptedForInspection === true &&
        rebuilt.structurallyValid === true &&
        rebuilt.graph !== null &&
        matchesGates(rebuilt, FEATURE_DEPENDENCY_GRAPH_GATES),
      C.GRAPH,
    );
    const graph = rebuilt.graph,
      descriptors = descriptorMap(graph);
    const input = immutableCopy(proposals, P.maxSnapshotBytes);
    need(Array.isArray(input), C.INPUT);
    need(input.length <= P.maxProposals, C.BUDGET);
    const seen = new Set(),
      rows = [];
    for (const item of input) {
      const p = readProposal(item);
      need(!seen.has(p.featureId), C.DUPLICATE);
      seen.add(p.featureId);
      rows.push(p);
    }
    rows.sort((a, b) => compareFeatureIdentifiers(a.featureId, b.featureId));
    const snapshot = freeze({
      contractVersion: FEATURE_SUPPRESSION_CONTRACT_VERSION,
      graphSnapshot: graph.snapshot,
      proposals: freeze(rows),
      ...GATES,
    });
    const snapshotBytes = size(snapshot);
    checkBudget({ operations: rows.length, snapshotBytes });
    const records = [];
    // Charge each immutable record before retaining the full projection.
    let remaining = P.maxImpactProjectionBytes - 2;
    for (const p of rows) {
      const r = inspectRecord(p, graph, descriptors);
      remaining -=
        size(r, P.maxImpactProjectionBytes) + (records.length ? 1 : 0);
      need(remaining >= 0, C.BUDGET);
      records.push(r);
    }
    const impactProjectionBytes = size(records, P.maxImpactProjectionBytes);
    return result(
      C.OK,
      makeManager(
        snapshot,
        graph,
        descriptors,
        freeze(records),
        snapshotBytes,
        impactProjectionBytes,
      ),
      graphReport,
    );
  } catch (error) {
    return result(errorCode(error), null, graphReport);
  }
}
export function validateFeatureSuppressionSnapshot(
  input,
  expectedGraphSnapshot,
  expectedWorkspace,
  expectedRegistryRevision,
) {
  try {
    const s = immutableCopy(input, P.maxSnapshotBytes);
    need(
      exact(s, FEATURE_SUPPRESSION_SNAPSHOT_FIELDS) &&
        s.contractVersion === FEATURE_SUPPRESSION_CONTRACT_VERSION &&
        matchesGates(s, GATES),
      C.CONTRACT,
    );
    need(same(s.graphSnapshot, expectedGraphSnapshot), C.STALE);
    const rebuilt = createFeatureSuppressionManager(
      s.graphSnapshot,
      expectedWorkspace,
      expectedRegistryRevision,
      s.proposals,
    );
    if (!rebuilt.acceptedForInspection) return rebuilt;
    return same(s, rebuilt.manager.snapshot)
      ? rebuilt
      : result(C.CONTENT, null, rebuilt.graphReport);
  } catch (error) {
    return result(errorCode(error));
  }
}
export function featureSuppressionDiagnostics(modules = {}) {
  const upstream = featureDependencyGraphDiagnostics(modules);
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
export function runFeatureSuppressionSelfChecks() {
  const checks = [],
    w = { workspaceId: "w", workspaceRevision: 2 };
  const dep = (id, revision = 0) =>
    createFeatureDependency(createFeatureReference(id, "feature", revision), w);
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
  const suppressed = (d) => ({ ...d, suppressionStatus: A.SUPPRESSED });
  const p = (d, to = A.SUPPRESSED) =>
    createFeatureSuppressionDescriptor(
      d,
      createFeatureRevisionExpectation(d),
      to,
    );
  const diamond = () => [
    make("d", [dep("b"), dep("c")]),
    make("a"),
    make("b", [dep("a")]),
    make("c", [dep("a")]),
  ];
  const graph = (rows, revision = 0) => {
    const r = createFeatureRegistry(rows, w, {}, revision);
    return createFeatureDependencyGraph(
      r.registry?.snapshot ?? null,
      w,
      revision,
    ).graph;
  };
  const create = (rows = [make()], proposals = [], revision = 0) =>
    createFeatureSuppressionManager(
      graph(rows, revision)?.snapshot ?? null,
      w,
      revision,
      proposals,
    );
  const view = (rows, proposals, revision) =>
    create(rows, proposals, revision).manager;
  const check = (name, fn) => {
    let passed = false;
    try {
      passed = fn() === true;
    } catch {
      /* fail closed */
    }
    checks.push(freeze({ name, passed }));
  };
  const ok = (r) =>
    r.acceptedForInspection === true && !r.valid && !r.executionAuthorized;
  const bad = (r) =>
    r.acceptedForInspection === false && r.structurallyValid === false;
  const candidate = (m, d, to = A.SUPPRESSED) =>
    to === A.SUPPRESSED
      ? m.proposeSuppression(
          d.id,
          createFeatureRevisionExpectation(d),
          m.snapshot,
        )
      : m.proposeRestoration(
          d.id,
          createFeatureRevisionExpectation(d),
          m.snapshot,
        );
  check(
    "compatibility",
    () => featureSuppressionDiagnostics().structurallyValid,
  );
  check("empty graph", () => ok(create([])));
  check("empty proposal collection", () => view().stats.proposals === 0);
  check("suppression proposal capture", () =>
    ok(create([make()], [p(make())])),
  );
  check("restoration proposal capture", () => {
    const d = suppressed(make());
    return ok(create([d], [p(d, A.ACTIVE)]));
  });
  check("deterministic collection", () => {
    const rows = [make("b"), make("a")];
    return same(
      view(rows, [p(rows[0]), p(rows[1])]).snapshot,
      view(rows, [p(rows[1]), p(rows[0])]).snapshot,
    );
  });
  check(
    "duplicate proposal",
    () => create([make()], [p(make()), p(make())]).code === C.DUPLICATE,
  );
  check(
    "missing feature",
    () => create([make()], [p(make("missing"))]).code === C.FEATURE,
  );
  check("proposal selector", () => {
    const m = view([make()], [p(make())]);
    return same(m.getProposal("a", m.snapshot), p(make()));
  });
  check("proposal id selector", () => {
    const m = view([make("b"), make("a")], [p(make("b")), p(make("a"))]);
    return same(m.getProposalIds(m.snapshot), ["a", "b"]);
  });
  check("target status selectors", () => {
    const a = make(),
      b = suppressed(make("b")),
      m = view([a, b], [p(a), p(b, A.ACTIVE)]);
    return (
      same(m.getByTargetStatus(A.SUPPRESSED, m.snapshot), ["a"]) &&
      same(m.getByTargetStatus(A.ACTIVE, m.snapshot), ["b"])
    );
  });
  check("unknown target status", () => {
    const m = view();
    return m.getByTargetStatus("deleted", m.snapshot).length === 0;
  });
  check("unknown proposal lookup", () => {
    const m = view();
    return m.getProposal("missing", m.snapshot) === null;
  });
  check(
    "missing selector guard",
    () => view([make()], [p(make())]).getProposal("a") === null,
  );
  check("copied selector guard", () => {
    const m = view([make()], [p(make())]);
    return m.getProposals({ ...m.snapshot }).length === 0;
  });
  check("foreign selector guard", () => {
    const m = view([make()], [p(make())]);
    return m.getImpact("a", view([make()], [p(make())]).snapshot) === null;
  });
  check("suppression candidate", () => {
    const m = view();
    return (
      ok(candidate(m, make())) &&
      candidate(m, make()).proposal.to === A.SUPPRESSED
    );
  });
  check("restoration candidate", () => {
    const d = suppressed(make()),
      m = view([d]);
    return ok(candidate(m, d, A.ACTIVE));
  });
  check("candidate does not add", () => {
    const m = view(),
      before = canonical(m.snapshot);
    candidate(m, make());
    return m.stats.proposals === 0 && canonical(m.snapshot) === before;
  });
  check("duplicate candidate", () => {
    const m = view([make()], [p(make())]);
    return candidate(m, make()).code === C.DUPLICATE;
  });
  check("suppression no-op", () => {
    const d = suppressed(make()),
      m = view([d]);
    return candidate(m, d).code === C.TRANSITION;
  });
  check("restoration no-op", () => {
    const m = view();
    return candidate(m, make(), A.ACTIVE).code === C.TRANSITION;
  });
  check("invalid lifecycle", () => {
    const d = { ...make(), lifecycleStatus: "archived" },
      m = view([d]);
    return bad(candidate(m, d));
  });
  check("stale candidate revision", () => {
    const m = view([{ ...make(), revision: 1 }]);
    return candidate(m, make()).code === C.EXPECTATION;
  });
  check("foreign proposal owner", () => {
    const m = view(),
      q = p(make());
    return (
      m.inspectProposal(
        { ...q, expectation: { ...q.expectation, workspaceId: "other" } },
        m.snapshot,
      ).code === C.EXPECTATION
    );
  });
  check("stale proposal workspace", () => {
    const m = view(),
      q = p(make());
    return (
      m.inspectProposal(
        {
          ...q,
          expectation: { ...q.expectation, expectedWorkspaceRevision: 1 },
        },
        m.snapshot,
      ).code === C.EXPECTATION
    );
  });
  check("stale proposal source status", () => {
    const m = view([suppressed(make())]);
    return bad(m.inspectProposal(p(make()), m.snapshot));
  });
  check("proposal cannot claim reviewed", () => {
    const m = view();
    return bad(
      m.inspectProposal(
        { ...p(make()), dependencyImpactReviewed: true },
        m.snapshot,
      ),
    );
  });
  check("proposal cannot commit", () => {
    const m = view();
    return bad(
      m.inspectProposal({ ...p(make()), committed: true }, m.snapshot),
    );
  });
  check("proposal cannot authorize", () => {
    const m = view();
    return bad(
      m.inspectProposal(
        { ...p(make()), executionAuthorized: true },
        m.snapshot,
      ),
    );
  });
  check("proposal rejects extra field", () => {
    const m = view();
    return bad(m.inspectProposal({ ...p(make()), cascade: true }, m.snapshot));
  });
  check("proposal inspection guard", () => {
    const m = view();
    return m.inspectProposal(p(make()), { ...m.snapshot }).code === C.STALE;
  });
  check("direct and transitive impact", () => {
    const m = view(diamond(), [p(make())]),
      r = m.getImpact("a", m.snapshot);
    return (
      same(r.directDependentIds, ["b", "c"]) &&
      same(r.transitiveDependentIds, ["b", "c", "d"])
    );
  });
  check("suppression obstruction", () => {
    const m = view(diamond(), [p(make())]);
    return same(
      m.getImpact("a", m.snapshot).newlyDeclaredObstructedDependentIds,
      ["b", "c", "d"],
    );
  });
  check("restoration clears declared obstruction", () => {
    const d = suppressed(make()),
      m = view([d, make("b", [dep("a")])], [p(d, A.ACTIVE)]);
    return same(
      m.getImpact("a", m.snapshot).clearedDeclaredObstructionDependentIds,
      ["b"],
    );
  });
  check("restoration never ready", () => {
    const d = suppressed(make()),
      m = view([d], [p(d, A.ACTIVE)]);
    return (
      m.getReadiness("a", m.snapshot).code === C.RESTORATION_PENDING &&
      m.getReadiness("a", m.snapshot).restorationReady === false
    );
  });
  check("restoration prerequisite obstruction", () => {
    const a = suppressed(make()),
      b = suppressed(make("b", [dep("a")])),
      m = view([a, b], [p(b, A.ACTIVE)]);
    return m.getReadiness("b", m.snapshot).code === C.RESTORATION_OBSTRUCTED;
  });
  check("other obstruction retained", () => {
    const a = suppressed(make()),
      b = suppressed(make("b")),
      m = view([a, b, make("c", [dep("a"), dep("b")])], [p(a, A.ACTIVE)]);
    return same(
      m.getImpact("a", m.snapshot).afterDeclaredObstructedDependentIds,
      ["c"],
    );
  });
  check("independent proposal inspection", () => {
    const a = make(),
      b = make("b", [dep("a")]),
      m = view([a, b], [p(a), p(b)]);
    return (
      !m.getImpact("b", m.snapshot).rootPrerequisiteObstructionRemains &&
      m.getImpact("a", m.snapshot).newlyDeclaredObstructedDependentIds
        .length === 1
    );
  });
  check("suppression readiness pending", () => {
    const m = view([make()], [p(make())]);
    return m.getReadiness("a", m.snapshot).code === C.SUPPRESSION_PENDING;
  });
  check("review packet exact fields", () => {
    const m = view([make()], [p(make())]);
    return exact(
      m.getImpactReview("a", m.snapshot),
      FEATURE_SUPPRESSION_REVIEW_FIELDS,
    );
  });
  check("review packet immutable", () => {
    const m = view([make()], [p(make())]),
      r = m.getImpactReview("a", m.snapshot);
    return (
      Object.isFrozen(r) &&
      Object.isFrozen(r.proposal) &&
      Object.isFrozen(r.impact.transitiveDependentIds)
    );
  });
  check("review evidence matches", () => {
    const m = view([make()], [p(make())]),
      r = m.inspectImpactReview(m.getImpactReview("a", m.snapshot), m.snapshot);
    return (
      ok(r) &&
      r.reviewEvidenceMatched === true &&
      !r.dependencyImpactReviewed &&
      !r.suppressionReviewVerified
    );
  });
  check("review cannot claim approval", () => {
    const m = view([make()], [p(make())]);
    return bad(
      m.inspectImpactReview(
        {
          ...m.getImpactReview("a", m.snapshot),
          dependencyImpactReviewed: true,
        },
        m.snapshot,
      ),
    );
  });
  check("review cannot authorize commit", () => {
    const m = view([make()], [p(make())]);
    return bad(
      m.inspectImpactReview(
        { ...m.getImpactReview("a", m.snapshot), committed: true },
        m.snapshot,
      ),
    );
  });
  check("review tampered impact", () => {
    const m = view([make()], [p(make())]),
      r = m.getImpactReview("a", m.snapshot);
    return bad(
      m.inspectImpactReview(
        { ...r, impact: { ...r.impact, transitiveDependentIds: ["x"] } },
        m.snapshot,
      ),
    );
  });
  check("review tampered readiness", () => {
    const m = view([make()], [p(make())]),
      r = m.getImpactReview("a", m.snapshot);
    return bad(
      m.inspectImpactReview(
        { ...r, readiness: { ...r.readiness, restorationReady: true } },
        m.snapshot,
      ),
    );
  });
  check("review stale guard", () => {
    const m = view([make()], [p(make())]);
    return bad(
      m.inspectImpactReview(m.getImpactReview("a", m.snapshot), {
        ...m.snapshot,
      }),
    );
  });
  check("review graph content changed", () => {
    const a = view([make()], [p(make())]),
      b = view([{ ...make(), label: "different" }], [p(make())]);
    return (
      b.inspectImpactReview(a.getImpactReview("a", a.snapshot), b.snapshot)
        .code === C.STALE
    );
  });
  check("absent review packet", () => {
    const m = view();
    return m.getImpactReview("a", m.snapshot) === null;
  });
  check("snapshot equivalent", () => {
    const m = view([make()], [p(make())]);
    return ok(m.compareSnapshot(JSON.parse(canonical(m.snapshot))));
  });
  check("snapshot exact revalidation", () => {
    const m = view([make()], [p(make())]),
      r = validateFeatureSuppressionSnapshot(
        m.snapshot,
        m.snapshot.graphSnapshot,
        w,
        0,
      );
    return ok(r) && r.manager !== m && same(r.manager.snapshot, m.snapshot);
  });
  check("snapshot stale registry revision", () => {
    const m = view([make()], [p(make())]);
    return bad(
      validateFeatureSuppressionSnapshot(
        m.snapshot,
        m.snapshot.graphSnapshot,
        w,
        1,
      ),
    );
  });
  check("snapshot stale workspace", () => {
    const m = view();
    return bad(
      validateFeatureSuppressionSnapshot(
        m.snapshot,
        m.snapshot.graphSnapshot,
        { ...w, workspaceRevision: 3 },
        0,
      ),
    );
  });
  check("snapshot graph mismatch", () => {
    const m = view(),
      n = view([{ ...make(), label: "different" }]);
    return (
      validateFeatureSuppressionSnapshot(
        m.snapshot,
        n.snapshot.graphSnapshot,
        w,
        0,
      ).code === C.STALE
    );
  });
  check("snapshot noncanonical order", () => {
    const m = view([make("a"), make("b")], [p(make("a")), p(make("b"))]);
    return bad(
      validateFeatureSuppressionSnapshot(
        { ...m.snapshot, proposals: [...m.snapshot.proposals].reverse() },
        m.snapshot.graphSnapshot,
        w,
        0,
      ),
    );
  });
  check("snapshot proposal conflict", () => {
    const m = view([make()], [p(make())]);
    return (
      m.compareSnapshot({ ...m.snapshot, proposals: [] }).code === C.CONTENT
    );
  });
  check("snapshot forged gate", () => {
    const m = view();
    return bad(
      validateFeatureSuppressionSnapshot(
        { ...m.snapshot, suppressionExecuted: true },
        m.snapshot.graphSnapshot,
        w,
        0,
      ),
    );
  });
  check("invalid graph snapshot", () =>
    bad(createFeatureSuppressionManager(null, w, 0)),
  );
  check("graph view rejected", () =>
    bad(createFeatureSuppressionManager(graph([make()]), w, 0)),
  );
  check("proposal count bound", () =>
    bad(create([make()], Array(P.maxProposals + 1).fill(p(make())))),
  );
  check("oversized proposal rejected", () => {
    const m = view();
    return bad(
      m.inspectProposal(
        { ...p(make()), extra: "x".repeat(P.maxDescriptorBytes + 1) },
        m.snapshot,
      ),
    );
  });
  check("accessor rejected", () => {
    let called = false;
    const m = view();
    const r = m.inspectProposal(
      {
        ...p(make()),
        get to() {
          called = true;
          return A.SUPPRESSED;
        },
      },
      m.snapshot,
    );
    return bad(r) && !called;
  });
  check("snapshot immutable", () => {
    const m = view([make()], [p(make())]);
    return (
      Object.isFrozen(m) &&
      Object.isFrozen(m.snapshot) &&
      Object.isFrozen(m.getProposals(m.snapshot)[0].expectation)
    );
  });
  check("input detached", () => {
    const q = { ...p(make()) },
      m = view([make()], [q]);
    q.to = A.ACTIVE;
    return m.getProposal("a", m.snapshot).to === A.SUPPRESSED;
  });
  check("byte accounting", () => {
    const m = view([make()], [p(make())]);
    return (
      m.stats.snapshotBytes === encoder.encode(canonical(m.snapshot)).length &&
      m.stats.impactProjectionBytes > 0
    );
  });
  check("no execution API", () => {
    const m = view();
    return (
      !own(m, "suppress") &&
      !own(m, "restore") &&
      !own(m, "commit") &&
      !own(m, "regenerate")
    );
  });
  check("preserved gates", () => {
    const r = featureSuppressionDiagnostics();
    return (
      r.structurallyValid &&
      r.phase3DeferredSteps === 5 &&
      r.technicalAcceptance === "pending" &&
      !r.executionAuthorized &&
      !r.dependencyImpactReviewed &&
      !r.restorationReadinessVerified &&
      !r.suppressionExecuted &&
      !r.restorationExecuted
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

// JewelCAD Studio 6.3.7 — detached feature graph, no regeneration or mutation.
// Inputs are ordinary serializable snapshots, never live objects or proxies.
import {
  FEATURE_GRAPH_POLICY,
  FEATURE_SUPPRESSION_POLICY,
  FEATURE_RESOURCE_LIMITS,
  validateFeatureResourceBudget,
} from "../config/featureConfig.js";
import {
  FEATURE_DEPENDENCY_RELATIONSHIP,
  FEATURE_REFERENCE_TYPE,
  FEATURE_LIFECYCLE_STATUS,
  FEATURE_SUPPRESSION_STATUS,
  isFeatureCategory,
  isFeatureLifecycleStatus,
  isFeatureConstantIdentifier,
} from "../constants/featureConstants.js";
import {
  isFeatureIdentifier,
  isFeatureRevision,
  validateFeatureRevisionExpectation,
  validateFeatureSuppressionDescriptor,
  createFeatureDescriptor,
  createFeatureReference,
  createFeatureDependency,
  createFeatureSuppressionDescriptor,
  createFeatureReferenceDescriptor,
} from "./featureTypes.js";
import {
  compareFeatureIdentifiers,
  createFeatureRevisionExpectation,
} from "./featureUtils.js";
import { FEATURE_VALIDATION_GATES } from "./featureValidation.js";
import {
  FEATURE_REGISTRY_CONTRACT_VERSION,
  FEATURE_REGISTRY_GATES,
  FEATURE_REGISTRY_RESTRICTIONS,
  FEATURE_REGISTRY_BLOCKERS,
  createFeatureRegistry,
  validateFeatureRegistrySnapshot,
  featureRegistryDiagnostics,
} from "./featureRegistry.js";
import {
  canonicalSerialize,
  immutableCopy,
} from "../geometry/geometryUtils.js";

const freeze = Object.freeze,
  own = Object.hasOwn,
  EMPTY = freeze([]);
const L = FEATURE_RESOURCE_LIMITS,
  A = FEATURE_SUPPRESSION_STATUS;
const S = FEATURE_LIFECYCLE_STATUS,
  encoder = new TextEncoder();
export const FEATURE_DEPENDENCY_GRAPH_VERSION = "1.0.0";
export const FEATURE_DEPENDENCY_GRAPH_CONTRACT_VERSION = 1;
export const FEATURE_DEPENDENCY_GRAPH_PHASE = "6.3.7";
export const FEATURE_DEPENDENCY_GRAPH_MODE = "contract-only";
export const FEATURE_DEPENDENCY_GRAPH_GATES = freeze({
  ...FEATURE_REGISTRY_GATES,
  liveGraphRevisionVerified: false,
  suppressionImpactRuntimeVerified: false,
});
export const FEATURE_DEPENDENCY_GRAPH_RESTRICTIONS =
  FEATURE_REGISTRY_RESTRICTIONS;
export const FEATURE_DEPENDENCY_GRAPH_BLOCKERS = freeze([
  ...FEATURE_REGISTRY_BLOCKERS,
  "FEATURE_LIVE_GRAPH_IMPACT_VERIFICATION_PENDING",
]);
export const FEATURE_DEPENDENCY_GRAPH_LIMITS = freeze({
  maxNodes: L.features,
  maxEdges: Math.min(L.dependencyEdges, L.dependencies, L.references),
  maxDepth: L.dependencyDepth,
  maxTraversalNodes: L.features,
  maxTraversalEdges: Math.min(L.dependencyEdges, L.dependencies, L.references),
  maxSnapshotBytes: L.snapshotBytes,
  maxReportBytes: L.snapshotBytes,
});
export const FEATURE_DEPENDENCY_GRAPH_NODE_FIELDS = freeze([
  "id",
  "revision",
  "category",
  "lifecycleStatus",
  "suppressionStatus",
  "owner",
]);
export const FEATURE_DEPENDENCY_GRAPH_EDGE_FIELDS = freeze([
  "sourceId",
  "sourceRevision",
  "kind",
  "ordinal",
  "relationship",
  "reference",
]);
export const FEATURE_DEPENDENCY_GRAPH_SNAPSHOT_FIELDS = freeze([
  "contractVersion",
  "registrySnapshot",
  "nodes",
  "edges",
  "topologicalOrder",
  ...Object.keys(FEATURE_DEPENDENCY_GRAPH_GATES),
]);
export const FEATURE_DEPENDENCY_GRAPH_CODE = freeze({
  OK: "FEATURE_GRAPH_INSPECTION_OK",
  CONTRACT: "FEATURE_GRAPH_CONTRACT_MISMATCH",
  INPUT: "FEATURE_GRAPH_INVALID_OR_OVERSIZED_INPUT",
  REGISTRY: "FEATURE_GRAPH_REGISTRY_REJECTED",
  NODE: "FEATURE_GRAPH_NODE_REJECTED",
  EDGE: "FEATURE_GRAPH_EDGE_REJECTED",
  DUPLICATE: "FEATURE_GRAPH_DUPLICATE_IDENTIFIER_OR_EDGE",
  CYCLE: "FEATURE_GRAPH_DEPENDENCY_CYCLE",
  BUDGET: "FEATURE_GRAPH_RESOURCE_LIMIT",
  STALE: "FEATURE_GRAPH_STALE_SNAPSHOT",
  CONTENT: "FEATURE_GRAPH_SNAPSHOT_CONTENT_MISMATCH",
  EXPECTATION: "FEATURE_GRAPH_REVISION_EXPECTATION_REJECTED",
  SUPPRESSION: "FEATURE_GRAPH_SUPPRESSION_PROPOSAL_REJECTED",
});
const C = FEATURE_DEPENDENCY_GRAPH_CODE,
  P = FEATURE_DEPENDENCY_GRAPH_LIMITS;
const GATES = FEATURE_DEPENDENCY_GRAPH_GATES,
  BLOCKERS = FEATURE_DEPENDENCY_GRAPH_BLOCKERS;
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
    FEATURE_REGISTRY_CONTRACT_VERSION === 1 &&
    same(FEATURE_REGISTRY_GATES, {
      ...FEATURE_VALIDATION_GATES,
      registryIntegrationVerified: false,
      authoritativeRegistryRevisionVerified: false,
    }) &&
    Object.values(FEATURE_DEPENDENCY_GRAPH_RESTRICTIONS).every(
      (v) => v === false,
    ) &&
    FEATURE_REGISTRY_GATES.executionAuthorized === false &&
    FEATURE_REGISTRY_GATES.technicalAcceptance === "pending" &&
    same(FEATURE_GRAPH_POLICY, {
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
    }) &&
    FEATURE_SUPPRESSION_POLICY.detachedProposalOnly === true &&
    FEATURE_SUPPRESSION_POLICY.requireDependencyImpactReview === true &&
    FEATURE_SUPPRESSION_POLICY.requireExpectedRevision === true &&
    FEATURE_SUPPRESSION_POLICY.cascadeAutomatically === false &&
    FEATURE_SUPPRESSION_POLICY.deleteGeometry === false &&
    FEATURE_SUPPRESSION_POLICY.mutateWorkspace === false
  );
}
function result(status, graph = null, report = null) {
  return freeze({
    code: status,
    acceptedForInspection: graph !== null,
    structurallyValid: graph !== null,
    graph,
    report,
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
        runtimeVerified: false,
        executionAuthorized: false,
        workspaceMutationAuthorized: false,
        technicalAcceptance: "pending",
      }),
    failure,
  );
}
const sorted = (values) => freeze([...values].sort(compareFeatureIdentifiers));
function checkBudget(usage) {
  need(validateFeatureResourceBudget(usage).valid === true, C.BUDGET);
}

// Node projections and edge occurrences reuse reviewed feature/registry fields.
// No caller-supplied node or edge is trusted as a new dependency declaration.
function createNodeIndexes(registry, snapshot) {
  const byId = new Map(),
    nodes = [],
    forward = new Map(),
    reverse = new Map(),
    forwardEdges = new Map(),
    reverseEdges = new Map();
  for (const descriptor of registry.getFeatures(snapshot)) {
    const n = freeze({
      id: descriptor.id,
      revision: descriptor.revision,
      category: descriptor.category,
      lifecycleStatus: descriptor.lifecycleStatus,
      suppressionStatus: descriptor.suppressionStatus,
      owner: descriptor.owner,
    });
    need(
      isFeatureIdentifier(n.id) &&
        isFeatureRevision(n.revision) &&
        isFeatureCategory(n.category) &&
        isFeatureLifecycleStatus(n.lifecycleStatus) &&
        isFeatureConstantIdentifier("suppression", n.suppressionStatus) &&
        same(n.owner, snapshot.workspace),
      C.NODE,
    );
    need(!byId.has(n.id), C.DUPLICATE);
    byId.set(n.id, n);
    nodes.push(n);
    forward.set(n.id, []);
    reverse.set(n.id, []);
    forwardEdges.set(n.id, []);
    reverseEdges.set(n.id, []);
    need(nodes.length <= P.maxNodes, C.BUDGET);
  }
  return {
    byId,
    nodes,
    edges: [],
    forward,
    reverse,
    forwardEdges,
    reverseEdges,
  };
}
function indexEdge(edge, node, descriptor, snapshot, indexes, seen) {
  need(
    exact(edge, FEATURE_DEPENDENCY_GRAPH_EDGE_FIELDS) &&
      edge.sourceId === node.id &&
      edge.sourceRevision === node.revision &&
      edge.kind === "dependency" &&
      edge.relationship === FEATURE_DEPENDENCY_RELATIONSHIP.DEPENDS_ON &&
      Number.isSafeInteger(edge.ordinal) &&
      edge.ordinal >= 0 &&
      edge.ordinal < descriptor.dependencies.length,
    C.EDGE,
  );
  const reference = edge.reference,
    original = descriptor.dependencies[edge.ordinal],
    target = indexes.byId.get(reference.id);
  need(
    reference.type === FEATURE_REFERENCE_TYPE.FEATURE &&
      reference.contractVersion === 1 &&
      reference.resolved === false &&
      target !== undefined &&
      target.revision === reference.revision &&
      same(original.reference, reference) &&
      original.relationship === edge.relationship &&
      same(original.owner, snapshot.workspace),
    C.EDGE,
  );
  need(node.id !== target.id, C.CYCLE);
  need(!seen.has(target.id), C.DUPLICATE);
  seen.add(target.id);
  indexes.forward.get(node.id).push(target.id);
  indexes.reverse.get(target.id).push(node.id);
  indexes.forwardEdges.get(node.id).push(edge);
  indexes.reverseEdges.get(target.id).push(edge);
  indexes.edges.push(edge);
  need(indexes.edges.length <= P.maxEdges, C.BUDGET);
}
function indexNodeEdges(node, registry, snapshot, indexes) {
  const descriptor = registry.getDescriptor(node.id, snapshot, node.revision);
  const rows = registry.getDependencyEdges(node.id, snapshot),
    seen = new Set();
  need(descriptor !== null && rows.length === descriptor.dependencies.length, C.EDGE);
  for (const edge of rows) {
    indexEdge(edge, node, descriptor, snapshot, indexes, seen);
  }
}
function buildIndexes(registry) {
  const snapshot = registry.snapshot,
    indexes = createNodeIndexes(registry, snapshot);
  for (const node of indexes.nodes) {
    indexNodeEdges(node, registry, snapshot, indexes);
  }
  for (const index of [indexes.forward, indexes.reverse]) {
    for (const [id, rows] of index) index.set(id, sorted(rows));
  }
  for (const index of [indexes.forwardEdges, indexes.reverseEdges])
    for (const rows of index.values()) freeze(rows);
  need(
    indexes.nodes.length === registry.stats.features &&
      indexes.edges.length === registry.stats.dependencyEdges,
    C.CONTRACT,
  );
  return {
    ...indexes,
    nodes: freeze(indexes.nodes),
    edges: freeze(indexes.edges),
  };
}

// Minimum heap for the code-unit-smallest currently available prerequisite.
// Kahn traversal is iterative; no kernel calls and no executable plan.
function topological(index) {
  const heap = [],
    remaining = new Map(),
    depth = new Map(),
    order = [];
  function push(id) {
    let i = heap.length;
    heap.push(id);
    while (i > 0) {
      const parent = Math.floor((i - 1) / 2);
      if (compareFeatureIdentifiers(heap[parent], id) <= 0) break;
      heap[i] = heap[parent];
      i = parent;
    }
    heap[i] = id;
  }
  function pop() {
    const first = heap[0],
      last = heap.pop();
    if (heap.length) {
      let i = 0;
      while (i * 2 + 1 < heap.length) {
        let child = i * 2 + 1;
        if (
          child + 1 < heap.length &&
          compareFeatureIdentifiers(heap[child + 1], heap[child]) < 0
        )
          child++;
        if (compareFeatureIdentifiers(last, heap[child]) <= 0) break;
        heap[i] = heap[child];
        i = child;
      }
      heap[i] = last;
    }
    return first;
  }
  for (const n of index.nodes) {
    const count = index.forward.get(n.id).length;
    remaining.set(n.id, count);
    depth.set(n.id, 0);
    if (!count) push(n.id);
  }
  let maxDepth = 0;
  while (heap.length) {
    const id = pop(),
      d = depth.get(id);
    order.push(id);
    maxDepth = Math.max(maxDepth, d);
    need(d <= P.maxDepth, C.BUDGET);
    for (const dependent of index.reverse.get(id)) {
      depth.set(dependent, Math.max(depth.get(dependent), d + 1));
      remaining.set(dependent, remaining.get(dependent) - 1);
      if (remaining.get(dependent) === 0) push(dependent);
    }
  }
  need(order.length === index.nodes.length, C.CYCLE);
  return { order: freeze(order), depth, maxDepth };
}
function traverse(index, id) {
  const seen = new Set([id]),
    queue = [id];
  let edges = 0;
  for (let i = 0; i < queue.length; i++) {
    for (const next of index.get(queue[i])) {
      need(++edges <= P.maxTraversalEdges, C.BUDGET);
      if (!seen.has(next)) {
        seen.add(next);
        queue.push(next);
      }
      need(seen.size <= P.maxTraversalNodes, C.BUDGET);
    }
  }
  seen.delete(id);
  return sorted(seen);
}
function obstacle(node, overrideId, overrideStatus) {
  const status =
    node.id === overrideId ? overrideStatus : node.suppressionStatus;
  return (
    status === A.SUPPRESSED ||
    [S.INVALID, S.STALE, S.ARCHIVED, S.DISPOSED].includes(node.lifecycleStatus)
  );
}
// Propagate only declared prerequisite obstructions in dependency-first order.
// Absence of these flags never establishes native regeneration readiness.
function obstructionMap(
  index,
  order,
  overrideId = null,
  overrideStatus = null,
) {
  const flags = new Map();
  for (const id of order) {
    flags.set(
      id,
      index.forward
        .get(id)
        .some(
          (parent) =>
            obstacle(index.byId.get(parent), overrideId, overrideStatus) ||
            flags.get(parent) === true,
        ),
    );
  }
  return flags;
}
function makeGraph(snapshot, registry, index, topology, snapshotBytes) {
  const { order, depth, maxDepth } = topology;
  const registrySnapshot = registry.snapshot;
  const ids = freeze(index.nodes.map((n) => n.id));
  const roots = freeze(ids.filter((id) => !index.forward.get(id).length));
  const leaves = freeze(ids.filter((id) => !index.reverse.get(id).length));
  const current = (expected) => expected === snapshot;
  const known = (id, expected) =>
    current(expected) && isFeatureIdentifier(id) && index.byId.has(id);
  const lookup = (map, id, expected) =>
    known(id, expected) ? map.get(id) : EMPTY;
  const before = obstructionMap(index, order);
  const stats = freeze({
    nodes: ids.length,
    edges: index.edges.length,
    dependencyDepth: maxDepth,
    roots: roots.length,
    leaves: leaves.length,
    snapshotBytes,
  });
  function getNode(id, expected, revision) {
    if (!known(id, expected)) return null;
    const n = index.byId.get(id);
    return revision === undefined ||
      (isFeatureRevision(revision) && revision === n.revision)
      ? n
      : null;
  }
  function impact(id) {
    const prerequisites = traverse(index.forward, id),
      dependents = traverse(index.reverse, id);
    const affected = new Set([id, ...dependents]);
    return {
      featureId: id,
      featureRevision: index.byId.get(id).revision,
      directPrerequisiteIds: index.forward.get(id),
      transitivePrerequisiteIds: prerequisites,
      directDependentIds: index.reverse.get(id),
      transitiveDependentIds: dependents,
      affectedFeatureIds: sorted(affected),
      dependencyFirstAffectedIds: freeze(order.filter((i) => affected.has(i))),
      activeDependentIds: freeze(
        dependents.filter(
          (i) => index.byId.get(i).suppressionStatus === A.ACTIVE,
        ),
      ),
      obstructedPrerequisiteIds: freeze(
        prerequisites.filter((i) => obstacle(index.byId.get(i), null, null)),
      ),
      declaredObstructedDependentIds: freeze(
        dependents.filter((i) => before.get(i)),
      ),
    };
  }
  function inspectFeatureImpact(id, expected, expectation) {
    try {
      need(known(id, expected), current(expected) ? C.NODE : C.STALE);
      checked(
        validateFeatureRevisionExpectation(
          registry.getDescriptor(id, registrySnapshot),
          expectation,
        ),
        C.EXPECTATION,
      );
      return inspection(C.OK, {
        ...impact(id),
        revisionSnapshotMatched: true,
        localImpactInspected: true,
      });
    } catch (error) {
      return inspection(errorCode(error));
    }
  }
  function inspectSuppressionImpact(input, expected) {
    try {
      need(current(expected), C.STALE);
      const p = immutableCopy(input, L.descriptorBytes);
      need(
        p !== null &&
          typeof p === "object" &&
          isFeatureIdentifier(p.featureId) &&
          index.byId.has(p.featureId),
        C.NODE,
      );
      const id = p.featureId,
        d = registry.getDescriptor(id, registrySnapshot);
      checked(validateFeatureSuppressionDescriptor(p, d), C.SUPPRESSION);
      const info = impact(id),
        after = obstructionMap(index, order, id, p.to);
      const affected = info.transitiveDependentIds;
      return inspection(C.OK, {
        ...info,
        revisionSnapshotMatched: true,
        localImpactInspected: true,
        from: p.from,
        hypotheticalTo: p.to,
        suppressionTransitionStructurallyValid: true,
        beforeDeclaredObstructedDependentIds:
          info.declaredObstructedDependentIds,
        afterDeclaredObstructedDependentIds: freeze(
          affected.filter((i) => after.get(i)),
        ),
        newlyDeclaredObstructedDependentIds: freeze(
          affected.filter((i) => !before.get(i) && after.get(i)),
        ),
        clearedDeclaredObstructionDependentIds: freeze(
          affected.filter((i) => before.get(i) && !after.get(i)),
        ),
        rootPrerequisiteObstructionRemains: after.get(id),
        dependencyImpactReviewRequired: true,
        dependencyImpactReviewed: false,
        cascadeAutomatically: false,
        geometryDeleted: false,
      });
    } catch (error) {
      return inspection(errorCode(error));
    }
  }
  function compareSnapshot(input) {
    try {
      const s = immutableCopy(input, P.maxSnapshotBytes);
      need(
        exact(s, FEATURE_DEPENDENCY_GRAPH_SNAPSHOT_FIELDS) &&
          s.contractVersion === FEATURE_DEPENDENCY_GRAPH_CONTRACT_VERSION &&
          matchesGates(s, GATES),
        C.CONTRACT,
      );
      const r = registry.compareSnapshot(s.registrySnapshot);
      need(r.compatibleForInspection === true, C.STALE);
      need(same(s, snapshot), C.CONTENT);
      return inspection(C.OK, { snapshotContentMatched: true });
    } catch (error) {
      return inspection(errorCode(error));
    }
  }
  function transitive(map, id, expected) {
    if (!known(id, expected)) return EMPTY;
    try {
      return traverse(map, id);
    } catch {
      return EMPTY;
    }
  }
  return freeze({
    snapshot,
    stats,
    registryValidationReport: registry.validationReport,
    blockers: BLOCKERS,
    getNode,
    getNodeIds: (expected) => (current(expected) ? ids : EMPTY),
    getNodes: (expected) => (current(expected) ? snapshot.nodes : EMPTY),
    getEdges: (expected) => (current(expected) ? snapshot.edges : EMPTY),
    getDependencyIds: (id, expected) => lookup(index.forward, id, expected),
    getDependentIds: (id, expected) => lookup(index.reverse, id, expected),
    getDependencyEdges: (id, expected) =>
      lookup(index.forwardEdges, id, expected),
    getDependentEdges: (id, expected) =>
      lookup(index.reverseEdges, id, expected),
    getTransitiveDependencyIds: (id, expected) =>
      transitive(index.forward, id, expected),
    getTransitiveDependentIds: (id, expected) =>
      transitive(index.reverse, id, expected),
    getTopologicalOrder: (expected) => (current(expected) ? order : EMPTY),
    getRootIds: (expected) => (current(expected) ? roots : EMPTY),
    getLeafIds: (expected) => (current(expected) ? leaves : EMPTY),
    getDepth: (id, expected) => (known(id, expected) ? depth.get(id) : null),
    compareSnapshot,
    inspectFeatureImpact,
    inspectSuppressionImpact,
    ...GATES,
  });
}

export function createFeatureDependencyGraph(
  registrySnapshot,
  expectedWorkspace,
  expectedRegistryRevision,
) {
  let report = null;
  try {
    need(compatible(), C.CONTRACT);
    // Rebuild the registry from data; do not call methods of caller-owned views.
    const rebuilt = validateFeatureRegistrySnapshot(
      registrySnapshot,
      expectedWorkspace,
      expectedRegistryRevision,
    );
    report = rebuilt.report;
    need(
      rebuilt.acceptedForInspection === true &&
        rebuilt.registry !== null &&
        matchesGates(rebuilt, FEATURE_REGISTRY_GATES),
      C.REGISTRY,
    );
    const registry = rebuilt.registry,
      index = buildIndexes(registry),
      topology = topological(index);
    need(topology.maxDepth === registry.stats.dependencyDepth, C.CONTRACT);
    const snapshot = freeze({
      contractVersion: FEATURE_DEPENDENCY_GRAPH_CONTRACT_VERSION,
      registrySnapshot: registry.snapshot,
      nodes: index.nodes,
      edges: index.edges,
      topologicalOrder: topology.order,
      ...GATES,
    });
    const snapshotBytes = size(snapshot);
    checkBudget({
      features: index.nodes.length,
      dependencies: index.edges.length,
      dependencyEdges: index.edges.length,
      dependencyDepth: topology.maxDepth,
      snapshotBytes,
    });
    return result(
      C.OK,
      makeGraph(snapshot, registry, index, topology, snapshotBytes),
      report,
    );
  } catch (error) {
    return result(errorCode(error), null, report);
  }
}
export function validateFeatureDependencyGraphSnapshot(
  input,
  expectedWorkspace,
  expectedRegistryRevision,
) {
  try {
    const s = immutableCopy(input, P.maxSnapshotBytes);
    need(
      exact(s, FEATURE_DEPENDENCY_GRAPH_SNAPSHOT_FIELDS) &&
        s.contractVersion === FEATURE_DEPENDENCY_GRAPH_CONTRACT_VERSION &&
        matchesGates(s, GATES),
      C.CONTRACT,
    );
    const rebuilt = createFeatureDependencyGraph(
      s.registrySnapshot,
      expectedWorkspace,
      expectedRegistryRevision,
    );
    if (!rebuilt.acceptedForInspection) return rebuilt;
    // Reject tampered node/edge projections and order, not silently normalize.
    return same(s, rebuilt.graph.snapshot)
      ? rebuilt
      : result(C.CONTENT, null, rebuilt.report);
  } catch (error) {
    return result(errorCode(error));
  }
}
export function featureDependencyGraphDiagnostics(modules = {}) {
  const upstream = featureRegistryDiagnostics(modules);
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
export function runFeatureDependencyGraphSelfChecks() {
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
  const registry = (rows, revision = 0) =>
    createFeatureRegistry(rows, w, {}, revision);
  const create = (rows, revision = 0) => {
    const r = registry(rows, revision);
    return createFeatureDependencyGraph(
      r.registry?.snapshot ?? null,
      w,
      revision,
    );
  };
  const view = (rows) => create(rows).graph;
  const diamond = () => [
    make("d", [dep("c"), dep("b")]),
    make("b", [dep("a")]),
    make("a"),
    make("c", [dep("a")]),
  ];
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
  const impact = (g, d) =>
    g.inspectFeatureImpact(
      d.id,
      g.snapshot,
      createFeatureRevisionExpectation(d),
    );
  const suppression = (g, d, to) =>
    g.inspectSuppressionImpact(
      createFeatureSuppressionDescriptor(
        d,
        createFeatureRevisionExpectation(d),
        to,
      ),
      g.snapshot,
    );
  check(
    "compatibility",
    () => featureDependencyGraphDiagnostics().structurallyValid,
  );
  check("empty graph", () => ok(create([])));
  check("single node", () => {
    const g = view([make()]);
    return same(g.getNodeIds(g.snapshot), ["a"]) && g.stats.edges === 0;
  });
  check("deterministic nodes", () => {
    const g = view(diamond());
    return same(g.getNodeIds(g.snapshot), ["a", "b", "c", "d"]);
  });
  check("deterministic graph snapshot", () =>
    same(view(diamond()).snapshot, view(diamond().reverse()).snapshot),
  );
  check("node projection", () => {
    const g = view([make()]);
    return exact(
      g.getNode("a", g.snapshot, 0),
      FEATURE_DEPENDENCY_GRAPH_NODE_FIELDS,
    );
  });
  check("edge projection", () => {
    const g = view(diamond());
    return exact(
      g.getDependencyEdges("b", g.snapshot)[0],
      FEATURE_DEPENDENCY_GRAPH_EDGE_FIELDS,
    );
  });
  check("edge direction", () => {
    const g = view(diamond());
    const e = g.getDependencyEdges("b", g.snapshot)[0];
    return e.sourceId === "b" && e.reference.id === "a";
  });
  check("forward direct", () => {
    const g = view(diamond());
    return same(g.getDependencyIds("d", g.snapshot), ["b", "c"]);
  });
  check("reverse direct", () => {
    const g = view(diamond());
    return same(g.getDependentIds("a", g.snapshot), ["b", "c"]);
  });
  check("reverse edge", () => {
    const g = view(diamond());
    return g.getDependentEdges("a", g.snapshot)[0].sourceId === "b";
  });
  check("transitive dependencies", () => {
    const g = view(diamond());
    return same(g.getTransitiveDependencyIds("d", g.snapshot), ["a", "b", "c"]);
  });
  check("transitive dependents", () => {
    const g = view(diamond());
    return same(g.getTransitiveDependentIds("a", g.snapshot), ["b", "c", "d"]);
  });
  check("isolated node traversal", () => {
    const g = view([make()]);
    return (
      !g.getTransitiveDependentIds("a", g.snapshot).length &&
      !g.getTransitiveDependencyIds("a", g.snapshot).length
    );
  });
  check("topological order", () => {
    const g = view(diamond());
    return same(g.getTopologicalOrder(g.snapshot), ["a", "b", "c", "d"]);
  });
  check("lexicographic ready tie break", () => {
    const g = view([make("z"), make("b"), make("a", [dep("b")])]);
    return same(g.getTopologicalOrder(g.snapshot), ["b", "a", "z"]);
  });
  check("case-sensitive tie break", () => {
    const g = view([make("z"), make("a"), make("A")]);
    return same(g.getTopologicalOrder(g.snapshot), ["A", "a", "z"]);
  });
  check("roots and leaves", () => {
    const g = view(diamond());
    return (
      same(g.getRootIds(g.snapshot), ["a"]) &&
      same(g.getLeafIds(g.snapshot), ["d"])
    );
  });
  check("isolated root and leaf", () => {
    const g = view([make()]);
    return (
      same(g.getRootIds(g.snapshot), ["a"]) &&
      same(g.getLeafIds(g.snapshot), ["a"])
    );
  });
  check("maximum depth", () => {
    const g = view(diamond());
    return g.getDepth("d", g.snapshot) === 2 && g.stats.dependencyDepth === 2;
  });
  check("longest not shortest depth", () => {
    const g = view([
      make("a"),
      make("b", [dep("a")]),
      make("c", [dep("b"), dep("a")]),
    ]);
    return g.getDepth("c", g.snapshot) === 2;
  });
  check("duplicate nodes", () => bad(create([make(), make()])));
  check("duplicate edges", () =>
    bad(
      create([make("a"), { ...make("b"), dependencies: [dep("a"), dep("a")] }]),
    ),
  );
  check("self cycle", () =>
    bad(create([{ ...make(), dependencies: [dep("a")] }])),
  );
  check("two node cycle", () =>
    bad(create([make("a", [dep("b")]), make("b", [dep("a")])])),
  );
  check("three node cycle", () =>
    bad(
      create([
        make("a", [dep("b")]),
        make("b", [dep("c")]),
        make("c", [dep("a")]),
      ]),
    ),
  );
  check("missing prerequisite", () => bad(create([make("a", [dep("b")])])));
  check("stale prerequisite", () =>
    bad(create([make("a"), make("b", [dep("a", 1)])])),
  );
  check("foreign owner", () =>
    bad(create([{ ...make(), owner: { ...w, workspaceId: "other" } }])),
  );
  check("stale workspace", () =>
    bad(
      createFeatureDependencyGraph(
        registry([make()]).registry.snapshot,
        { ...w, workspaceRevision: 3 },
        0,
      ),
    ),
  );
  check("stale registry revision", () =>
    bad(
      createFeatureDependencyGraph(
        registry([make()], 1).registry.snapshot,
        w,
        0,
      ),
    ),
  );
  check("external references are not feature edges", () => {
    const d = {
      ...make(),
      references: [
        createFeatureReferenceDescriptor(
          createFeatureReference("p", "geometry", 0),
          w,
        ),
      ],
    };
    const g = view([d]);
    return (
      g.stats.edges === 0 &&
      !g.referenceResolutionVerified &&
      !g.crossDomainGraphVerified
    );
  });
  check("registry view not data", () =>
    bad(createFeatureDependencyGraph(registry([make()]).registry, w, 0)),
  );
  check("node revision lookup", () => {
    const g = view([{ ...make(), revision: 1 }]);
    return (
      g.getNode("a", g.snapshot, 1)?.revision === 1 &&
      g.getNode("a", g.snapshot, 0) === null
    );
  });
  check("missing node", () => {
    const g = view([make()]);
    return (
      g.getNode("missing", g.snapshot) === null &&
      g.getDepth("missing", g.snapshot) === null
    );
  });
  check("snapshot guard required", () => view([make()]).getNode("a") === null);
  check("foreign graph guard", () => {
    const g = view([make()]);
    return g.getNode("a", view([make()]).snapshot) === null;
  });
  check("copied graph guard", () => {
    const g = view(diamond());
    return g.getTopologicalOrder({ ...g.snapshot }).length === 0;
  });
  check("immutable graph", () => {
    const g = view(diamond());
    return (
      Object.isFrozen(g) &&
      Object.isFrozen(g.snapshot) &&
      Object.isFrozen(g.getNodes(g.snapshot)[0].owner) &&
      Object.isFrozen(g.getEdges(g.snapshot)[0].reference)
    );
  });
  check("immutable selectors", () => {
    const g = view(diamond());
    return (
      Object.isFrozen(g.getTransitiveDependentIds("a", g.snapshot)) &&
      Object.isFrozen(g.getTopologicalOrder(g.snapshot))
    );
  });
  check("snapshot equality", () => {
    const g = view(diamond());
    return ok(g.compareSnapshot(JSON.parse(canonical(g.snapshot))));
  });
  check("snapshot tampered order", () => {
    const g = view(diamond());
    return bad(
      validateFeatureDependencyGraphSnapshot(
        {
          ...g.snapshot,
          topologicalOrder: [...g.snapshot.topologicalOrder].reverse(),
        },
        w,
        0,
      ),
    );
  });
  check("snapshot tampered node", () => {
    const g = view(diamond());
    return bad(
      validateFeatureDependencyGraphSnapshot(
        {
          ...g.snapshot,
          nodes: [
            { ...g.snapshot.nodes[0], revision: 1 },
            ...g.snapshot.nodes.slice(1),
          ],
        },
        w,
        0,
      ),
    );
  });
  check("snapshot tampered edge", () => {
    const g = view(diamond());
    return bad(
      validateFeatureDependencyGraphSnapshot(
        { ...g.snapshot, edges: g.snapshot.edges.slice(1) },
        w,
        0,
      ),
    );
  });
  check("snapshot tampered edge revision", () => {
    const g = view(diamond()),
      [e, ...rest] = g.snapshot.edges;
    return bad(
      validateFeatureDependencyGraphSnapshot(
        {
          ...g.snapshot,
          edges: [
            { ...e, reference: { ...e.reference, revision: 1 } },
            ...rest,
          ],
        },
        w,
        0,
      ),
    );
  });
  check("snapshot unknown field", () => {
    const g = view(diamond());
    return bad(
      validateFeatureDependencyGraphSnapshot(
        { ...g.snapshot, nativeGraph: null },
        w,
        0,
      ),
    );
  });
  check("same revision registry conflict", () => {
    const g = view([make()]);
    return bad(
      g.compareSnapshot(view([{ ...make(), label: "different" }]).snapshot),
    );
  });
  check("snapshot authorization rejection", () => {
    const g = view(diamond());
    return bad(
      validateFeatureDependencyGraphSnapshot(
        { ...g.snapshot, executionAuthorized: true },
        w,
        0,
      ),
    );
  });
  check("snapshot revalidation", () => {
    const g = view(diamond());
    const r = validateFeatureDependencyGraphSnapshot(g.snapshot, w, 0);
    return ok(r) && r.graph !== g && same(r.graph.snapshot, g.snapshot);
  });
  check("impact branch", () => {
    const g = view(diamond()),
      r = impact(g, make("b", [dep("a")]));
    return (
      ok(r) &&
      same(r.affectedFeatureIds, ["b", "d"]) &&
      same(r.transitivePrerequisiteIds, ["a"])
    );
  });
  check("impact root", () => {
    const g = view(diamond()),
      r = impact(g, make("a"));
    return ok(r) && same(r.transitiveDependentIds, ["b", "c", "d"]);
  });
  check("impact topological projection", () => {
    const g = view([make("a", [dep("z")]), make("z")]);
    return same(impact(g, make("z")).dependencyFirstAffectedIds, ["z", "a"]);
  });
  check("impact invalid expectation", () => {
    const g = view([make()]);
    return bad(
      g.inspectFeatureImpact("a", g.snapshot, {
        ...createFeatureRevisionExpectation(make()),
        expectedFeatureRevision: 1,
      }),
    );
  });
  check("impact stale guard", () => {
    const g = view([make()]);
    return bad(
      g.inspectFeatureImpact(
        "a",
        { ...g.snapshot },
        createFeatureRevisionExpectation(make()),
      ),
    );
  });
  check("suppression impact", () => {
    const g = view(diamond()),
      r = suppression(g, make("a"), A.SUPPRESSED);
    return (
      ok(r) &&
      same(r.newlyDeclaredObstructedDependentIds, ["b", "c", "d"]) &&
      !r.committed &&
      !r.dependencyImpactReviewed
    );
  });
  check("suppression no mutation", () => {
    const d = make("a"),
      g = view([d]);
    suppression(g, d, A.SUPPRESSED);
    return g.getNode("a", g.snapshot).suppressionStatus === A.ACTIVE;
  });
  check("restoration impact", () => {
    const d = suppressed(make("a")),
      g = view([d, make("b", [dep("a")])]);
    return same(
      suppression(g, d, A.ACTIVE).clearedDeclaredObstructionDependentIds,
      ["b"],
    );
  });
  check("other obstruction remains", () => {
    const a = suppressed(make("a")),
      b = suppressed(make("b")),
      g = view([a, b, make("c", [dep("a"), dep("b")])]);
    const r = suppression(g, a, A.ACTIVE);
    return (
      ok(r) &&
      same(r.afterDeclaredObstructedDependentIds, ["c"]) &&
      r.clearedDeclaredObstructionDependentIds.length === 0
    );
  });
  check("transitive existing obstruction", () => {
    const a = suppressed(make("a")),
      g = view([a, make("b", [dep("a")]), make("c", [dep("b")])]);
    return same(impact(g, make("c", [dep("b")])).obstructedPrerequisiteIds, [
      "a",
    ]);
  });
  check("inactive ancestor obstruction", () => {
    const g = view([
      { ...make("a"), lifecycleStatus: S.STALE },
      make("b", [dep("a")]),
    ]);
    return same(impact(g, make("b", [dep("a")])).obstructedPrerequisiteIds, [
      "a",
    ]);
  });
  check("restored root still obstructed", () => {
    const a = suppressed(make("a")),
      b = suppressed(make("b", [dep("a")])),
      g = view([a, b]);
    return (
      suppression(g, b, A.ACTIVE).rootPrerequisiteObstructionRemains === true
    );
  });
  check("suppression authorization rejected", () => {
    const d = make(),
      g = view([d]),
      p = createFeatureSuppressionDescriptor(
        d,
        createFeatureRevisionExpectation(d),
        A.SUPPRESSED,
      );
    return bad(
      g.inspectSuppressionImpact({ ...p, committed: true }, g.snapshot),
    );
  });
  check("suppression stale proposal", () => {
    const d = make(),
      g = view([{ ...d, revision: 1 }]),
      p = createFeatureSuppressionDescriptor(
        d,
        createFeatureRevisionExpectation(d),
        A.SUPPRESSED,
      );
    return bad(g.inspectSuppressionImpact(p, g.snapshot));
  });
  check("suppression noop rejected", () => {
    const d = make(),
      g = view([d]),
      p = createFeatureSuppressionDescriptor(
        d,
        createFeatureRevisionExpectation(d),
        A.SUPPRESSED,
      );
    return bad(g.inspectSuppressionImpact({ ...p, to: A.ACTIVE }, g.snapshot));
  });
  check("suppression invalid lifecycle rejected", () => {
    const d = make(),
      g = view([{ ...d, lifecycleStatus: S.ARCHIVED }]),
      p = createFeatureSuppressionDescriptor(
        d,
        createFeatureRevisionExpectation(d),
        A.SUPPRESSED,
      );
    return bad(g.inspectSuppressionImpact(p, g.snapshot));
  });
  check("suppression stale guard", () => {
    const d = make(),
      g = view([d]),
      p = createFeatureSuppressionDescriptor(
        d,
        createFeatureRevisionExpectation(d),
        A.SUPPRESSED,
      );
    return bad(g.inspectSuppressionImpact(p, { ...g.snapshot }));
  });
  check("suppressed dependent classification", () => {
    const g = view([make("a"), suppressed(make("b", [dep("a")]))]);
    return impact(g, make("a")).activeDependentIds.length === 0;
  });
  const chain = (n) =>
    Array.from({ length: n }, (_, i) =>
      make(`n${i}`, i ? [dep(`n${i - 1}`)] : []),
    );
  check("depth boundary", () => ok(create(chain(P.maxDepth + 1))));
  check("depth overflow", () => bad(create(chain(P.maxDepth + 2))));
  check("node count budget", () => bad(create(Array(P.maxNodes + 1).fill({}))));
  check("snapshot byte accounting", () => {
    const g = view(diamond());
    return (
      g.stats.snapshotBytes === encoder.encode(canonical(g.snapshot)).length
    );
  });
  check("graph snapshot size budget", () =>
    bad(
      validateFeatureDependencyGraphSnapshot(
        { nodes: ["x".repeat(P.maxSnapshotBytes + 1)] },
        w,
        0,
      ),
    ),
  );
  check("accessor rejected", () => {
    let called = false;
    const g = view(diamond());
    return (
      bad(
        validateFeatureDependencyGraphSnapshot(
          {
            ...g.snapshot,
            get nodes() {
              called = true;
              return [];
            },
          },
          w,
          0,
        ),
      ) && !called
    );
  });
  check("report immutable", () => {
    const r = impact(view(diamond()), make("a"));
    return Object.isFrozen(r) && Object.isFrozen(r.affectedFeatureIds);
  });
  check("no execution API", () => {
    const g = view(diamond());
    return (
      !own(g, "execute") &&
      !own(g, "regenerate") &&
      !own(g, "suppress") &&
      !own(g, "commit")
    );
  });
  check("preserved gates", () => {
    const r = featureDependencyGraphDiagnostics();
    return (
      r.structurallyValid &&
      r.phase3DeferredSteps === 5 &&
      r.technicalAcceptance === "pending" &&
      !r.liveGraphRevisionVerified &&
      !r.suppressionImpactRuntimeVerified &&
      !r.dependencyOrderingVerified &&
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
    ...GATES,
  });
}

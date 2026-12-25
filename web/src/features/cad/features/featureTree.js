// JewelCAD Studio 6.3.11 — detached feature-tree presentation, never authoring.
// The dependency DAG remains authoritative within the supplied snapshot.
// A single display parent is derived; additional prerequisites stay visible.
import {
  FEATURE_GRAPH_POLICY,
  FEATURE_RESOURCE_LIMITS,
  validateFeatureResourceBudget,
} from "../config/featureConfig.js";
import {
  FEATURE_CATEGORY,
  FEATURE_LIFECYCLE_STATUS,
  FEATURE_SUPPRESSION_STATUS,
  FEATURE_REGENERATION_STATUS,
} from "../constants/featureConstants.js";
import {
  isFeatureIdentifier,
  isFeatureRevision,
  validateFeatureRevisionExpectation,
  createFeatureDescriptor,
  createFeatureReference,
  createFeatureDependency,
  createFeatureSuppressionDescriptor,
} from "./featureTypes.js";
import {
  compareFeatureIdentifiers,
  createFeatureRevisionExpectation,
} from "./featureUtils.js";
import { createFeatureRegistry } from "./featureRegistry.js";
import { createFeatureDependencyGraph } from "./featureDependencyGraph.js";
import { createFeatureSuppressionManager } from "./featureSuppression.js";
import {
  FEATURE_REGENERATION_GATES,
  createFeatureRegenerationManager,
} from "./featureRegeneration.js";
import {
  FEATURE_HISTORY_CONTRACT_VERSION,
  FEATURE_HISTORY_GATES,
  FEATURE_HISTORY_RESTRICTIONS,
  FEATURE_HISTORY_BLOCKERS,
  FEATURE_HISTORY_KIND,
  createFeatureHistoryEntry,
  createFeatureHistoryManager,
  validateFeatureHistorySnapshot,
  featureHistoryDiagnostics,
} from "./featureHistory.js";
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
  R = FEATURE_REGENERATION_STATUS;
const encoder = new TextEncoder();
export const FEATURE_TREE_VERSION = "1.0.0";
export const FEATURE_TREE_CONTRACT_VERSION = 1;
export const FEATURE_TREE_PHASE = "6.3.11";
export const FEATURE_TREE_MODE = "contract-only";
export const FEATURE_TREE_POLICY = freeze({
  presentationOnly: true,
  displayParent: "smallest-prerequisite-identifier",
  displayOrder: "identifier-sorted-preorder",
  categoryOrder: "identifier-code-unit-order",
  retainAdditionalPrerequisites: true,
  duplicateFeatureNodes: false,
  hierarchyDefinesModelDependencies: false,
  allowReorder: false,
  allowMutation: false,
});
export const FEATURE_TREE_GATES = freeze({
  ...FEATURE_HISTORY_GATES,
  treeIntegrationVerified: false,
  liveTreeRevisionVerified: false,
  treePresentationRuntimeVerified: false,
  treeMutationExecuted: false,
});
export const FEATURE_TREE_RESTRICTIONS = FEATURE_HISTORY_RESTRICTIONS;
export const FEATURE_TREE_BLOCKERS = freeze([
  ...FEATURE_HISTORY_BLOCKERS,
  "FEATURE_TREE_LIVE_PRESENTATION_INTEGRATION_UNVERIFIED",
  "FEATURE_TREE_AUTHORITATIVE_REVISION_UNVERIFIED",
]);
export const FEATURE_TREE_LIMITS = freeze({
  maxNodes: L.features,
  maxEdges: Math.min(L.dependencies, L.dependencyEdges, L.references),
  maxDepth: L.dependencyDepth,
  maxTraversalNodes: L.features,
  maxTraversalEdges: Math.min(L.dependencies, L.dependencyEdges, L.references),
  maxSnapshotBytes: L.snapshotBytes,
  maxProjectionBytes: L.snapshotBytes,
  maxReportBytes: L.snapshotBytes,
});
export const FEATURE_TREE_NODE_FIELDS = freeze([
  "featureId",
  "revision",
  "label",
  "category",
  "owner",
  "lifecycleStatus",
  "suppressionStatus",
  "regenerationStatus",
  "displayParentId",
  "displayChildIds",
  "displayDepth",
  "dependencyDepth",
  "prerequisiteIds",
  "dependentIds",
  "additionalPrerequisiteIds",
  "pendingSuppressionTarget",
  "plannedRegenerationStatus",
  "regenerationReady",
  "historyEvidenceCount",
  "historyRevisionCoverage",
  "historicalProvenanceVerified",
]);
export const FEATURE_TREE_SNAPSHOT_FIELDS = freeze([
  "contractVersion",
  "historySnapshot",
  "nodes",
  "rootIds",
  "dependencyFirstIds",
  "categoryGroups",
  ...Object.keys(FEATURE_TREE_GATES),
]);
export const FEATURE_TREE_CODE = freeze({
  OK: "FEATURE_TREE_INSPECTION_OK",
  CONTRACT: "FEATURE_TREE_CONTRACT_MISMATCH",
  INPUT: "FEATURE_TREE_INVALID_INPUT",
  ANCHOR: "FEATURE_TREE_HISTORY_SNAPSHOT_REJECTED",
  NODE: "FEATURE_TREE_NODE_REJECTED",
  EDGE: "FEATURE_TREE_EDGE_REJECTED",
  DUPLICATE: "FEATURE_TREE_DUPLICATE_IDENTIFIER",
  CYCLE: "FEATURE_TREE_CYCLIC_RELATIONSHIP",
  BUDGET: "FEATURE_TREE_RESOURCE_LIMIT",
  STALE: "FEATURE_TREE_STALE_SNAPSHOT",
  CONTENT: "FEATURE_TREE_SNAPSHOT_CONTENT_MISMATCH",
  EXPECTATION: "FEATURE_TREE_REVISION_EXPECTATION_REJECTED",
});
const C = FEATURE_TREE_CODE,
  P = FEATURE_TREE_LIMITS;
const GATES = FEATURE_TREE_GATES,
  BLOCKERS = FEATURE_TREE_BLOCKERS;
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
function size(v, max = P.maxSnapshotBytes) {
  try {
    return encoder.encode(canonicalSerialize(v, max)).length;
  } catch {
    throw new Fault(C.BUDGET);
  }
}
function exact(v, fields) {
  return (
    v !== null &&
    typeof v === "object" &&
    !Array.isArray(v) &&
    Object.keys(v).length === fields.length &&
    fields.every((k) => own(v, k))
  );
}
function gatesMatch(v, gates) {
  return (
    v !== null &&
    typeof v === "object" &&
    Object.entries(gates).every(([k, x]) => own(v, k) && v[k] === x)
  );
}
function compatible() {
  return (
    FEATURE_HISTORY_CONTRACT_VERSION === 1 &&
    same(FEATURE_HISTORY_GATES, {
      ...FEATURE_REGENERATION_GATES,
      historyProvenanceVerified: false,
      historyIntegrationVerified: false,
      historyRecorded: false,
      historyReplayExecuted: false,
    }) &&
    FEATURE_GRAPH_POLICY.directed === true &&
    FEATURE_GRAPH_POLICY.acyclic === true &&
    FEATURE_GRAPH_POLICY.requireSameWorkspace === true &&
    FEATURE_GRAPH_POLICY.requireExpectedDependencyRevision === true &&
    GATES.executionAuthorized === false &&
    GATES.workspaceMutationAuthorized === false &&
    GATES.technicalAcceptance === "pending" &&
    Object.values(FEATURE_TREE_RESTRICTIONS).every((v) => v === false)
  );
}
function result(status, tree = null) {
  return freeze({
    code: status,
    acceptedForInspection: tree !== null,
    structurallyValid: tree !== null,
    tree,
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
function budget(usage) {
  need(validateFeatureResourceBudget(usage).valid === true, C.BUDGET);
}
const sorted = (values) => freeze([...values].sort(compareFeatureIdentifiers));

function indexRegistryFeatures(registry, descriptors, forward, reverse, children) {
  need(registry.features.length <= P.maxNodes, C.BUDGET);
  for (const descriptor of registry.features) {
    need(
      isFeatureIdentifier(descriptor.id) &&
        isFeatureRevision(descriptor.revision) &&
        same(descriptor.owner, registry.workspace),
      C.NODE,
    );
    need(!descriptors.has(descriptor.id), C.DUPLICATE);
    descriptors.set(descriptor.id, descriptor);
    forward.set(descriptor.id, []);
    reverse.set(descriptor.id, []);
    children.set(descriptor.id, []);
  }
}
function indexGraphEdges(graph, descriptors, forward, reverse) {
  need(graph.edges.length <= P.maxEdges, C.BUDGET);
  const topo = graph.topologicalOrder,
    positions = new Map(topo.map((id, i) => [id, i]));
  need(
    topo.length === descriptors.size &&
      positions.size === descriptors.size &&
      topo.every((id) => descriptors.has(id)),
    C.NODE,
  );
  const seenEdges = new Set();
  for (const edge of graph.edges) {
    const id = edge.sourceId,
      other = edge.reference.id,
      descriptor = descriptors.get(id),
      prerequisite = descriptors.get(other);
    need(
      descriptor &&
        prerequisite &&
        edge.sourceRevision === descriptor.revision &&
        edge.reference.revision === prerequisite.revision,
      C.EDGE,
    );
    need(positions.get(other) < positions.get(id), C.CYCLE);
    const key = JSON.stringify([id, other]);
    need(!seenEdges.has(key), C.DUPLICATE);
    seenEdges.add(key);
    forward.get(id).push(other);
    reverse.get(other).push(id);
  }
  return topo;
}

// Consume only the rebuilt history anchor, never caller-owned methods or edges.
function buildProjection(history) {
  const hs = history.snapshot,
    rs = hs.regenerationSnapshot,
    ss = rs.suppressionSnapshot;
  const graph = ss.graphSnapshot,
    registry = graph.registrySnapshot;
  const descriptors = new Map(),
    forward = new Map(),
    reverse = new Map(),
    children = new Map();
  const parent = new Map(),
    displayDepth = new Map(),
    dependencyDepth = new Map();
  const nodesById = new Map();
  indexRegistryFeatures(registry, descriptors, forward, reverse, children);
  const topo = indexGraphEdges(graph, descriptors, forward, reverse);
  const roots = [];
  let maxDisplayDepth = 0,
    maxDependencyDepth = 0;
  for (const id of topo) {
    const d = descriptors.get(id),
      prerequisites = sorted(forward.get(id));
    need(prerequisites.length === d.dependencies.length, C.EDGE);
    forward.set(id, prerequisites);
    reverse.set(id, sorted(reverse.get(id)));
    const primary = prerequisites[0] ?? null;
    parent.set(id, primary);
    if (primary === null) roots.push(id);
    else children.get(primary).push(id);
    const depth = primary === null ? 0 : displayDepth.get(primary) + 1;
    const dagDepth = prerequisites.reduce(
      (max, p) => Math.max(max, dependencyDepth.get(p) + 1),
      0,
    );
    need(
      depth <= P.maxDepth && dagDepth <= P.maxDepth && depth <= dagDepth,
      C.BUDGET,
    );
    displayDepth.set(id, depth);
    dependencyDepth.set(id, dagDepth);
    maxDisplayDepth = Math.max(maxDisplayDepth, depth);
    maxDependencyDepth = Math.max(maxDependencyDepth, dagDepth);
  }
  const rootIds = sorted(roots),
    pending = new Map(ss.proposals.map((p) => [p.featureId, p.to]));
  const plans = new Map(rs.records.map((r) => [r.featureId, r.status]));
  for (const id of topo) {
    const d = descriptors.get(id),
      childIds = sorted(children.get(id)),
      prerequisites = forward.get(id);
    children.set(id, childIds);
    const n = freeze({
      featureId: id,
      revision: d.revision,
      label: d.label,
      category: d.category,
      owner: d.owner,
      lifecycleStatus: d.lifecycleStatus,
      suppressionStatus: d.suppressionStatus,
      regenerationStatus: d.regenerationStatus,
      displayParentId: parent.get(id),
      displayChildIds: childIds,
      displayDepth: displayDepth.get(id),
      dependencyDepth: dependencyDepth.get(id),
      prerequisiteIds: prerequisites,
      dependentIds: reverse.get(id),
      additionalPrerequisiteIds: freeze(prerequisites.slice(1)),
      pendingSuppressionTarget: pending.get(id) ?? null,
      plannedRegenerationStatus: plans.get(id) ?? null,
      regenerationReady: false,
      historyEvidenceCount: history.getFeatureEntries(id, hs).length,
      historyRevisionCoverage: history.getRevisionCoverage(id, hs),
      historicalProvenanceVerified: false,
    });
    need(exact(n, FEATURE_TREE_NODE_FIELDS), C.CONTRACT);
    nodesById.set(id, n);
  }
  // Iterative DFS over the single-parent display forest; no recursive serialized tree.
  const stack = [...rootIds].reverse(),
    seen = new Set(),
    nodes = [],
    categories = new Map();
  while (stack.length) {
    const id = stack.pop(),
      node = nodesById.get(id);
    need(node && !seen.has(id), C.CYCLE);
    seen.add(id);
    nodes.push(node);
    if (!categories.has(node.category)) categories.set(node.category, []);
    categories.get(node.category).push(id);
    const ids = children.get(id);
    for (let i = ids.length - 1; i >= 0; i--) stack.push(ids[i]);
    need(seen.size <= P.maxNodes, C.BUDGET);
  }
  need(seen.size === descriptors.size, C.CYCLE);
  const categoryGroups = freeze(
    sorted(categories.keys()).map((category) =>
      freeze({ category, featureIds: freeze(categories.get(category)) }),
    ),
  );
  const projection = freeze({
    nodes: freeze(nodes),
    rootIds,
    dependencyFirstIds: topo,
    categoryGroups,
  });
  const projectionBytes = size(projection, P.maxProjectionBytes);
  budget({
    features: nodes.length,
    dependencies: graph.edges.length,
    dependencyEdges: graph.edges.length,
    dependencyDepth: maxDependencyDepth,
  });
  return {
    projection,
    descriptors,
    nodesById,
    forward,
    reverse,
    children,
    parent,
    stats: freeze({
      features: nodes.length,
      roots: rootIds.length,
      edges: graph.edges.length,
      displayEdges: nodes.length - rootIds.length,
      crossLinks: graph.edges.length - nodes.length + rootIds.length,
      maxDisplayDepth,
      maxDependencyDepth,
      projectionBytes,
    }),
  };
}
function traverse(map, id, order) {
  const seen = new Set([id]),
    queue = [id];
  let edges = 0;
  for (let i = 0; i < queue.length; i++) {
    for (const next of map.get(queue[i])) {
      need(++edges <= P.maxTraversalEdges, C.BUDGET);
      if (!seen.has(next)) {
        seen.add(next);
        queue.push(next);
      }
      need(seen.size <= P.maxTraversalNodes, C.BUDGET);
    }
  }
  seen.delete(id);
  return freeze(order.filter((key) => seen.has(key)));
}
function makeTree(snapshot, data, snapshotBytes) {
  const { descriptors, nodesById, forward, reverse, children, parent } = data;
  const current = (expected) => expected === snapshot;
  const known = (id, expected) =>
    current(expected) && isFeatureIdentifier(id) && nodesById.has(id);
  const ids = freeze(snapshot.nodes.map((n) => n.featureId));
  const leafIds = freeze(ids.filter((id) => children.get(id).length === 0));
  const dependencyLeafIds = freeze(
    ids.filter((id) => reverse.get(id).length === 0),
  );
  const byCategory = new Map(
    snapshot.categoryGroups.map((g) => [g.category, g.featureIds]),
  );
  const group = (values, key) =>
    new Map(
      values.map((value) => [
        value,
        freeze(
          snapshot.nodes
            .filter((n) => n[key] === value)
            .map((n) => n.featureId),
        ),
      ]),
    );
  const byLifecycle = group(Object.values(S), "lifecycleStatus");
  const bySuppression = group(Object.values(A), "suppressionStatus");
  const byPlan = group([R.PLANNED, R.BLOCKED], "plannedRegenerationStatus");
  const lookup = (map, key, expected) =>
    current(expected) ? (map.get(key) ?? EMPTY) : EMPTY;
  function getNode(id, expected, revision) {
    if (!known(id, expected)) return null;
    const n = nodesById.get(id);
    return revision === undefined ||
      (isFeatureRevision(revision) && n.revision === revision)
      ? n
      : null;
  }
  function ancestors(id, expected) {
    if (!known(id, expected)) return EMPTY;
    const path = [];
    for (let p = parent.get(id); p !== null; p = parent.get(p)) {
      if (path.length >= P.maxDepth) return EMPTY;
      path.push(p);
    }
    return freeze(path.reverse());
  }
  function transitive(map, id, expected, order) {
    if (!known(id, expected)) return EMPTY;
    try {
      return traverse(map, id, order);
    } catch {
      return EMPTY;
    }
  }
  function inspectNode(id, expected, expectation) {
    try {
      need(current(expected), C.STALE);
      need(known(id, expected), C.NODE);
      const report = validateFeatureRevisionExpectation(
        descriptors.get(id),
        expectation,
      );
      need(
        report.structurallyValid === true &&
          report.errorCount === 0 &&
          report.valid === false &&
          report.complete === false &&
          report.executionAuthorized === false &&
          report.workspaceMutationAuthorized === false &&
          report.runtimeVerified === false &&
          report.technicalAcceptance === "pending",
        C.EXPECTATION,
      );
      return inspection(C.OK, {
        node: nodesById.get(id),
        revisionSnapshotMatched: true,
        displayAncestorIds: ancestors(id, expected),
        presentationOnly: true,
      });
    } catch (error) {
      return inspection(errorCode(error));
    }
  }
  function compareSnapshot(input) {
    try {
      const s = immutableCopy(input, P.maxSnapshotBytes);
      need(
        exact(s, FEATURE_TREE_SNAPSHOT_FIELDS) &&
          s.contractVersion === FEATURE_TREE_CONTRACT_VERSION &&
          gatesMatch(s, GATES),
        C.CONTRACT,
      );
      need(same(s.historySnapshot, snapshot.historySnapshot), C.STALE);
      need(same(s, snapshot), C.CONTENT);
      return inspection(C.OK, { snapshotContentMatched: true });
    } catch (error) {
      return inspection(errorCode(error));
    }
  }
  return freeze({
    snapshot,
    stats: freeze({ ...data.stats, snapshotBytes }),
    blockers: BLOCKERS,
    getNodes: (expected) => (current(expected) ? snapshot.nodes : EMPTY),
    getPresentationOrderIds: (expected) => (current(expected) ? ids : EMPTY),
    getDependencyFirstIds: (expected) =>
      current(expected) ? snapshot.dependencyFirstIds : EMPTY,
    getRootIds: (expected) => (current(expected) ? snapshot.rootIds : EMPTY),
    getDisplayLeafIds: (expected) => (current(expected) ? leafIds : EMPTY),
    getDependencyLeafIds: (expected) =>
      current(expected) ? dependencyLeafIds : EMPTY,
    getNode,
    getParentId: (id, expected) =>
      known(id, expected) ? parent.get(id) : null,
    getChildIds: (id, expected) => lookup(children, id, expected),
    getAncestorIds: ancestors,
    getDescendantIds: (id, expected) => transitive(children, id, expected, ids),
    getPrerequisiteIds: (id, expected) => lookup(forward, id, expected),
    getDependentIds: (id, expected) => lookup(reverse, id, expected),
    getAdditionalPrerequisiteIds: (id, expected) =>
      getNode(id, expected)?.additionalPrerequisiteIds ?? EMPTY,
    getTransitivePrerequisiteIds: (id, expected) =>
      transitive(forward, id, expected, snapshot.dependencyFirstIds),
    getTransitiveDependentIds: (id, expected) =>
      transitive(reverse, id, expected, snapshot.dependencyFirstIds),
    getCategoryGroups: (expected) =>
      current(expected) ? snapshot.categoryGroups : EMPTY,
    getIdsByCategory: (value, expected) => lookup(byCategory, value, expected),
    getIdsByLifecycle: (value, expected) =>
      lookup(byLifecycle, value, expected),
    getIdsBySuppression: (value, expected) =>
      lookup(bySuppression, value, expected),
    getIdsByRegenerationPlan: (value, expected) =>
      lookup(byPlan, value, expected),
    inspectNode,
    compareSnapshot,
    ...GATES,
  });
}
export function createFeatureTree(
  graphSnapshot,
  expectedWorkspace,
  expectedRegistryRevision,
  suppressionSnapshot,
  regenerationSnapshot,
  historySnapshot,
) {
  try {
    need(compatible(), C.CONTRACT);
    const h = validateFeatureHistorySnapshot(
      historySnapshot,
      graphSnapshot,
      suppressionSnapshot,
      regenerationSnapshot,
      expectedWorkspace,
      expectedRegistryRevision,
    );
    need(
      h.acceptedForInspection === true &&
        h.structurallyValid === true &&
        h.manager !== null &&
        gatesMatch(h, FEATURE_HISTORY_GATES),
      C.ANCHOR,
    );
    const data = buildProjection(h.manager);
    const snapshot = freeze({
      contractVersion: FEATURE_TREE_CONTRACT_VERSION,
      historySnapshot: h.manager.snapshot,
      ...data.projection,
      ...GATES,
    });
    const snapshotBytes = size(snapshot);
    budget({ snapshotBytes });
    return result(C.OK, makeTree(snapshot, data, snapshotBytes));
  } catch (error) {
    return result(errorCode(error));
  }
}
// eslint-disable-next-line max-params -- arguments mirror createFeatureTree's public contract.
export function validateFeatureTreeSnapshot(
  input,
  expectedGraphSnapshot,
  expectedSuppressionSnapshot,
  expectedRegenerationSnapshot,
  expectedHistorySnapshot,
  expectedWorkspace,
  expectedRegistryRevision,
) {
  try {
    const s = immutableCopy(input, P.maxSnapshotBytes);
    need(
      exact(s, FEATURE_TREE_SNAPSHOT_FIELDS) &&
        s.contractVersion === FEATURE_TREE_CONTRACT_VERSION &&
        gatesMatch(s, GATES),
      C.CONTRACT,
    );
    need(same(s.historySnapshot, expectedHistorySnapshot), C.STALE);
    const rebuilt = createFeatureTree(
      expectedGraphSnapshot,
      expectedWorkspace,
      expectedRegistryRevision,
      expectedSuppressionSnapshot,
      expectedRegenerationSnapshot,
      expectedHistorySnapshot,
    );
    if (!rebuilt.acceptedForInspection) return rebuilt;
    return same(s, rebuilt.tree.snapshot) ? rebuilt : result(C.CONTENT);
  } catch (error) {
    return result(errorCode(error));
  }
}
export function featureTreeDiagnostics(modules = {}) {
  const upstream = featureHistoryDiagnostics(modules);
  const localCompatibilityVerified =
    compatible() && upstream.structurallyValid === true;
  return freeze({
    code: localCompatibilityVerified ? C.OK : C.CONTRACT,
    structurallyValid: localCompatibilityVerified,
    localCompatibilityVerified,
    policy: FEATURE_TREE_POLICY,
    limits: P,
    blockers: BLOCKERS,
    upstream,
    ...GATES,
  });
}

// eslint-disable-next-line max-lines-per-function -- checks share fixtures and result aggregation.
export function runFeatureTreeSelfChecks() {
  const checks = [],
    w = { workspaceId: "w", workspaceRevision: 2 };
  const dep = (id, revision = 0) =>
    createFeatureDependency(createFeatureReference(id, "feature", revision), w);
  const make = (
    id = "a",
    dependencies = [],
    category = FEATURE_CATEGORY.EXTRUDE,
  ) =>
    createFeatureDescriptor({
      id,
      category,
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
  const supp = (d, to = A.SUPPRESSED) =>
    createFeatureSuppressionDescriptor(
      d,
      createFeatureRevisionExpectation(d),
      to,
    );
  const diamond = () => [
    make("d", [dep("b"), dep("c")]),
    make("c", [dep("a")]),
    make("b", [dep("a")]),
    make(),
  ];
  const snapshotOf = (manager) => manager?.snapshot ?? null;
  function context(
    rows,
    proposals = [],
    requests = [],
    history = [],
    revision = 0,
  ) {
    const r = createFeatureRegistry(rows, w, {}, revision);
    const g = createFeatureDependencyGraph(
      snapshotOf(r.registry),
      w,
      revision,
    ).graph;
    const s = createFeatureSuppressionManager(
      snapshotOf(g),
      w,
      revision,
      proposals,
    ).manager;
    const m = createFeatureRegenerationManager(
      snapshotOf(g),
      w,
      revision,
      snapshotOf(s),
      requests,
    ).manager;
    const h = createFeatureHistoryManager(
      snapshotOf(g),
      w,
      revision,
      snapshotOf(s),
      snapshotOf(m),
      history,
    ).manager;
    return {
      graph: snapshotOf(g),
      suppression: snapshotOf(s),
      regeneration: snapshotOf(m),
      history: snapshotOf(h),
      revision,
    };
  }
  const from = (c) =>
    createFeatureTree(
      c.graph,
      w,
      c.revision,
      c.suppression,
      c.regeneration,
      c.history,
    );
  const create = (
    rows = [make()],
    proposals = [],
    requests = [],
    history = [],
  ) => from(context(rows, proposals, requests, history));
  const view = (rows, proposals, requests, history) =>
    create(rows, proposals, requests, history).tree;
  const ok = (r) =>
    r.acceptedForInspection === true && !r.valid && !r.executionAuthorized;
  const bad = (r) =>
    r.acceptedForInspection === false && r.structurallyValid === false;
  const check = (name, fn) => {
    let passed = false;
    try {
      passed = fn() === true;
    } catch {
      /* fail closed */
    }
    checks.push(freeze({ name, passed }));
  };
  // Reuse immutable fixtures for selector-only checks, not for revalidation tests.
  let cache;
  const dview = () => {
    if (!cache) cache = view(diamond());
    return cache;
  };
  check("compatibility", () => featureTreeDiagnostics().structurallyValid);
  check("empty graph", () => ok(create([])));
  check("empty roots", () => {
    const m = view([]);
    return m.getRootIds(m.snapshot).length === 0;
  });
  check("single root", () => {
    const m = view();
    return same(m.getRootIds(m.snapshot), ["a"]);
  });
  check("single display leaf", () => {
    const m = view();
    return same(m.getDisplayLeafIds(m.snapshot), ["a"]);
  });
  check("diamond unique nodes", () => {
    const m = dview();
    return (
      m.stats.features === 4 &&
      new Set(m.getPresentationOrderIds(m.snapshot)).size === 4
    );
  });
  check("diamond primary parent", () => {
    const m = dview();
    return m.getParentId("d", m.snapshot) === "b";
  });
  check("diamond additional prerequisite", () => {
    const m = dview();
    return same(m.getAdditionalPrerequisiteIds("d", m.snapshot), ["c"]);
  });
  check("full prerequisites preserved", () => {
    const m = dview();
    return same(m.getPrerequisiteIds("d", m.snapshot), ["b", "c"]);
  });
  check("full dependent edges preserved", () => {
    const m = dview();
    return same(m.getDependentIds("c", m.snapshot), ["d"]);
  });
  check("presentation preorder", () => {
    const m = dview();
    return same(m.getPresentationOrderIds(m.snapshot), ["a", "b", "d", "c"]);
  });
  check("separate dependency-first order", () => {
    const m = dview();
    return same(m.getDependencyFirstIds(m.snapshot), ["a", "b", "c", "d"]);
  });
  check("display children", () => {
    const m = dview();
    return same(m.getChildIds("a", m.snapshot), ["b", "c"]);
  });
  check("display ancestors root first", () => {
    const m = dview();
    return same(m.getAncestorIds("d", m.snapshot), ["a", "b"]);
  });
  check("display descendants preorder", () => {
    const m = dview();
    return same(m.getDescendantIds("a", m.snapshot), ["b", "d", "c"]);
  });
  check("display descendants exclude cross-links", () => {
    const m = dview();
    return m.getDescendantIds("c", m.snapshot).length === 0;
  });
  check("full transitive prerequisites", () => {
    const m = dview();
    return same(m.getTransitivePrerequisiteIds("d", m.snapshot), [
      "a",
      "b",
      "c",
    ]);
  });
  check("full transitive dependents", () => {
    const m = dview();
    return same(m.getTransitiveDependentIds("a", m.snapshot), ["b", "c", "d"]);
  });
  check("display leaf differs from dependency leaf", () => {
    const m = dview();
    return (
      same(m.getDisplayLeafIds(m.snapshot), ["d", "c"]) &&
      same(m.getDependencyLeafIds(m.snapshot), ["d"])
    );
  });
  check("edge accounting", () => {
    const m = dview();
    return (
      m.stats.edges === 4 &&
      m.stats.displayEdges === 3 &&
      m.stats.crossLinks === 1
    );
  });
  check("depth accounting", () => {
    const m = dview();
    return m.stats.maxDisplayDepth === 2 && m.stats.maxDependencyDepth === 2;
  });
  check("display depth can be shorter", () => {
    const m = view([
      make("a"),
      make("b", [dep("a")]),
      make("c", [dep("a"), dep("b")]),
    ]);
    const n = m.getNode("c", m.snapshot);
    return n.displayDepth === 1 && n.dependencyDepth === 2;
  });
  check("multiple roots sorted", () => {
    const m = view([make("z"), make("a")]);
    return same(m.getRootIds(m.snapshot), ["a", "z"]);
  });
  check("deterministic input ordering", () =>
    same(view(diamond()).snapshot, view([...diamond()].reverse()).snapshot),
  );
  check("category grouping", () => {
    const m = view([make("b", [], FEATURE_CATEGORY.PRIMITIVE), make("a")]);
    return (
      same(
        m.getCategoryGroups(m.snapshot).map((x) => x.category),
        ["extrude", "primitive"],
      ) && same(m.getIdsByCategory("primitive", m.snapshot), ["b"])
    );
  });
  check("unknown category", () => {
    const m = dview();
    return m.getIdsByCategory("unknown", m.snapshot).length === 0;
  });
  check("lifecycle grouping", () => {
    const a = { ...make(), lifecycleStatus: S.DECLARED },
      m = view([a]);
    return same(m.getIdsByLifecycle(S.DECLARED, m.snapshot), ["a"]);
  });
  check("suppression grouping", () => {
    const a = { ...make(), suppressionStatus: A.SUPPRESSED },
      m = view([a]);
    return same(m.getIdsBySuppression(A.SUPPRESSED, m.snapshot), ["a"]);
  });
  check("suppression intent not applied", () => {
    const a = make(),
      m = view([a], [supp(a)]),
      n = m.getNode("a", m.snapshot);
    return (
      n.suppressionStatus === A.ACTIVE &&
      n.pendingSuppressionTarget === A.SUPPRESSED
    );
  });
  check("restoration intent not applied", () => {
    const a = { ...make(), suppressionStatus: A.SUPPRESSED },
      m = view([a], [supp(a, A.ACTIVE)]),
      n = m.getNode("a", m.snapshot);
    return (
      n.suppressionStatus === A.SUPPRESSED &&
      n.pendingSuppressionTarget === A.ACTIVE
    );
  });
  check("planned status distinct from actual status", () => {
    const a = make(),
      m = view([a], [], [req(a)]),
      n = m.getNode("a", m.snapshot);
    return (
      n.regenerationStatus === R.UNPLANNED &&
      n.plannedRegenerationStatus === R.PLANNED &&
      !n.regenerationReady
    );
  });
  check("blocked plan grouping", () => {
    const a = { ...make(), suppressionStatus: A.SUPPRESSED },
      m = view([a], [], [req(a)]);
    return same(m.getIdsByRegenerationPlan(R.BLOCKED, m.snapshot), ["a"]);
  });
  check("history evidence and coverage", () => {
    const a = make(),
      b = { ...a, revision: 1 },
      e = createFeatureHistoryEntry({
        kind: FEATURE_HISTORY_KIND.REVISION,
        current: a,
        candidate: b,
        expectation: createFeatureRevisionExpectation(a),
        proposal: null,
      }),
      m = view([b], [], [], [e]),
      n = m.getNode("a", m.snapshot);
    return (
      n.historyEvidenceCount === 1 &&
      n.historyRevisionCoverage.endsAtCapturedDescriptor &&
      !n.historicalProvenanceVerified
    );
  });
  check("no history claim for empty evidence", () => {
    const m = dview(),
      n = m.getNode("a", m.snapshot);
    return n.historyEvidenceCount === 0 && n.historyRevisionCoverage === null;
  });
  check("node revision lookup", () => {
    const m = dview();
    return (
      m.getNode("a", m.snapshot, 0) !== null &&
      m.getNode("a", m.snapshot, 1) === null
    );
  });
  check("unknown feature", () => {
    const m = dview();
    return (
      m.getNode("missing", m.snapshot) === null &&
      m.getChildIds("missing", m.snapshot).length === 0
    );
  });
  check("missing selector guard", () => dview().getNodes().length === 0);
  check("copied selector guard", () => {
    const m = dview();
    return m.getNode("a", { ...m.snapshot }) === null;
  });
  check("foreign selector guard", () => {
    const m = dview();
    return m.getAncestorIds("d", view(diamond()).snapshot).length === 0;
  });
  check("revision expectation inspection", () => {
    const m = dview();
    return ok(m.inspectNode("a", m.snapshot, req(make()).expectation));
  });
  check("stale feature expectation", () => {
    const m = dview(),
      e = req(make()).expectation;
    return (
      m.inspectNode("a", m.snapshot, { ...e, expectedFeatureRevision: 1 })
        .code === C.EXPECTATION
    );
  });
  check("foreign ownership expectation", () => {
    const m = dview(),
      e = req(make()).expectation;
    return (
      m.inspectNode("a", m.snapshot, { ...e, workspaceId: "other" }).code ===
      C.EXPECTATION
    );
  });
  check("stale workspace expectation", () => {
    const m = dview(),
      e = req(make()).expectation;
    return (
      m.inspectNode("a", m.snapshot, { ...e, expectedWorkspaceRevision: 3 })
        .code === C.EXPECTATION
    );
  });
  check("snapshot equivalence", () => {
    const m = dview();
    return ok(
      m.compareSnapshot(
        JSON.parse(canonicalSerialize(m.snapshot, P.maxSnapshotBytes)),
      ),
    );
  });
  check("snapshot revalidation", () => {
    const c = context(diamond()),
      m = from(c).tree;
    return ok(
      validateFeatureTreeSnapshot(
        m.snapshot,
        c.graph,
        c.suppression,
        c.regeneration,
        c.history,
        w,
        0,
      ),
    );
  });
  check("snapshot stale registry revision", () => {
    const c = context([make()]),
      m = from(c).tree;
    return bad(
      validateFeatureTreeSnapshot(
        m.snapshot,
        c.graph,
        c.suppression,
        c.regeneration,
        c.history,
        w,
        1,
      ),
    );
  });
  check("snapshot stale workspace", () => {
    const c = context([make()]),
      m = from(c).tree;
    return bad(
      validateFeatureTreeSnapshot(
        m.snapshot,
        c.graph,
        c.suppression,
        c.regeneration,
        c.history,
        { ...w, workspaceRevision: 3 },
        0,
      ),
    );
  });
  check("snapshot changed anchor", () => {
    const a = make(),
      c = context([a]),
      d = context([a], [supp(a)]),
      m = from(c).tree;
    return (
      validateFeatureTreeSnapshot(
        m.snapshot,
        d.graph,
        d.suppression,
        d.regeneration,
        d.history,
        w,
        0,
      ).code === C.STALE
    );
  });
  check("snapshot tampered display parent", () => {
    const m = dview(),
      nodes = m.snapshot.nodes.map((n) =>
        n.featureId === "d" ? { ...n, displayParentId: "c" } : n,
      );
    return m.compareSnapshot({ ...m.snapshot, nodes }).code === C.CONTENT;
  });
  check("snapshot tampered order rejected on rebuild", () => {
    const c = context(diamond()),
      m = from(c).tree;
    return bad(
      validateFeatureTreeSnapshot(
        { ...m.snapshot, nodes: [...m.snapshot.nodes].reverse() },
        c.graph,
        c.suppression,
        c.regeneration,
        c.history,
        w,
        0,
      ),
    );
  });
  check("snapshot tampered categories", () => {
    const m = dview();
    return bad(m.compareSnapshot({ ...m.snapshot, categoryGroups: [] }));
  });
  check("snapshot forged mutation flag", () => {
    const m = dview();
    return bad(
      m.compareSnapshot({ ...m.snapshot, treeMutationExecuted: true }),
    );
  });
  check("missing history anchor", () => {
    const c = context([make()]);
    return (
      createFeatureTree(c.graph, w, 0, c.suppression, c.regeneration, null)
        .code === C.ANCHOR
    );
  });
  check("duplicate feature rejected upstream", () =>
    bad(create([make(), make()])),
  );
  check("cycle rejected upstream", () =>
    bad(create([make("a", [dep("b")]), make("b", [dep("a")])])),
  );
  check("missing prerequisite rejected upstream", () =>
    bad(create([make("a", [dep("missing")])])),
  );
  check("stale dependency revision rejected upstream", () =>
    bad(create([make(), make("b", [dep("a", 1)])])),
  );
  check("foreign feature ownership rejected upstream", () =>
    bad(create([{ ...make(), owner: { ...w, workspaceId: "other" } }])),
  );
  check("oversized snapshot rejected", () => {
    const m = dview();
    return bad(
      m.compareSnapshot({
        ...m.snapshot,
        extra: "x".repeat(P.maxSnapshotBytes + 1),
      }),
    );
  });
  check("depth budget rejected upstream", () => {
    const rows = Array.from({ length: P.maxDepth + 2 }, (_, i) =>
      make(`f${i}`, i ? [dep(`f${i - 1}`)] : []),
    );
    return bad(create(rows));
  });
  check("accessor rejected", () => {
    const m = dview();
    let called = false;
    const s = {
      ...m.snapshot,
      get nodes() {
        called = true;
        return [];
      },
    };
    return bad(m.compareSnapshot(s)) && !called;
  });
  check("immutable display projection", () => {
    const m = dview(),
      n = m.getNode("d", m.snapshot);
    return (
      Object.isFrozen(m) &&
      Object.isFrozen(m.snapshot) &&
      Object.isFrozen(n) &&
      Object.isFrozen(n.prerequisiteIds)
    );
  });
  check("snapshot byte accounting", () => {
    const m = dview();
    return m.stats.snapshotBytes === size(m.snapshot);
  });
  check("source descriptor unchanged", () => {
    const a = make(),
      m = view([a]);
    return same(
      m.snapshot.historySnapshot.regenerationSnapshot.suppressionSnapshot
        .graphSnapshot.registrySnapshot.features[0],
      a,
    );
  });
  check("no mutation API", () => {
    const m = dview();
    return [
      "create",
      "insert",
      "remove",
      "reorder",
      "move",
      "suppress",
      "restore",
      "regenerate",
      "record",
      "commit",
      "persist",
    ].every((k) => !own(m, k));
  });
  check("preserved restrictions and gates", () => {
    const r = featureTreeDiagnostics();
    return (
      r.structurallyValid &&
      r.phase3DeferredSteps === 5 &&
      r.technicalAcceptance === "pending" &&
      !r.executionAuthorized &&
      !r.treeMutationExecuted &&
      !r.treePresentationRuntimeVerified &&
      Object.values(FEATURE_TREE_RESTRICTIONS).every((v) => v === false)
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

// JewelCAD Studio 6.3.12 — detached feature presentation, never authoring.
// Consume only a rebuilt tree snapshot. No UI, store or executable CAD adapters.
import {
  FEATURE_COORDINATES,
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
  createFeatureDescriptor,
  createFeatureReference,
  createFeatureDependency,
  createFeatureSuppressionDescriptor,
} from "./featureTypes.js";
import { createFeatureRevisionExpectation } from "./featureUtils.js";
import { createFeatureRegistry } from "./featureRegistry.js";
import { createFeatureDependencyGraph } from "./featureDependencyGraph.js";
import { createFeatureSuppressionManager } from "./featureSuppression.js";
import { createFeatureRegenerationManager } from "./featureRegeneration.js";
import {
  FEATURE_HISTORY_KIND,
  createFeatureHistoryEntry,
  createFeatureHistoryManager,
} from "./featureHistory.js";
import {
  FEATURE_TREE_CONTRACT_VERSION,
  FEATURE_TREE_MODE,
  FEATURE_TREE_POLICY,
  FEATURE_TREE_LIMITS,
  FEATURE_TREE_GATES,
  FEATURE_TREE_BLOCKERS,
  FEATURE_TREE_RESTRICTIONS,
  FEATURE_TREE_CODE,
  createFeatureTree,
  validateFeatureTreeSnapshot,
  featureTreeDiagnostics,
} from "./featureTree.js";
import {
  canonicalSerialize,
  immutableCopy,
} from "../geometry/geometryUtils.js";

const freeze = Object.freeze,
  own = Object.hasOwn,
  EMPTY = freeze([]);
const L = FEATURE_RESOURCE_LIMITS;
const A = FEATURE_SUPPRESSION_STATUS,
  R = FEATURE_REGENERATION_STATUS;
export const FEATURE_PRESENTATION_VERSION = "1.0.0";
export const FEATURE_PRESENTATION_CONTRACT_VERSION = 1;
export const FEATURE_PRESENTATION_PHASE = "6.3.12";
export const FEATURE_PRESENTATION_MODE = "contract-only";
export const FEATURE_PRESENTATION_INTENT = freeze({
  NONE: "none",
  SUPPRESSION: "suppression-proposal",
  RESTORATION: "restoration-proposal",
});
const I = FEATURE_PRESENTATION_INTENT;
export const FEATURE_PRESENTATION_POLICY = freeze({
  presentationOnly: true,
  order: FEATURE_TREE_POLICY.displayOrder,
  preserveDependencyFirstOrder: true,
  preserveDeclaredStatus: true,
  renderLabelsAsPlainText: true,
  displayGroupsIncludeEmptyValues: true,
  allowMutation: false,
  allowExecution: false,
});
export const FEATURE_PRESENTATION_COORDINATES = FEATURE_COORDINATES;
export const FEATURE_PRESENTATION_GATES = freeze({
  ...FEATURE_TREE_GATES,
  presentationIntegrationVerified: false,
  authoritativePresentationRevisionVerified: false,
  presentationRuntimeVerified: false,
  presentationMutationExecuted: false,
});
export const FEATURE_PRESENTATION_RESTRICTIONS = FEATURE_TREE_RESTRICTIONS;
export const FEATURE_PRESENTATION_BLOCKERS = freeze([
  ...FEATURE_TREE_BLOCKERS,
  "FEATURE_PRESENTATION_LIVE_INTEGRATION_UNVERIFIED",
  "FEATURE_PRESENTATION_AUTHORITATIVE_REVISION_UNVERIFIED",
]);
export const FEATURE_PRESENTATION_LIMITS = freeze({
  maxRows: Math.min(L.features, FEATURE_TREE_LIMITS.maxNodes),
  maxEdges: FEATURE_TREE_LIMITS.maxEdges,
  maxDepth: FEATURE_TREE_LIMITS.maxDepth,
  maxHistoryEntries: L.historyEntries,
  maxSnapshotBytes: L.snapshotBytes,
  maxReportBytes: L.snapshotBytes,
});
export const FEATURE_PRESENTATION_GROUP = freeze({
  CATEGORY: "category",
  LIFECYCLE: "lifecycleStatus",
  SUPPRESSION: "suppressionStatus",
  REGENERATION: "regenerationStatus",
  INTENT: "pendingIntent",
  PLAN: "plannedRegenerationStatus",
});
const G = FEATURE_PRESENTATION_GROUP;
const groupValues = freeze({
  [G.CATEGORY]: freeze(Object.values(FEATURE_CATEGORY).sort()),
  [G.LIFECYCLE]: freeze(Object.values(FEATURE_LIFECYCLE_STATUS)),
  [G.SUPPRESSION]: freeze(Object.values(A)),
  [G.REGENERATION]: freeze(Object.values(R)),
  [G.INTENT]: freeze(Object.values(I)),
  [G.PLAN]: freeze([null, R.PLANNED, R.BLOCKED]),
});
export const FEATURE_PRESENTATION_CODE = freeze({
  OK: "FEATURE_PRESENTATION_INSPECTION_OK",
  CONTRACT: "FEATURE_PRESENTATION_CONTRACT_MISMATCH",
  INPUT: "FEATURE_PRESENTATION_INVALID_INPUT",
  TREE: "FEATURE_PRESENTATION_TREE_REJECTED",
  STALE: "FEATURE_PRESENTATION_STALE_SNAPSHOT",
  CONTENT: "FEATURE_PRESENTATION_CONTENT_MISMATCH",
  ROW: "FEATURE_PRESENTATION_ROW_REJECTED",
  BUDGET: "FEATURE_PRESENTATION_RESOURCE_LIMIT",
  EXPECTATION: "FEATURE_PRESENTATION_REVISION_EXPECTATION_REJECTED",
});
const C = FEATURE_PRESENTATION_CODE,
  P = FEATURE_PRESENTATION_LIMITS;
const GATES = FEATURE_PRESENTATION_GATES,
  BLOCKERS = FEATURE_PRESENTATION_BLOCKERS;
export const FEATURE_PRESENTATION_SNAPSHOT_FIELDS = freeze([
  "contractVersion",
  "treeSnapshot",
  "workspace",
  "registryRevision",
  "rows",
  "groups",
  "summary",
  ...Object.keys(GATES),
]);
class Fault extends Error {
  constructor(code, upstreamCode = null) {
    super(code);
    this.code = code;
    this.upstreamCode = upstreamCode;
  }
}
function need(ok, code, upstreamCode = null) {
  if (!ok) throw new Fault(code, upstreamCode);
}
function encoded(value) {
  return canonicalSerialize(value, P.maxSnapshotBytes);
}
function same(a, b) {
  try {
    return encoded(a) === encoded(b);
  } catch {
    return false;
  }
}
function copy(value) {
  try {
    return immutableCopy(value, P.maxSnapshotBytes);
  } catch (e) {
    const limit = [
      "BYTE_LIMIT",
      "STRING_LIMIT",
      "PAYLOAD_LIMIT",
      "COLLECTION_LIMIT",
    ].includes(e?.message);
    throw new Fault(limit ? C.BUDGET : C.INPUT);
  }
}
function size(value) {
  try {
    return new TextEncoder().encode(encoded(value)).length;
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
    FEATURE_TREE_CONTRACT_VERSION === 1 &&
    FEATURE_TREE_MODE === "contract-only" &&
    FEATURE_TREE_POLICY.presentationOnly === true &&
    FEATURE_TREE_POLICY.allowMutation === false &&
    same(FEATURE_COORDINATES, {
      handedness: "right",
      upAxis: "Y",
      lengthUnit: "mm",
      angleUnit: "rad",
    }) &&
    gatesMatch(GATES, FEATURE_TREE_GATES) &&
    GATES.phase3DeferredSteps === 5 &&
    GATES.technicalAcceptance === "pending" &&
    GATES.executionAuthorized === false &&
    GATES.workspaceMutationAuthorized === false &&
    GATES.runtimeVerified === false &&
    Object.values(FEATURE_PRESENTATION_RESTRICTIONS).every((v) => v === false)
  );
}
function budget(usage) {
  need(validateFeatureResourceBudget(usage).valid === true, C.BUDGET);
}
function normalizeUpstreamCode(value) {
  return Object.values(FEATURE_TREE_CODE).includes(value) ? value : null;
}
function result(code, presentation = null, upstream = null) {
  return freeze({
    code,
    upstreamCode: upstream,
    presentation,
    acceptedForInspection: presentation !== null,
    structurallyValid: presentation !== null,
    valid: false,
    complete: false,
    blockers: BLOCKERS,
    ...GATES,
  });
}
function reject(e) {
  return result(
    e instanceof Fault ? e.code : C.INPUT,
    null,
    e instanceof Fault ? e.upstreamCode : null,
  );
}
function report(code, details = {}, upstream = null) {
  const r = freeze({
    code,
    upstreamCode: upstream,
    ...details,
    acceptedForInspection: code === C.OK,
    structurallyValid: code === C.OK,
    valid: false,
    complete: false,
    authenticated: false,
    committed: false,
    blockers: BLOCKERS,
    ...GATES,
  });
  try {
    need(size(r) <= P.maxReportBytes, C.BUDGET);
    return r;
  } catch {
    return freeze({
      code: C.BUDGET,
      upstreamCode: null,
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

function intentForTarget(target, suppressionStatus) {
  if (target === null) return I.NONE;
  if (target === A.SUPPRESSED && suppressionStatus === A.ACTIVE) {
    return I.SUPPRESSION;
  }
  return I.RESTORATION;
}
function projectRow(node, index, dependencyFirstIndex, workspace) {
  need(
    node &&
      isFeatureIdentifier(node.featureId) &&
      isFeatureRevision(node.revision) &&
      same(node.owner, workspace) &&
      dependencyFirstIndex !== undefined,
    C.ROW,
  );
  need(
    node.displayDepth <= P.maxDepth && node.dependencyDepth <= P.maxDepth,
    C.BUDGET,
  );
  const target = node.pendingSuppressionTarget;
  need(
    target === null ||
      (target === A.SUPPRESSED && node.suppressionStatus === A.ACTIVE) ||
      (target === A.ACTIVE && node.suppressionStatus === A.SUPPRESSED),
    C.ROW,
  );
  const pendingIntent = intentForTarget(target, node.suppressionStatus);
  const plan = node.plannedRegenerationStatus;
  need(plan === null || plan === R.PLANNED || plan === R.BLOCKED, C.ROW);
  need(
    node.regenerationReady === false &&
      node.historicalProvenanceVerified === false &&
      Number.isSafeInteger(node.historyEvidenceCount) &&
      node.historyEvidenceCount >= 0,
    C.ROW,
  );
  return freeze({
    ...node,
    presentationIndex: index,
    dependencyFirstIndex,
    pendingIntent,
    dependencySummary: freeze({
      directPrerequisites: node.prerequisiteIds.length,
      directDependents: node.dependentIds.length,
      additionalPrerequisites: node.additionalPrerequisiteIds.length,
      displayChildren: node.displayChildIds.length,
    }),
    hasHistoryEvidence: node.historyEvidenceCount > 0,
    materialized: false,
    executionAuthorized: false,
  });
}
function project(tree) {
  const ts = tree.snapshot;
  const registry =
    ts.historySnapshot.regenerationSnapshot.suppressionSnapshot.graphSnapshot
      .registrySnapshot;
  const workspace = registry.workspace;
  const ids = tree.getPresentationOrderIds(ts),
    dependencyOrder = tree.getDependencyFirstIds(ts);
  const positions = new Map(dependencyOrder.map((id, index) => [id, index]));
  need(ids.length <= P.maxRows && tree.stats.edges <= P.maxEdges, C.BUDGET);
  need(
    ids.length === positions.size && new Set(ids).size === ids.length,
    C.ROW,
  );
  const rows = [];
  const grouped = new Map(
    Object.entries(groupValues).map(([key, values]) => [
      key,
      new Map(values.map((value) => [value, []])),
    ]),
  );
  let edges = 0,
    historyEntries = 0,
    withHistory = 0,
    suppressions = 0,
    restorations = 0,
    planned = 0,
    blocked = 0;
  for (const [index, id] of ids.entries()) {
    const n = tree.getNode(id, ts);
    need(isFeatureIdentifier(id) && n?.featureId === id, C.ROW);
    const row = projectRow(n, index, positions.get(id), workspace);
    const plan = n.plannedRegenerationStatus;
    edges += n.prerequisiteIds.length;
    historyEntries += n.historyEvidenceCount;
    need(
      edges <= P.maxEdges && historyEntries <= P.maxHistoryEntries,
      C.BUDGET,
    );
    withHistory += Number(n.historyEvidenceCount > 0);
    suppressions += Number(row.pendingIntent === I.SUPPRESSION);
    restorations += Number(row.pendingIntent === I.RESTORATION);
    planned += Number(plan === R.PLANNED);
    blocked += Number(plan === R.BLOCKED);
    for (const [key, group] of grouped) {
      need(group.has(row[key]), C.ROW);
      group.get(row[key]).push(id);
    }
    rows.push(row);
  }
  need(
    edges === tree.stats.edges &&
      historyEntries === ts.historySnapshot.entries.length,
    C.ROW,
  );
  const groups = freeze(
    [...grouped].map(([key, members]) =>
      freeze({
        key,
        values: freeze(
          [...members].map(([value, featureIds]) =>
            freeze({
              value,
              count: featureIds.length,
              featureIds: freeze(featureIds),
            }),
          ),
        ),
      }),
    ),
  );
  const summary = freeze({
    features: rows.length,
    roots: tree.stats.roots,
    dependencyEdges: edges,
    displayEdges: tree.stats.displayEdges,
    additionalDependencyLinks: tree.stats.crossLinks,
    maxDisplayDepth: tree.stats.maxDisplayDepth,
    maxDependencyDepth: tree.stats.maxDependencyDepth,
    pendingSuppressions: suppressions,
    pendingRestorations: restorations,
    plannedRegenerations: planned,
    blockedRegenerations: blocked,
    historyEvidenceEntries: historyEntries,
    featuresWithHistoryEvidence: withHistory,
    regenerationReady: false,
    historicalProvenanceVerified: false,
  });
  budget({
    features: rows.length,
    dependencies: edges,
    dependencyEdges: edges,
    dependencyDepth: summary.maxDependencyDepth,
    historyEntries,
  });
  return {
    workspace,
    registryRevision: registry.registryRevision,
    rows: freeze(rows),
    groups,
    summary,
  };
}

function makePresentation(snapshot, tree, snapshotBytes) {
  const rows = new Map(snapshot.rows.map((row) => [row.featureId, row]));
  const groups = new Map(
    snapshot.groups.map((g) => [
      g.key,
      new Map(g.values.map((v) => [v.value, v])),
    ]),
  );
  const current = (expected) => expected === snapshot;
  const ids = freeze(snapshot.rows.map((row) => row.featureId));
  const dependencyFirstIds = freeze(
    [...snapshot.rows]
      .sort((a, b) => a.dependencyFirstIndex - b.dependencyFirstIndex)
      .map((r) => r.featureId),
  );
  function getRow(id, expected, revision) {
    if (!current(expected) || !isFeatureIdentifier(id)) return null;
    const row = rows.get(id) ?? null;
    return row &&
      (revision === undefined ||
        (isFeatureRevision(revision) && row.revision === revision))
      ? row
      : null;
  }
  function getGroup(key, value, expected) {
    return current(expected) ? (groups.get(key)?.get(value) ?? null) : null;
  }
  function inspectRow(id, expected, expectation) {
    if (!current(expected)) return report(C.STALE);
    const row = getRow(id, expected);
    if (!row) return report(C.ROW);
    const r = tree.inspectNode(id, tree.snapshot, expectation);
    if (
      r.acceptedForInspection !== true ||
      r.structurallyValid !== true ||
      !gatesMatch(r, FEATURE_TREE_GATES)
    )
      return report(C.EXPECTATION, {}, normalizeUpstreamCode(r.code));
    return report(C.OK, {
      row,
      presentationOnly: true,
      revisionSnapshotMatched: true,
    });
  }
  function compareSnapshot(input) {
    try {
      const s = copy(input);
      need(
        exact(s, FEATURE_PRESENTATION_SNAPSHOT_FIELDS) &&
          s.contractVersion === FEATURE_PRESENTATION_CONTRACT_VERSION &&
          gatesMatch(s, GATES),
        C.CONTRACT,
      );
      need(same(s.treeSnapshot, snapshot.treeSnapshot), C.STALE);
      need(same(s, snapshot), C.CONTENT);
      return report(C.OK, { snapshotContentMatched: true });
    } catch (e) {
      return report(e instanceof Fault ? e.code : C.INPUT);
    }
  }
  return freeze({
    snapshot,
    stats: freeze({ snapshotBytes, ...snapshot.summary }),
    blockers: BLOCKERS,
    getRows: (expected) => (current(expected) ? snapshot.rows : EMPTY),
    getPresentationOrderIds: (expected) => (current(expected) ? ids : EMPTY),
    getDependencyFirstIds: (expected) =>
      current(expected) ? dependencyFirstIds : EMPTY,
    getRow,
    getGroup,
    getGroups: (expected) => (current(expected) ? snapshot.groups : EMPTY),
    getIdsByGroup: (key, value, expected) =>
      getGroup(key, value, expected)?.featureIds ?? EMPTY,
    getSummary: (expected) => (current(expected) ? snapshot.summary : null),
    inspectRow,
    compareSnapshot,
    ...GATES,
  });
}

// eslint-disable-next-line max-params -- mirrors validateFeatureTreeSnapshot's public contract.
export function createFeaturePresentation(
  treeSnapshot,
  graphSnapshot,
  suppressionSnapshot,
  regenerationSnapshot,
  historySnapshot,
  expectedWorkspace,
  expectedRegistryRevision,
) {
  try {
    need(compatible(), C.CONTRACT);
    const rebuilt = validateFeatureTreeSnapshot(
      treeSnapshot,
      graphSnapshot,
      suppressionSnapshot,
      regenerationSnapshot,
      historySnapshot,
      expectedWorkspace,
      expectedRegistryRevision,
    );
    need(
      rebuilt.acceptedForInspection === true &&
        rebuilt.structurallyValid === true &&
        rebuilt.tree !== null &&
        gatesMatch(rebuilt, FEATURE_TREE_GATES),
      C.TREE,
      normalizeUpstreamCode(rebuilt.code),
    );
    const tree = rebuilt.tree,
      projection = project(tree);
    need(
      same(projection.workspace, expectedWorkspace) &&
        projection.registryRevision === expectedRegistryRevision,
      C.STALE,
    );
    const snapshot = copy({
      contractVersion: FEATURE_PRESENTATION_CONTRACT_VERSION,
      treeSnapshot: tree.snapshot,
      ...projection,
      ...GATES,
    });
    const snapshotBytes = size(snapshot);
    budget({ snapshotBytes });
    return result(C.OK, makePresentation(snapshot, tree, snapshotBytes));
  } catch (e) {
    return reject(e);
  }
}
// eslint-disable-next-line max-params -- mirrors createFeaturePresentation's public contract.
export function validateFeaturePresentationSnapshot(
  input,
  expectedTreeSnapshot,
  graphSnapshot,
  suppressionSnapshot,
  regenerationSnapshot,
  historySnapshot,
  workspace,
  registryRevision,
) {
  try {
    const s = copy(input);
    need(
      exact(s, FEATURE_PRESENTATION_SNAPSHOT_FIELDS) &&
        s.contractVersion === FEATURE_PRESENTATION_CONTRACT_VERSION &&
        gatesMatch(s, GATES),
      C.CONTRACT,
    );
    need(same(s.treeSnapshot, expectedTreeSnapshot), C.STALE);
    const r = createFeaturePresentation(
      expectedTreeSnapshot,
      graphSnapshot,
      suppressionSnapshot,
      regenerationSnapshot,
      historySnapshot,
      workspace,
      registryRevision,
    );
    if (!r.acceptedForInspection) return r;
    need(same(s, r.presentation.snapshot), C.CONTENT);
    return r;
  } catch (e) {
    return reject(e);
  }
}
export function featurePresentationDiagnostics(modules = {}) {
  const upstream = featureTreeDiagnostics(modules);
  const structurallyValid = compatible() && upstream.structurallyValid === true;
  return freeze({
    code: structurallyValid ? C.OK : C.CONTRACT,
    structurallyValid,
    localCompatibilityVerified: structurallyValid,
    policy: FEATURE_PRESENTATION_POLICY,
    coordinates: FEATURE_COORDINATES,
    limits: P,
    blockers: BLOCKERS,
    upstream,
    ...GATES,
  });
}

// eslint-disable-next-line max-lines-per-function -- checks share fixtures and result aggregation.
export function runFeaturePresentationSelfChecks() {
  const checks = [],
    w = { workspaceId: "w", workspaceRevision: 2 };
  const make = (id = "a", deps = [], category = FEATURE_CATEGORY.EXTRUDE) =>
    createFeatureDescriptor({
      id,
      category,
      label: id,
      owner: w,
      parameters: [],
      dependencies: deps,
      references: [],
      metadata: { description: "" },
    });
  const dep = (id) =>
    createFeatureDependency(createFeatureReference(id, "feature", 0), w);
  const expect = (d) => createFeatureRevisionExpectation(d);
  const proposal = (d, to = A.SUPPRESSED) =>
    createFeatureSuppressionDescriptor(d, expect(d), to);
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
    entries = [],
    revision = 0,
  ) {
    const r = createFeatureRegistry(rows, w, {}, revision).registry;
    const g = createFeatureDependencyGraph(
      snapshotOf(r),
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
      entries,
    ).manager;
    const t = createFeatureTree(
      snapshotOf(g),
      w,
      revision,
      snapshotOf(s),
      snapshotOf(m),
      snapshotOf(h),
    ).tree;
    return [
      snapshotOf(t),
      snapshotOf(g),
      snapshotOf(s),
      snapshotOf(m),
      snapshotOf(h),
      w,
      revision,
    ];
  }
  const build = (...args) => createFeaturePresentation(...context(...args));
  const view = (...args) => build(...args).presentation;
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
  let cache;
  const dview = () => {
    if (!cache) cache = view(diamond());
    return cache;
  };
  check(
    "diagnostics",
    () => featurePresentationDiagnostics().structurallyValid,
  );
  check("empty presentation", () => {
    const m = view([]);
    return m.stats.features === 0 && m.getRows(m.snapshot).length === 0;
  });
  check("empty category group", () => {
    const m = view([]);
    return (
      m.getGroup(G.CATEGORY, FEATURE_CATEGORY.EXTRUDE, m.snapshot).count === 0
    );
  });
  check("unique nodes", () => dview().stats.features === 4);
  check("presentation order", () => {
    const m = dview();
    return same(m.getPresentationOrderIds(m.snapshot), ["a", "b", "d", "c"]);
  });
  check("dependency order", () => {
    const m = dview();
    return same(m.getDependencyFirstIds(m.snapshot), ["a", "b", "c", "d"]);
  });
  check("dependency summary", () => {
    const m = dview(),
      r = m.getRow("d", m.snapshot);
    return (
      r.dependencySummary.directPrerequisites === 2 &&
      r.dependencySummary.additionalPrerequisites === 1
    );
  });
  check("preserve all prerequisites", () => {
    const m = dview();
    return same(m.getRow("d", m.snapshot).prerequisiteIds, ["b", "c"]);
  });
  check("summary edges", () => {
    const m = dview();
    return (
      m.stats.dependencyEdges === 4 &&
      m.stats.displayEdges === 3 &&
      m.stats.additionalDependencyLinks === 1
    );
  });
  check("deterministic input", () =>
    same(dview().snapshot, view(diamond().reverse()).snapshot),
  );
  check("category selector", () => {
    const m = view([make(), make("b", [], FEATURE_CATEGORY.PRIMITIVE)]);
    return same(
      m.getIdsByGroup(G.CATEGORY, FEATURE_CATEGORY.PRIMITIVE, m.snapshot),
      ["b"],
    );
  });
  check("lifecycle selector", () => {
    const m = dview();
    return (
      m.getGroup(G.LIFECYCLE, FEATURE_LIFECYCLE_STATUS.DRAFT, m.snapshot)
        .count === 4
    );
  });
  check("suppression proposal distinct", () => {
    const a = make(),
      m = view([a], [proposal(a)]),
      r = m.getRow("a", m.snapshot);
    return (
      r.pendingIntent === I.SUPPRESSION &&
      r.suppressionStatus === A.ACTIVE &&
      m.stats.pendingSuppressions === 1
    );
  });
  check("restoration proposal distinct", () => {
    const a = { ...make(), suppressionStatus: A.SUPPRESSED },
      m = view([a], [proposal(a, A.ACTIVE)]),
      r = m.getRow("a", m.snapshot);
    return (
      r.pendingIntent === I.RESTORATION &&
      r.suppressionStatus === A.SUPPRESSED &&
      m.stats.pendingRestorations === 1
    );
  });
  check("regeneration plan distinct", () => {
    const a = make(),
      m = view([a], [], [{ featureId: a.id, expectation: expect(a) }]),
      r = m.getRow("a", m.snapshot);
    return (
      r.plannedRegenerationStatus === R.PLANNED &&
      r.regenerationStatus === R.UNPLANNED &&
      !r.regenerationReady
    );
  });
  check("blocked plan group", () => {
    const a = { ...make(), suppressionStatus: A.SUPPRESSED },
      m = view([a], [], [{ featureId: a.id, expectation: expect(a) }]);
    return (
      m.getGroup(G.PLAN, R.BLOCKED, m.snapshot).count === 1 &&
      m.stats.blockedRegenerations === 1
    );
  });
  check("no plan group", () => {
    const m = dview();
    return m.getGroup(G.PLAN, null, m.snapshot).count === 4;
  });
  check("history summary", () => {
    const a = make(),
      b = { ...a, revision: 1 },
      e = createFeatureHistoryEntry({
        kind: FEATURE_HISTORY_KIND.REVISION,
        current: a,
        candidate: b,
        expectation: expect(a),
        proposal: null,
      }),
      m = view([b], [], [], [e]),
      r = m.getRow("a", m.snapshot);
    return (
      r.hasHistoryEvidence &&
      r.historyRevisionCoverage.endsAtCapturedDescriptor &&
      m.stats.historyEvidenceEntries === 1 &&
      m.stats.featuresWithHistoryEvidence === 1 &&
      !r.historicalProvenanceVerified
    );
  });
  check("unknown row and group", () => {
    const m = dview();
    return (
      m.getRow("missing", m.snapshot) === null &&
      m.getGroup("unknown", "x", m.snapshot) === null
    );
  });
  check("revision selector", () => {
    const m = dview();
    return (
      m.getRow("a", m.snapshot, 0) !== null &&
      m.getRow("a", m.snapshot, 1) === null
    );
  });
  check("missing anchor", () => dview().getRows().length === 0);
  check("copied anchor", () => {
    const m = dview();
    return m.getSummary({ ...m.snapshot }) === null;
  });
  check("foreign anchor", () => {
    const m = dview();
    return m.getRows(view(diamond()).snapshot).length === 0;
  });
  check("inspect matching revision", () => {
    const m = dview();
    return ok(m.inspectRow("a", m.snapshot, expect(make())));
  });
  check("inspect stale feature revision", () => {
    const m = dview();
    return (
      m.inspectRow("a", m.snapshot, {
        ...expect(make()),
        expectedFeatureRevision: 1,
      }).code === C.EXPECTATION
    );
  });
  check("inspect foreign workspace", () => {
    const m = dview();
    return (
      m.inspectRow("a", m.snapshot, {
        ...expect(make()),
        workspaceId: "foreign",
      }).code === C.EXPECTATION
    );
  });
  check("inspect stale workspace", () => {
    const m = dview();
    return (
      m.inspectRow("a", m.snapshot, {
        ...expect(make()),
        expectedWorkspaceRevision: 3,
      }).code === C.EXPECTATION
    );
  });
  check("snapshot equivalence", () => {
    const m = dview();
    return ok(m.compareSnapshot(JSON.parse(encoded(m.snapshot))));
  });
  check("snapshot revalidation", () => {
    const args = context(diamond()),
      m = createFeaturePresentation(...args).presentation;
    return ok(validateFeaturePresentationSnapshot(m.snapshot, ...args));
  });
  check("stale registry revision", () => {
    const args = context([make()]);
    return bad(createFeaturePresentation(...args.slice(0, 6), 1));
  });
  check("missing tree", () => {
    const args = context([make()]);
    return createFeaturePresentation(null, ...args.slice(1)).code === C.TREE;
  });
  check("stale tree anchor", () => {
    const a = make(),
      m = view([a]),
      args = context([a], [proposal(a)]);
    return (
      validateFeaturePresentationSnapshot(m.snapshot, ...args).code === C.STALE
    );
  });
  check("tampered summary", () => {
    const m = dview();
    return (
      m.compareSnapshot({
        ...m.snapshot,
        summary: { ...m.snapshot.summary, features: 9 },
      }).code === C.CONTENT
    );
  });
  check("tampered row", () => {
    const m = dview(),
      rows = m.snapshot.rows.map((r) => ({ ...r, label: "changed" }));
    return m.compareSnapshot({ ...m.snapshot, rows }).code === C.CONTENT;
  });
  check("tampered groups", () => {
    const m = dview();
    return bad(m.compareSnapshot({ ...m.snapshot, groups: [] }));
  });
  check("forged runtime gate", () => {
    const m = dview();
    return (
      m.compareSnapshot({ ...m.snapshot, presentationRuntimeVerified: true })
        .code === C.CONTRACT
    );
  });
  check("tampered tree rejected", () => {
    const args = context([make()]);
    return bad(
      createFeaturePresentation({ ...args[0], nodes: [] }, ...args.slice(1)),
    );
  });
  check("duplicate rejected upstream", () => bad(build([make(), make()])));
  check("cycle rejected upstream", () =>
    bad(build([make("a", [dep("b")]), make("b", [dep("a")])])),
  );
  check("foreign owner rejected upstream", () =>
    bad(build([{ ...make(), owner: { ...w, workspaceId: "foreign" } }])),
  );
  check("accessor not invoked", () => {
    const m = dview();
    let called = false;
    const s = {
      ...m.snapshot,
      get rows() {
        called = true;
        return [];
      },
    };
    return bad(m.compareSnapshot(s)) && !called;
  });
  check("oversized snapshot rejected", () => {
    const m = dview();
    return (
      m.compareSnapshot({
        ...m.snapshot,
        extra: "x".repeat(P.maxSnapshotBytes + 1),
      }).code === C.BUDGET
    );
  });
  check("immutable rows and groups", () => {
    const m = dview(),
      row = m.getRow("a", m.snapshot);
    return (
      Object.isFrozen(m) &&
      Object.isFrozen(m.snapshot) &&
      Object.isFrozen(row.dependencySummary) &&
      Object.isFrozen(
        m.getGroup(G.CATEGORY, row.category, m.snapshot).featureIds,
      )
    );
  });
  check("snapshot byte count", () => {
    const m = dview();
    return m.stats.snapshotBytes === size(m.snapshot);
  });
  check("no mutation methods", () =>
    [
      "move",
      "reorder",
      "commit",
      "suppress",
      "restore",
      "regenerate",
      "persist",
    ].every((k) => !own(dview(), k)),
  );
  check("preserved gates and restrictions", () => {
    const r = featurePresentationDiagnostics();
    return (
      r.structurallyValid &&
      r.phase3DeferredSteps === 5 &&
      r.technicalAcceptance === "pending" &&
      !r.executionAuthorized &&
      !r.presentationRuntimeVerified &&
      !r.presentationMutationExecuted &&
      Object.values(FEATURE_PRESENTATION_RESTRICTIONS).every((v) => v === false)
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

// JewelCAD Studio 6.3.10 — caller-supplied detached history evidence only.
// No history recording, replay, transaction, rollback, undo, redo or persistence.
import {
  FEATURE_RESOURCE_LIMITS,
  FEATURE_REVISION_POLICY,
  validateFeatureResourceBudget,
} from "../config/featureConfig.js";
import {
  FEATURE_LIFECYCLE_STATUS,
  FEATURE_SUPPRESSION_STATUS,
} from "../constants/featureConstants.js";
import {
  validateFeatureDescriptor,
  validateFeatureRevisionExpectation,
  validateFeatureRevisionProposal,
  validateFeatureSuppressionDescriptor,
  validateFeatureRegenerationDescriptor,
  createFeatureDescriptor,
  createFeatureReference,
  createFeatureSuppressionDescriptor,
} from "./featureTypes.js";
import {
  compareFeatureIdentifiers,
  createFeatureRevisionExpectation,
} from "./featureUtils.js";
import { createFeatureRegistry } from "./featureRegistry.js";
import { createFeatureDependencyGraph } from "./featureDependencyGraph.js";
import {
  FEATURE_SUPPRESSION_GATES,
  createFeatureSuppressionManager,
} from "./featureSuppression.js";
import {
  FEATURE_REGENERATION_CONTRACT_VERSION,
  FEATURE_REGENERATION_GATES,
  FEATURE_REGENERATION_RESTRICTIONS,
  FEATURE_REGENERATION_BLOCKERS,
  createFeatureRegenerationManager,
  validateFeatureRegenerationSnapshot,
  featureRegenerationDiagnostics,
} from "./featureRegeneration.js";
import {
  canonicalSerialize,
  immutableCopy,
} from "../geometry/geometryUtils.js";

const freeze = Object.freeze,
  own = Object.hasOwn,
  EMPTY = freeze([]);
const L = FEATURE_RESOURCE_LIMITS,
  A = FEATURE_SUPPRESSION_STATUS,
  S = FEATURE_LIFECYCLE_STATUS;
const encoder = new TextEncoder();
export const FEATURE_HISTORY_VERSION = "1.0.0";
export const FEATURE_HISTORY_CONTRACT_VERSION = 1;
export const FEATURE_HISTORY_PHASE = "6.3.10";
export const FEATURE_HISTORY_MODE = "contract-only";
// Local evidence classification, never command identifiers or executed events.
export const FEATURE_HISTORY_KIND = freeze({
  REVISION: "revision-evidence",
  SUPPRESSION: "suppression-proposal",
  RESTORATION: "restoration-proposal",
  REGENERATION: "regeneration-proposal",
});
export const FEATURE_HISTORY_GATES = freeze({
  ...FEATURE_REGENERATION_GATES,
  historyProvenanceVerified: false,
  historyIntegrationVerified: false,
  historyRecorded: false,
  historyReplayExecuted: false,
});
export const FEATURE_HISTORY_RESTRICTIONS = FEATURE_REGENERATION_RESTRICTIONS;
export const FEATURE_HISTORY_BLOCKERS = freeze([
  ...FEATURE_REGENERATION_BLOCKERS,
  "FEATURE_HISTORY_AUTHORITATIVE_PROVENANCE_UNVERIFIED",
  "FEATURE_HISTORY_CROSS_WORKSPACE_REVISION_CONTRACT_UNVERIFIED",
  "FEATURE_HISTORY_RUNTIME_RECORDING_REPLAY_UNVERIFIED",
]);
export const FEATURE_HISTORY_LIMITS = freeze({
  maxEntries: L.historyEntries,
  maxReferenceUses: L.references,
  maxDependencyUses: Math.min(L.dependencies, L.dependencyEdges),
  maxRegenerationStepUses: Math.min(
    L.regenerationPlanSteps,
    L.operations,
    L.references,
  ),
  maxDescriptorBytes: L.descriptorBytes,
  maxSnapshotBytes: L.snapshotBytes,
  maxReportBytes: L.snapshotBytes,
  maxIdentifierBytes: 4096,
});
export const FEATURE_HISTORY_INPUT_FIELDS = freeze([
  "kind",
  "current",
  "expectation",
  "candidate",
  "proposal",
]);
export const FEATURE_HISTORY_ENTRY_FIELDS = freeze([
  ...FEATURE_HISTORY_INPUT_FIELDS,
  "historyId",
  "featureId",
  "sourceRevision",
  "targetRevision",
  "contractVersion",
  "recorded",
  "committed",
  "executionAuthorized",
]);
export const FEATURE_HISTORY_SNAPSHOT_FIELDS = freeze([
  "contractVersion",
  "regenerationSnapshot",
  "entries",
  ...Object.keys(FEATURE_HISTORY_GATES),
]);
export const FEATURE_HISTORY_CODE = freeze({
  OK: "FEATURE_HISTORY_INSPECTION_OK",
  CONTRACT: "FEATURE_HISTORY_CONTRACT_MISMATCH",
  INPUT: "FEATURE_HISTORY_INVALID_INPUT",
  DESCRIPTOR: "FEATURE_HISTORY_DESCRIPTOR_REJECTED",
  EXPECTATION: "FEATURE_HISTORY_REVISION_EXPECTATION_REJECTED",
  REVISION: "FEATURE_HISTORY_REVISION_PROPOSAL_REJECTED",
  PROPOSAL: "FEATURE_HISTORY_PROPOSAL_REJECTED",
  ANCHOR: "FEATURE_HISTORY_REGENERATION_SNAPSHOT_REJECTED",
  FEATURE: "FEATURE_HISTORY_FEATURE_NOT_FOUND",
  OWNER: "FEATURE_HISTORY_OWNER_MISMATCH",
  DUPLICATE: "FEATURE_HISTORY_DUPLICATE_IDENTIFIER",
  CHAIN: "FEATURE_HISTORY_REVISION_CHAIN_DISCONTINUITY",
  STALE: "FEATURE_HISTORY_STALE_SNAPSHOT",
  CONTENT: "FEATURE_HISTORY_SNAPSHOT_CONTENT_MISMATCH",
  BUDGET: "FEATURE_HISTORY_RESOURCE_LIMIT",
});
const C = FEATURE_HISTORY_CODE,
  P = FEATURE_HISTORY_LIMITS,
  K = FEATURE_HISTORY_KIND;
const GATES = FEATURE_HISTORY_GATES,
  BLOCKERS = FEATURE_HISTORY_BLOCKERS;
const KINDS = freeze(Object.values(K));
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
    FEATURE_REGENERATION_CONTRACT_VERSION === 1 &&
    same(FEATURE_REGENERATION_GATES, {
      ...FEATURE_SUPPRESSION_GATES,
      dirtyStateRuntimeVerified: false,
      regenerationPlanningIntegrationVerified: false,
      regenerationReadinessVerified: false,
      regenerationExecuted: false,
      regenerationCommitted: false,
    }) &&
    FEATURE_REVISION_POLICY.requireSequentialRevision === true &&
    FEATURE_REVISION_POLICY.requireExpectedWorkspaceRevision === true &&
    FEATURE_REVISION_POLICY.automaticRevisionMutation === false &&
    GATES.executionAuthorized === false &&
    GATES.workspaceMutationAuthorized === false &&
    GATES.technicalAcceptance === "pending" &&
    [
      "historyRecording",
      "transactionExecution",
      "rollbackExecution",
      "undoExecution",
      "redoExecution",
      "regenerationExecution",
      "projectPersistence",
    ].every((k) => FEATURE_HISTORY_RESTRICTIONS[k] === false) &&
    Object.values(FEATURE_HISTORY_RESTRICTIONS).every((v) => v === false)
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
    recorded: false,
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
      recorded: false,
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

// Unambiguous namespace tuple; no clock, random identifier or authenticity claim.
function identifier(kind, d) {
  const id = `feature-history:v1:${JSON.stringify([
      d.owner.workspaceId,
      d.owner.workspaceRevision,
      d.id,
      d.revision,
      kind,
    ])}`;
  need(encoder.encode(id).length <= P.maxIdentifierBytes, C.BUDGET);
  return id;
}
function buildEntry(input) {
  need(
    exact(input, FEATURE_HISTORY_INPUT_FIELDS) && KINDS.includes(input.kind),
    C.INPUT,
  );
  const { kind, current, expectation, candidate, proposal } = input;
  checked(validateFeatureDescriptor(current), C.DESCRIPTOR);
  checked(
    validateFeatureRevisionExpectation(current, expectation),
    C.EXPECTATION,
  );
  if (kind === K.REVISION) {
    need(candidate !== null && proposal === null, C.INPUT);
    checked(
      validateFeatureRevisionProposal(current, candidate, expectation),
      C.REVISION,
    );
  } else {
    need(
      candidate === null &&
        proposal !== null &&
        same(proposal.expectation, expectation),
      C.PROPOSAL,
    );
    if (kind === K.REGENERATION)
      checked(
        validateFeatureRegenerationDescriptor(proposal, current),
        C.PROPOSAL,
      );
    else {
      checked(
        validateFeatureSuppressionDescriptor(proposal, current),
        C.PROPOSAL,
      );
      need(
        proposal.to === (kind === K.SUPPRESSION ? A.SUPPRESSED : A.ACTIVE),
        C.PROPOSAL,
      );
    }
  }
  const entry = freeze({
    ...input,
    historyId: identifier(kind, current),
    featureId: current.id,
    sourceRevision: current.revision,
    targetRevision: kind === K.REVISION ? candidate.revision : null,
    contractVersion: FEATURE_HISTORY_CONTRACT_VERSION,
    recorded: false,
    committed: false,
    executionAuthorized: false,
  });
  size(entry, P.maxDescriptorBytes);
  return entry;
}
// Pure descriptor construction; not a history append or event recording API.
export function createFeatureHistoryEntry(input) {
  need(compatible(), C.CONTRACT);
  return buildEntry(immutableCopy(input, P.maxDescriptorBytes));
}
function readEntry(entry) {
  need(exact(entry, FEATURE_HISTORY_ENTRY_FIELDS), C.DESCRIPTOR);
  const input = Object.fromEntries(
    FEATURE_HISTORY_INPUT_FIELDS.map((k) => [k, entry[k]]),
  );
  const rebuilt = buildEntry(input);
  need(same(entry, rebuilt), C.DESCRIPTOR);
  return rebuilt;
}
export function validateFeatureHistoryEntry(input) {
  try {
    need(compatible(), C.CONTRACT);
    const entry = readEntry(immutableCopy(input, P.maxDescriptorBytes));
    return inspection(C.OK, {
      entry,
      localDescriptorInspected: true,
      anchoredToRegistry: false,
    });
  } catch (error) {
    return inspection(errorCode(error));
  }
}
function compareRevision(a, b) {
  if (a.sourceRevision < b.sourceRevision) return -1;
  if (a.sourceRevision > b.sourceRevision) return 1;
  return 0;
}
const order = (a, b) =>
  compareFeatureIdentifiers(a.featureId, b.featureId) ||
  compareRevision(a, b) ||
  compareFeatureIdentifiers(a.kind, b.kind);

function inspectCollection(input, anchor) {
  const rs = anchor.snapshot,
    ss = rs.suppressionSnapshot,
    registry = ss.graphSnapshot.registrySnapshot;
  const features = new Map(registry.features.map((d) => [d.id, d]));
  const suppression = new Map(ss.proposals.map((p) => [p.featureId, p]));
  const raw = immutableCopy(input, P.maxSnapshotBytes);
  need(Array.isArray(raw), C.INPUT);
  need(raw.length <= P.maxEntries, C.BUDGET);
  const ids = new Set(),
    entries = [],
    groups = new Map();
  let references = 0,
    dependencies = 0,
    steps = 0;
  for (const item of raw) {
    const e = readEntry(item);
    need(!ids.has(e.historyId), C.DUPLICATE);
    const d = features.get(e.featureId);
    need(d !== undefined, C.FEATURE);
    need(same(e.current.owner, registry.workspace), C.OWNER);
    if (e.kind !== K.REVISION) {
      // Proposed intents must refer to the exact current captured descriptor.
      // There is no verified historical suppression/regeneration event schema.
      need(same(e.current, d), C.STALE);
      const p =
        e.kind === K.REGENERATION
          ? anchor.getProposal(e.featureId, rs)
          : suppression.get(e.featureId);
      need(p && same(e.proposal, p), C.PROPOSAL);
      if (e.kind === K.REGENERATION) steps += e.proposal.steps.length;
    }
    for (const f of [e.current, e.candidate])
      if (f !== null) {
        dependencies += f.dependencies.length;
        references += f.references.length + f.dependencies.length;
      }
    need(
      dependencies <= P.maxDependencyUses &&
        references + steps <= P.maxReferenceUses &&
        steps <= P.maxRegenerationStepUses,
      C.BUDGET,
    );
    ids.add(e.historyId);
    entries.push(e);
    if (!groups.has(e.featureId)) groups.set(e.featureId, []);
    groups.get(e.featureId).push(e);
  }
  budget({
    historyEntries: entries.length,
    references: references + steps,
    dependencies,
    dependencyEdges: dependencies,
    regenerationPlanSteps: steps,
    operations: steps,
  });
  entries.sort(order);
  const coverage = new Map();
  for (const [id, group] of groups) {
    group.sort(order);
    const chain = group.filter((e) => e.kind === K.REVISION);
    for (let i = 1; i < chain.length; i++) {
      need(
        chain[i - 1].targetRevision === chain[i].sourceRevision &&
          same(chain[i - 1].candidate, chain[i].current),
        C.CHAIN,
      );
    }
    const last = chain[chain.length - 1],
      first = chain[0];
    // A contiguous suffix is allowed; a fork, gap or unanchored end is not.
    if (last) need(same(last.candidate, features.get(id)), C.STALE);
    coverage.set(
      id,
      freeze({
        featureId: id,
        suppliedRevisionEdges: chain.length,
        earliestSourceRevision: first?.sourceRevision ?? null,
        latestCandidateRevision: last?.targetRevision ?? null,
        capturedFeatureRevision: features.get(id).revision,
        startsAtInitialRevision:
          !!first &&
          first.sourceRevision === FEATURE_REVISION_POLICY.initialRevision,
        endsAtCapturedDescriptor: !!last,
        historicalProvenanceVerified: false,
      }),
    );
    freeze(group);
  }
  return {
    entries: freeze(entries),
    groups,
    coverage,
    usage: freeze({
      references: references + steps,
      dependencies,
      regenerationStepUses: steps,
    }),
  };
}
function makeManager(snapshot, projection, snapshotBytes) {
  const { groups, coverage, usage } = projection;
  const byId = new Map(snapshot.entries.map((e) => [e.historyId, e]));
  const byKind = new Map(
    KINDS.map((k) => [k, freeze(snapshot.entries.filter((e) => e.kind === k))]),
  );
  const revisions = new Map(
    [...groups].map(([id, rows]) => [
      id,
      freeze(rows.filter((e) => e.kind === K.REVISION)),
    ]),
  );
  const lifecycle = new Map(
    [...revisions].map(([id, rows]) => [
      id,
      freeze(
        rows.filter(
          (e) => e.current.lifecycleStatus !== e.candidate.lifecycleStatus,
        ),
      ),
    ]),
  );
  const proposals = new Map(
    [...groups].map(([id, rows]) => [
      id,
      freeze(rows.filter((e) => e.kind !== K.REVISION)),
    ]),
  );
  const current = (expected) => expected === snapshot;
  const lookup = (map, key, expected, fallback) =>
    current(expected) && typeof key === "string"
      ? (map.get(key) ?? fallback)
      : fallback;
  const stats = freeze({
    entries: snapshot.entries.length,
    featuresWithEvidence: groups.size,
    revisionEntries: byKind.get(K.REVISION).length,
    proposalEntries: snapshot.entries.length - byKind.get(K.REVISION).length,
    ...usage,
    snapshotBytes,
  });
  function inspectEntry(input, expected) {
    try {
      need(current(expected), C.STALE);
      const e = readEntry(immutableCopy(input, P.maxDescriptorBytes));
      need(same(e, byId.get(e.historyId)), C.CONTENT);
      return inspection(C.OK, {
        entry: byId.get(e.historyId),
        localDescriptorInspected: true,
        anchoredToRegistry: true,
      });
    } catch (error) {
      return inspection(errorCode(error));
    }
  }
  function compareSnapshot(input) {
    try {
      const s = immutableCopy(input, P.maxSnapshotBytes);
      need(
        exact(s, FEATURE_HISTORY_SNAPSHOT_FIELDS) &&
          s.contractVersion === FEATURE_HISTORY_CONTRACT_VERSION &&
          gatesMatch(s, GATES),
        C.CONTRACT,
      );
      need(
        same(s.regenerationSnapshot, snapshot.regenerationSnapshot),
        C.STALE,
      );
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
    getEntries: (expected) => (current(expected) ? snapshot.entries : EMPTY),
    getEntry: (id, expected) => lookup(byId, id, expected, null),
    getFeatureEntries: (id, expected) => lookup(groups, id, expected, EMPTY),
    getEntriesByKind: (kind, expected) => lookup(byKind, kind, expected, EMPTY),
    getRevisionEntries: (id, expected) =>
      lookup(revisions, id, expected, EMPTY),
    getLifecycleChanges: (id, expected) =>
      lookup(lifecycle, id, expected, EMPTY),
    getProposalEntries: (id, expected) =>
      lookup(proposals, id, expected, EMPTY),
    getRevisionCoverage: (id, expected) => lookup(coverage, id, expected, null),
    inspectEntry,
    compareSnapshot,
    ...GATES,
  });
}
export function createFeatureHistoryManager(
  graphSnapshot,
  expectedWorkspace,
  expectedRegistryRevision,
  suppressionSnapshot,
  regenerationSnapshot,
  entries = [],
) {
  try {
    need(compatible(), C.CONTRACT);
    const anchor = validateFeatureRegenerationSnapshot(
      regenerationSnapshot,
      graphSnapshot,
      suppressionSnapshot,
      expectedWorkspace,
      expectedRegistryRevision,
    );
    need(
      anchor.acceptedForInspection === true &&
        anchor.structurallyValid === true &&
        anchor.manager !== null &&
        gatesMatch(anchor, FEATURE_REGENERATION_GATES),
      C.ANCHOR,
    );
    const projection = inspectCollection(entries, anchor.manager);
    const snapshot = freeze({
      contractVersion: FEATURE_HISTORY_CONTRACT_VERSION,
      regenerationSnapshot: anchor.manager.snapshot,
      entries: projection.entries,
      ...GATES,
    });
    const snapshotBytes = size(snapshot);
    budget({ historyEntries: projection.entries.length, snapshotBytes });
    return result(C.OK, makeManager(snapshot, projection, snapshotBytes));
  } catch (error) {
    return result(errorCode(error));
  }
}
export function validateFeatureHistorySnapshot(
  input,
  expectedGraphSnapshot,
  expectedSuppressionSnapshot,
  expectedRegenerationSnapshot,
  expectedWorkspace,
  expectedRegistryRevision,
) {
  try {
    const s = immutableCopy(input, P.maxSnapshotBytes);
    need(
      exact(s, FEATURE_HISTORY_SNAPSHOT_FIELDS) &&
        s.contractVersion === FEATURE_HISTORY_CONTRACT_VERSION &&
        gatesMatch(s, GATES),
      C.CONTRACT,
    );
    need(same(s.regenerationSnapshot, expectedRegenerationSnapshot), C.STALE);
    const rebuilt = createFeatureHistoryManager(
      expectedGraphSnapshot,
      expectedWorkspace,
      expectedRegistryRevision,
      expectedSuppressionSnapshot,
      expectedRegenerationSnapshot,
      s.entries,
    );
    if (!rebuilt.acceptedForInspection) return rebuilt;
    return same(s, rebuilt.manager.snapshot) ? rebuilt : result(C.CONTENT);
  } catch (error) {
    return result(errorCode(error));
  }
}
export function featureHistoryDiagnostics(modules = {}) {
  const upstream = featureRegenerationDiagnostics(modules);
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
export function runFeatureHistorySelfChecks() {
  const checks = [],
    w = { workspaceId: "w", workspaceRevision: 2 };
  const make = (id = "a", owner = w) =>
    createFeatureDescriptor({
      id,
      category: "extrude",
      label: id,
      owner,
      parameters: [],
      dependencies: [],
      references: [],
      metadata: { description: "" },
    });
  const change = (d, fields = {}) => ({
    ...d,
    revision: d.revision + 1,
    ...fields,
  });
  const chain = () => {
    const a = make(),
      b = change(a, { lifecycleStatus: S.DECLARED });
    return [a, b, change(b, { lifecycleStatus: S.STRUCTURALLY_VALIDATED })];
  };
  const input = (current, candidate, kind = K.REVISION, proposal = null) => ({
    kind,
    current,
    expectation: createFeatureRevisionExpectation(current),
    candidate,
    proposal,
  });
  const edge = (a, b) => createFeatureHistoryEntry(input(a, b));
  const supp = (d, to = A.SUPPRESSED) =>
    createFeatureSuppressionDescriptor(
      d,
      createFeatureRevisionExpectation(d),
      to,
    );
  const intent = (d, kind, p) =>
    createFeatureHistoryEntry(input(d, null, kind, p));
  const req = (d) => ({
    featureId: d.id,
    expectation: createFeatureRevisionExpectation(d),
  });
  function context(rows, proposals = [], requests = [], revision = 0) {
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
    const m = createFeatureRegenerationManager(
      g?.snapshot ?? null,
      w,
      revision,
      s?.snapshot ?? null,
      requests,
    ).manager;
    return {
      graph: g?.snapshot ?? null,
      suppression: s?.snapshot ?? null,
      regeneration: m?.snapshot ?? null,
      m,
      revision,
    };
  }
  const from = (c, entries = []) =>
    createFeatureHistoryManager(
      c.graph,
      w,
      c.revision,
      c.suppression,
      c.regeneration,
      entries,
    );
  const create = (
    rows = [make()],
    entries = [],
    proposals = [],
    requests = [],
  ) => from(context(rows, proposals, requests), entries);
  const view = (rows, entries, proposals, requests) =>
    create(rows, entries, proposals, requests).manager;
  const ok = (r) =>
    r.acceptedForInspection === true && !r.valid && !r.executionAuthorized;
  const bad = (r) =>
    r.acceptedForInspection === false && r.structurallyValid === false;
  const rejects = (fn) => {
    try {
      fn();
      return false;
    } catch {
      return true;
    }
  };
  const check = (name, fn) => {
    let passed = false;
    try {
      passed = fn() === true;
    } catch {
      /* fail closed */
    }
    checks.push(freeze({ name, passed }));
  };
  check("compatibility", () => featureHistoryDiagnostics().structurallyValid);
  check("empty graph", () => ok(create([])));
  check("empty history", () => view().stats.entries === 0);
  check("immutable entry factory", () => {
    const a = make(),
      e = edge(a, change(a));
    return (
      Object.isFrozen(e) &&
      Object.isFrozen(e.current) &&
      Object.isFrozen(e.candidate)
    );
  });
  check("descriptor local inspection", () => {
    const a = make(),
      r = validateFeatureHistoryEntry(edge(a, change(a)));
    return ok(r) && !r.anchoredToRegistry;
  });
  check("deterministic id", () => {
    const a = make();
    return edge(a, change(a)).historyId === edge(a, change(a)).historyId;
  });
  check("identifier tuple separates scope", () => {
    const a = make("a,b", { ...w, workspaceId: "x" }),
      b = make("b", { ...w, workspaceId: "x,a" });
    return edge(a, change(a)).historyId !== edge(b, change(b)).historyId;
  });
  check("input detached", () => {
    const a = make(),
      b = change(a),
      e = edge(a, b);
    b.label = "changed";
    return e.candidate.label === "a";
  });
  check("unknown kind", () => {
    const a = make();
    return rejects(() =>
      createFeatureHistoryEntry(input(a, change(a), "executed")),
    );
  });
  check("invalid revision jump", () => {
    const a = make();
    return rejects(() => edge(a, { ...a, revision: 2 }));
  });
  check("invalid lifecycle jump", () => {
    const a = make();
    return rejects(() =>
      edge(a, change(a, { lifecycleStatus: S.STRUCTURALLY_VALIDATED })),
    );
  });
  check("terminal lifecycle", () => {
    const a = { ...make(), lifecycleStatus: S.DISPOSED };
    return rejects(() => edge(a, change(a)));
  });
  check("category change", () => {
    const a = make();
    return rejects(() => edge(a, change(a, { category: "revolve" })));
  });
  check("workspace transition unsupported", () => {
    const a = make();
    return rejects(() =>
      edge(a, change(a, { owner: { ...w, workspaceRevision: 3 } })),
    );
  });
  check("forged expectation", () => {
    const a = make(),
      q = input(a, change(a));
    return rejects(() =>
      createFeatureHistoryEntry({
        ...q,
        expectation: { ...q.expectation, expectedFeatureRevision: 1 },
      }),
    );
  });
  check("revision cannot apply suppression", () => {
    const a = make();
    return rejects(() =>
      edge(a, change(a, { suppressionStatus: A.SUPPRESSED })),
    );
  });
  check("forged entry id", () => {
    const a = make();
    return bad(
      validateFeatureHistoryEntry({
        ...edge(a, change(a)),
        historyId: "forged",
      }),
    );
  });
  check("forged recorded flag", () => {
    const a = make();
    return bad(
      validateFeatureHistoryEntry({ ...edge(a, change(a)), recorded: true }),
    );
  });
  check("forged commit", () => {
    const a = make();
    return bad(
      validateFeatureHistoryEntry({ ...edge(a, change(a)), committed: true }),
    );
  });
  check("forged execution", () => {
    const a = make();
    return bad(
      validateFeatureHistoryEntry({
        ...edge(a, change(a)),
        executionAuthorized: true,
      }),
    );
  });
  check("unknown entry field", () => {
    const a = make();
    return bad(
      validateFeatureHistoryEntry({ ...edge(a, change(a)), event: "executed" }),
    );
  });
  check("anchored revision chain", () => {
    const [a, b, c] = chain();
    return ok(create([c], [edge(a, b), edge(b, c)]));
  });
  check("canonical revision order", () => {
    const [a, b, c] = chain();
    return same(
      view([c], [edge(a, b), edge(b, c)]).snapshot,
      view([c], [edge(b, c), edge(a, b)]).snapshot,
    );
  });
  check("revision coverage", () => {
    const [a, b, c] = chain(),
      m = view([c], [edge(a, b), edge(b, c)]);
    const x = m.getRevisionCoverage("a", m.snapshot);
    return (
      x.startsAtInitialRevision &&
      x.endsAtCapturedDescriptor &&
      !x.historicalProvenanceVerified &&
      x.suppliedRevisionEdges === 2
    );
  });
  check("partial suffix coverage", () => {
    const [, b, c] = chain(),
      m = view([c], [edge(b, c)]);
    return !m.getRevisionCoverage("a", m.snapshot).startsAtInitialRevision;
  });
  check("revision gap", () => {
    const [a, b, c] = chain(),
      d = change(c, { lifecycleStatus: S.ARCHIVED });
    return create([d], [edge(a, b), edge(c, d)]).code === C.CHAIN;
  });
  check("disconnected revision content", () => {
    const [a, b, c] = chain();
    return (
      create([c], [edge(a, b), edge({ ...b, label: "changed" }, c)]).code ===
      C.CHAIN
    );
  });
  check("unanchored revision end", () => {
    const [a, b, c] = chain();
    return create([c], [edge(a, b)]).code === C.STALE;
  });
  check("changed captured descriptor", () => {
    const a = make(),
      b = change(a);
    return create([{ ...b, label: "changed" }], [edge(a, b)]).code === C.STALE;
  });
  check("duplicate history identifier", () => {
    const a = make(),
      b = change(a),
      e = edge(a, b);
    return create([b], [e, e]).code === C.DUPLICATE;
  });
  check("conflicting same revision", () => {
    const a = make(),
      b = change(a);
    return (
      create([b], [edge(a, b), edge(a, { ...b, label: "other" })]).code ===
      C.DUPLICATE
    );
  });
  check("missing feature", () => {
    const a = make("missing");
    return create([make()], [edge(a, change(a))]).code === C.FEATURE;
  });
  check("foreign ownership", () => {
    const a = make("a", { ...w, workspaceId: "other" });
    return create([change(make())], [edge(a, change(a))]).code === C.OWNER;
  });
  check("lifecycle selector", () => {
    const a = make(),
      b = change(a),
      c = change(b, { lifecycleStatus: S.DECLARED }),
      m = view([c], [edge(a, b), edge(b, c)]);
    return m.getLifecycleChanges("a", m.snapshot).length === 1;
  });
  check("suppression intent anchored", () => {
    const a = make(),
      p = supp(a);
    return ok(create([a], [intent(a, K.SUPPRESSION, p)], [p]));
  });
  check("suppression intent absent", () => {
    const a = make(),
      p = supp(a);
    return create([a], [intent(a, K.SUPPRESSION, p)]).code === C.PROPOSAL;
  });
  check("restoration intent anchored", () => {
    const a = { ...make(), suppressionStatus: A.SUPPRESSED },
      p = supp(a, A.ACTIVE);
    return ok(create([a], [intent(a, K.RESTORATION, p)], [p]));
  });
  check("suppression wrong classification", () => {
    const a = make();
    return rejects(() => intent(a, K.RESTORATION, supp(a)));
  });
  check("stale suppression evidence", () => {
    const a = make(),
      p = supp(a),
      b = change(a);
    return create([b], [intent(a, K.SUPPRESSION, p)]).code === C.STALE;
  });
  check("regeneration intent anchored", () => {
    const a = make(),
      c = context([a], [], [req(a)]),
      p = c.m.getProposal("a", c.m.snapshot);
    return ok(from(c, [intent(a, K.REGENERATION, p)]));
  });
  check("regeneration intent absent", () => {
    const a = make(),
      c = context([a], [], [req(a)]),
      p = c.m.getProposal("a", c.m.snapshot);
    return create([a], [intent(a, K.REGENERATION, p)]).code === C.PROPOSAL;
  });
  check("regeneration extra step rejected at anchor", () => {
    const a = make(),
      c = context([a], [], [req(a)]),
      p = c.m.getProposal("a", c.m.snapshot);
    const q = {
      ...p,
      steps: [createFeatureReference("other", "feature", 0), ...p.steps],
    };
    return from(c, [intent(a, K.REGENERATION, q)]).code === C.PROPOSAL;
  });
  check("proposal does not become revision", () => {
    const a = make(),
      p = supp(a),
      m = view([a], [intent(a, K.SUPPRESSION, p)], [p]);
    return (
      m.getRevisionEntries("a", m.snapshot).length === 0 &&
      m.getProposalEntries("a", m.snapshot)[0].targetRevision === null
    );
  });
  check("mixed history and current intent", () => {
    const a = make(),
      b = change(a),
      p = supp(b),
      m = view([b], [edge(a, b), intent(b, K.SUPPRESSION, p)], [p]);
    return m.stats.revisionEntries === 1 && m.stats.proposalEntries === 1;
  });
  check("multi-feature isolation", () => {
    const a = make("a"),
      b = make("b"),
      m = view(
        [change(a), change(b)],
        [edge(b, change(b)), edge(a, change(a))],
      );
    return (
      m.getFeatureEntries("a", m.snapshot).length === 1 &&
      m.getEntries(m.snapshot)[0].featureId === "a"
    );
  });
  check("entry lookup", () => {
    const a = make(),
      b = change(a),
      e = edge(a, b),
      m = view([b], [e]);
    return same(m.getEntry(e.historyId, m.snapshot), e);
  });
  check("kind lookup", () => {
    const a = make(),
      b = change(a),
      m = view([b], [edge(a, b)]);
    return (
      m.getEntriesByKind(K.REVISION, m.snapshot).length === 1 &&
      m.getEntriesByKind("unknown", m.snapshot).length === 0
    );
  });
  check("stale selector", () => {
    const a = make(),
      b = change(a),
      m = view([b], [edge(a, b)]);
    return m.getRevisionEntries("a", { ...m.snapshot }).length === 0;
  });
  check("foreign selector", () => {
    const m = view();
    return m.getRevisionCoverage("a", view().snapshot) === null;
  });
  check("missing selector guard", () => view().getEntries().length === 0);
  check("anchored entry inspection", () => {
    const a = make(),
      b = change(a),
      e = edge(a, b),
      m = view([b], [e]);
    return ok(m.inspectEntry(e, m.snapshot));
  });
  check("entry content tamper", () => {
    const a = make(),
      b = change(a),
      m = view([b], [edge(a, b)]);
    return bad(m.inspectEntry(edge(a, { ...b, label: "changed" }), m.snapshot));
  });
  check("snapshot revalidation", () => {
    const a = make(),
      b = change(a),
      c = context([b]),
      m = from(c, [edge(a, b)]).manager;
    return ok(
      validateFeatureHistorySnapshot(
        m.snapshot,
        c.graph,
        c.suppression,
        c.regeneration,
        w,
        0,
      ),
    );
  });
  check("snapshot stale registry", () => {
    const c = context([make()]),
      m = from(c).manager;
    return bad(
      validateFeatureHistorySnapshot(
        m.snapshot,
        c.graph,
        c.suppression,
        c.regeneration,
        w,
        1,
      ),
    );
  });
  check("snapshot stale workspace", () => {
    const c = context([make()]),
      m = from(c).manager;
    return bad(
      validateFeatureHistorySnapshot(
        m.snapshot,
        c.graph,
        c.suppression,
        c.regeneration,
        { ...w, workspaceRevision: 3 },
        0,
      ),
    );
  });
  check("snapshot changed anchor", () => {
    const a = make(),
      c = context([a]),
      d = context([a], [supp(a)]),
      m = from(c).manager;
    return (
      validateFeatureHistorySnapshot(
        m.snapshot,
        d.graph,
        d.suppression,
        d.regeneration,
        w,
        0,
      ).code === C.STALE
    );
  });
  check("snapshot noncanonical order rejected", () => {
    const [a, b, c] = chain(),
      x = context([c]),
      m = from(x, [edge(a, b), edge(b, c)]).manager;
    return bad(
      validateFeatureHistorySnapshot(
        { ...m.snapshot, entries: [...m.snapshot.entries].reverse() },
        x.graph,
        x.suppression,
        x.regeneration,
        w,
        0,
      ),
    );
  });
  check("snapshot forged gate", () => {
    const c = context([make()]),
      m = from(c).manager;
    return bad(
      validateFeatureHistorySnapshot(
        { ...m.snapshot, historyRecorded: true },
        c.graph,
        c.suppression,
        c.regeneration,
        w,
        0,
      ),
    );
  });
  check("snapshot exact content comparison", () => {
    const m = view();
    return ok(
      m.compareSnapshot(
        JSON.parse(canonicalSerialize(m.snapshot, P.maxSnapshotBytes)),
      ),
    );
  });
  check("missing regeneration snapshot", () => {
    const c = context([make()]);
    return bad(createFeatureHistoryManager(c.graph, w, 0, c.suppression, null));
  });
  check("entry count budget", () => {
    const a = make(),
      b = change(a);
    return bad(create([b], Array(P.maxEntries + 1).fill(edge(a, b))));
  });
  check("oversized input", () =>
    bad(create([make()], [{ extra: "x".repeat(P.maxSnapshotBytes + 1) }])),
  );
  check("accessor rejected", () => {
    let called = false;
    const a = make(),
      q = {
        ...input(a, change(a)),
        get kind() {
          called = true;
          return K.REVISION;
        },
      };
    return rejects(() => createFeatureHistoryEntry(q)) && !called;
  });
  check("snapshot immutable", () => {
    const a = make(),
      b = change(a),
      m = view([b], [edge(a, b)]);
    return (
      Object.isFrozen(m) &&
      Object.isFrozen(m.snapshot) &&
      Object.isFrozen(m.getFeatureEntries("a", m.snapshot))
    );
  });
  check("snapshot byte accounting", () => {
    const m = view();
    return m.stats.snapshotBytes === size(m.snapshot);
  });
  check("no recording or replay API", () => {
    const m = view();
    return [
      "append",
      "record",
      "execute",
      "undo",
      "redo",
      "rollback",
      "commit",
      "persist",
    ].every((k) => !own(m, k));
  });
  check("preserved restrictions and gates", () => {
    const r = featureHistoryDiagnostics();
    return (
      r.structurallyValid &&
      r.phase3DeferredSteps === 5 &&
      r.technicalAcceptance === "pending" &&
      !r.executionAuthorized &&
      !r.historyRecorded &&
      !r.historyReplayExecuted &&
      !r.historyProvenanceVerified &&
      Object.values(FEATURE_HISTORY_RESTRICTIONS).every((v) => v === false)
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

// JewelCAD Studio 6.3.13 — detached feature selection, never workspace mutation.
// Feature references remain unresolved in the upstream contract. Matching a
// captured row is not native reference resolution or permission to execute CAD.
import {
  FEATURE_COORDINATES,
  FEATURE_RESOURCE_LIMITS,
  validateFeatureResourceBudget,
} from "../config/featureConfig.js";
import {
  FEATURE_REFERENCE_TYPE,
  FEATURE_LIFECYCLE_STATUS,
  FEATURE_CATEGORY,
} from "../constants/featureConstants.js";
import {
  FEATURE_OWNER_FIELDS,
  isFeatureIdentifier,
  isFeatureRevision,
  validateFeatureReference,
  createFeatureReference,
  createFeatureDescriptor,
  createFeatureDependency,
} from "./featureTypes.js";
import { compareFeatureIdentifiers } from "./featureUtils.js";
import { createFeatureRegistry } from "./featureRegistry.js";
import { createFeatureDependencyGraph } from "./featureDependencyGraph.js";
import { createFeatureSuppressionManager } from "./featureSuppression.js";
import { createFeatureRegenerationManager } from "./featureRegeneration.js";
import { createFeatureHistoryManager } from "./featureHistory.js";
import { createFeatureTree } from "./featureTree.js";
import {
  FEATURE_PRESENTATION_CONTRACT_VERSION,
  FEATURE_PRESENTATION_MODE,
  FEATURE_PRESENTATION_POLICY,
  FEATURE_PRESENTATION_LIMITS,
  FEATURE_PRESENTATION_GATES,
  FEATURE_PRESENTATION_RESTRICTIONS,
  FEATURE_PRESENTATION_BLOCKERS,
  FEATURE_PRESENTATION_CODE,
  createFeaturePresentation,
  validateFeaturePresentationSnapshot,
  featurePresentationDiagnostics,
} from "./featurePresentation.js";
import {
  canonicalSerialize,
  immutableCopy,
} from "../geometry/geometryUtils.js";

const freeze = Object.freeze,
  own = Object.hasOwn,
  EMPTY = freeze([]);
const L = FEATURE_RESOURCE_LIMITS,
  S = FEATURE_LIFECYCLE_STATUS;
export const FEATURE_SELECTION_VERSION = "1.0.0";
export const FEATURE_SELECTION_CONTRACT_VERSION = 1;
export const FEATURE_SELECTION_PHASE = "6.3.13";
export const FEATURE_SELECTION_MODE = "contract-only";
export const FEATURE_SELECTION_KIND = freeze({
  NONE: "none",
  SINGLE: "single",
  MULTIPLE: "multiple",
});
const K = FEATURE_SELECTION_KIND;
export const FEATURE_SELECTION_COORDINATES = FEATURE_COORDINATES;
export const FEATURE_SELECTION_POLICY = freeze({
  detachedOnly: true,
  featureReferenceType: FEATURE_REFERENCE_TYPE.FEATURE,
  requireExplicitPrimary: true,
  rejectDuplicateIdentifiers: true,
  requireOwnerAndRevision: true,
  requestOrder: "identifier-code-unit-order",
  selectionOrder: "presentation-order",
  rejectLifecycleStatuses: freeze([S.STALE, S.DISPOSED]),
  allowLiveSelection: false,
  allowMutation: false,
  allowExecution: false,
});
export const FEATURE_SELECTION_GATES = freeze({
  ...FEATURE_PRESENTATION_GATES,
  selectionIntegrationVerified: false,
  authoritativeSelectionRevisionVerified: false,
  selectionRuntimeVerified: false,
  workspaceSelectionMutationExecuted: false,
  selectionCommitted: false,
});
export const FEATURE_SELECTION_RESTRICTIONS = FEATURE_PRESENTATION_RESTRICTIONS;
export const FEATURE_SELECTION_BLOCKERS = freeze([
  ...FEATURE_PRESENTATION_BLOCKERS,
  "FEATURE_SELECTION_LIVE_INTEGRATION_UNVERIFIED",
  "FEATURE_SELECTION_AUTHORITATIVE_REVISION_UNVERIFIED",
]);
export const FEATURE_SELECTION_LIMITS = freeze({
  maxSelected: Math.min(
    L.features,
    L.references,
    FEATURE_PRESENTATION_LIMITS.maxRows,
  ),
  maxSnapshotBytes: L.snapshotBytes,
  maxReportBytes: L.snapshotBytes,
});
export const FEATURE_SELECTION_CODE = freeze({
  OK: "FEATURE_SELECTION_INSPECTION_OK",
  CONTRACT: "FEATURE_SELECTION_CONTRACT_MISMATCH",
  INPUT: "FEATURE_SELECTION_INVALID_INPUT",
  MODE: "FEATURE_SELECTION_INVALID_MODE",
  PRIMARY: "FEATURE_SELECTION_INVALID_PRIMARY",
  REFERENCE: "FEATURE_SELECTION_INVALID_REFERENCE",
  OWNER: "FEATURE_SELECTION_OWNER_MISMATCH",
  STALE: "FEATURE_SELECTION_STALE_REVISION",
  DUPLICATE: "FEATURE_SELECTION_DUPLICATE_IDENTIFIER",
  MISSING: "FEATURE_SELECTION_FEATURE_NOT_FOUND",
  LIFECYCLE: "FEATURE_SELECTION_LIFECYCLE_REJECTED",
  BUDGET: "FEATURE_SELECTION_RESOURCE_LIMIT",
  PRESENTATION: "FEATURE_SELECTION_PRESENTATION_REJECTED",
  CONTENT: "FEATURE_SELECTION_CONTENT_MISMATCH",
  EXPECTATION: "FEATURE_SELECTION_EXPECTATION_REJECTED",
});
const C = FEATURE_SELECTION_CODE,
  P = FEATURE_SELECTION_LIMITS;
const GATES = FEATURE_SELECTION_GATES,
  BLOCKERS = FEATURE_SELECTION_BLOCKERS;
export const FEATURE_SELECTION_REQUEST_FIELDS = freeze([
  "mode",
  "workspace",
  "registryRevision",
  "primaryFeatureId",
  "references",
]);
// Selection-local wrapper, not a FEATURE_REFERENCE_DESCRIPTOR. The upstream
// reference-descriptor validator deliberately disallows feature-to-feature links.
export const FEATURE_SELECTION_TARGET_FIELDS = freeze(["reference", "owner"]);
export const FEATURE_SELECTION_SNAPSHOT_FIELDS = freeze([
  "contractVersion",
  "presentationSnapshot",
  "request",
  "entries",
  "dependencyFirstIds",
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
function need(ok, code, upstream = null) {
  if (!ok) throw new Fault(code, upstream);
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
    FEATURE_PRESENTATION_CONTRACT_VERSION === 1 &&
    FEATURE_PRESENTATION_MODE === "contract-only" &&
    FEATURE_PRESENTATION_POLICY.presentationOnly === true &&
    FEATURE_PRESENTATION_POLICY.allowMutation === false &&
    FEATURE_REFERENCE_TYPE.FEATURE === "feature" &&
    same(FEATURE_COORDINATES, {
      handedness: "right",
      upAxis: "Y",
      lengthUnit: "mm",
      angleUnit: "rad",
    }) &&
    gatesMatch(GATES, FEATURE_PRESENTATION_GATES) &&
    GATES.phase3DeferredSteps === 5 &&
    GATES.technicalAcceptance === "pending" &&
    GATES.executionAuthorized === false &&
    GATES.workspaceMutationAuthorized === false &&
    GATES.runtimeVerified === false &&
    Object.values(FEATURE_SELECTION_RESTRICTIONS).every((v) => v === false)
  );
}
function budget(usage) {
  need(validateFeatureResourceBudget(usage).valid === true, C.BUDGET);
}
function knownUpstream(code) {
  return Object.values(FEATURE_PRESENTATION_CODE).includes(code) ? code : null;
}
function result(code, selection = null, upstreamCode = null) {
  return freeze({
    code,
    upstreamCode,
    selection,
    acceptedForInspection: selection !== null,
    structurallyValid: selection !== null,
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
function report(code, details = {}, upstreamCode = null) {
  const r = freeze({
    code,
    upstreamCode,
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
function owner(value) {
  return (
    exact(value, FEATURE_OWNER_FIELDS) &&
    isFeatureIdentifier(value.workspaceId) &&
    isFeatureRevision(value.workspaceRevision)
  );
}
function readRequest(input) {
  need(compatible(), C.CONTRACT);
  const r = copy(input);
  need(exact(r, FEATURE_SELECTION_REQUEST_FIELDS), C.INPUT);
  need(owner(r.workspace), C.OWNER);
  need(isFeatureRevision(r.registryRevision), C.STALE);
  need(
    Object.values(K).includes(r.mode) && Array.isArray(r.references),
    C.MODE,
  );
  const count = r.references.length;
  need(count <= P.maxSelected, C.BUDGET);
  need(
    (r.mode === K.NONE && count === 0) ||
      (r.mode === K.SINGLE && count === 1) ||
      (r.mode === K.MULTIPLE && count >= 2),
    C.MODE,
  );
  const identifiers = new Set();
  for (const target of r.references) {
    need(exact(target, FEATURE_SELECTION_TARGET_FIELDS), C.REFERENCE);
    need(owner(target.owner) && same(target.owner, r.workspace), C.OWNER);
    const ref = target.reference;
    const vr = validateFeatureReference(ref);
    need(
      vr.structurallyValid === true &&
        vr.errorCount === 0 &&
        vr.executionAuthorized === false &&
        ref.type === FEATURE_REFERENCE_TYPE.FEATURE &&
        ref.resolved === false,
      C.REFERENCE,
    );
    need(!identifiers.has(ref.id), C.DUPLICATE);
    identifiers.add(ref.id);
  }
  need(
    count === 0
      ? r.primaryFeatureId === null
      : isFeatureIdentifier(r.primaryFeatureId) &&
          identifiers.has(r.primaryFeatureId),
    C.PRIMARY,
  );
  budget({ features: count, references: count });
  return freeze({
    ...r,
    references: freeze(
      [...r.references].sort((a, b) =>
        compareFeatureIdentifiers(a.reference.id, b.reference.id),
      ),
    ),
  });
}

// Validates request shape only; does not resolve, activate or persist selection.
export function validateFeatureSelectionRequest(input) {
  try {
    return report(C.OK, {
      request: readRequest(input),
      capturedRowsMatched: false,
    });
  } catch (e) {
    return report(e instanceof Fault ? e.code : C.INPUT);
  }
}
function project(request, presentation) {
  const ps = presentation.snapshot;
  need(same(request.workspace, ps.workspace), C.OWNER);
  need(request.registryRevision === ps.registryRevision, C.STALE);
  const entries = [];
  for (const target of request.references) {
    const ref = target.reference;
    const row = presentation.getRow(ref.id, ps);
    need(row !== null, C.MISSING);
    need(same(row.owner, target.owner), C.OWNER);
    need(row.revision === ref.revision, C.STALE);
    need(
      !FEATURE_SELECTION_POLICY.rejectLifecycleStatuses.includes(
        row.lifecycleStatus,
      ),
      C.LIFECYCLE,
    );
    const checked = presentation.inspectRow(ref.id, ps, {
      workspaceId: target.owner.workspaceId,
      expectedWorkspaceRevision: target.owner.workspaceRevision,
      expectedFeatureRevision: ref.revision,
    });
    need(
      checked.acceptedForInspection === true &&
        checked.structurallyValid === true &&
        gatesMatch(checked, FEATURE_PRESENTATION_GATES),
      C.EXPECTATION,
      knownUpstream(checked.code),
    );
    entries.push(
      freeze({
        reference: ref,
        owner: target.owner,
        row,
        primary: ref.id === request.primaryFeatureId,
        capturedRowMatched: true,
        referenceResolved: false,
        liveSelected: false,
        executionAuthorized: false,
      }),
    );
  }
  entries.sort((a, b) => a.row.presentationIndex - b.row.presentationIndex);
  const selected = new Set(entries.map((e) => e.reference.id));
  const dependencyFirstIds = freeze(
    presentation.getDependencyFirstIds(ps).filter((id) => selected.has(id)),
  );
  need(dependencyFirstIds.length === entries.length, C.CONTRACT);
  const summary = freeze({
    mode: request.mode,
    selectedCount: entries.length,
    primaryFeatureId: request.primaryFeatureId,
    capturedFeatureCount: ps.summary.features,
    capturedRowsMatched: true,
    liveSelectionVerified: false,
  });
  return { entries: freeze(entries), dependencyFirstIds, summary };
}
function makeSelection(snapshot, presentation, snapshotBytes) {
  const index = new Map(snapshot.entries.map((e) => [e.reference.id, e]));
  const ids = freeze(snapshot.entries.map((e) => e.reference.id));
  const refs = freeze(snapshot.entries.map((e) => e.reference));
  const rows = freeze(snapshot.entries.map((e) => e.row));
  const current = (expected) => expected === snapshot;
  function getEntry(id, expected, revision) {
    if (!current(expected) || !isFeatureIdentifier(id)) return null;
    const entry = index.get(id) ?? null;
    return entry &&
      (revision === undefined ||
        (isFeatureRevision(revision) && entry.reference.revision === revision))
      ? entry
      : null;
  }
  function inspectEntry(id, expected, expectation) {
    if (!current(expected)) return report(C.STALE);
    const entry = getEntry(id, expected);
    if (!entry) return report(C.MISSING);
    const r = presentation.inspectRow(id, presentation.snapshot, expectation);
    if (
      !r.acceptedForInspection ||
      !r.structurallyValid ||
      !gatesMatch(r, FEATURE_PRESENTATION_GATES)
    )
      return report(C.EXPECTATION, {}, knownUpstream(r.code));
    return report(C.OK, {
      entry,
      capturedRowMatched: true,
      revisionSnapshotMatched: true,
    });
  }
  function compareSnapshot(input) {
    try {
      const s = copy(input);
      need(
        exact(s, FEATURE_SELECTION_SNAPSHOT_FIELDS) &&
          s.contractVersion === FEATURE_SELECTION_CONTRACT_VERSION &&
          gatesMatch(s, GATES),
        C.CONTRACT,
      );
      need(
        same(s.presentationSnapshot, snapshot.presentationSnapshot),
        C.STALE,
      );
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
    getEntries: (expected) => (current(expected) ? snapshot.entries : EMPTY),
    getSelectedIds: (expected) => (current(expected) ? ids : EMPTY),
    getSelectedReferences: (expected) => (current(expected) ? refs : EMPTY),
    getSelectedRows: (expected) => (current(expected) ? rows : EMPTY),
    getDependencyFirstIds: (expected) =>
      current(expected) ? snapshot.dependencyFirstIds : EMPTY,
    getEntry,
    getPrimary: (expected) =>
      getEntry(snapshot.request.primaryFeatureId, expected),
    isSelected: (id, expected, revision) =>
      getEntry(id, expected, revision) !== null,
    getSummary: (expected) => (current(expected) ? snapshot.summary : null),
    inspectEntry,
    compareSnapshot,
    ...GATES,
  });
}

// All anchors are independently supplied. Never trust a caller-owned manager.
// eslint-disable-next-line max-params -- arguments are the independently supplied snapshot anchors.
export function createFeatureSelection(
  request,
  presentationSnapshot,
  treeSnapshot,
  graphSnapshot,
  suppressionSnapshot,
  regenerationSnapshot,
  historySnapshot,
  workspace,
  registryRevision,
) {
  try {
    const r = readRequest(request);
    const rebuilt = validateFeaturePresentationSnapshot(
      presentationSnapshot,
      treeSnapshot,
      graphSnapshot,
      suppressionSnapshot,
      regenerationSnapshot,
      historySnapshot,
      workspace,
      registryRevision,
    );
    need(
      rebuilt.acceptedForInspection === true &&
        rebuilt.structurallyValid === true &&
        rebuilt.presentation !== null &&
        gatesMatch(rebuilt, FEATURE_PRESENTATION_GATES),
      C.PRESENTATION,
      knownUpstream(rebuilt.code),
    );
    const presentation = rebuilt.presentation,
      projection = project(r, presentation);
    const snapshot = copy({
      contractVersion: FEATURE_SELECTION_CONTRACT_VERSION,
      presentationSnapshot: presentation.snapshot,
      request: r,
      ...projection,
      ...GATES,
    });
    const snapshotBytes = size(snapshot);
    budget({ snapshotBytes });
    return result(C.OK, makeSelection(snapshot, presentation, snapshotBytes));
  } catch (e) {
    return reject(e);
  }
}
// eslint-disable-next-line max-params -- arguments mirror createFeatureSelection's public contract.
export function validateFeatureSelectionSnapshot(
  input,
  expectedRequest,
  expectedPresentationSnapshot,
  treeSnapshot,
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
      exact(s, FEATURE_SELECTION_SNAPSHOT_FIELDS) &&
        s.contractVersion === FEATURE_SELECTION_CONTRACT_VERSION &&
        gatesMatch(s, GATES),
      C.CONTRACT,
    );
    need(same(s.presentationSnapshot, expectedPresentationSnapshot), C.STALE);
    need(same(s.request, readRequest(expectedRequest)), C.CONTENT);
    const r = createFeatureSelection(
      expectedRequest,
      expectedPresentationSnapshot,
      treeSnapshot,
      graphSnapshot,
      suppressionSnapshot,
      regenerationSnapshot,
      historySnapshot,
      workspace,
      registryRevision,
    );
    if (!r.acceptedForInspection) return r;
    need(same(s, r.selection.snapshot), C.CONTENT);
    return r;
  } catch (e) {
    return reject(e);
  }
}
export function featureSelectionDiagnostics(modules = {}) {
  const upstream = featurePresentationDiagnostics(modules);
  const structurallyValid = compatible() && upstream.structurallyValid === true;
  return freeze({
    code: structurallyValid ? C.OK : C.CONTRACT,
    structurallyValid,
    localCompatibilityVerified: structurallyValid,
    policy: FEATURE_SELECTION_POLICY,
    coordinates: FEATURE_COORDINATES,
    limits: P,
    blockers: BLOCKERS,
    upstream,
    ...GATES,
  });
}

// eslint-disable-next-line max-lines-per-function -- checks share fixtures and result aggregation.
export function runFeatureSelectionSelfChecks() {
  const checks = [],
    w = { workspaceId: "w", workspaceRevision: 2 };
  const make = (id = "a", deps = []) =>
    createFeatureDescriptor({
      id,
      category: FEATURE_CATEGORY.EXTRUDE,
      label: id,
      owner: w,
      parameters: [],
      dependencies: deps,
      references: [],
      metadata: { description: "" },
    });
  const dep = (id) =>
    createFeatureDependency(createFeatureReference(id, "feature", 0), w);
  const target = (id, revision = 0, targetOwner = w) => ({
    reference: createFeatureReference(id, "feature", revision),
    owner: targetOwner,
  });
  const selectionMode = (references) => {
    if (references.length === 0) return K.NONE;
    if (references.length === 1) return K.SINGLE;
    return K.MULTIPLE;
  };
  const request = (
    references = [target("a")],
    primaryFeatureId = references[0]?.reference.id ?? null,
    mode = selectionMode(references),
    workspace = w,
    registryRevision = 0,
  ) => ({ mode, workspace, registryRevision, primaryFeatureId, references });
  const diamond = () => [
    make("d", [dep("b"), dep("c")]),
    make("c", [dep("a")]),
    make("b", [dep("a")]),
    make(),
  ];
  const snapshotOf = (manager) => manager?.snapshot ?? null;
  function context(rows, revision = 0) {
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
      [],
    ).manager;
    const m = createFeatureRegenerationManager(
      snapshotOf(g),
      w,
      revision,
      snapshotOf(s),
      [],
    ).manager;
    const h = createFeatureHistoryManager(
      snapshotOf(g),
      w,
      revision,
      snapshotOf(s),
      snapshotOf(m),
      [],
    ).manager;
    const t = createFeatureTree(
      snapshotOf(g),
      w,
      revision,
      snapshotOf(s),
      snapshotOf(m),
      snapshotOf(h),
    ).tree;
    const args = [
      snapshotOf(t),
      snapshotOf(g),
      snapshotOf(s),
      snapshotOf(m),
      snapshotOf(h),
      w,
      revision,
    ];
    const p = createFeaturePresentation(...args).presentation;
    return [snapshotOf(p), ...args];
  }
  const multi = () => request([target("c"), target("d"), target("b")], "d");
  let anchor, cache;
  const base = () => {
    if (!anchor) anchor = context(diamond());
    return anchor;
  };
  const build = (r = multi(), args = base()) =>
    createFeatureSelection(r, ...args);
  const view = () => {
    if (!cache) cache = build().selection;
    return cache;
  };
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
  check("diagnostics", () => featureSelectionDiagnostics().structurallyValid);
  check("request shape only", () => {
    const r = validateFeatureSelectionRequest(request());
    return ok(r) && !r.capturedRowsMatched;
  });
  check("empty selection", () => {
    const m = build(request([])).selection;
    return m.stats.selectedCount === 0 && m.getPrimary(m.snapshot) === null;
  });
  check("empty registry", () => ok(build(request([]), context([]))));
  check("single selection", () => {
    const m = build(request()).selection;
    return (
      same(m.getSelectedIds(m.snapshot), ["a"]) &&
      m.getPrimary(m.snapshot).primary
    );
  });
  check("multiple selection", () => view().stats.selectedCount === 3);
  check("explicit primary", () => {
    const m = view();
    return m.getPrimary(m.snapshot).reference.id === "d";
  });
  check("presentation order", () => {
    const m = view();
    return same(m.getSelectedIds(m.snapshot), ["b", "d", "c"]);
  });
  check("dependency first order", () => {
    const m = view();
    return same(m.getDependencyFirstIds(m.snapshot), ["b", "c", "d"]);
  });
  check("canonical request order", () =>
    same(
      view().snapshot,
      build(request([target("b"), target("d"), target("c")], "d")).selection
        .snapshot,
    ),
  );
  check("reference remains unresolved", () => {
    const m = view();
    return (
      m.getSelectedReferences(m.snapshot).every((r) => r.resolved === false) &&
      m.snapshot.entries.every((e) => !e.referenceResolved && !e.liveSelected)
    );
  });
  check("selected row identity", () => {
    const m = view();
    return m
      .getSelectedRows(m.snapshot)
      .every((row) => m.isSelected(row.featureId, m.snapshot, row.revision));
  });
  check("nonselected feature", () => {
    const m = view();
    return !m.isSelected("a", m.snapshot);
  });
  check("unknown selection", () => {
    const m = view();
    return m.getEntry("missing", m.snapshot) === null;
  });
  check("wrong revision selector", () => {
    const m = view();
    return !m.isSelected("d", m.snapshot, 1);
  });
  check(
    "invalid mode",
    () => build({ ...request(), mode: "unknown" }).code === C.MODE,
  );
  check(
    "single cannot contain two",
    () =>
      build(request([target("a"), target("b")], "a", K.SINGLE)).code === C.MODE,
  );
  check(
    "multiple needs two",
    () => build(request([target("a")], "a", K.MULTIPLE)).code === C.MODE,
  );
  check(
    "none cannot contain references",
    () => build(request([target("a")], null, K.NONE)).code === C.MODE,
  );
  check(
    "none requires null primary",
    () => build(request([], "a")).code === C.PRIMARY,
  );
  check(
    "explicit primary required",
    () => build(request([target("a")], null)).code === C.PRIMARY,
  );
  check(
    "primary must be selected",
    () => build(request([target("a")], "d")).code === C.PRIMARY,
  );
  check(
    "duplicate references",
    () => build(request([target("a"), target("a")], "a")).code === C.DUPLICATE,
  );
  check(
    "duplicate different revision",
    () =>
      build(request([target("a"), target("a", 1)], "a")).code === C.DUPLICATE,
  );
  check("unsupported reference type", () => {
    const x = {
      reference: createFeatureReference("a", "geometry", 0),
      owner: w,
    };
    return build(request([x])).code === C.REFERENCE;
  });
  check("forged resolved flag", () => {
    const x = target("a");
    return (
      build(request([{ ...x, reference: { ...x.reference, resolved: true } }]))
        .code === C.REFERENCE
    );
  });
  check(
    "missing owner",
    () =>
      build(request([{ reference: target("a").reference }])).code ===
      C.REFERENCE,
  );
  check(
    "foreign target owner",
    () =>
      build(request([target("a", 0, { ...w, workspaceId: "other" })])).code ===
      C.OWNER,
  );
  check("foreign request workspace", () => {
    const other = { ...w, workspaceId: "other" };
    return (
      build(request([target("a", 0, other)], "a", K.SINGLE, other)).code ===
      C.OWNER
    );
  });
  check("stale workspace revision", () => {
    const later = { ...w, workspaceRevision: 3 };
    return (
      build(request([target("a", 0, later)], "a", K.SINGLE, later)).code ===
      C.OWNER
    );
  });
  check(
    "stale registry revision",
    () => build({ ...request(), registryRevision: 1 }).code === C.STALE,
  );
  check(
    "stale feature revision",
    () => build(request([target("a", 1)])).code === C.STALE,
  );
  check(
    "missing feature",
    () => build(request([target("missing")])).code === C.MISSING,
  );
  check(
    "disposed captured row rejected",
    () =>
      build(request(), context([{ ...make(), lifecycleStatus: S.DISPOSED }]))
        .code === C.LIFECYCLE,
  );
  check(
    "stale captured row rejected",
    () =>
      build(request(), context([{ ...make(), lifecycleStatus: S.STALE }]))
        .code === C.LIFECYCLE,
  );
  check(
    "missing presentation anchor",
    () => build(request(), [null, ...base().slice(1)]).code === C.PRESENTATION,
  );
  check("foreign selector anchor", () => {
    const m = view();
    return m.getEntries(build().selection.snapshot).length === 0;
  });
  check("missing selector anchor", () => view().getEntries().length === 0);
  check("copied selector anchor", () => {
    const m = view();
    return m.getPrimary({ ...m.snapshot }) === null;
  });
  check("revision inspection", () => {
    const m = view();
    return ok(
      m.inspectEntry("d", m.snapshot, {
        workspaceId: "w",
        expectedWorkspaceRevision: 2,
        expectedFeatureRevision: 0,
      }),
    );
  });
  check("stale inspection", () => {
    const m = view();
    return (
      m.inspectEntry("d", m.snapshot, {
        workspaceId: "w",
        expectedWorkspaceRevision: 2,
        expectedFeatureRevision: 1,
      }).code === C.EXPECTATION
    );
  });
  check("snapshot equality", () => {
    const m = view();
    return ok(m.compareSnapshot(JSON.parse(encoded(m.snapshot))));
  });
  check("snapshot rebuild", () =>
    ok(validateFeatureSelectionSnapshot(view().snapshot, multi(), ...base())),
  );
  check(
    "different expected request",
    () =>
      validateFeatureSelectionSnapshot(view().snapshot, request(), ...base())
        .code === C.CONTENT,
  );
  check("tampered entries", () => {
    const m = view();
    return m.compareSnapshot({ ...m.snapshot, entries: [] }).code === C.CONTENT;
  });
  check("tampered primary", () => {
    const m = view();
    return (
      m.compareSnapshot({
        ...m.snapshot,
        request: { ...m.snapshot.request, primaryFeatureId: "c" },
      }).code === C.CONTENT
    );
  });
  check("forged commit gate", () => {
    const m = view();
    return (
      m.compareSnapshot({ ...m.snapshot, selectionCommitted: true }).code ===
      C.CONTRACT
    );
  });
  check("tampered presentation", () => {
    const args = base();
    return bad(build(request(), [{ ...args[0], rows: [] }, ...args.slice(1)]));
  });
  check("request accessor rejected", () => {
    let called = false;
    const r = {
      ...request(),
      get references() {
        called = true;
        return [];
      },
    };
    return bad(validateFeatureSelectionRequest(r)) && !called;
  });
  check("selected count limit", () => {
    const refs = Array.from({ length: P.maxSelected + 1 }, (_, i) =>
      target(`f${i}`),
    );
    return validateFeatureSelectionRequest(request(refs)).code === C.BUDGET;
  });
  check("oversized snapshot rejected", () => {
    const m = view();
    return (
      m.compareSnapshot({
        ...m.snapshot,
        extra: "x".repeat(P.maxSnapshotBytes + 1),
      }).code === C.BUDGET
    );
  });
  check("immutable entries", () => {
    const m = view();
    return (
      Object.isFrozen(m) &&
      Object.isFrozen(m.snapshot) &&
      Object.isFrozen(m.getPrimary(m.snapshot).reference) &&
      Object.isFrozen(m.getSelectedRows(m.snapshot))
    );
  });
  check("snapshot byte count", () => {
    const m = view();
    return m.stats.snapshotBytes === size(m.snapshot);
  });
  check("no live selection methods", () =>
    ["select", "deselect", "clear", "toggle", "commit", "persist"].every(
      (k) => !own(view(), k),
    ),
  );
  check("preserve gates and restrictions", () => {
    const r = featureSelectionDiagnostics();
    return (
      r.structurallyValid &&
      r.phase3DeferredSteps === 5 &&
      r.technicalAcceptance === "pending" &&
      !r.selectionCommitted &&
      !r.workspaceSelectionMutationExecuted &&
      !r.executionAuthorized &&
      Object.values(FEATURE_SELECTION_RESTRICTIONS).every((v) => v === false)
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

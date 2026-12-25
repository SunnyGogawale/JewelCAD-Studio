// JewelCAD Studio 6.3.14 — detached feature inspection only.
// No property editor, parameter binding, native resolution or runtime commands.
import {
  FEATURE_COORDINATES,
  FEATURE_RESOURCE_LIMITS,
  validateFeatureResourceBudget,
} from "../config/featureConfig.js";
import {
  FEATURE_CATEGORY,
  FEATURE_PARAMETER_KIND,
  FEATURE_SUPPRESSION_STATUS,
  FEATURE_REGENERATION_STATUS,
} from "../constants/featureConstants.js";
import {
  isFeatureIdentifier,
  isFeatureRevision,
  validateFeatureDescriptor,
  createFeatureReference,
  createFeatureDescriptor,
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
import { createFeatureRegenerationManager } from "./featureRegeneration.js";
import {
  FEATURE_HISTORY_KIND,
  createFeatureHistoryEntry,
  createFeatureHistoryManager,
} from "./featureHistory.js";
import { createFeatureTree } from "./featureTree.js";
import { createFeaturePresentation } from "./featurePresentation.js";
import {
  FEATURE_SELECTION_CONTRACT_VERSION,
  FEATURE_SELECTION_MODE,
  FEATURE_SELECTION_KIND,
  FEATURE_SELECTION_POLICY,
  FEATURE_SELECTION_LIMITS,
  FEATURE_SELECTION_GATES,
  FEATURE_SELECTION_RESTRICTIONS,
  FEATURE_SELECTION_BLOCKERS,
  FEATURE_SELECTION_CODE,
  createFeatureSelection,
  validateFeatureSelectionSnapshot,
  featureSelectionDiagnostics,
} from "./featureSelection.js";
import {
  canonicalSerialize,
  immutableCopy,
} from "../geometry/geometryUtils.js";

const freeze = Object.freeze,
  own = Object.hasOwn,
  EMPTY = freeze([]);
const L = FEATURE_RESOURCE_LIMITS,
  K = FEATURE_PARAMETER_KIND;
const A = FEATURE_SUPPRESSION_STATUS,
  R = FEATURE_REGENERATION_STATUS;
export const FEATURE_INSPECTION_VERSION = "1.0.0";
export const FEATURE_INSPECTION_CONTRACT_VERSION = 1;
export const FEATURE_INSPECTION_PHASE = "6.3.14";
export const FEATURE_INSPECTION_MODE = "contract-only";
export const FEATURE_INSPECTION_COORDINATES = FEATURE_COORDINATES;
export const FEATURE_INSPECTION_COMPARISON = freeze({
  EMPTY: "empty",
  COMMON: "common",
  MIXED: "mixed",
  PARTIAL: "partial",
});
const Q = FEATURE_INSPECTION_COMPARISON;
export const FEATURE_INSPECTION_POLICY = freeze({
  detachedOnly: true,
  readOnly: true,
  requireRebuiltSelection: true,
  compareParametersBy: freeze(["category", "id", "type", "kind"]),
  parameterComparison: "exact-declared-scalar",
  allowCrossFeatureEditing: false,
  allowMutation: false,
  allowExecution: false,
});
export const FEATURE_INSPECTION_GATES = freeze({
  ...FEATURE_SELECTION_GATES,
  inspectionIntegrationVerified: false,
  authoritativeInspectionRevisionVerified: false,
  inspectionRuntimeVerified: false,
  featureEditingExecuted: false,
  inspectionCommitted: false,
});
export const FEATURE_INSPECTION_RESTRICTIONS = FEATURE_SELECTION_RESTRICTIONS;
export const FEATURE_INSPECTION_BLOCKERS = freeze([
  ...FEATURE_SELECTION_BLOCKERS,
  "FEATURE_INSPECTION_LIVE_INTEGRATION_UNVERIFIED",
  "FEATURE_INSPECTION_AUTHORITATIVE_REVISION_UNVERIFIED",
]);
export const FEATURE_INSPECTION_LIMITS = freeze({
  maxInspected: FEATURE_SELECTION_LIMITS.maxSelected,
  maxParametersPerFeature: L.parametersPerFeature,
  maxParameterOccurrences: Math.min(
    L.payloadNodes,
    L.features * L.parametersPerFeature,
  ),
  maxDependencies: Math.min(L.dependencies, L.dependencyEdges),
  maxReferences: L.references,
  maxHistoryEntries: L.historyEntries,
  maxPlanSteps: Math.min(L.regenerationPlanSteps, L.operations, L.references),
  maxSnapshotBytes: L.snapshotBytes,
  maxReportBytes: L.snapshotBytes,
});
export const FEATURE_INSPECTION_CODE = freeze({
  OK: "FEATURE_INSPECTION_INSPECTION_OK",
  CONTRACT: "FEATURE_INSPECTION_CONTRACT_MISMATCH",
  INPUT: "FEATURE_INSPECTION_INVALID_INPUT",
  SELECTION: "FEATURE_INSPECTION_SELECTION_REJECTED",
  FEATURE: "FEATURE_INSPECTION_FEATURE_NOT_FOUND",
  OWNER: "FEATURE_INSPECTION_OWNER_MISMATCH",
  STALE: "FEATURE_INSPECTION_STALE_REVISION",
  CONTENT: "FEATURE_INSPECTION_CONTENT_MISMATCH",
  BUDGET: "FEATURE_INSPECTION_RESOURCE_LIMIT",
  EXPECTATION: "FEATURE_INSPECTION_EXPECTATION_REJECTED",
});
const C = FEATURE_INSPECTION_CODE,
  P = FEATURE_INSPECTION_LIMITS;
const GATES = FEATURE_INSPECTION_GATES,
  BLOCKERS = FEATURE_INSPECTION_BLOCKERS;
export const FEATURE_INSPECTION_SNAPSHOT_FIELDS = freeze([
  "contractVersion",
  "selectionSnapshot",
  "entries",
  "parameterComparisons",
  "summary",
  ...Object.keys(GATES),
]);
const commonFields = freeze([
  "category",
  "lifecycleStatus",
  "validationStatus",
  "suppressionStatus",
  "regenerationStatus",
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
    FEATURE_SELECTION_CONTRACT_VERSION === 1 &&
    FEATURE_SELECTION_MODE === "contract-only" &&
    FEATURE_SELECTION_POLICY.detachedOnly === true &&
    FEATURE_SELECTION_POLICY.allowLiveSelection === false &&
    same(FEATURE_COORDINATES, {
      handedness: "right",
      upAxis: "Y",
      lengthUnit: "mm",
      angleUnit: "rad",
    }) &&
    gatesMatch(GATES, FEATURE_SELECTION_GATES) &&
    GATES.phase3DeferredSteps === 5 &&
    GATES.technicalAcceptance === "pending" &&
    GATES.executionAuthorized === false &&
    GATES.workspaceMutationAuthorized === false &&
    GATES.runtimeVerified === false &&
    Object.values(FEATURE_INSPECTION_RESTRICTIONS).every((v) => v === false)
  );
}
function budget(usage) {
  need(validateFeatureResourceBudget(usage).valid === true, C.BUDGET);
}
function knownUpstream(code) {
  return Object.values(FEATURE_SELECTION_CODE).includes(code) ? code : null;
}
function result(code, inspection = null, upstreamCode = null) {
  return freeze({
    code,
    upstreamCode,
    inspection,
    acceptedForInspection: inspection !== null,
    structurallyValid: inspection !== null,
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
function keyed(items, field) {
  const map = new Map();
  for (const item of items) {
    need(!map.has(item[field]), C.CONTENT);
    map.set(item[field], item);
  }
  return map;
}
function unit(kind) {
  if ([K.LENGTH, K.RADIUS, K.COORDINATE].includes(kind))
    return FEATURE_COORDINATES.lengthUnit;
  if (kind === K.ANGLE) return FEATURE_COORDINATES.angleUnit;
  return null; // Degree is polynomial degree, not an angular unit.
}
function classify(values, total) {
  if (!total) return freeze({ state: Q.EMPTY, value: null });
  if (values.length !== total) return freeze({ state: Q.PARTIAL, value: null });
  const equal = values.every((v) => same(v, values[0]));
  return freeze({
    state: equal ? Q.COMMON : Q.MIXED,
    value: equal ? values[0] : null,
  });
}
function parameterKey(category, p) {
  return JSON.stringify([category, p.id, p.type, p.kind]);
}

function validateSelectedFeature(selected, features, registry) {
  const id = selected.reference.id,
    row = selected.row,
    descriptor = features.get(id);
  need(descriptor && row.featureId === id, C.FEATURE);
  need(
    same(descriptor.owner, selected.owner) &&
      same(row.owner, descriptor.owner) &&
      same(descriptor.owner, registry.workspace),
    C.OWNER,
  );
  need(
    descriptor.revision === selected.reference.revision &&
      row.revision === descriptor.revision,
    C.STALE,
  );
  const checked = validateFeatureDescriptor(descriptor, registry.workspace);
  need(
    checked.structurallyValid === true &&
      checked.errorCount === 0 &&
      checked.executionAuthorized === false &&
      selected.reference.resolved === false &&
      selected.liveSelected === false &&
      selected.referenceResolved === false,
    C.CONTENT,
  );
  for (const key of [
    "category",
    "label",
    "lifecycleStatus",
    "suppressionStatus",
    "regenerationStatus",
  ]) {
    need(same(row[key], descriptor[key]), C.CONTENT);
  }
  need(
    same(
      descriptor.dependencies
        .map((dependency) => dependency.reference.id)
        .sort(compareFeatureIdentifiers),
      row.prerequisiteIds,
    ),
    C.CONTENT,
  );
  return { id, row, descriptor };
}
function validateSelectionEvidence(id, row, proposals, plans, history) {
  const suppression = proposals.get(id) ?? null,
    plan = plans.get(id) ?? null,
    evidence = freeze(history.get(id) ?? []);
  need(
    (suppression?.to ?? null) === row.pendingSuppressionTarget &&
      (plan?.status ?? null) === row.plannedRegenerationStatus &&
      evidence.length === row.historyEvidenceCount,
    C.CONTENT,
  );
  need(
    !suppression ||
      (suppression.committed === false &&
        suppression.executionAuthorized === false &&
        suppression.dependencyImpactReviewed === false),
    C.CONTENT,
  );
  need(
    !plan ||
      (plan.regenerationReady === false &&
        (!plan.proposal ||
          (plan.proposal.committed === false &&
            plan.proposal.executionAuthorized === false))),
    C.CONTENT,
  );
  return { suppression, plan, evidence };
}
function updateInspectionUsage(descriptor, evidence, suppression, plan, totals) {
  need(descriptor.parameters.length <= P.maxParametersPerFeature, C.BUDGET);
  totals.parameters += descriptor.parameters.length;
  totals.dependencies += descriptor.dependencies.length;
  totals.references += descriptor.references.length + descriptor.dependencies.length;
  totals.historyEntries += evidence.length;
  totals.planSteps += plan?.proposal?.steps.length ?? 0;
  need(
    totals.parameters <= P.maxParameterOccurrences &&
      totals.dependencies <= P.maxDependencies &&
      totals.references + totals.planSteps <= P.maxReferences &&
      totals.historyEntries <= P.maxHistoryEntries &&
      totals.planSteps <= P.maxPlanSteps,
    C.BUDGET,
  );
  totals.suppressions += Number(suppression?.to === A.SUPPRESSED);
  totals.restorations += Number(suppression?.to === A.ACTIVE);
  totals.planned += Number(plan?.status === R.PLANNED);
  totals.blocked += Number(plan?.status === R.BLOCKED);
}
function addParameterComparisons(descriptor, parameters, comparisons) {
  for (const parameter of parameters) {
    const key = parameterKey(descriptor.category, parameter);
    if (!comparisons.has(key)) {
      comparisons.set(key, {
        category: descriptor.category,
        id: parameter.id,
        type: parameter.type,
        kind: parameter.kind,
        unit: parameter.unit,
        values: [],
      });
    }
    comparisons.get(key).values.push(parameter.value);
  }
}
function createInspectionEntry(selected, descriptor, row, suppression, plan, evidence) {
  const parameters = freeze(
    [...descriptor.parameters]
      .sort((a, b) => compareFeatureIdentifiers(a.id, b.id))
      .map((parameter) =>
        freeze({
          ...parameter,
          unit: unit(parameter.kind),
          editable: false,
          semanticsVerified: false,
        }),
      ),
  );
  const properties = freeze({
    featureId: descriptor.id,
    revision: descriptor.revision,
    owner: descriptor.owner,
    label: descriptor.label,
    category: descriptor.category,
    lifecycleStatus: descriptor.lifecycleStatus,
    validationStatus: descriptor.validationStatus,
    suppressionStatus: descriptor.suppressionStatus,
    regenerationStatus: descriptor.regenerationStatus,
    description: descriptor.metadata.description,
    materialized: false,
    editable: false,
  });
  return freeze({
    properties,
    primary: selected.primary,
    parameters,
    dependencies: descriptor.dependencies,
    references: descriptor.references,
    dependentIds: row.dependentIds,
    prerequisiteIds: row.prerequisiteIds,
    additionalPrerequisiteIds: row.additionalPrerequisiteIds,
    suppressionProposal: suppression,
    regenerationRecord: plan,
    historyEvidence: evidence,
    historyRevisionCoverage: row.historyRevisionCoverage,
    historicalProvenanceVerified: false,
    parameterSemanticsVerified: false,
    regenerationReady: false,
    executionAuthorized: false,
  });
}

function project(selection) {
  // Only rebuilt snapshots are accepted here. Do not consume caller-owned methods.
  const ss = selection.snapshot,
    ps = ss.presentationSnapshot;
  const hs = ps.treeSnapshot.historySnapshot,
    rs = hs.regenerationSnapshot;
  const su = rs.suppressionSnapshot,
    registry = su.graphSnapshot.registrySnapshot;
  need(
    same(registry.workspace, ss.request.workspace) &&
      same(ps.workspace, registry.workspace),
    C.OWNER,
  );
  need(
    registry.registryRevision === ss.request.registryRevision &&
      ps.registryRevision === registry.registryRevision,
    C.STALE,
  );
  const features = keyed(registry.features, "id"),
    proposals = keyed(su.proposals, "featureId");
  const plans = keyed(rs.records, "featureId"),
    history = new Map(),
    historyIds = new Set();
  need(hs.entries.length <= P.maxHistoryEntries, C.BUDGET);
  for (const e of hs.entries) {
    need(
      !historyIds.has(e.historyId) &&
        e.recorded === false &&
        e.committed === false &&
        e.executionAuthorized === false,
      C.CONTENT,
    );
    historyIds.add(e.historyId);
    if (!history.has(e.featureId)) history.set(e.featureId, []);
    history.get(e.featureId).push(
      freeze({
        historyId: e.historyId,
        kind: e.kind,
        sourceRevision: e.sourceRevision,
        targetRevision: e.targetRevision,
        recorded: false,
        committed: false,
        executionAuthorized: false,
      }),
    );
  }
  const selected = selection.getEntries(ss),
    entries = [],
    comparisons = new Map();
  need(selected.length <= P.maxInspected, C.BUDGET);
  const totals = {
    parameters: 0,
    dependencies: 0,
    references: 0,
    historyEntries: 0,
    planSteps: 0,
    suppressions: 0,
    restorations: 0,
    planned: 0,
    blocked: 0,
  };
  for (const selectedEntry of selected) {
    const { id, row, descriptor } = validateSelectedFeature(
      selectedEntry,
      features,
      registry,
    );
    const { suppression, plan, evidence } = validateSelectionEvidence(
      id,
      row,
      proposals,
      plans,
      history,
    );
    updateInspectionUsage(descriptor, evidence, suppression, plan, totals);
    const declaredParameters = createInspectionEntry(
      selectedEntry,
      descriptor,
      row,
      suppression,
      plan,
      evidence,
    );
    addParameterComparisons(descriptor, declaredParameters.parameters, comparisons);
    entries.push(declaredParameters);
  }
  const parameterComparisons = freeze(
    [...comparisons.keys()].sort().map((key) => {
      const { values, ...descriptor } = comparisons.get(key);
      return freeze({
        ...descriptor,
        presentCount: values.length,
        selectedCount: selected.length,
        ...classify(values, selected.length),
        editable: false,
        semanticsVerified: false,
      });
    }),
  );
  const commonProperties = freeze(
    Object.fromEntries(
      commonFields.map((key) => [
        key,
        classify(
          entries.map((e) => e.properties[key]),
          selected.length,
        ),
      ]),
    ),
  );
  const summary = freeze({
    mode: ss.request.mode,
    inspectedCount: entries.length,
    primaryFeatureId: ss.request.primaryFeatureId,
    parameterOccurrences: totals.parameters,
    dependencyOccurrences: totals.dependencies,
    referenceOccurrences: totals.references,
    historyEvidenceEntries: totals.historyEntries,
    regenerationStepOccurrences: totals.planSteps,
    pendingSuppressions: totals.suppressions,
    pendingRestorations: totals.restorations,
    plannedRegenerations: totals.planned,
    blockedRegenerations: totals.blocked,
    commonProperties,
    editable: false,
    liveInspectionVerified: false,
  });
  budget({
    features: entries.length,
    dependencies: totals.dependencies,
    dependencyEdges: totals.dependencies,
    references: totals.references + totals.planSteps,
    historyEntries: totals.historyEntries,
    regenerationPlanSteps: totals.planSteps,
    operations: totals.planSteps,
  });
  return { entries: freeze(entries), parameterComparisons, summary };
}
function makeInspection(snapshot, selection, snapshotBytes) {
  const entries = new Map(
    snapshot.entries.map((e) => [e.properties.featureId, e]),
  );
  const ids = freeze(snapshot.entries.map((e) => e.properties.featureId));
  const current = (expected) => expected === snapshot;
  const parameters = new Map(
    snapshot.entries.map((e) => [
      e.properties.featureId,
      keyed(e.parameters, "id"),
    ]),
  );
  function getEntry(id, expected, revision) {
    if (!current(expected) || !isFeatureIdentifier(id)) return null;
    const entry = entries.get(id) ?? null;
    return entry &&
      (revision === undefined ||
        (isFeatureRevision(revision) && revision === entry.properties.revision))
      ? entry
      : null;
  }
  function inspectEntry(id, expected, expectation) {
    if (!current(expected)) return report(C.STALE);
    const entry = getEntry(id, expected);
    if (!entry) return report(C.FEATURE);
    const r = selection.inspectEntry(id, selection.snapshot, expectation);
    if (
      !r.acceptedForInspection ||
      !r.structurallyValid ||
      !gatesMatch(r, FEATURE_SELECTION_GATES)
    )
      return report(C.EXPECTATION, {}, knownUpstream(r.code));
    return report(C.OK, { entry, revisionSnapshotMatched: true });
  }
  function compareSnapshot(input) {
    try {
      const s = copy(input);
      need(
        exact(s, FEATURE_INSPECTION_SNAPSHOT_FIELDS) &&
          s.contractVersion === FEATURE_INSPECTION_CONTRACT_VERSION &&
          gatesMatch(s, GATES),
        C.CONTRACT,
      );
      need(same(s.selectionSnapshot, snapshot.selectionSnapshot), C.STALE);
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
    getInspectedIds: (expected) => (current(expected) ? ids : EMPTY),
    getPrimary: (expected) =>
      getEntry(snapshot.summary.primaryFeatureId, expected),
    getEntry,
    getProperties: (id, expected) => getEntry(id, expected)?.properties ?? null,
    getParameters: (id, expected) =>
      getEntry(id, expected)?.parameters ?? EMPTY,
    getParameter: (id, parameterId, expected) =>
      getEntry(id, expected) && isFeatureIdentifier(parameterId)
        ? (parameters.get(id).get(parameterId) ?? null)
        : null,
    getDependencies: (id, expected) =>
      getEntry(id, expected)?.dependencies ?? EMPTY,
    getReferences: (id, expected) =>
      getEntry(id, expected)?.references ?? EMPTY,
    getSuppressionProposal: (id, expected) =>
      getEntry(id, expected)?.suppressionProposal ?? null,
    getRegenerationRecord: (id, expected) =>
      getEntry(id, expected)?.regenerationRecord ?? null,
    getHistoryEvidence: (id, expected) =>
      getEntry(id, expected)?.historyEvidence ?? EMPTY,
    getParameterComparisons: (expected) =>
      current(expected) ? snapshot.parameterComparisons : EMPTY,
    getSummary: (expected) => (current(expected) ? snapshot.summary : null),
    inspectEntry,
    compareSnapshot,
    ...GATES,
  });
}

// Arguments follow validateFeatureSelectionSnapshot, including independent anchors.
// eslint-disable-next-line max-params -- anchors are intentionally supplied independently.
export function createFeatureInspection(
  selectionSnapshot,
  expectedRequest,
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
    need(compatible(), C.CONTRACT);
    const rebuilt = validateFeatureSelectionSnapshot(
      selectionSnapshot,
      expectedRequest,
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
        rebuilt.selection !== null &&
        gatesMatch(rebuilt, FEATURE_SELECTION_GATES),
      C.SELECTION,
      knownUpstream(rebuilt.code),
    );
    const selection = rebuilt.selection,
      projection = project(selection);
    const snapshot = copy({
      contractVersion: FEATURE_INSPECTION_CONTRACT_VERSION,
      selectionSnapshot: selection.snapshot,
      ...projection,
      ...GATES,
    });
    const snapshotBytes = size(snapshot);
    budget({ snapshotBytes });
    return result(C.OK, makeInspection(snapshot, selection, snapshotBytes));
  } catch (e) {
    return reject(e);
  }
}
// eslint-disable-next-line max-params -- arguments mirror createFeatureInspection's public contract.
export function validateFeatureInspectionSnapshot(
  input,
  expectedSelectionSnapshot,
  expectedRequest,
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
    const s = copy(input);
    need(
      exact(s, FEATURE_INSPECTION_SNAPSHOT_FIELDS) &&
        s.contractVersion === FEATURE_INSPECTION_CONTRACT_VERSION &&
        gatesMatch(s, GATES),
      C.CONTRACT,
    );
    need(same(s.selectionSnapshot, expectedSelectionSnapshot), C.STALE);
    const r = createFeatureInspection(
      expectedSelectionSnapshot,
      expectedRequest,
      presentationSnapshot,
      treeSnapshot,
      graphSnapshot,
      suppressionSnapshot,
      regenerationSnapshot,
      historySnapshot,
      workspace,
      registryRevision,
    );
    if (!r.acceptedForInspection) return r;
    need(same(s, r.inspection.snapshot), C.CONTENT);
    return r;
  } catch (e) {
    return reject(e);
  }
}
export function featureInspectionDiagnostics(modules = {}) {
  const upstream = featureSelectionDiagnostics(modules);
  const structurallyValid = compatible() && upstream.structurallyValid === true;
  return freeze({
    code: structurallyValid ? C.OK : C.CONTRACT,
    structurallyValid,
    localCompatibilityVerified: structurallyValid,
    policy: FEATURE_INSPECTION_POLICY,
    coordinates: FEATURE_COORDINATES,
    limits: P,
    blockers: BLOCKERS,
    upstream,
    ...GATES,
  });
}

// eslint-disable-next-line max-lines-per-function -- checks share fixtures and result aggregation.
export function runFeatureInspectionSelfChecks() {
  const checks = [],
    w = { workspaceId: "w", workspaceRevision: 2 },
    M = FEATURE_SELECTION_KIND;
  const param = (id = "height", value = 5, kind = K.LENGTH) => ({
    id,
    type: "number",
    kind,
    value,
  });
  const make = (
    id = "a",
    parameters = [param()],
    dependencies = [],
    category = FEATURE_CATEGORY.EXTRUDE,
  ) =>
    createFeatureDescriptor({
      id,
      category,
      label: id,
      owner: w,
      parameters,
      dependencies,
      references: [],
      metadata: { description: "" },
    });
  const dep = (id) =>
    createFeatureDependency(createFeatureReference(id, "feature", 0), w);
  const target = (d) => ({
    reference: createFeatureReference(d.id, "feature", d.revision),
    owner: d.owner,
  });
  const exp = (d) => createFeatureRevisionExpectation(d);
  const diamond = () => [
    make("d", [param()], [dep("b"), dep("c")]),
    make("c", [param()], [dep("a")]),
    make("b", [param()], [dep("a")]),
    make(),
  ];
  const snapshotOf = (manager) => manager?.snapshot ?? null;
  const selectionMode = (selected) => {
    if (selected.length === 0) return M.NONE;
    if (selected.length === 1) return M.SINGLE;
    return M.MULTIPLE;
  };
  function context(
    rows,
    selected = rows,
    proposals = [],
    requests = [],
    history = [],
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
      history,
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
    const request = {
      mode: selectionMode(selected),
      workspace: w,
      registryRevision: revision,
      primaryFeatureId: selected.length ? selected[0].id : null,
      references: selected.map(target),
    };
    const anchors = [request, snapshotOf(p), ...args];
    const sel = createFeatureSelection(...anchors).selection;
    return [snapshotOf(sel), ...anchors];
  }
  const build = (...args) => createFeatureInspection(...context(...args));
  const view = (...args) => build(...args).inspection;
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
  check("diagnostics", () => featureInspectionDiagnostics().structurallyValid);
  check("empty registry and inspection", () => {
    const m = view([]);
    return m.stats.inspectedCount === 0 && m.getPrimary(m.snapshot) === null;
  });
  check(
    "empty common property",
    () => view([]).stats.commonProperties.category.state === Q.EMPTY,
  );
  check(
    "empty selection in nonempty registry",
    () => view([make()], []).stats.inspectedCount === 0,
  );
  check("single feature", () => {
    const m = view([make()]);
    return (
      m.stats.mode === M.SINGLE &&
      m.getPrimary(m.snapshot).properties.featureId === "a"
    );
  });
  check("multiple feature order", () => {
    const m = dview();
    return (
      same(m.getInspectedIds(m.snapshot), ["a", "b", "d", "c"]) &&
      m.stats.mode === M.MULTIPLE
    );
  });
  check("explicit primary preserved", () => {
    const m = dview();
    return m.getPrimary(m.snapshot).properties.featureId === "d";
  });
  check("captured property metadata", () => {
    const m = view([make()]);
    return (
      m.getProperties("a", m.snapshot).description === "" &&
      !m.getProperties("a", m.snapshot).editable
    );
  });
  check("parameter length unit", () => {
    const m = dview(),
      p = m.getParameter("a", "height", m.snapshot);
    return (
      p.value === 5 && p.unit === "mm" && !p.editable && !p.semanticsVerified
    );
  });
  check("angle radian and degree unclassified unit", () => {
    const m = view([
      make("a", [param("angle", 1, K.ANGLE), param("degree", 2, K.DEGREE)]),
    ]);
    return (
      m.getParameter("a", "angle", m.snapshot).unit === "rad" &&
      m.getParameter("a", "degree", m.snapshot).unit === null
    );
  });
  check("common scalar", () => {
    const m = dview(),
      p = m.getParameterComparisons(m.snapshot)[0];
    return p.state === Q.COMMON && p.value === 5 && p.presentCount === 4;
  });
  check("mixed scalar", () => {
    const m = view([make(), make("b", [param("height", 7)])]);
    return m.getParameterComparisons(m.snapshot)[0].state === Q.MIXED;
  });
  check("partial scalar", () => {
    const m = view([make(), make("b", [])]);
    return m.getParameterComparisons(m.snapshot)[0].state === Q.PARTIAL;
  });
  check("different categories remain separate", () => {
    const m = view([
      make(),
      make("b", [param()], [], FEATURE_CATEGORY.PRIMITIVE),
    ]);
    return (
      m.getParameterComparisons(m.snapshot).length === 2 &&
      m.getParameterComparisons(m.snapshot).every((p) => p.state === Q.PARTIAL)
    );
  });
  check("different parameter kinds remain separate", () => {
    const m = view([make(), make("b", [param("height", 1, K.ANGLE)])]);
    return m.getParameterComparisons(m.snapshot).length === 2;
  });
  check(
    "common lifecycle property",
    () => dview().stats.commonProperties.lifecycleStatus.state === Q.COMMON,
  );
  check(
    "mixed category property",
    () =>
      view([make(), make("b", [], [], FEATURE_CATEGORY.PRIMITIVE)]).stats
        .commonProperties.category.state === Q.MIXED,
  );
  check("dependency inspection", () => {
    const m = dview();
    return same(
      m.getDependencies("d", m.snapshot).map((x) => x.reference.id),
      ["b", "c"],
    );
  });
  check("dependency count", () => dview().stats.dependencyOccurrences === 4);
  check("suppression proposal distinct", () => {
    const a = make(),
      m = view(
        [a],
        [a],
        [createFeatureSuppressionDescriptor(a, exp(a), A.SUPPRESSED)],
      );
    return (
      m.getSuppressionProposal("a", m.snapshot).to === A.SUPPRESSED &&
      m.getProperties("a", m.snapshot).suppressionStatus === A.ACTIVE &&
      m.stats.pendingSuppressions === 1
    );
  });
  check("restoration proposal distinct", () => {
    const a = { ...make(), suppressionStatus: A.SUPPRESSED },
      m = view(
        [a],
        [a],
        [createFeatureSuppressionDescriptor(a, exp(a), A.ACTIVE)],
      );
    return (
      m.getSuppressionProposal("a", m.snapshot).to === A.ACTIVE &&
      m.stats.pendingRestorations === 1
    );
  });
  check("planned regeneration", () => {
    const a = make(),
      m = view([a], [a], [], [{ featureId: a.id, expectation: exp(a) }]);
    return (
      m.getRegenerationRecord("a", m.snapshot).status === R.PLANNED &&
      m.getProperties("a", m.snapshot).regenerationStatus === R.UNPLANNED &&
      !m.getRegenerationRecord("a", m.snapshot).regenerationReady
    );
  });
  check("blocked regeneration", () => {
    const a = { ...make(), suppressionStatus: A.SUPPRESSED },
      m = view([a], [a], [], [{ featureId: a.id, expectation: exp(a) }]);
    return (
      m.getRegenerationRecord("a", m.snapshot).status === R.BLOCKED &&
      m.stats.blockedRegenerations === 1
    );
  });
  check("history evidence", () => {
    const a = make(),
      b = { ...a, revision: 1 },
      h = createFeatureHistoryEntry({
        kind: FEATURE_HISTORY_KIND.REVISION,
        current: a,
        candidate: b,
        expectation: exp(a),
        proposal: null,
      }),
      m = view([b], [b], [], [], [h]);
    return (
      m.getHistoryEvidence("a", m.snapshot).length === 1 &&
      m.getHistoryEvidence("a", m.snapshot)[0].targetRevision === 1 &&
      !m.getEntry("a", m.snapshot).historicalProvenanceVerified
    );
  });
  check("no evidence is not provenance", () => {
    const m = dview();
    return (
      m.getHistoryEvidence("a", m.snapshot).length === 0 &&
      !m.getEntry("a", m.snapshot).historicalProvenanceVerified
    );
  });
  check("nonselected feature unavailable", () => {
    const a = make(),
      m = view([a, make("b")], [a]);
    return m.getEntry("b", m.snapshot) === null;
  });
  check("missing parameter", () => {
    const m = dview();
    return m.getParameter("a", "missing", m.snapshot) === null;
  });
  check("wrong feature revision", () => {
    const m = dview();
    return m.getEntry("a", m.snapshot, 1) === null;
  });
  check("copied selector anchor", () => {
    const m = dview();
    return m.getEntries({ ...m.snapshot }).length === 0;
  });
  check("missing selector anchor", () => dview().getEntries().length === 0);
  check("revision inspection", () => {
    const m = dview();
    return ok(m.inspectEntry("a", m.snapshot, exp(make())));
  });
  check("stale revision inspection", () => {
    const m = dview();
    return (
      m.inspectEntry("a", m.snapshot, {
        ...exp(make()),
        expectedFeatureRevision: 1,
      }).code === C.EXPECTATION
    );
  });
  check("foreign owner inspection", () => {
    const m = dview();
    return (
      m.inspectEntry("a", m.snapshot, { ...exp(make()), workspaceId: "other" })
        .code === C.EXPECTATION
    );
  });
  check("snapshot comparison", () => {
    const m = dview();
    return ok(m.compareSnapshot(JSON.parse(encoded(m.snapshot))));
  });
  check("snapshot rebuild", () => {
    const args = context([make()]),
      m = createFeatureInspection(...args).inspection;
    return ok(validateFeatureInspectionSnapshot(m.snapshot, ...args));
  });
  check("changed selection anchor", () => {
    const a = make(),
      m = view([a]),
      args = context([a], []);
    return (
      validateFeatureInspectionSnapshot(m.snapshot, ...args).code === C.STALE
    );
  });
  check("tampered selection", () => {
    const args = context([make()]);
    return (
      createFeatureInspection({ ...args[0], entries: [] }, ...args.slice(1))
        .code === C.SELECTION
    );
  });
  check("missing selection", () => {
    const args = context([make()]);
    return createFeatureInspection(null, ...args.slice(1)).code === C.SELECTION;
  });
  check("stale registry", () => {
    const args = context([make()]);
    return bad(createFeatureInspection(...args.slice(0, -1), 1));
  });
  check("tampered entries", () => {
    const m = dview();
    return m.compareSnapshot({ ...m.snapshot, entries: [] }).code === C.CONTENT;
  });
  check("tampered comparisons", () => {
    const m = dview();
    return (
      m.compareSnapshot({ ...m.snapshot, parameterComparisons: [] }).code ===
      C.CONTENT
    );
  });
  check("forged editing gate", () => {
    const m = dview();
    return (
      m.compareSnapshot({ ...m.snapshot, featureEditingExecuted: true })
        .code === C.CONTRACT
    );
  });
  check("accessor not invoked", () => {
    const m = dview();
    let called = false;
    const x = {
      ...m.snapshot,
      get entries() {
        called = true;
        return [];
      },
    };
    return bad(m.compareSnapshot(x)) && !called;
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
  check("immutable inspection", () => {
    const m = dview();
    return (
      Object.isFrozen(m) &&
      Object.isFrozen(m.snapshot) &&
      Object.isFrozen(m.getParameter("a", "height", m.snapshot)) &&
      Object.isFrozen(m.getParameterComparisons(m.snapshot))
    );
  });
  check("snapshot byte count", () => {
    const m = dview();
    return m.stats.snapshotBytes === size(m.snapshot);
  });
  check("no editing methods", () =>
    ["edit", "setParameter", "commit", "regenerate", "persist"].every(
      (k) => !own(dview(), k),
    ),
  );
  check("preserve gates and restrictions", () => {
    const r = featureInspectionDiagnostics();
    return (
      r.structurallyValid &&
      r.phase3DeferredSteps === 5 &&
      r.technicalAcceptance === "pending" &&
      !r.featureEditingExecuted &&
      !r.inspectionCommitted &&
      !r.executionAuthorized &&
      Object.values(FEATURE_INSPECTION_RESTRICTIONS).every((v) => v === false)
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

// JewelCAD Studio 6.3.5 — detached validation, never CAD execution.
// Only ordinary serializable data is supported, not proxies or live objects.
import {
  FEATURE_COORDINATES,
  FEATURE_RESOURCE_LIMITS,
  FEATURE_GRAPH_POLICY,
  FEATURE_RESTRICTIONS,
  validateFeatureResourceBudget,
} from "../config/featureConfig.js";
import {
  FEATURE_CATEGORY,
  FEATURE_REFERENCE_TYPE,
  FEATURE_LIFECYCLE_STATUS,
  FEATURE_SUPPRESSION_STATUS,
  FEATURE_VALIDATION_CODE,
  isFeatureCategory,
} from "../constants/featureConstants.js";
import {
  validateFeatureParameter,
  validateFeatureDescriptor,
  validateFeatureDescriptorCollection,
  validateFeatureRevisionExpectation,
  validateFeatureRevisionProposal,
  createFeatureDescriptor,
  createFeatureReference,
  createFeatureDependency,
  createFeatureReferenceDescriptor,
  isFeatureIdentifier,
  isFeatureRevision,
} from "./featureTypes.js";
import {
  FEATURE_UTILS_CONTRACT_VERSION,
  FEATURE_UTILS_GATES,
  FEATURE_UTILS_RESTRICTIONS,
  FEATURE_UTILS_BLOCKERS,
  FEATURE_UTILS_CODE,
  validateFeatureUtilsCompatibility,
  validateFeatureRevisionToken,
  createFeatureRevisionExpectation,
  createFeatureRevisionToken,
  featureUtilsDiagnostics,
} from "./featureUtils.js";
import {
  canonicalSerialize,
  immutableCopy,
} from "../geometry/geometryUtils.js";
import {
  GEOMETRY_VALIDATION_CONTRACT_VERSION,
  GEOMETRY_VALIDATION_GATES,
  validateGeometryParameters,
} from "../geometry/geometryValidation.js";
import {
  GEOMETRY_REFERENCES_CONTRACT_VERSION,
  GEOMETRY_REFERENCES_GATES,
  GEOMETRY_REFERENCE_CODES,
  createGeometryReferenceResolver,
} from "../geometry/geometryReferences.js";
import {
  createTopologyVertex,
  createTopologyGeometryReference,
} from "../topology/topologyTypes.js";

const freeze = Object.freeze,
  own = Object.hasOwn;
const V = FEATURE_VALIDATION_CODE,
  L = FEATURE_RESOURCE_LIMITS;
const T = FEATURE_REFERENCE_TYPE,
  G = GEOMETRY_REFERENCE_CODES;
const encoder = new TextEncoder();
export const FEATURE_VALIDATION_VERSION = "1.0.0";
export const FEATURE_VALIDATION_CONTRACT_VERSION = 1;
export const FEATURE_VALIDATION_PHASE = "6.3.5";
export const FEATURE_VALIDATION_MODE = "contract-only";
export const FEATURE_VALIDATION_GATES = freeze({
  ...FEATURE_UTILS_GATES,
  crossDomainGraphVerified: false,
  operationPayloadBindingVerified: false,
});
export const FEATURE_VALIDATION_RESTRICTIONS = FEATURE_UTILS_RESTRICTIONS;
export const FEATURE_VALIDATION_BLOCKERS = freeze([
  ...FEATURE_UTILS_BLOCKERS,
  "FEATURE_OPERATION_PAYLOAD_BINDING_UNVERIFIED",
  "FEATURE_CROSS_DOMAIN_GRAPH_UNVERIFIED",
]);
export const FEATURE_VALIDATION_LIMITS = L;
export const FEATURE_VALIDATION_LOCAL_CODE = freeze({
  PARAMETER_BINDING: "FEATURE_PARAMETER_BINDING_UNVERIFIED",
  WORKSPACE_PENDING: "FEATURE_WORKSPACE_SNAPSHOT_PENDING",
  TARGETS_PENDING: "FEATURE_REFERENCE_TARGETS_PENDING",
  EXTERNAL_PENDING: "FEATURE_EXTERNAL_NAMESPACE_UNVERIFIED",
  CROSS_DOMAIN_PENDING: "FEATURE_CROSS_DOMAIN_DEPENDENCIES_PENDING",
  REGENERATION_PENDING: "FEATURE_DEPENDENCY_REGENERATION_READINESS_PENDING",
  GEOMETRY_PAYLOAD: "FEATURE_PRIMITIVE_GEOMETRY_PAYLOAD_REJECTED",
  REFERENCE_SNAPSHOT: "FEATURE_REFERENCE_SNAPSHOT_REJECTED",
});
const C = FEATURE_VALIDATION_LOCAL_CODE;
// Independently reviewed geometryValidation.js solid payload subtypes only.
export const FEATURE_PRIMITIVE_PAYLOAD_SUBTYPES = freeze([
  "box",
  "cylinder",
  "cone",
  "sphere",
  "torus",
]);
// No feature parameter-ID to operation-payload binding was confirmed.
export const FEATURE_PARAMETER_CONTRACTS = freeze(
  Object.fromEntries(
    Object.values(FEATURE_CATEGORY).map((category) => [
      category,
      freeze({
        category,
        scalarContractVerified: true,
        operationPayloadBindingVerified: false,
        requiredParameterIds: null,
        detachedSolidPayloadInspection: category === FEATURE_CATEGORY.PRIMITIVE,
      }),
    ]),
  ),
);

class Fault extends Error {
  constructor(code, path) {
    super(code);
    this.code = code;
    this.path = path;
  }
}
function need(ok, code, path) {
  if (!ok) throw new Fault(code, path);
}
function copy(input, max, path) {
  try {
    return immutableCopy(input, max);
  } catch {
    throw new Fault(V.CONTRACT_MISMATCH, path);
  }
}
function bytes(input, max, path) {
  try {
    return encoder.encode(canonicalSerialize(input, max)).length;
  } catch {
    throw new Fault(V.RESOURCE_LIMIT, path);
  }
}
function same(a, b) {
  try {
    return (
      canonicalSerialize(a, L.descriptorBytes) ===
      canonicalSerialize(b, L.descriptorBytes)
    );
  } catch {
    return false;
  }
}
function record(value, required, optional, path) {
  need(
    value !== null &&
      typeof value === "object" &&
      !Array.isArray(value) &&
      required.every((k) => own(value, k)) &&
      Object.keys(value).every(
        (k) => required.includes(k) || optional.includes(k),
      ),
    V.CONTRACT_MISMATCH,
    path,
  );
}
function list(value, limit, path) {
  need(Array.isArray(value), V.CONTRACT_MISMATCH, path);
  need(value.length <= limit, V.RESOURCE_LIMIT, path);
}
function budget(usage, path = "$.budget") {
  need(
    validateFeatureResourceBudget(usage).valid === true,
    V.RESOURCE_LIMIT,
    path,
  );
}
function workspace(input) {
  const w = copy(input, 4096, "$.workspace");
  record(w, ["workspaceId", "workspaceRevision"], [], "$.workspace");
  need(
    isFeatureIdentifier(w.workspaceId) &&
      isFeatureRevision(w.workspaceRevision),
    V.CONTRACT_MISMATCH,
    "$.workspace",
  );
  return w;
}
function denied(gates) {
  return (
    gates.executionAuthorized === false &&
    gates.runtimeVerified === false &&
    gates.materialized === false &&
    gates.technicalAcceptance === "pending"
  );
}
function ensureContracts() {
  need(
    FEATURE_UTILS_CONTRACT_VERSION === 1 &&
      GEOMETRY_VALIDATION_CONTRACT_VERSION === 1 &&
      GEOMETRY_REFERENCES_CONTRACT_VERSION === 1 &&
      denied(FEATURE_UTILS_GATES) &&
      denied(GEOMETRY_VALIDATION_GATES) &&
      denied(GEOMETRY_REFERENCES_GATES) &&
      same(FEATURE_RESTRICTIONS, FEATURE_VALIDATION_RESTRICTIONS) &&
      Object.values(FEATURE_VALIDATION_RESTRICTIONS).every(
        (v) => v === false,
      ) &&
      validateFeatureUtilsCompatibility().structurallyValid === true &&
      FEATURE_GRAPH_POLICY.directed === true &&
      FEATURE_GRAPH_POLICY.acyclic === true &&
      FEATURE_GRAPH_POLICY.rejectSelfDependency === true &&
      FEATURE_GRAPH_POLICY.rejectDuplicateIdentifiers === true &&
      FEATURE_GRAPH_POLICY.rejectDuplicateEdges === true &&
      FEATURE_GRAPH_POLICY.requireExistingDependencies === true &&
      FEATURE_GRAPH_POLICY.requireSameWorkspace === true &&
      FEATURE_GRAPH_POLICY.requireExpectedDependencyRevision === true &&
      FEATURE_GRAPH_POLICY.allowImplicitDependencyCreation === false &&
      Object.keys(FEATURE_PARAMETER_CONTRACTS).length === 10 &&
      same(FEATURE_COORDINATES, {
        handedness: "right",
        upAxis: "Y",
        lengthUnit: "mm",
        angleUnit: "rad",
      }),
    V.CONTRACT_MISMATCH,
    "$.upstream",
  );
}
function checked(report, path) {
  // Never interpret an upstream structural pass as technical acceptance.
  const code = report?.issues?.find((i) => i.severity === "error")?.code;
  need(
    report?.structurallyValid === true &&
      report.errorCount === 0 &&
      denied(report),
    Object.values(V).includes(code) ||
      code === FEATURE_UTILS_CODE.CONTENT_MISMATCH
      ? code
      : V.CONTRACT_MISMATCH,
    path,
  );
}
function inspect(scope, run) {
  const issues = [],
    stats = {
      features: 0,
      parameters: 0,
      references: 0,
      dependencies: 0,
      dependencyEdges: 0,
      dependencyDepth: 0,
      processedNodes: 0,
      matchedDependencies: 0,
      matchedExternalReferences: 0,
      unverifiedExternalReferences: 0,
      snapshotBytes: 0,
    };
  const evidence = {
    workspaceSnapshotMatched: false,
    revisionSnapshotMatched: false,
    contentTokenMatched: false,
    detachedPrimitivePayloadChecked: false,
    detachedCycleCheckCompleted: false,
    detachedFeatureGraphValid: false,
  };
  let errorCount = 0,
    localBlockerCount = 0,
    analysisComplete = false;
  function add(code, path, severity = "error") {
    if (severity === "error") errorCount++;
    else localBlockerCount++;
    const issue = freeze({ code, path, severity });
    if (issues.length < L.diagnosticIssues) issues.push(issue);
    else if (severity === "error") {
      const i = issues.findIndex((item) => item.severity !== "error");
      if (i >= 0) issues[i] = issue;
    }
  }
  try {
    ensureContracts();
    run({ stats, evidence, add, errors: () => errorCount });
    analysisComplete = true;
  } catch (error) {
    add(
      error instanceof Fault ? error.code : V.CONTRACT_MISMATCH,
      error instanceof Fault ? error.path : "$",
    );
  }
  return freeze({
    scope,
    contractVersion: FEATURE_VALIDATION_CONTRACT_VERSION,
    structurallyValid: analysisComplete && errorCount === 0,
    analysisComplete,
    valid: false,
    complete: false,
    errorCount,
    localBlockerCount,
    blockerCount: FEATURE_VALIDATION_BLOCKERS.length + localBlockerCount,
    blockers: FEATURE_VALIDATION_BLOCKERS,
    issues: freeze(issues),
    truncated: errorCount + localBlockerCount > issues.length,
    stats: freeze(stats),
    evidence: freeze(evidence),
    ...FEATURE_VALIDATION_GATES,
  });
}

export function validateFeatureParameters(category, input) {
  return inspect("feature-parameters", (r) => {
    need(isFeatureCategory(category), V.INVALID_ENUM, "$.category");
    const p = copy(input, L.descriptorBytes, "$.parameters");
    list(p, L.parametersPerFeature, "$.parameters");
    budget({ parametersPerFeature: p.length });
    const seen = new Set();
    for (let i = 0; i < p.length; i++) {
      const path = "$.parameters[" + i + "]";
      checked(validateFeatureParameter(p[i]), path);
      need(!seen.has(p[i].id), V.DUPLICATE_IDENTIFIER, path);
      seen.add(p[i].id);
    }
    r.stats.parameters = p.length;
    r.add(C.PARAMETER_BINDING, "$.parameters", "blocker");
  });
}

// Inspect independently supplied, exact geometry payloads. Do not translate
// feature scalars into these payloads, infer defaults or authorize primitives.
export function validatePrimitiveFeaturePayload(subtype, input) {
  return inspect("primitive-geometry-payload", (r) => {
    need(
      FEATURE_PRIMITIVE_PAYLOAD_SUBTYPES.includes(subtype),
      V.INVALID_ENUM,
      "$.subtype",
    );
    const p = copy(input, L.descriptorBytes, "$.payload");
    const result = validateGeometryParameters("solid", subtype, p);
    need(
      result.structurallyValid === true &&
        result.errorCount === 0 &&
        denied(result),
      C.GEOMETRY_PAYLOAD,
      "$.payload",
    );
    r.evidence.detachedPrimitivePayloadChecked = true;
    r.add(C.PARAMETER_BINDING, "$.payload", "blocker");
  });
}

export function validateFeature(input, context) {
  return inspect("feature", (r) => {
    const d = copy(input, L.descriptorBytes, "$.feature");
    const w = context === undefined ? undefined : workspace(context);
    checked(validateFeatureDescriptor(d, w), "$.feature");
    r.evidence.workspaceSnapshotMatched = w !== undefined;
    r.stats.features = 1;
    r.stats.parameters = d.parameters.length;
    r.stats.dependencies = d.dependencies.length;
    r.stats.references = d.dependencies.length + d.references.length;
    r.stats.snapshotBytes = bytes(d, L.descriptorBytes, "$.feature");
    r.add(C.PARAMETER_BINDING, "$.feature.parameters", "blocker");
    if (w === undefined) r.add(C.WORKSPACE_PENDING, "$.workspace", "blocker");
    if (r.stats.references) r.add(C.TARGETS_PENDING, "$.feature", "blocker");
  });
}

// Local directed graph: dependent -> prerequisite. Kahn traversal uses a
// private queue, no recursion, no regeneration plan and no workspace changes.
function inspectGraph(features, r) {
  const nodes = new Map(
    features.map((d, i) => [
      d.id,
      { d, i, remaining: 0, depth: 0, parents: [] },
    ]),
  );
  const before = r.errors();
  for (const node of nodes.values()) {
    node.d.dependencies.forEach((entry, j) => {
      const path = "$.features[" + node.i + "].dependencies[" + j + "]";
      const target = nodes.get(entry.reference.id);
      if (!target) {
        r.add(V.INVALID_DEPENDENCY, path);
        return;
      }
      if (target.d.revision !== entry.reference.revision)
        r.add(V.STALE_REVISION, path);
      else r.stats.matchedDependencies++;
      if (
        node.d.suppressionStatus === FEATURE_SUPPRESSION_STATUS.ACTIVE &&
        (target.d.suppressionStatus === FEATURE_SUPPRESSION_STATUS.SUPPRESSED ||
          [
            FEATURE_LIFECYCLE_STATUS.INVALID,
            FEATURE_LIFECYCLE_STATUS.STALE,
            FEATURE_LIFECYCLE_STATUS.ARCHIVED,
            FEATURE_LIFECYCLE_STATUS.DISPOSED,
          ].includes(target.d.lifecycleStatus))
      )
        r.add(C.REGENERATION_PENDING, path, "blocker");
      node.remaining++;
      target.parents.push(node);
      r.stats.dependencyEdges++;
    });
  }
  budget({ dependencyEdges: r.stats.dependencyEdges });
  const queue = [...nodes.values()].filter((n) => n.remaining === 0);
  for (let i = 0; i < queue.length; i++) {
    const n = queue[i];
    r.stats.dependencyDepth = Math.max(r.stats.dependencyDepth, n.depth);
    if (n.depth > L.dependencyDepth)
      throw new Fault(V.RESOURCE_LIMIT, "$.dependencies");
    for (const parent of n.parents) {
      parent.depth = Math.max(parent.depth, n.depth + 1);
      if (--parent.remaining === 0) queue.push(parent);
    }
  }
  r.stats.processedNodes = queue.length;
  r.evidence.detachedCycleCheckCompleted = true;
  if (queue.length !== nodes.size) r.add(V.DEPENDENCY_CYCLE, "$.dependencies");
  r.evidence.detachedFeatureGraphValid = r.errors() === before;
}

// Use only reviewed 6.2.11 detached resolver contracts. Missing snapshots
// are blockers; supplied empty snapshots establish a missing target.
function inspectReferences(features, snapshots, w, r) {
  let resolver = null;
  if (own(snapshots, "geometries") || own(snapshots, "topologies")) {
    const result = createGeometryReferenceResolver(
      snapshots.geometries,
      snapshots.topologies,
      w,
    );
    need(
      result.acceptedForInspection === true &&
        denied(result) &&
        result.report?.structurallyValid === true &&
        result.report.errorCount === 0 &&
        result.resolver !== null,
      C.REFERENCE_SNAPSHOT,
      "$.referenceSnapshots",
    );
    resolver = result.resolver;
    if (!result.report.dependencyGraphComplete)
      r.add(C.CROSS_DOMAIN_PENDING, "$.referenceSnapshots", "blocker");
  }
  features.forEach((d, i) =>
    d.references.forEach((entry, j) => {
      const path = "$.features[" + i + "].references[" + j + "]";
      const ref = entry.reference;
      if (ref.type !== T.GEOMETRY && ref.type !== T.TOPOLOGY) {
        r.stats.unverifiedExternalReferences++;
        r.add(C.EXTERNAL_PENDING, path, "blocker");
        return;
      }
      if (!resolver) {
        r.stats.unverifiedExternalReferences++;
        r.add(C.TARGETS_PENDING, path, "blocker");
        return;
      }
      const match = resolver.resolveReference(ref, w);
      if (
        match.code === G.MATCH &&
        match.matchedByReference === true &&
        match.resolved === false &&
        denied(match)
      )
        r.stats.matchedExternalReferences++;
      else if (match.code === G.UNAVAILABLE) {
        r.stats.unverifiedExternalReferences++;
        r.add(C.TARGETS_PENDING, path, "blocker");
      } else
        r.add(
          match.code === G.STALE || match.code === G.STALE_WORKSPACE
            ? V.STALE_REVISION
            : V.INVALID_REFERENCE,
          path,
        );
    }),
  );
}

export function validateFeatureCollection(
  input,
  context,
  referenceSnapshots = {},
) {
  return inspect("feature-collection", (r) => {
    const w = workspace(context);
    const bundle = copy(
      { features: input, referenceSnapshots },
      L.snapshotBytes,
      "$",
    );
    const features = bundle.features,
      snapshots = bundle.referenceSnapshots;
    list(features, L.features, "$.features");
    record(snapshots, [], ["geometries", "topologies"], "$.referenceSnapshots");
    for (const key of Object.keys(snapshots))
      list(snapshots[key], L.features, "$.referenceSnapshots." + key);
    r.stats.snapshotBytes = bytes(
      { ...bundle, workspace: w },
      L.snapshotBytes,
      "$",
    );
    checked(validateFeatureDescriptorCollection(features, w), "$.features");
    r.evidence.workspaceSnapshotMatched = true;
    r.stats.features = features.length;
    for (const d of features) {
      r.stats.parameters += d.parameters.length;
      r.stats.dependencies += d.dependencies.length;
      r.stats.references += d.dependencies.length + d.references.length;
    }
    budget({
      features: r.stats.features,
      references: r.stats.references,
      dependencies: r.stats.dependencies,
      dependencyEdges: r.stats.dependencies,
      snapshotBytes: r.stats.snapshotBytes,
    });
    if (features.length) r.add(C.PARAMETER_BINDING, "$.features", "blocker");
    inspectGraph(features, r);
    inspectReferences(features, snapshots, w, r);
  });
}

function checkRevision(d, w, expected, token, r) {
  checked(validateFeatureDescriptor(d, w), "$.feature");
  checked(validateFeatureRevisionExpectation(d, expected), "$.expectation");
  checked(validateFeatureRevisionToken(d, token, w), "$.token");
  r.evidence.workspaceSnapshotMatched = true;
  r.evidence.revisionSnapshotMatched = true;
  r.evidence.contentTokenMatched = true;
}
export function validateFeatureSnapshotRevision(
  input,
  context,
  expectation,
  token,
) {
  return inspect("snapshot-revision", (r) => {
    const w = workspace(context);
    const v = copy({ input, expectation, token }, L.snapshotBytes, "$");
    r.stats.snapshotBytes = bytes({ ...v, workspace: w }, L.snapshotBytes, "$");
    checkRevision(v.input, w, v.expectation, v.token, r);
  });
}
export function validateFeatureRevisionChange(
  current,
  candidate,
  context,
  expectation,
  token,
) {
  return inspect("revision-change", (r) => {
    const w = workspace(context);
    const v = copy(
      { current, candidate, expectation, token },
      L.snapshotBytes,
      "$",
    );
    r.stats.snapshotBytes = bytes({ ...v, workspace: w }, L.snapshotBytes, "$");
    checkRevision(v.current, w, v.expectation, v.token, r);
    checked(
      validateFeatureRevisionProposal(v.current, v.candidate, v.expectation),
      "$.candidate",
    );
    r.add(C.PARAMETER_BINDING, "$.candidate.parameters", "blocker");
    r.add(C.TARGETS_PENDING, "$.candidate", "blocker");
  });
}

export function validateFeatureValidationCompatibility() {
  return inspect("feature-validation-compatibility", () => {});
}
export function featureValidationDiagnostics(modules = {}) {
  const compatibility = validateFeatureValidationCompatibility();
  return freeze({
    code: compatibility.structurallyValid
      ? "FEATURE_VALIDATION_LOCAL_PASS"
      : "FEATURE_VALIDATION_LOCAL_FAILURE",
    structurallyValid: compatibility.structurallyValid,
    compatibility,
    coordinates: FEATURE_COORDINATES,
    limits: FEATURE_VALIDATION_LIMITS,
    parameterContracts: FEATURE_PARAMETER_CONTRACTS,
    upstream: featureUtilsDiagnostics(modules),
    blockers: FEATURE_VALIDATION_BLOCKERS,
    ...FEATURE_VALIDATION_GATES,
  });
}

export function runFeatureValidationSelfChecks() {
  const checks = [],
    w = { workspaceId: "w", workspaceRevision: 2 };
  const p = { id: "height", type: "number", kind: "length", value: 5 };
  const ref = (id, type = "feature", revision = 0) =>
    createFeatureReference(id, type, revision);
  const dep = (id, revision = 0) =>
    createFeatureDependency(ref(id, "feature", revision), w);
  const direct = (id, type = "geometry", revision = 0) =>
    createFeatureReferenceDescriptor(ref(id, type, revision), w);
  const make = (id = "a", dependencies = [], references = []) =>
    createFeatureDescriptor({
      id,
      category: "extrude",
      label: id,
      owner: w,
      parameters: [p],
      dependencies,
      references,
      metadata: { description: "" },
    });
  const point = (id = "p") => ({
    id,
    type: "point",
    subtype: null,
    revision: 0,
    owner: w,
    coordinates: FEATURE_COORDINATES,
    parameters: { position: { x: 0, y: 0, z: 0 } },
    dependencies: [],
    contractVersion: 1,
    materialized: false,
  });
  const vertex = () =>
    createTopologyVertex({
      id: "v",
      revision: 0,
      owner: w,
      orientation: "forward",
      geometryReferences: [
        { role: "point", reference: createTopologyGeometryReference("p", 0) },
      ],
      relationships: [],
    });
  const graph = (f, s = {}) => validateFeatureCollection(f, w, s);
  const ok = (r) => r.structurallyValid && !r.valid && !r.executionAuthorized;
  const bad = (r) => !r.structurallyValid && r.errorCount > 0;
  const has = (r, code) => r.issues.some((i) => i.code === code);
  const check = (name, fn) => {
    let passed = false;
    try {
      passed = fn() === true;
    } catch {
      /* fail closed */
    }
    checks.push(freeze({ name, passed }));
  };
  check("compatibility", () => ok(validateFeatureValidationCompatibility()));
  check("all ten categories", () =>
    Object.values(FEATURE_CATEGORY).every((c) =>
      ok(validateFeatureParameters(c, [p])),
    ),
  );
  check("parameter binding pending", () =>
    has(validateFeatureParameters("extrude", [p]), C.PARAMETER_BINDING),
  );
  check("unknown category", () =>
    bad(validateFeatureParameters("unknown", [p])),
  );
  check("scalar type", () =>
    bad(validateFeatureParameters("extrude", [{ ...p, value: "5" }])),
  );
  check("negative length", () =>
    bad(validateFeatureParameters("extrude", [{ ...p, value: -1 }])),
  );
  check("nonfinite scalar", () =>
    bad(validateFeatureParameters("extrude", [{ ...p, value: Infinity }])),
  );
  check("duplicate parameters", () =>
    has(validateFeatureParameters("extrude", [p, p]), V.DUPLICATE_IDENTIFIER),
  );
  check("parameter limit", () =>
    bad(
      validateFeatureParameters(
        "extrude",
        Array(L.parametersPerFeature + 1).fill(p),
      ),
    ),
  );
  const o = { x: 0, y: 0, z: 0 },
    axis = { x: 0, y: 1, z: 0 };
  check("box payload", () =>
    ok(
      validatePrimitiveFeaturePayload("box", {
        primitiveType: "box",
        origin: o,
        width: 1,
        height: 2,
        depth: 3,
      }),
    ),
  );
  check("cylinder payload", () =>
    ok(
      validatePrimitiveFeaturePayload("cylinder", {
        primitiveType: "cylinder",
        origin: o,
        axis,
        radius: 1,
        height: 2,
      }),
    ),
  );
  check("cone payload", () =>
    ok(
      validatePrimitiveFeaturePayload("cone", {
        primitiveType: "cone",
        origin: o,
        axis,
        bottomRadius: 1,
        topRadius: 0,
        height: 2,
      }),
    ),
  );
  check("sphere payload", () =>
    ok(
      validatePrimitiveFeaturePayload("sphere", {
        primitiveType: "sphere",
        center: o,
        radius: 1,
      }),
    ),
  );
  check("torus payload", () =>
    ok(
      validatePrimitiveFeaturePayload("torus", {
        primitiveType: "torus",
        center: o,
        axis,
        majorRadius: 2,
        minorRadius: 1,
      }),
    ),
  );
  check("invalid torus", () =>
    bad(
      validatePrimitiveFeaturePayload("torus", {
        primitiveType: "torus",
        center: o,
        axis,
        majorRadius: 1,
        minorRadius: 1,
      }),
    ),
  );
  check("invalid direction", () =>
    bad(
      validatePrimitiveFeaturePayload("cylinder", {
        primitiveType: "cylinder",
        origin: o,
        axis: o,
        radius: 1,
        height: 2,
      }),
    ),
  );
  check("unsupported primitive", () =>
    bad(validatePrimitiveFeaturePayload("mesh", {})),
  );
  check("primitive schema mismatch", () =>
    bad(
      validatePrimitiveFeaturePayload("sphere", {
        primitiveType: "box",
        center: o,
        radius: 1,
      }),
    ),
  );
  check("feature structure", () => ok(validateFeature(make(), w)));
  check("workspace optional blocker", () =>
    has(validateFeature(make()), C.WORKSPACE_PENDING),
  );
  check("workspace stale", () =>
    bad(validateFeature(make(), { ...w, workspaceRevision: 3 })),
  );
  check("cross workspace", () =>
    bad(validateFeature(make(), { ...w, workspaceId: "other" })),
  );
  check("authorization claim", () =>
    bad(validateFeature({ ...make(), executionAuthorized: true }, w)),
  );
  check("coordinate drift", () =>
    bad(
      validateFeature(
        { ...make(), coordinates: { ...FEATURE_COORDINATES, upAxis: "Z" } },
        w,
      ),
    ),
  );
  check("unknown field", () =>
    bad(validateFeature({ ...make(), native: null }, w)),
  );
  check(
    "empty graph",
    () => ok(graph([])) && graph([]).evidence.detachedFeatureGraphValid,
  );
  check("acyclic graph", () => {
    const r = graph([make("b", [dep("a")]), make("a")]);
    return (
      ok(r) &&
      r.stats.dependencyDepth === 1 &&
      r.stats.matchedDependencies === 1
    );
  });
  check("diamond graph", () => {
    const r = graph([
      make("a"),
      make("b", [dep("a")]),
      make("c", [dep("a")]),
      make("d", [dep("b"), dep("c")]),
    ]);
    return (
      ok(r) && r.stats.dependencyEdges === 4 && r.stats.dependencyDepth === 2
    );
  });
  check("duplicate feature", () =>
    has(graph([make(), make()]), V.DUPLICATE_IDENTIFIER),
  );
  check("duplicate edge", () =>
    has(
      graph([make("a"), { ...make("b"), dependencies: [dep("a"), dep("a")] }]),
      V.DUPLICATE_IDENTIFIER,
    ),
  );
  check("self edge", () =>
    bad(graph([{ ...make(), dependencies: [dep("a")] }])),
  );
  check("two node cycle", () =>
    has(
      graph([make("a", [dep("b")]), make("b", [dep("a")])]),
      V.DEPENDENCY_CYCLE,
    ),
  );
  check("three node cycle", () =>
    has(
      graph([
        make("a", [dep("b")]),
        make("b", [dep("c")]),
        make("c", [dep("a")]),
      ]),
      V.DEPENDENCY_CYCLE,
    ),
  );
  check("missing target", () =>
    has(graph([make("a", [dep("missing")])]), V.INVALID_DEPENDENCY),
  );
  check("stale dependency", () =>
    has(graph([make("a"), make("b", [dep("a", 1)])]), V.STALE_REVISION),
  );
  check("cross owner dependency", () =>
    bad(
      graph([
        {
          ...make(),
          dependencies: [
            { ...dep("b"), owner: { ...w, workspaceId: "other" } },
          ],
        },
        make("b"),
      ]),
    ),
  );
  check("suppressed prerequisite", () =>
    has(
      graph([
        { ...make("a"), suppressionStatus: "suppressed" },
        make("b", [dep("a")]),
      ]),
      C.REGENERATION_PENDING,
    ),
  );
  const chain = (n) =>
    Array.from({ length: n }, (_, i) =>
      make("f" + i, i ? [dep("f" + (i - 1))] : []),
    );
  check("depth boundary", () => ok(graph(chain(L.dependencyDepth + 1))));
  check("depth overflow", () =>
    has(graph(chain(L.dependencyDepth + 2)), V.RESOURCE_LIMIT),
  );
  check("feature count budget", () =>
    bad(graph(Array(L.features + 1).fill({}))),
  );
  check("geometry match", () => {
    const r = graph([make("a", [], [direct("p")])], { geometries: [point()] });
    return (
      ok(r) &&
      r.stats.matchedExternalReferences === 1 &&
      !r.referenceResolutionVerified
    );
  });
  check("topology match", () => {
    const r = graph([make("a", [], [direct("v", "topology")])], {
      geometries: [point()],
      topologies: [vertex()],
    });
    return ok(r) && r.stats.matchedExternalReferences === 1;
  });
  check("geometry missing", () =>
    has(
      graph([make("a", [], [direct("p")])], { geometries: [] }),
      V.INVALID_REFERENCE,
    ),
  );
  check("geometry stale", () =>
    has(
      graph([make("a", [], [direct("p", "geometry", 1)])], {
        geometries: [point()],
      }),
      V.STALE_REVISION,
    ),
  );
  check("geometry unavailable", () =>
    has(graph([make("a", [], [direct("p")])]), C.TARGETS_PENDING),
  );
  check("namespace isolation", () =>
    has(
      graph([make("a", [], [direct("p", "topology")])], {
        geometries: [point()],
        topologies: [],
      }),
      V.INVALID_REFERENCE,
    ),
  );
  check("external sketch pending", () =>
    has(graph([make("a", [], [direct("s", "sketch")])]), C.EXTERNAL_PENDING),
  );
  check("external object pending", () =>
    has(graph([make("a", [], [direct("o", "object")])]), C.EXTERNAL_PENDING),
  );
  check("foreign geometry", () =>
    bad(
      graph([], {
        geometries: [{ ...point(), owner: { ...w, workspaceId: "other" } }],
      }),
    ),
  );
  check("cross-domain graph unknown", () => {
    const r = graph([], {
      geometries: [{ ...point(), dependencies: [ref("a")] }],
    });
    return (
      ok(r) && has(r, C.CROSS_DOMAIN_PENDING) && !r.crossDomainGraphVerified
    );
  });
  check("unknown snapshot field", () => bad(graph([], { objects: [] })));
  check("bounded issues", () => {
    const r = graph(
      [
        make(
          "a",
          [],
          Array.from({ length: L.diagnosticIssues + 1 }, (_, i) =>
            direct("p" + i),
          ),
        ),
      ],
      { geometries: [] },
    );
    return bad(r) && r.truncated && r.issues.length === L.diagnosticIssues;
  });
  check("snapshot match", () => {
    const d = make();
    const r = validateFeatureSnapshotRevision(
      d,
      w,
      createFeatureRevisionExpectation(d),
      createFeatureRevisionToken(d),
    );
    return ok(r) && r.evidence.contentTokenMatched && !r.liveRevisionVerified;
  });
  check("snapshot stale", () => {
    const d = make();
    return bad(
      validateFeatureSnapshotRevision(
        { ...d, revision: 1 },
        w,
        createFeatureRevisionExpectation(d),
        createFeatureRevisionToken(d),
      ),
    );
  });
  check("same revision conflict", () => {
    const d = make();
    return bad(
      validateFeatureSnapshotRevision(
        { ...d, label: "changed" },
        w,
        createFeatureRevisionExpectation(d),
        createFeatureRevisionToken(d),
      ),
    );
  });
  check("token authorization", () => {
    const d = make();
    return bad(
      validateFeatureSnapshotRevision(
        d,
        w,
        createFeatureRevisionExpectation(d),
        { ...createFeatureRevisionToken(d), authenticated: true },
      ),
    );
  });
  const revise = (d, b) =>
    validateFeatureRevisionChange(
      d,
      b,
      w,
      createFeatureRevisionExpectation(d),
      createFeatureRevisionToken(d),
    );
  check("sequential proposal", () => {
    const d = make();
    return ok(revise(d, { ...d, revision: 1 }));
  });
  check("revision jump", () => {
    const d = make();
    return bad(revise(d, { ...d, revision: 2 }));
  });
  check("identity change", () => {
    const d = make();
    return bad(revise(d, { ...d, id: "b", revision: 1 }));
  });
  check("category change", () => {
    const d = make();
    return bad(revise(d, { ...d, category: "loft", revision: 1 }));
  });
  check("invalid transition", () => {
    const d = make();
    return bad(revise(d, { ...d, lifecycleStatus: "archived", revision: 1 }));
  });
  check("accessor rejected", () => {
    let called = false;
    const d = {
      ...make(),
      get label() {
        called = true;
        return "x";
      },
    };
    return bad(validateFeature(d, w)) && !called;
  });
  check("immutable reports", () => {
    const r = graph([]);
    return (
      Object.isFrozen(r) &&
      Object.isFrozen(r.stats) &&
      Object.isFrozen(r.issues) &&
      Object.isFrozen(r.evidence)
    );
  });
  check("preserved gates", () => {
    const d = featureValidationDiagnostics();
    return (
      d.structurallyValid &&
      d.phase3DeferredSteps === 5 &&
      d.technicalAcceptance === "pending" &&
      !d.integrationVerified &&
      !d.crossDomainGraphVerified &&
      !d.executionAuthorized
    );
  });
  const passedCount = checks.filter((c) => c.passed).length;
  return freeze({
    passed: passedCount === checks.length,
    total: checks.length,
    passedCount,
    failedCount: checks.length - passedCount,
    checks: freeze(checks),
    ...FEATURE_VALIDATION_GATES,
  });
}

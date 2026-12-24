// JewelCAD 6.2.11 — detached reference inspection, never native resolution.
// Only ordinary serializable descriptors; do not pass live objects or proxies.
import {
  GEOMETRY_UTILS_COORDINATES as COORDINATES,
  GEOMETRY_UTILS_LIMITS as LIMITS,
  boundedCollection,
  immutableCopy,
  canonicalSerialize,
} from "./geometryUtils.js";
import {
  GEOMETRY_VALIDATION_CONTRACT_VERSION,
  GEOMETRY_VALIDATION_GATES,
  validateGeometryReference,
} from "./geometryValidation.js";
import {
  GEOMETRY_REGISTRY_CONTRACT_VERSION,
  GEOMETRY_REGISTRY_GATES,
  createGeometryRegistry,
} from "./geometryRegistry.js";
import {
  isTopologyIdentifier as isId,
  isTopologyRevision as isRev,
  createTopologyVertex,
  createTopologyEdge,
  createTopologyReference,
  createTopologyGeometryReference,
} from "../topology/topologyTypes.js";
import {
  TOPOLOGY_REGISTRY_CONTRACT_VERSION,
  TOPOLOGY_REGISTRY_GATES,
  TOPOLOGY_REGISTRY_LIMITS,
  createTopologyRegistry,
  topologyRegistryDiagnostics,
} from "../topology/topologyRegistry.js";

const freeze = Object.freeze,
  EMPTY = freeze([]);
export const GEOMETRY_REFERENCES_CONTRACT_VERSION = 1;
export const GEOMETRY_REFERENCE_TYPE = freeze({
  GEOMETRY: "geometry",
  TOPOLOGY: "topology",
  FEATURE: "feature",
  OBJECT: "object",
  SKETCH: "sketch",
});
const types = freeze(Object.values(GEOMETRY_REFERENCE_TYPE));
const localType = (type) => type === "geometry" || type === "topology";
// Pin the actual v1 upstream gate contracts, not future authorization values.
const baseGates = freeze({
  technicalAcceptance: "pending",
  runtimeVerified: false,
  executionAuthorized: false,
  materialized: false,
});
const geometryGates = freeze({
  ...baseGates,
  integrationVerified: false,
  workspaceMutationAuthorized: false,
});
const topologyGates = freeze({
  ...geometryGates,
  topologyGenerated: false,
  topologyContractVerified: false,
  geometryValidityVerified: false,
  manufacturingVerified: false,
  nativeOrientationVerified: false,
  continuityVerified: false,
  manifoldnessVerified: false,
  topologyValidationVerified: false,
  shellClosureVerified: false,
  topologyRegistryVerified: false,
});
export const GEOMETRY_REFERENCES_GATES = freeze({
  ...topologyGates,
  referenceResolutionVerified: false,
  dependencyCompatibilityVerified: false,
});
export const GEOMETRY_REFERENCES_LIMITS = freeze({
  maxGeometryDescriptors: LIMITS.geometries,
  maxTopologyDescriptors: TOPOLOGY_REGISTRY_LIMITS.maxDescriptors,
  maxReferenceUses:
    LIMITS.references +
    TOPOLOGY_REGISTRY_LIMITS.maxGeometryReferences +
    TOPOLOGY_REGISTRY_LIMITS.maxTopologyReferences,
  maxBatchReferences: LIMITS.references,
  maxDependencyEdges: LIMITS.dependencyEdges,
  maxDependencyDepth: LIMITS.dependencyDepth,
  maxSnapshotBytes: LIMITS.snapshotBytes,
  maxIndexBytes: LIMITS.snapshotBytes,
  maxReportBytes: LIMITS.snapshotBytes,
  maxIssues: TOPOLOGY_REGISTRY_LIMITS.maxIssues,
});
export const GEOMETRY_REFERENCE_CODES = freeze({
  MATCH: "MATCHED_DETACHED_DESCRIPTOR",
  INVALID: "INVALID_REFERENCE",
  WORKSPACE: "INVALID_WORKSPACE_CONTEXT",
  STALE_WORKSPACE: "WORKSPACE_CONTEXT_MISMATCH",
  VERSION: "REFERENCE_CONTRACT_MISMATCH",
  INPUT: "INVALID_REFERENCE_INPUT",
  GEOMETRY: "GEOMETRY_REGISTRY_REJECTED",
  TOPOLOGY: "TOPOLOGY_REGISTRY_REJECTED",
  EXTERNAL: "EXTERNAL_REFERENCE_UNVERIFIED",
  UNAVAILABLE: "REFERENCE_NAMESPACE_UNAVAILABLE",
  MISSING: "MISSING_REFERENCE_TARGET",
  STALE: "STALE_REFERENCE_REVISION",
  CYCLE: "REFERENCE_DEPENDENCY_CYCLE",
  BUDGET: "REFERENCE_RESOURCE_LIMIT",
  PENDING: "REFERENCE_UPSTREAM_CONTRACTS_PENDING",
});
const P = GEOMETRY_REFERENCES_LIMITS,
  C = GEOMETRY_REFERENCE_CODES;
const GATES = GEOMETRY_REFERENCES_GATES;
const gatesMatch = (actual, expected) =>
  actual && Object.entries(expected).every(([k, v]) => actual[k] === v);
const gateContract = (actual, expected) =>
  gatesMatch(actual, expected) &&
  Object.keys(actual).length === Object.keys(expected).length;
const compatible = () =>
  GEOMETRY_VALIDATION_CONTRACT_VERSION === 1 &&
  GEOMETRY_REGISTRY_CONTRACT_VERSION === 1 &&
  TOPOLOGY_REGISTRY_CONTRACT_VERSION === 1 &&
  gateContract(GEOMETRY_VALIDATION_GATES, baseGates) &&
  gateContract(GEOMETRY_REGISTRY_GATES, geometryGates) &&
  gateContract(TOPOLOGY_REGISTRY_GATES, topologyGates);
const key = (r) => JSON.stringify([r.type, r.id]);
const exactKey = (r) => JSON.stringify([r.type, r.id, r.revision]);
const sameOwner = (a, b) =>
  a.workspaceId === b.workspaceId &&
  a.workspaceRevision === b.workspaceRevision;
function context(input) {
  const w = immutableCopy(input, 4096);
  if (
    !w ||
    typeof w !== "object" ||
    Array.isArray(w) ||
    Object.keys(w).length !== 2 ||
    !Object.hasOwn(w, "workspaceId") ||
    !Object.hasOwn(w, "workspaceRevision") ||
    !isId(w.workspaceId) ||
    !isRev(w.workspaceRevision)
  )
    throw new TypeError(C.WORKSPACE);
  return w;
}
function readReference(input) {
  const r = immutableCopy(input, 4096);
  const report = validateGeometryReference(r);
  if (
    !compatible() ||
    report.scope !== "reference-shape" ||
    report.contractVersion !== 1 ||
    !report.structurallyValid ||
    report.errorCount !== 0 ||
    !gatesMatch(report, baseGates)
  )
    throw new TypeError(C.INVALID);
  return r;
}
export const validateGeometryReferenceContract = validateGeometryReference;
export function createReferenceDescriptor(type, id, revision) {
  if (!types.includes(type)) throw new TypeError(C.INVALID);
  return readReference({
    type,
    id,
    revision,
    contractVersion: 1,
    resolved: false,
  });
}
export const createGeometryReference = (id, revision) =>
  createReferenceDescriptor("geometry", id, revision);
export function geometryReferenceIdentityKey(input) {
  return key(readReference(input));
}
export function geometryReferenceKey(input) {
  return exactKey(readReference(input));
}
export function compareGeometryReferences(left, right) {
  const a = readReference(left),
    b = readReference(right),
    sameTarget = key(a) === key(b);
  return freeze({
    sameTarget,
    sameRevision: sameTarget && a.revision === b.revision,
  });
}

function reporter() {
  const issues = [];
  let errorCount = 0,
    blockerCount = 0;
  const stats = {
    geometries: 0,
    topologies: 0,
    referenceUses: 0,
    matchedUses: 0,
    unverifiedUses: 0,
    dependencyEdges: 0,
    dependencyDepth: 0,
    snapshotBytes: 0,
    indexBytes: 0,
  };
  function add(code, severity, source = null) {
    if (severity === "error") errorCount++;
    else blockerCount++;
    const issue = freeze({ code, severity, source });
    if (issues.length < P.maxIssues) issues.push(issue);
    else if (severity === "error") {
      const i = issues.findIndex((item) => item.severity !== "error");
      if (i >= 0) issues[i] = issue;
    }
  }
  add(C.PENDING, "blocker");
  return {
    stats,
    add,
    finish: (analysisComplete) =>
      freeze({
        scope: "geometry-reference-inspection",
        contractVersion: 1,
        structurallyValid: errorCount === 0 && analysisComplete,
        analysisComplete,
        dependencyGraphComplete:
          analysisComplete && errorCount === 0 && stats.unverifiedUses === 0,
        valid: false,
        complete: false,
        errorCount,
        blockerCount,
        truncated: errorCount + blockerCount > issues.length,
        stats: freeze(stats),
        issues: freeze(issues),
        ...GATES,
      }),
  };
}
function failure(code, report = null, upstreamReports = null) {
  return freeze({
    acceptedForInspection: false,
    resolver: null,
    code,
    report,
    upstreamReports,
    ...GATES,
  });
}
function bytes(value, limit) {
  return new TextEncoder().encode(canonicalSerialize(value, limit)).length;
}
function lookup(r, nodes, supplied) {
  if (!localType(r.type)) return { code: C.EXTERNAL, target: null };
  if (!supplied[r.type]) return { code: C.UNAVAILABLE, target: null };
  const target = nodes.get(key(r));
  if (!target) return { code: C.MISSING, target: null };
  if (target.descriptor.revision !== r.revision)
    return { code: C.STALE, target: null };
  return { code: C.MATCH, target };
}
function buildIndex(geometry, topology, workspace, supplied, report) {
  const nodes = new Map(),
    referencers = new Map();
  function capture(type, registry, rows) {
    for (const descriptor of rows) {
      const source = freeze({
        type,
        id: descriptor.id,
        revision: descriptor.revision,
        contractVersion: 1,
        resolved: false,
      });
      const uses = freeze(
        registry.getReferences(descriptor.id).map((row) =>
          freeze({
            source,
            role: row.role,
            ordinal: row.ordinal,
            orientation: type === "topology" ? row.orientation : null,
            reference:
              type === "topology"
                ? row.reference
                : freeze({
                    type: row.targetType,
                    id: row.targetId,
                    revision: row.targetRevision,
                    contractVersion: 1,
                    resolved: false,
                  }),
          }),
        ),
      );
      nodes.set(key(source), { descriptor, source, uses });
      report.stats.referenceUses += uses.length;
      if (report.stats.referenceUses > P.maxReferenceUses)
        throw new RangeError(C.BUDGET);
    }
  }
  if (geometry) capture("geometry", geometry, geometry.snapshot.geometries);
  if (topology) capture("topology", topology, topology.snapshot.topologies);
  // Bounded serialized projection; do not expose Maps or duplicate full descriptors.
  try {
    report.stats.indexBytes = bytes(
      [...nodes.values()].flatMap((n) => n.uses),
      P.maxIndexBytes,
    );
  } catch {
    throw new RangeError(C.BUDGET);
  }
  const children = new Map(),
    parents = new Map();
  for (const k of nodes.keys()) {
    children.set(k, new Set());
    parents.set(k, []);
  }
  for (const [k, node] of nodes) {
    for (const use of node.uses) {
      const ref = use.reference,
        target = lookup(ref, nodes, supplied);
      const rk = exactKey(ref);
      if (!referencers.has(rk)) referencers.set(rk, new Map());
      referencers.get(rk).set(k, node.source);
      if (target.code !== C.MATCH) {
        const pending =
          target.code === C.EXTERNAL || target.code === C.UNAVAILABLE;
        if (pending) report.stats.unverifiedUses++;
        report.add(target.code, pending ? "blocker" : "error", node.source);
        continue;
      }
      if (!sameOwner(target.target.descriptor.owner, workspace)) {
        report.add(C.STALE_WORKSPACE, "error", node.source);
        continue;
      }
      report.stats.matchedUses++;
      const tk = key(ref);
      if (!children.get(k).has(tk)) {
        children.get(k).add(tk);
        parents.get(tk).push(k);
        if (++report.stats.dependencyEdges > P.maxDependencyEdges)
          throw new RangeError(C.BUDGET);
      }
    }
  }
  // Inspect the combined declared reference DAG, not native kernel dependencies.
  const remaining = new Map(),
    depths = new Map(),
    queue = [];
  for (const [k, edges] of children) {
    remaining.set(k, edges.size);
    depths.set(k, 0);
    if (!edges.size) queue.push(k);
  }
  for (let i = 0; i < queue.length; i++) {
    const k = queue[i],
      depth = depths.get(k);
    report.stats.dependencyDepth = Math.max(
      report.stats.dependencyDepth,
      depth,
    );
    if (depth > P.maxDependencyDepth) throw new RangeError(C.BUDGET);
    for (const parent of parents.get(k)) {
      depths.set(parent, Math.max(depths.get(parent), depth + 1));
      const n = remaining.get(parent) - 1;
      remaining.set(parent, n);
      if (n === 0) queue.push(parent);
    }
  }
  if (queue.length !== nodes.size) report.add(C.CYCLE, "error");
  for (const [k, sources] of referencers)
    referencers.set(k, freeze([...sources.values()]));
  return { nodes, referencers };
}

function makeResolver(index, workspace, supplied, report, upstreamReports) {
  function workspaceCode(expected) {
    try {
      return sameOwner(context(expected), workspace) ? null : C.STALE_WORKSPACE;
    } catch {
      return C.WORKSPACE;
    }
  }
  function result(code, reference = null, target = null) {
    return freeze({
      code,
      acceptedForInspection: code === C.MATCH,
      matchedByReference: code === C.MATCH,
      reference,
      target,
      resolved: false,
      ...GATES,
    });
  }
  function inspect(input) {
    let ref;
    try {
      ref = readReference(input);
    } catch {
      return result(C.INVALID);
    }
    const match = lookup(ref, index.nodes, supplied);
    if (match.code !== C.MATCH) return result(match.code, ref);
    const d = match.target.descriptor;
    return result(
      C.MATCH,
      ref,
      freeze({
        namespace: ref.type,
        id: d.id,
        type: d.type,
        revision: d.revision,
        owner: d.owner,
      }),
    );
  }
  function resolveReference(input, expectedWorkspace) {
    const code = workspaceCode(expectedWorkspace);
    return code ? result(code) : inspect(input);
  }
  function resolveReferences(input, expectedWorkspace) {
    const denied = (code) =>
      freeze({ acceptedForInspection: false, code, results: EMPTY, ...GATES });
    const code = workspaceCode(expectedWorkspace);
    if (code) return denied(code);
    try {
      const rows = boundedCollection(input, P.maxBatchReferences);
      const results = freeze(rows.map(inspect));
      const response = freeze({
        acceptedForInspection: results.every((r) => r.matchedByReference),
        code: "BATCH_INSPECTED",
        results,
        ...GATES,
      });
      try {
        bytes(response, P.maxReportBytes);
      } catch {
        return denied(C.BUDGET);
      }
      return response;
    } catch {
      return denied(C.INPUT);
    }
  }
  function getDescriptor(input, expectedWorkspace) {
    const r = resolveReference(input, expectedWorkspace);
    return r.matchedByReference
      ? index.nodes.get(key(r.reference)).descriptor
      : null;
  }
  function getReferenceUses(input, expectedWorkspace) {
    const r = resolveReference(input, expectedWorkspace);
    return r.matchedByReference
      ? index.nodes.get(key(r.reference)).uses
      : EMPTY;
  }
  function getReferencers(input, expectedWorkspace) {
    // Declaration-only reverse index; even an external target may have referencers.
    if (workspaceCode(expectedWorkspace)) return EMPTY;
    try {
      return index.referencers.get(exactKey(readReference(input))) ?? EMPTY;
    } catch {
      return EMPTY;
    }
  }
  return freeze({
    workspace,
    supplied,
    report,
    upstreamReports,
    resolveReference,
    resolveReferences,
    getDescriptor,
    getReferenceUses,
    getReferencers,
    ...GATES,
  });
}

export function createGeometryReferenceResolver(
  geometries,
  topologies,
  workspace,
) {
  if (!compatible()) return failure(C.VERSION);
  let w;
  try {
    w = context(workspace);
  } catch {
    return failure(C.WORKSPACE);
  }
  const report = reporter();
  let upstreamReports = null;
  try {
    const supplied = freeze({
      geometry: geometries !== undefined,
      topology: topologies !== undefined,
    });
    const gs = supplied.geometry
      ? boundedCollection(geometries, P.maxGeometryDescriptors)
      : null;
    const ts = supplied.topology
      ? boundedCollection(topologies, P.maxTopologyDescriptors)
      : null;
    report.stats.geometries = gs?.length ?? 0;
    report.stats.topologies = ts?.length ?? 0;
    try {
      report.stats.snapshotBytes = bytes(
        { workspace: w, geometries: gs, topologies: ts },
        P.maxSnapshotBytes,
      );
    } catch {
      throw new RangeError(C.BUDGET);
    }
    const g = supplied.geometry ? createGeometryRegistry(gs, w) : null;
    if (g && (!g.acceptedForInspection || !gatesMatch(g, geometryGates))) {
      report.add(C.GEOMETRY, "error");
      return failure(
        C.GEOMETRY,
        report.finish(false),
        freeze({ geometry: g.report, topology: null }),
      );
    }
    const t = supplied.topology
      ? createTopologyRegistry(ts, w, supplied.geometry ? gs : undefined)
      : null;
    if (t && (!t.acceptedForInspection || !gatesMatch(t, topologyGates))) {
      report.add(C.TOPOLOGY, "error");
      return failure(
        C.TOPOLOGY,
        report.finish(false),
        freeze({ geometry: g?.report ?? null, topology: t.report }),
      );
    }
    // Preserve bounded upstream reports separately; local counters do not replace them.
    upstreamReports = freeze({
      geometry: g?.report ?? null,
      topology: t?.report ?? null,
    });
    const index = buildIndex(g?.registry, t?.registry, w, supplied, report);
    const r = report.finish(true);
    if (!r.structurallyValid)
      return failure(
        r.issues.find((i) => i.severity === "error").code,
        r,
        upstreamReports,
      );
    return freeze({
      acceptedForInspection: true,
      code: "OK",
      resolver: makeResolver(index, w, supplied, r, upstreamReports),
      report: r,
      upstreamReports,
      ...GATES,
    });
  } catch (error) {
    const code =
      error instanceof RangeError && error.message === C.BUDGET
        ? C.BUDGET
        : C.INPUT;
    report.add(code, "error");
    return failure(code, report.finish(false), upstreamReports);
  }
}
export function geometryReferencesDiagnostics(modules = {}) {
  const topology = topologyRegistryDiagnostics(modules);
  return freeze({
    contractVersion: GEOMETRY_REFERENCES_CONTRACT_VERSION,
    localDependencyVersionsCompatible:
      compatible() && topology.localDependencyVersionsCompatible,
    geometryCompatibleShape: topology.geometryCompatibleShape,
    topologyCompatibleShape: topology.topologyCompatibleShape,
    coordinates: COORDINATES,
    limits: P,
    topology,
    ...GATES,
  });
}

export function runGeometryReferencesSelfChecks() {
  const results = [],
    w = { workspaceId: "w", workspaceRevision: 1 };
  const ref = (id, revision = 0, type = "geometry") =>
    createReferenceDescriptor(type, id, revision);
  const point = (id, dependencies = [], revision = 0) => ({
    id,
    type: "point",
    subtype: null,
    revision,
    owner: w,
    coordinates: COORDINATES,
    parameters: { position: { x: 0, y: 0, z: 0 } },
    dependencies,
    contractVersion: 1,
    materialized: false,
  });
  const vertex = (id, geomId) =>
    createTopologyVertex({
      id,
      revision: 0,
      owner: w,
      orientation: "forward",
      geometryReferences: [
        {
          role: "point",
          reference: createTopologyGeometryReference(geomId, 0),
        },
      ],
      relationships: [],
    });
  const create = (g, t) => createGeometryReferenceResolver(g, t, w);
  const base = () => create([point("p")], [vertex("v", "p")]).resolver;
  const check = (name, fn) => {
    try {
      results.push(freeze({ name, passed: fn() === true }));
    } catch {
      results.push(freeze({ name, passed: false }));
    }
  };
  const rejects = (fn) => {
    try {
      fn();
      return false;
    } catch {
      return true;
    }
  };
  check("all confirmed reference types", () =>
    types.every((t) => ref("x", 0, t).type === t),
  );
  check("unsupported namespace rejected", () =>
    rejects(() => ref("x", 0, "mesh")),
  );
  check(
    "negative and overflow revisions rejected",
    () =>
      rejects(() => ref("x", -1)) &&
      rejects(() => ref("x", Number.MAX_SAFE_INTEGER + 1)),
  );
  check("resolved flag rejected", () =>
    rejects(() => geometryReferenceKey({ ...ref("p"), resolved: true })),
  );
  check(
    "identity excludes revision",
    () =>
      geometryReferenceIdentityKey(ref("p")) ===
      geometryReferenceIdentityKey(ref("p", 1)),
  );
  check(
    "exact key includes revision",
    () => geometryReferenceKey(ref("p")) !== geometryReferenceKey(ref("p", 1)),
  );
  check(
    "namespace isolation",
    () =>
      !compareGeometryReferences(ref("p"), ref("p", 0, "topology")).sameTarget,
  );
  check(
    "revision comparison",
    () =>
      compareGeometryReferences(ref("p"), ref("p", 1)).sameTarget &&
      !compareGeometryReferences(ref("p"), ref("p", 1)).sameRevision,
  );
  check("immutable factory", () =>
    Object.isFrozen(createGeometryReference("p", 0)),
  );
  check("empty context", () => create([], []).acceptedForInspection);
  check("geometry match stays detached", () => {
    const r = base().resolveReference(ref("p"), w);
    return (
      r.matchedByReference &&
      r.target.type === "point" &&
      !r.resolved &&
      !r.executionAuthorized
    );
  });
  check(
    "topology match",
    () =>
      base().resolveReference(ref("v", 0, "topology"), w).target.type ===
      "vertex",
  );
  check("same ID across namespaces", () => {
    const r = create([point("x")], [vertex("x", "x")]).resolver;
    return (
      r.getDescriptor(ref("x"), w).type === "point" &&
      r.getDescriptor(ref("x", 0, "topology"), w).type === "vertex"
    );
  });
  check(
    "missing target",
    () => base().resolveReference(ref("missing"), w).code === C.MISSING,
  );
  check(
    "stale target",
    () => base().resolveReference(ref("p", 1), w).code === C.STALE,
  );
  check(
    "stale workspace",
    () =>
      base().resolveReference(ref("p"), { ...w, workspaceRevision: 2 }).code ===
      C.STALE_WORKSPACE,
  );
  check(
    "wrong workspace",
    () =>
      base().resolveReference(ref("p"), { ...w, workspaceId: "other" }).code ===
      C.STALE_WORKSPACE,
  );
  check(
    "workspace required at lookup",
    () => base().resolveReference(ref("p")).code === C.WORKSPACE,
  );
  check(
    "missing namespace distinct from empty",
    () =>
      create(undefined, []).resolver.resolveReference(ref("p"), w).code ===
      C.UNAVAILABLE,
  );
  check(
    "external namespace unverified",
    () =>
      base().resolveReference(ref("f", 0, "feature"), w).code === C.EXTERNAL,
  );
  check("unverified declaration retained", () => {
    const r = create([point("p", [ref("f", 0, "feature")])], []);
    return (
      r.acceptedForInspection &&
      r.report.stats.unverifiedUses === 1 &&
      !r.report.dependencyGraphComplete
    );
  });
  check(
    "reverse reference lookup",
    () => base().getReferencers(ref("p"), w)[0].id === "v",
  );
  check(
    "reverse exact revision",
    () => base().getReferencers(ref("p", 1), w).length === 0,
  );
  check("occurrence projections", () => {
    const use = base().getReferenceUses(ref("v", 0, "topology"), w)[0];
    return (
      use.role === "point" &&
      use.ordinal === 0 &&
      use.source.type === "topology" &&
      use.reference.id === "p" &&
      Object.isFrozen(use.reference)
    );
  });
  check(
    "safe stale selectors",
    () =>
      base().getDescriptor(ref("p", 1), w) === null &&
      base().getReferenceUses(ref("v", 1, "topology"), w).length === 0,
  );
  check("mixed batch diagnostics", () => {
    const r = base().resolveReferences(
      [ref("p"), ref("v", 0, "topology"), ref("bad")],
      w,
    );
    return (
      !r.acceptedForInspection &&
      r.results.length === 3 &&
      r.results[0].matchedByReference &&
      r.results[2].code === C.MISSING
    );
  });
  check("cross namespace dependency cycle", () => {
    const r = create(
      [point("p", [ref("v", 0, "topology")])],
      [vertex("v", "p")],
    );
    return !r.acceptedForInspection && r.code === C.CYCLE;
  });
  check(
    "cross namespace missing target",
    () =>
      create([point("p", [ref("v", 0, "topology")])], []).code === C.MISSING,
  );
  check(
    "cross namespace stale target",
    () =>
      create(
        [point("p", [ref("v", 1, "topology")]), point("q")],
        [vertex("v", "q")],
      ).code === C.STALE,
  );
  check("acyclic cross namespace dependencies", () => {
    const r = create(
      [point("p", [ref("v", 0, "topology")]), point("q")],
      [vertex("v", "q")],
    );
    return (
      r.acceptedForInspection &&
      r.report.stats.dependencyDepth === 2 &&
      r.report.dependencyGraphComplete
    );
  });
  check("combined dependency depth budget", () => {
    const n = Math.floor(P.maxDependencyDepth / 2) + 1;
    const gs = Array.from({ length: n + 1 }, (_, i) =>
      point("p" + i, i < n ? [ref("v" + i, 0, "topology")] : []),
    );
    const ts = Array.from({ length: n }, (_, i) =>
      vertex("v" + i, "p" + (i + 1)),
    );
    return create(gs, ts).code === C.BUDGET;
  });
  check(
    "duplicate geometry IDs rejected",
    () => create([point("p"), point("p")], []).code === C.GEOMETRY,
  );
  check(
    "duplicate topology IDs rejected",
    () =>
      create([point("p")], [vertex("v", "p"), vertex("v", "p")]).code ===
      C.TOPOLOGY,
  );
  check("topology geometry role enforced", () => {
    const curve = {
      ...point("c"),
      type: "curve",
      subtype: "line",
      parameters: { start: { x: 0, y: 0, z: 0 }, end: { x: 1, y: 0, z: 0 } },
    };
    const e = createTopologyEdge({
      id: "e",
      revision: 0,
      owner: w,
      orientation: "forward",
      geometryReferences: [{ role: "curve", reference: ref("p") }],
      relationships: ["startVertex", "endVertex"].map((role) => ({
        role,
        orientation: "forward",
        reference: createTopologyReference("v", 0),
      })),
    });
    return (
      create([point("p"), curve], [vertex("v", "p"), e]).code === C.TOPOLOGY
    );
  });
  check(
    "owner mismatch rejected",
    () =>
      create([{ ...point("p"), owner: { ...w, workspaceId: "different" } }], [])
        .code === C.GEOMETRY,
  );
  check("immutable detached snapshot", () => {
    const p = point("p"),
      r = create([p], []).resolver;
    p.parameters.position.x = 9;
    return (
      r.getDescriptor(ref("p"), w).parameters.position.x === 0 &&
      Object.isFrozen(r.getDescriptor(ref("p"), w).parameters.position)
    );
  });
  check(
    "explicit null context rejected",
    () => create(null, []).code === C.INPUT,
  );
  check(
    "batch resource cap",
    () =>
      base().resolveReferences(
        Array(P.maxBatchReferences + 1).fill(ref("p")),
        w,
      ).code === C.INPUT,
  );
  check(
    "oversized collection rejected",
    () =>
      create(Array(P.maxGeometryDescriptors + 1).fill(null), []).code ===
      C.INPUT,
  );
  check("combined snapshot cap", () => {
    const meta = { label: "x".repeat(7000) },
      n = 80;
    return (
      create(
        Array.from({ length: n }, (_, i) => ({
          ...point("p" + i),
          metadata: meta,
        })),
        Array.from({ length: n }, (_, i) => ({
          ...vertex("v" + i, "p" + i),
          metadata: meta,
        })),
      ).code === C.BUDGET
    );
  });
  check("accessor rejected without invocation", () => {
    let accessed = false;
    const bad = { ...ref("p") };
    Object.defineProperty(bad, "id", {
      enumerable: true,
      get() {
        accessed = true;
        return "p";
      },
    });
    return base().resolveReference(bad, w).code === C.INVALID && !accessed;
  });
  check(
    "materialization forbidden",
    () =>
      create([{ ...point("p"), materialized: true }], []).code === C.GEOMETRY,
  );
  check("upstream orientation blocker preserved", () => {
    const r = create(
      [point("p")],
      [{ ...vertex("v", "p"), orientation: "internal" }],
    );
    return (
      r.acceptedForInspection &&
      r.upstreamReports.topology.issues.some(
        (i) => i.code === "NATIVE_ORIENTATION_UNVERIFIED",
      ) &&
      r.upstreamReports.geometry.issues.some(
        (i) => i.code === "UPSTREAM_CONTRACTS_PENDING",
      )
    );
  });
  check("acceptance remains pending", () => {
    const r = create([point("p")], [vertex("v", "p")]);
    return (
      r.acceptedForInspection &&
      !r.report.valid &&
      !r.report.complete &&
      !r.executionAuthorized &&
      !r.workspaceMutationAuthorized &&
      !r.referenceResolutionVerified &&
      r.technicalAcceptance === "pending"
    );
  });
  check("integration diagnostics stay pending", () => {
    const r = geometryReferencesDiagnostics();
    return (
      r.localDependencyVersionsCompatible &&
      !r.geometryCompatibleShape &&
      !r.topologyCompatibleShape &&
      !r.runtimeVerified
    );
  });
  return freeze({
    passed: results.every((r) => r.passed),
    results: freeze(results),
    ...GATES,
  });
}

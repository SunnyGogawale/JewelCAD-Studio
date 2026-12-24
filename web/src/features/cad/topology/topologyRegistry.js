// JewelCAD 6.2.10 — detached, immutable topology registry.
// No runtime objects, native resources, workspace writes or persistence.
// Inputs must be ordinary serializable data, never live objects or proxies.
import {
  GEOMETRY_UTILS_COORDINATES as COORDINATES,
  GEOMETRY_UTILS_LIMITS as LIMITS,
  boundedCollection,
  immutableCopy,
  canonicalSerialize,
  nextRevision,
} from "../geometry/geometryUtils.js";
import {
  TOPOLOGY_TYPES_CONTRACT_VERSION,
  TOPOLOGY_TYPE,
  isTopologyIdentifier as isId,
  isTopologyRevision as isRev,
  isTopologyType,
  createTopologyReference,
  createTopologyGeometryReference,
  createTopologyVertex,
  createTopologyEdge,
  createTopologyWire,
  createTopologyCompound,
} from "./topologyTypes.js";
import {
  TOPOLOGY_VALIDATION_CONTRACT_VERSION,
  TOPOLOGY_VALIDATION_GATES,
  TOPOLOGY_VALIDATION_LIMITS,
  validateTopologySnapshot,
  validateTopologyRevisionCompatibility,
  topologyValidationDiagnostics,
} from "./topologyValidation.js";

const freeze = Object.freeze;
const EMPTY = freeze([]);
const compare = (a, b) => {
  if (a < b) return -1;
  if (a > b) return 1;
  return 0;
};
export const TOPOLOGY_REGISTRY_CONTRACT_VERSION = 1;
// Confirm the actual v1 upstream gates; never copy future authorization flags.
const expectedGates = freeze({
  technicalAcceptance: "pending",
  runtimeVerified: false,
  executionAuthorized: false,
  materialized: false,
  integrationVerified: false,
  workspaceMutationAuthorized: false,
  topologyGenerated: false,
  topologyContractVerified: false,
  geometryValidityVerified: false,
  manufacturingVerified: false,
  nativeOrientationVerified: false,
  continuityVerified: false,
  manifoldnessVerified: false,
  topologyValidationVerified: false,
  shellClosureVerified: false,
});
export const TOPOLOGY_REGISTRY_GATES = freeze({
  ...expectedGates,
  topologyRegistryVerified: false,
});
export const TOPOLOGY_REGISTRY_LIMITS = freeze({
  ...TOPOLOGY_VALIDATION_LIMITS,
  maxGeometryDescriptors: LIMITS.geometries,
});
const P = TOPOLOGY_REGISTRY_LIMITS,
  GATES = TOPOLOGY_REGISTRY_GATES;
const safeGates = (r) =>
  r && Object.entries(expectedGates).every(([k, v]) => r[k] === v);
const compatible = () =>
  TOPOLOGY_TYPES_CONTRACT_VERSION === 1 &&
  TOPOLOGY_VALIDATION_CONTRACT_VERSION === 1 &&
  Object.keys(TOPOLOGY_VALIDATION_GATES).length ===
    Object.keys(expectedGates).length &&
  safeGates(TOPOLOGY_VALIDATION_GATES);
export const TOPOLOGY_REGISTRY_CODES = freeze({
  OK: "OK",
  VERSION: "TOPOLOGY_CONTRACT_MISMATCH",
  CONTEXT: "INVALID_WORKSPACE_CONTEXT",
  INPUT: "INVALID_OR_OVERSIZED_REGISTRY_INPUT",
  VALIDATION: "TOPOLOGY_VALIDATION_REJECTED",
  BUDGET: "REGISTRY_RESOURCE_LIMIT",
  DUPLICATE: "DUPLICATE_IDENTIFIER",
  STALE: "STALE_REGISTRY_REVISION",
  REMOVAL: "REMOVAL_NOT_SUPPORTED",
  REVISION: "DESCRIPTOR_REVISION_REJECTED",
  OVERFLOW: "REGISTRY_REVISION_OVERFLOW",
});
const C = TOPOLOGY_REGISTRY_CODES;
const refType = (t) => t === "geometry" || t === "topology";
const typedKey = (t, id, rev) =>
  JSON.stringify(rev === undefined ? [t, id] : [t, id, rev]);

function failure(code, report = null) {
  return freeze({
    acceptedForInspection: false,
    changed: false,
    registry: null,
    code,
    report,
    ...GATES,
  });
}
function success(registry, changed) {
  return freeze({
    acceptedForInspection: true,
    changed,
    registry,
    code: C.OK,
    report: registry.validationReport,
    ...GATES,
  });
}
function workspaceContext(input) {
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
    throw new TypeError(C.CONTEXT);
  return w;
}
function orderedRows(input, max) {
  const rows = boundedCollection(input, max);
  return freeze(
    rows.every((d) => d && typeof d === "object" && isId(d.id))
      ? [...rows].sort((a, b) => compare(a.id, b.id))
      : [...rows],
  );
}
function append(index, key, value) {
  if (!index.has(key)) index.set(key, []);
  index.get(key).push(value);
}
function addId(index, key, value) {
  if (!index.has(key)) index.set(key, new Set());
  index.get(key).add(value);
}
function lockLists(index) {
  for (const list of index.values()) freeze(list);
}
function lockSets(index) {
  for (const [key, set] of index)
    index.set(key, freeze([...set].sort(compare)));
}
function buildIndexes(rows) {
  const byId = new Map(),
    byType = new Map(),
    references = new Map();
  const parents = new Map(),
    children = new Map(),
    referencers = new Map();
  const exactReferencers = new Map();
  for (const d of rows) {
    byId.set(d.id, d);
    append(byType, d.type, d);
    // Same projection as collectTopologyReferences: preserve each role and ordinal.
    const project = (r, ordinal, orientation) =>
      freeze({
        sourceId: d.id,
        role: r.role,
        ordinal,
        orientation,
        reference: r.reference,
      });
    const uses = freeze([
      ...d.geometryReferences.map((r, i) => project(r, i, null)),
      ...d.relationships.map((r, i) => project(r, i, r.orientation)),
    ]);
    references.set(d.id, uses);
    for (const use of uses) {
      const { type, id, revision } = use.reference;
      addId(referencers, typedKey(type, id), d.id);
      addId(exactReferencers, typedKey(type, id, revision), d.id);
      if (type === "topology") {
        addId(children, d.id, id);
        addId(parents, id, d.id);
      }
    }
  }
  lockLists(byType);
  [parents, children, referencers, exactReferencers].forEach(lockSets);
  // Private indexes only: freezing a Map by itself would not prevent mutation.
  return {
    byId,
    byType,
    references,
    parents,
    children,
    referencers,
    exactReferencers,
  };
}
function reportAccepted(r) {
  return (
    safeGates(r) &&
    r.scope === "topology-validation" &&
    r.contractVersion === 1 &&
    r.sourceStructurallyValid === true &&
    r.structurallyValid === true &&
    r.analysisComplete === true &&
    r.errorCount === 0 &&
    r.valid === false &&
    r.complete === false
  );
}
function snapshotBytes(snapshot) {
  return new TextEncoder().encode(
    canonicalSerialize(snapshot, P.maxSnapshotBytes),
  ).length;
}
function createSnapshot(input, workspace, geometries, revision) {
  let report = null;
  if (!compatible()) return failure(C.VERSION);
  try {
    const topologies = orderedRows(input, P.maxDescriptors);
    // null is an internal snapshot sentinel only; public absence is undefined.
    const snapshot = freeze({
      contractVersion: TOPOLOGY_REGISTRY_CONTRACT_VERSION,
      registryRevision: revision,
      workspace,
      coordinates: COORDINATES,
      topologies,
      geometries,
      ...GATES,
    });
    let bytes;
    try {
      bytes = snapshotBytes(snapshot);
    } catch {
      return failure(C.BUDGET);
    }
    // Reuse centralized validation, including expanded shell analysis budgets.
    report = validateTopologySnapshot(
      topologies,
      workspace,
      geometries === null ? undefined : geometries,
    );
    if (!reportAccepted(report)) return failure(C.VALIDATION, report);
    return success(makeRegistry(snapshot, report, bytes), true);
  } catch {
    return failure(C.INPUT, report);
  }
}

function makeRegistry(snapshot, report, bytes) {
  const ix = buildIndexes(snapshot.topologies);
  const ids = freeze(snapshot.topologies.map((d) => d.id));
  const roots = freeze(ids.filter((id) => !ix.parents.has(id)));
  const leaves = freeze(ids.filter((id) => !ix.children.has(id)));
  const stats = freeze({
    descriptors: ids.length,
    types: ix.byType.size,
    roots: roots.length,
    leaves: leaves.length,
    geometryContextSupplied: snapshot.geometries !== null,
    geometryDescriptors: snapshot.geometries?.length ?? 0,
    topologyReferences: report.stats.topologyReferences,
    geometryReferences: report.stats.geometryReferences,
    dependencyEdges: report.stats.dependencyEdges,
    dependencyDepth: report.stats.dependencyDepth,
    snapshotBytes: bytes,
  });
  function getDescriptor(id, revision) {
    const d = isId(id) ? ix.byId.get(id) : null;
    return d &&
      (revision === undefined || (isRev(revision) && d.revision === revision))
      ? d
      : null;
  }
  const fromIndex = (index, id) =>
    isId(id) ? (index.get(id) ?? EMPTY) : EMPTY;
  function getReferencerIds(type, id, revision) {
    if (
      !refType(type) ||
      !isId(id) ||
      (revision !== undefined && !isRev(revision))
    )
      return EMPTY;
    const index = revision === undefined ? ix.referencers : ix.exactReferencers;
    return index.get(typedKey(type, id, revision)) ?? EMPTY;
  }
  const getChildIds = (id) => fromIndex(ix.children, id);
  const getParentIds = (id) => fromIndex(ix.parents, id);
  const current = (expected) =>
    isRev(expected) && expected === snapshot.registryRevision;

  const registry = freeze({
    snapshot,
    validationReport: report,
    stats,
    getDescriptor,
    getIds: () => ids,
    getByType: (type) =>
      isTopologyType(type) ? (ix.byType.get(type) ?? EMPTY) : EMPTY,
    getReferences: (id) => fromIndex(ix.references, id),
    getRelationships: (id) => getDescriptor(id)?.relationships ?? EMPTY,
    getGeometryReferences: (id) =>
      getDescriptor(id)?.geometryReferences ?? EMPTY,
    getReferencerIds,
    getChildIds,
    getParentIds,
    getDependencyIds: getChildIds,
    getDependentIds: getParentIds,
    getRootIds: () => roots,
    getLeafIds: () => leaves,
    proposeSnapshot,
    proposeRegistration,
    ...GATES,
  });

  function proposeSnapshot(input, expectedRegistryRevision) {
    if (!current(expectedRegistryRevision)) return failure(C.STALE);
    const result = createSnapshot(
      input,
      snapshot.workspace,
      snapshot.geometries,
      snapshot.registryRevision,
    );
    if (!result.acceptedForInspection) return result;
    const candidate = result.registry;
    let changed = candidate.stats.descriptors !== stats.descriptors;
    try {
      for (const old of snapshot.topologies) {
        const d = candidate.getDescriptor(old.id);
        // Deletion and identity reuse require future lifecycle/tombstone contracts.
        if (!d) return failure(C.REMOVAL, result.report);
        if (canonicalSerialize(old) === canonicalSerialize(d)) continue;
        changed = true;
        const revisionReport = validateTopologyRevisionCompatibility(
          old,
          d,
          old.revision,
        );
        if (
          revisionReport?.scope !== "revision" ||
          revisionReport.contractVersion !== 1 ||
          revisionReport.structurallyValid !== true ||
          revisionReport.errorCount !== 0 ||
          revisionReport.executionAuthorized !== false ||
          revisionReport.runtimeVerified !== false ||
          revisionReport.technicalAcceptance !== "pending"
        )
          return failure(C.REVISION, result.report);
      }
      if (!changed) return success(registry, false);
      let revision;
      try {
        revision = nextRevision(
          snapshot.registryRevision,
          expectedRegistryRevision,
        );
      } catch {
        return failure(C.OVERFLOW, result.report);
      }
      const updated = freeze({
        ...candidate.snapshot,
        registryRevision: revision,
      });
      let size;
      try {
        size = snapshotBytes(updated);
      } catch {
        return failure(C.BUDGET, result.report);
      }
      return success(makeRegistry(updated, result.report, size), true);
    } catch {
      return failure(C.INPUT, result.report);
    }
  }
  function proposeRegistration(input, expectedRegistryRevision) {
    if (!current(expectedRegistryRevision)) return failure(C.STALE);
    try {
      const descriptor = immutableCopy(input, LIMITS.descriptorBytes);
      if (isId(descriptor?.id) && ix.byId.has(descriptor.id))
        return failure(C.DUPLICATE);
      if (stats.descriptors >= P.maxDescriptors) return failure(C.BUDGET);
      return proposeSnapshot(
        [...snapshot.topologies, descriptor],
        expectedRegistryRevision,
      );
    } catch {
      return failure(C.INPUT);
    }
  }
  return registry;
}

export function createTopologyRegistry(topologies, workspace, geometries) {
  if (!compatible()) return failure(C.VERSION);
  let context;
  try {
    context = workspaceContext(workspace);
  } catch {
    return failure(C.CONTEXT);
  }
  try {
    const captured =
      geometries === undefined
        ? null
        : orderedRows(geometries, P.maxGeometryDescriptors);
    // Geometry context is immutable and cannot be replaced through a topology proposal.
    return createSnapshot(topologies, context, captured, 0);
  } catch {
    return failure(C.INPUT);
  }
}
export function topologyRegistryDiagnostics(modules = {}) {
  const validation = topologyValidationDiagnostics(modules);
  return freeze({
    contractVersion: TOPOLOGY_REGISTRY_CONTRACT_VERSION,
    topologyValidationVersion: TOPOLOGY_VALIDATION_CONTRACT_VERSION,
    localDependencyVersionsCompatible:
      compatible() && validation.localDependencyVersionsCompatible,
    geometryCompatibleShape: validation.geometryCompatibleShape,
    topologyCompatibleShape: validation.topologyCompatibleShape,
    coordinates: COORDINATES,
    limits: P,
    validation,
    ...GATES,
  });
}

function createTopologyRegistrySelfCheckContext() {
  const results = [],
    owner = { workspaceId: "w", workspaceRevision: 1 };
  const seed = (id, geometryReferences = [], relationships = []) => ({
    id,
    revision: 0,
    owner,
    orientation: "forward",
    geometryReferences,
    relationships,
  });
  const gr = (role, id, rev = 0) => ({
    role,
    reference: createTopologyGeometryReference(id, rev),
  });
  const relationship = (role, id, rev = 0, orientation = "forward") => ({
    role,
    reference: createTopologyReference(id, rev),
    orientation,
  });
  const vertex = (id) =>
    createTopologyVertex(seed(id, [gr("point", `p${id}`)]));
  const edge = (a = 0, b = 0) =>
    createTopologyEdge(
      seed(
        "e",
        [gr("curve", "c")],
        [relationship("startVertex", "a", a), relationship("endVertex", "b", b)],
      ),
    );
  const wire = () => createTopologyWire(seed("w", [], [relationship("edge", "e")]));
  const rows = () => [wire(), vertex("b"), edge(), vertex("a")];
  const create = (input, geometries) =>
    createTopologyRegistry(input, owner, geometries);
  const base = () => create(rows()).registry;
  const fail = (r, code) =>
    !r.acceptedForInspection && r.code === code && r.registry === null;
  const check = (name, fn) => {
    try {
      results.push(freeze({ name, passed: fn() === true }));
    } catch {
      results.push(freeze({ name, passed: false }));
    }
  };

  const point = (id) => ({
    id,
    type: "point",
    subtype: null,
    revision: 0,
    owner,
    coordinates: COORDINATES,
    parameters: { position: { x: 0, y: 0, z: 0 } },
    dependencies: [],
    contractVersion: 1,
    materialized: false,
  });

  return {
    results,
    owner,
    seed,
    gr,
    relationship,
    vertex,
    edge,
    wire,
    rows,
    create,
    base,
    fail,
    check,
    point,
  };
}

function runTopologyRegistryIndexChecks(context) {
  const {
    base,
    check,
    create,
    rows,
    vertex,
    edge,
    seed,
    gr,
    relationship,
  } = context;

  check("empty registry", () => create([]).registry.stats.descriptors === 0);
  check("deterministic IDs", () => base().getIds().join(",") === "a,b,e,w");
  check(
    "deterministic snapshot",
    () =>
      canonicalSerialize(base().snapshot) ===
      canonicalSerialize(create(rows().reverse()).registry.snapshot),
  );
  check(
    "descriptor revision lookup",
    () =>
      base().getDescriptor("a", 0)?.id === "a" &&
      base().getDescriptor("a", 1) === null &&
      base().getDescriptor("missing") === null,
  );
  check(
    "type index",
    () =>
      base().getByType(TOPOLOGY_TYPE.VERTEX).length === 2 &&
      base().getByType("unknown").length === 0,
  );
  check(
    "parent and child indexes",
    () =>
      base().getChildIds("e").join(",") === "a,b" &&
      base().getParentIds("a")[0] === "e" &&
      base().getParentIds("e")[0] === "w",
  );
  check(
    "root and leaf selectors",
    () =>
      base().getRootIds().join(",") === "w" &&
      base().getLeafIds().join(",") === "a,b",
  );
  check(
    "dependency aliases",
    () =>
      base().getDependencyIds("e").join(",") === "a,b" &&
      base().getDependentIds("a")[0] === "e",
  );
  check("reference role and ordinal", () => {
    const r = base().getReferences("e");
    return (
      r.length === 3 &&
      r[0].orientation === null &&
      r[1].role === "startVertex" &&
      r[2].ordinal === 1 &&
      r[2].reference.id === "b"
    );
  });
  check("typed and revision indexes", () => {
    const r = base();
    return (
      r.getReferencerIds("geometry", "pa", 0)[0] === "a" &&
      r.getReferencerIds("geometry", "pa", 1).length === 0 &&
      r.getReferencerIds("topology", "pa").length === 0 &&
      r.getReferencerIds("topology", "a")[0] === "e"
    );
  });
  check("same target ID in separate namespaces", () => {
    const a = createTopologyVertex(seed("a", [gr("point", "a")]));
    const r = create([a, vertex("b"), edge()]).registry;
    return (
      r.getReferencerIds("geometry", "a")[0] === "a" &&
      r.getReferencerIds("topology", "a")[0] === "e"
    );
  });
  check("ordered occurrences retained", () => {
    const w = createTopologyWire(
      seed("w", [], [relationship("edge", "e"), relationship("edge", "e", 0, "reversed")]),
    );
    const r = create([vertex("a"), vertex("b"), edge(), w]).registry;
    return (
      r.getRelationships("w").length === 2 &&
      r.getChildIds("w").length === 1 &&
      r.getReferences("w")[1].orientation === "reversed"
    );
  });
  check("detached input and frozen indexes", () => {
    const input = JSON.parse(JSON.stringify(rows())),
      r = create(input).registry;
    input[0].relationships[0].reference.id = "bad";
    return (
      r.getRelationships("w")[0].reference.id === "e" &&
      Object.isFrozen(r.snapshot) &&
      Object.isFrozen(r.getDescriptor("a").owner) &&
      Object.isFrozen(r.getByType("vertex")) &&
      Object.isFrozen(r.getChildIds("e")) &&
      Object.isFrozen(r.getReferences("e")[0].reference)
    );
  });

}

function runTopologyRegistryValidationChecks(context) {
  const {
    owner,
    seed,
    gr,
    relationship,
    vertex,
    edge,
    create,
    base,
    fail,
    check,
    point,
  } = context;

  check("duplicate descriptors", () =>
    fail(create([vertex("a"), vertex("a")]), C.VALIDATION),
  );
  check("duplicate registration", () =>
    fail(base().proposeRegistration(vertex("a"), 0), C.DUPLICATE),
  );
  check("missing dependency", () => fail(create([edge()]), C.VALIDATION));
  check("disconnected wire rejected by centralized validation", () => {
    const second = createTopologyEdge(
      seed(
        "e2",
        [gr("curve", "c2")],
        [relationship("startVertex", "a"), relationship("endVertex", "b")],
      ),
    );
    const w = createTopologyWire(
      seed("w", [], [relationship("edge", "e"), relationship("edge", "e2")]),
    );
    const r = create([vertex("a"), vertex("b"), edge(), second, w]);
    return (
      fail(r, C.VALIDATION) &&
      r.report.issues.some((i) => i.code === "WIRE_REFERENCE_DISCONNECTED")
    );
  });
  check("stale target revision", () =>
    fail(
      create([{ ...vertex("a"), revision: 1 }, vertex("b"), edge()]),
      C.VALIDATION,
    ),
  );
  check("dependency cycle", () =>
    fail(
      create([
        createTopologyCompound(seed("x", [], [relationship("member", "y")])),
        createTopologyCompound(seed("y", [], [relationship("member", "x")])),
      ]),
      C.VALIDATION,
    ),
  );
  check("workspace context required", () =>
    fail(createTopologyRegistry([], undefined), C.CONTEXT),
  );
  check("cross workspace rejected", () =>
    fail(
      create([{ ...vertex("a"), owner: { ...owner, workspaceId: "other" } }]),
      C.VALIDATION,
    ),
  );
  check("stale workspace rejected", () =>
    fail(
      create([{ ...vertex("a"), owner: { ...owner, workspaceRevision: 2 } }]),
      C.VALIDATION,
    ),
  );
  check("materialization denied", () =>
    fail(create([{ ...vertex("a"), materialized: true }]), C.VALIDATION),
  );
  check("unverified geometry allowed only for inspection", () => {
    const r = create([vertex("a")]);
    return (
      r.acceptedForInspection &&
      r.report.issues.some((i) => i.code === "GEOMETRY_TARGETS_UNVERIFIED") &&
      !r.registry.stats.geometryContextSupplied &&
      !r.report.valid
    );
  });
  check("supplied geometry context frozen", () => {
    const g = JSON.parse(JSON.stringify(point("pa"))),
      r = create([vertex("a")], [g]).registry;
    g.revision = 4;
    return (
      r.stats.geometryContextSupplied &&
      r.snapshot.geometries[0].revision === 0 &&
      Object.isFrozen(r.snapshot.geometries[0].parameters)
    );
  });
  check("missing supplied geometry rejected", () =>
    fail(create([vertex("a")], []), C.VALIDATION),
  );
  check("explicit null geometry context rejected", () =>
    fail(create([], null), C.INPUT),
  );

}

function runTopologyRegistryProposalChecks(context) {
  const {
    seed,
    relationship,
    vertex,
    edge,
    wire,
    rows,
    create,
    base,
    fail,
    check,
    point,
  } = context;

  check("captured geometry reused in proposal", () =>
    fail(
      create([vertex("a")], [point("pa")]).registry.proposeRegistration(
        vertex("b"),
        0,
      ),
      C.VALIDATION,
    ),
  );
  check("stale registry revision", () =>
    fail(base().proposeRegistration(vertex("c"), 1), C.STALE),
  );
  check("detached proposal", () => {
    const old = base(),
      r = old.proposeRegistration(vertex("c"), 0);
    return (
      r.changed &&
      r.registry.snapshot.registryRevision === 1 &&
      r.registry.getDescriptor("c").id === "c" &&
      old.getDescriptor("c") === null
    );
  });
  check("new baseline rejects stale revision", () => {
    const next = base().proposeRegistration(vertex("c"), 0).registry;
    return fail(next.proposeRegistration(vertex("d"), 0), C.STALE);
  });
  check("no-op retains identity", () => {
    const old = base(),
      r = old.proposeSnapshot(rows().reverse(), 0);
    return r.acceptedForInspection && !r.changed && r.registry === old;
  });
  check("revisionless edit rejected", () =>
    fail(
      base().proposeSnapshot(
        rows().map((d) =>
          d.id === "a" ? { ...d, metadata: { label: "edit" } } : d,
        ),
        0,
      ),
      C.REVISION,
    ),
  );
  check("atomic revision propagation", () => {
    const old = base(),
      next = [
        { ...vertex("a"), revision: 1 },
        vertex("b"),
        { ...edge(1), revision: 1 },
        { ...wire(), revision: 1, relationships: [relationship("edge", "e", 1)] },
      ];
    const r = old.proposeSnapshot(next, 0);
    return (
      r.acceptedForInspection &&
      r.registry.getDescriptor("a", 1)?.id === "a" &&
      r.registry.getReferencerIds("topology", "e", 1)[0] === "w" &&
      old.getDescriptor("a").revision === 0
    );
  });
  check("revision jump rejected", () =>
    fail(
      create([vertex("a")]).registry.proposeSnapshot(
        [{ ...vertex("a"), revision: 2 }],
        0,
      ),
      C.REVISION,
    ),
  );
  check("type change with same ID rejected", () => {
    const r = create([vertex("a"), vertex("b")]).registry;
    return fail(
      r.proposeSnapshot(
        [
          {
            ...createTopologyCompound(seed("a", [], [relationship("member", "b")])),
            revision: 1,
          },
          vertex("b"),
        ],
        0,
      ),
      C.REVISION,
    );
  });
  check("removal deferred", () =>
    fail(create([vertex("a")]).registry.proposeSnapshot([], 0), C.REMOVAL),
  );
  check("collection cap", () =>
    fail(create(Array(P.maxDescriptors + 1).fill(null)), C.INPUT),
  );
  check("combined snapshot cap", () => {
    const n = 80,
      metadata = { label: "x".repeat(7000) };
    return fail(
      create(
        Array.from({ length: n }, (_, i) => ({
          ...vertex(String(i)),
          metadata,
        })),
        Array.from({ length: n }, (_, i) => ({ ...point(`p${i}`), metadata })),
      ),
      C.BUDGET,
    );
  });
  check("cyclic payload rejected", () => {
    const data = [];
    data.push(data);
    return fail(create(data), C.INPUT);
  });
  check("accessors rejected without invocation", () => {
    const d = { ...vertex("a") };
    let accessed = false;
    Object.defineProperty(d, "metadata", {
      enumerable: true,
      get() {
        accessed = true;
        return {};
      },
    });
    return fail(create([d]), C.INPUT) && !accessed;
  });
  check("descriptor revision overflow refused", () => {
    const d = { ...vertex("a"), revision: Number.MAX_SAFE_INTEGER };
    const r = create([d]).registry;
    return fail(
      r.proposeSnapshot([{ ...d, metadata: { label: "edit" } }], 0),
      C.REVISION,
    );
  });
  check(
    "prototype-like IDs safe",
    () =>
      create([vertex("__proto__")]).registry.getDescriptor("__proto__").id ===
      "__proto__",
  );
  check("acceptance and execution remain pending", () => {
    const r = create(rows());
    return (
      r.acceptedForInspection &&
      r.report.structurallyValid &&
      !r.report.valid &&
      !r.executionAuthorized &&
      !r.registry.workspaceMutationAuthorized &&
      !r.registry.topologyRegistryVerified &&
      r.technicalAcceptance === "pending"
    );
  });
  check("diagnostics remain pending", () => {
    const r = topologyRegistryDiagnostics();
    return (
      r.localDependencyVersionsCompatible &&
      !r.geometryCompatibleShape &&
      !r.topologyCompatibleShape &&
      !r.runtimeVerified
    );
  });
}

export function runTopologyRegistrySelfChecks() {
  const context = createTopologyRegistrySelfCheckContext();
  runTopologyRegistryIndexChecks(context);
  runTopologyRegistryValidationChecks(context);
  runTopologyRegistryProposalChecks(context);

  const { results } = context;

  return freeze({
    passed: results.every((r) => r.passed),
    results: freeze(results),
    ...GATES,
  });
}

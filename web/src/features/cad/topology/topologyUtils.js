// JewelCAD 6.2.8 — pure utilities for detached topology descriptors.
// These inspect declared references, never native B-rep geometry or live objects.
// All topology semantics remain provisional pending the upstream integration audit.

import {
  GEOMETRY_UTILS_LIMITS as GEOMETRY_LIMITS,
  immutableCopy,
  canonicalSerialize,
  boundedCollection,
  nextRevision,
} from "../geometry/geometryUtils.js";

import { validateGeometryReference } from "../geometry/geometryValidation.js";

import {
  TOPOLOGY_TYPES_CONTRACT_VERSION,
  TOPOLOGY_TYPE,
  TOPOLOGY_ORIENTATION,
  TOPOLOGY_TYPES_GATES,
  TOPOLOGY_TYPES_LIMITS,
  TOPOLOGY_RELATIONSHIP_RULES,
  TOPOLOGY_GEOMETRY_RULES,
  isTopologyType,
  isTopologyIdentifier,
  isTopologyRevision,
  validateTopologyDescriptor,
  validateTopologyCollection,
  validateTopologyRevision,
  topologyTypesDiagnostics,
  createTopologyReference,
  createTopologyGeometryReference,
  createTopologyVertex,
  createTopologyEdge,
  createTopologyWire,
  createTopologyFace,
  createTopologyShell,
} from "./topologyTypes.js";

const freeze = Object.freeze;
const own = Object.hasOwn;
const compare = (a, b) => {
  if (a < b) {
    return -1;
  }

  if (a > b) {
    return 1;
  }

  return 0;
};
const P = TOPOLOGY_TYPES_LIMITS;

export const TOPOLOGY_UTILS_CONTRACT_VERSION = 1;

export const TOPOLOGY_UTILS_GATES = freeze({
  ...TOPOLOGY_TYPES_GATES,
  nativeOrientationVerified: false,
  continuityVerified: false,
  manifoldnessVerified: false,
});

export const TOPOLOGY_UTILS_LIMITS = freeze({
  ...P,

  // Bound expansion of shared wire occurrences across multiple shell faces.
  maxExpandedEdgeUses: P.maxTopologyReferences,
});

const GATES = TOPOLOGY_UTILS_GATES;

class Fault extends Error {
  constructor(code) {
    super(code);
    this.code = code;
  }
}

function need(ok, code) {
  if (!ok) throw new Fault(code);
}

function copy(value, maxBytes = GEOMETRY_LIMITS.descriptorBytes) {
  try {
    return immutableCopy(value, maxBytes);
  } catch {
    throw new Fault("INVALID_OR_OVERSIZED_SERIALIZATION");
  }
}

function readReference(input) {
  const r = copy(input, 4096);

  need(
    r && (r.type === "topology" || r.type === "geometry"),
    "REFERENCE_TYPE_MISMATCH",
  );

  const report = validateGeometryReference(r);

  need(
    report.structurallyValid === true && report.errorCount === 0,
    "INVALID_REFERENCE",
  );

  return r;
}

function readDescriptor(input, workspace) {
  const d = copy(input);

  const report = validateTopologyDescriptor(d, workspace);

  need(
    report.structurallyValid === true && report.errorCount === 0,
    "INVALID_TOPOLOGY_DESCRIPTOR",
  );

  return d;
}

function readOwner(input) {
  const w = copy(input, 4096);

  need(
    w &&
      typeof w === "object" &&
      !Array.isArray(w) &&
      Object.keys(w).length === 2 &&
      own(w, "workspaceId") &&
      own(w, "workspaceRevision") &&
      isTopologyIdentifier(w.workspaceId) &&
      isTopologyRevision(w.workspaceRevision),
    "INVALID_WORKSPACE_CONTEXT",
  );

  return w;
}

function referenceEquals(a, b) {
  return a.type === b.type && a.id === b.id && a.revision === b.revision;
}

export function topologyReferenceIdentityKey(input) {
  const r = readReference(input);

  return JSON.stringify([r.type, r.id]);
}

export function topologyReferenceKey(input) {
  const r = readReference(input);

  return JSON.stringify([r.type, r.id, r.revision]);
}

export function compareTopologyReferences(left, right) {
  const a = readReference(left);
  const b = readReference(right);

  const sameTarget = a.type === b.type && a.id === b.id;

  return freeze({
    sameTarget,
    sameRevision: sameTarget && a.revision === b.revision,
  });
}

export function sameTopologyOwner(left, right) {
  const a = readOwner(left);
  const b = readOwner(right);

  return (
    a.workspaceId === b.workspaceId &&
    a.workspaceRevision === b.workspaceRevision
  );
}

export function reverseTopologyOrientation(orientation) {
  if (orientation === TOPOLOGY_ORIENTATION.FORWARD) {
    return TOPOLOGY_ORIENTATION.REVERSED;
  }

  if (orientation === TOPOLOGY_ORIENTATION.REVERSED) {
    return TOPOLOGY_ORIENTATION.FORWARD;
  }

  // Internal/external native semantics have not been confirmed.
  throw new Fault("UNSUPPORTED_ORIENTATION_REVERSAL");
}

export function getTopologyRelationshipRule(type, role) {
  if (!isTopologyType(type) || typeof role !== "string") {
    return null;
  }

  return own(TOPOLOGY_RELATIONSHIP_RULES[type], role)
    ? TOPOLOGY_RELATIONSHIP_RULES[type][role]
    : null;
}

export function getTopologyGeometryRule(type, role) {
  if (!isTopologyType(type) || typeof role !== "string") {
    return null;
  }

  return own(TOPOLOGY_GEOMETRY_RULES[type], role)
    ? TOPOLOGY_GEOMETRY_RULES[type][role]
    : null;
}

export function canonicalTopologyDescriptor(input) {
  return canonicalSerialize(readDescriptor(input));
}

export function sameTopologyDescriptor(left, right) {
  return (
    canonicalTopologyDescriptor(left) === canonicalTopologyDescriptor(right)
  );
}

export function nextTopologyRevision(current, expected) {
  // A detached arithmetic helper only.
  // It is not a workspace revision token.
  return nextRevision(current, expected);
}

export function inspectTopologyRevision(previous, candidate, expected) {
  return validateTopologyRevision(previous, candidate, expected);
}

export function getTopologyRelationships(input, role) {
  const d = readDescriptor(input);

  if (role === undefined) {
    return d.relationships;
  }

  need(
    getTopologyRelationshipRule(d.type, role) !== null,
    "INVALID_RELATIONSHIP_ROLE",
  );

  return freeze(d.relationships.filter((r) => r.role === role));
}

export function getTopologyGeometryReferences(input, role) {
  const d = readDescriptor(input);

  if (role === undefined) {
    return d.geometryReferences;
  }

  need(getTopologyGeometryRule(d.type, role) !== null, "INVALID_GEOMETRY_ROLE");

  return freeze(d.geometryReferences.filter((r) => r.role === role));
}

export function collectTopologyReferences(input) {
  const d = readDescriptor(input);

  // Local index projections only.
  // Order and repeated oriented occurrences retained.
  const project = (r, ordinal, orientation) => ({
    sourceId: d.id,
    role: r.role,
    ordinal,
    orientation,
    reference: r.reference,
  });

  return copy(
    [
      ...d.geometryReferences.map((r, i) => project(r, i, null)),

      ...d.relationships.map((r, i) => project(r, i, r.orientation)),
    ],
    P.maxSnapshotBytes,
  );
}

function edgeEndpoints(d, orientation) {
  need(d.type === TOPOLOGY_TYPE.EDGE, "EXPECTED_EDGE");

  const a = d.relationships.find((r) => r.role === "startVertex").reference;

  const b = d.relationships.find((r) => r.role === "endVertex").reference;

  need(
    orientation === TOPOLOGY_ORIENTATION.FORWARD ||
      orientation === TOPOLOGY_ORIENTATION.REVERSED,
    "UNSUPPORTED_EDGE_ORIENTATION",
  );

  const forward = orientation === TOPOLOGY_ORIENTATION.FORWARD;

  return freeze({
    edgeId: d.id,
    edgeRevision: d.revision,
    orientation,

    start: forward ? a : b,
    end: forward ? b : a,

    sameDeclaredVertex: referenceEquals(a, b),
  });
}

export function getOrientedEdgeEndpoints(input, orientation) {
  // Explicit local convention:
  // orientation is relative to the declared endpoints.
  // Do not compose descriptor orientation or infer kernel semantics.
  return edgeEndpoints(readDescriptor(input), orientation);
}

function failure(code, validationReport = null) {
  return freeze({
    acceptedForInspection: false,
    valid: false,
    complete: false,

    code,
    data: null,
    validationReport,

    ...GATES,
  });
}

function inspection(topologies, workspace, geometries, project) {
  let report = null;

  try {
    need(TOPOLOGY_TYPES_CONTRACT_VERSION === 1, "TOPOLOGY_VERSION_MISMATCH");

    const rows = boundedCollection(topologies, P.maxDescriptors);

    const w = readOwner(workspace);

    report = validateTopologyCollection(rows, w, geometries);

    if (
      report.structurallyValid !== true ||
      report.errorCount !== 0 ||
      report.contractVersion !== 1 ||
      report.scope !== "collection" ||
      report.executionAuthorized !== false ||
      report.runtimeVerified !== false ||
      report.materialized !== false ||
      report.technicalAcceptance !== "pending"
    ) {
      return failure("TOPOLOGY_COLLECTION_REJECTED", report);
    }

    const byId = new Map(rows.map((d) => [d.id, d]));

    const data = project(rows, byId);

    // Bound the full returned inspection,
    // including the projection and inherited diagnostics.
    return copy(
      {
        acceptedForInspection: true,
        valid: false,
        complete: false,
        code: "OK",
        validationReport: report,
        data,

        ...GATES,
      },
      P.maxSnapshotBytes,
    );
  } catch (e) {
    return failure(
      e instanceof Fault ? e.code : "INVALID_OR_OVERSIZED_TOPOLOGY_INPUT",
      report,
    );
  }
}

function selected(byId, id, type) {
  need(isTopologyIdentifier(id), "INVALID_IDENTIFIER");

  const item = byId.get(id);

  need(item, "MISSING_TOPOLOGY_TARGET");

  need(item.type === type, "TOPOLOGY_TYPE_MISMATCH");

  return item;
}

export function inspectTopologyGraph(topologies, workspace, geometries) {
  return inspection(topologies, workspace, geometries, (rows) => {
    const ids = rows.map((d) => d.id).sort(compare);

    const children = new Map(ids.map((id) => [id, new Set()]));

    const parents = new Map(ids.map((id) => [id, new Set()]));

    const counts = Object.fromEntries(
      Object.values(TOPOLOGY_TYPE).map((t) => [t, 0]),
    );

    let relationshipOccurrences = 0;

    for (const d of rows) {
      counts[d.type]++;

      for (const r of d.relationships) {
        relationshipOccurrences++;

        children.get(d.id).add(r.reference.id);
        parents.get(r.reference.id).add(d.id);
      }
    }

    const adjacency = ids.map((id) => ({
      id,

      childIds: [...children.get(id)].sort(compare),

      parentIds: [...parents.get(id)].sort(compare),
    }));

    const remaining = new Map(adjacency.map((n) => [n.id, n.childIds.length]));

    const depths = new Map(ids.map((id) => [id, 0]));

    const parentLists = new Map(adjacency.map((n) => [n.id, n.parentIds]));

    const leaves = adjacency.filter((n) => !n.childIds.length).map((n) => n.id);

    const order = [...leaves];

    let depth = 0;

    for (let i = 0; i < order.length; i++) {
      const id = order[i];
      const current = depths.get(id);

      depth = Math.max(depth, current);

      for (const parent of parentLists.get(id)) {
        depths.set(parent, Math.max(depths.get(parent), current + 1));

        const rest = remaining.get(parent) - 1;

        remaining.set(parent, rest);

        if (!rest) {
          order.push(parent);
        }
      }
    }

    need(order.length === ids.length, "TOPOLOGY_DEPENDENCY_CYCLE");

    return {
      countsByType: counts,
      relationshipOccurrences,

      uniqueDependencyEdges: adjacency.reduce(
        (n, row) => n + row.childIds.length,
        0,
      ),

      dependencyDepth: depth,
      adjacency,
      dependencyFirstIds: order,

      rootIds: adjacency.filter((n) => !n.parentIds.length).map((n) => n.id),

      leafIds: leaves,
    };
  });
}

export function inspectTopologyWire(wireId, topologies, workspace, geometries) {
  return inspection(topologies, workspace, geometries, (_rows, byId) => {
    const wire = selected(byId, wireId, TOPOLOGY_TYPE.WIRE);

    const endpoints = [];
    const unsupportedUses = [];

    for (let i = 0; i < wire.relationships.length; i++) {
      const use = wire.relationships[i];

      if (
        use.orientation !== TOPOLOGY_ORIENTATION.FORWARD &&
        use.orientation !== TOPOLOGY_ORIENTATION.REVERSED
      ) {
        unsupportedUses.push({
          ordinal: i,
          edgeId: use.reference.id,
          orientation: use.orientation,
        });

        continue;
      }

      const e = selected(byId, use.reference.id, TOPOLOGY_TYPE.EDGE);

      endpoints.push({
        ordinal: i,

        ...edgeEndpoints(e, use.orientation),
      });
    }

    // Do not skip unknown orientation uses
    // when deciding path continuity.
    if (unsupportedUses.length) {
      return {
        wireId,
        occurrenceCount: wire.relationships.length,

        endpoints,
        unsupportedUses,

        status: "ORIENTATION_UNVERIFIED",

        connectedByReference: null,
        closedByReference: null,

        breaks: [],
      };
    }

    const breaks = [];

    for (let i = 1; i < endpoints.length; i++) {
      if (!referenceEquals(endpoints[i - 1].end, endpoints[i].start)) {
        breaks.push({
          fromOrdinal: i - 1,
          toOrdinal: i,

          end: endpoints[i - 1].end,
          start: endpoints[i].start,
        });
      }
    }

    const connected = breaks.length === 0;

    return {
      wireId,
      occurrenceCount: endpoints.length,

      endpoints,
      unsupportedUses,

      status: connected ? "REFERENCE_CONNECTED" : "REFERENCE_DISCONNECTED",

      connectedByReference: connected,

      closedByReference:
        connected && referenceEquals(endpoints.at(-1).end, endpoints[0].start),

      breaks,
    };
  });
}

export function inspectTopologyShellEdgeIncidence(
  shellId,
  topologies,
  workspace,
  geometries,
) {
  return inspection(topologies, workspace, geometries, (_rows, byId) => {
    const shell = selected(byId, shellId, TOPOLOGY_TYPE.SHELL);

    const counts = new Map();

    let edgeUses = 0;
    let wireUses = 0;

    for (const faceUse of shell.relationships) {
      const face = selected(byId, faceUse.reference.id, TOPOLOGY_TYPE.FACE);

      for (const wireUse of face.relationships) {
        const wire = selected(byId, wireUse.reference.id, TOPOLOGY_TYPE.WIRE);

        wireUses++;

        need(
          edgeUses + wire.relationships.length <=
            TOPOLOGY_UTILS_LIMITS.maxExpandedEdgeUses,

          "EXPANDED_EDGE_USE_LIMIT",
        );

        edgeUses += wire.relationships.length;

        for (const edgeUse of wire.relationships) {
          const id = edgeUse.reference.id;

          counts.set(id, (counts.get(id) ?? 0) + 1);
        }
      }
    }

    const edgeCounts = [...counts.keys()].sort(compare).map((id) => ({
      edgeId: id,
      uses: counts.get(id),
    }));

    // Incidence counts are not manifold, boundary,
    // orientation or watertightness proof.
    return {
      shellId,

      faceUses: shell.relationships.length,
      wireUses,
      edgeUses,
      edgeCounts,

      edgesUsedOnce: edgeCounts
        .filter((e) => e.uses === 1)
        .map((e) => e.edgeId),

      edgesUsedTwice: edgeCounts
        .filter((e) => e.uses === 2)
        .map((e) => e.edgeId),

      edgesUsedMoreThanTwice: edgeCounts
        .filter((e) => e.uses > 2)
        .map((e) => e.edgeId),
    };
  });
}

export function topologyUtilsDiagnostics(modules = {}) {
  const types = topologyTypesDiagnostics(modules);

  return freeze({
    contractVersion: TOPOLOGY_UTILS_CONTRACT_VERSION,

    topologyTypesVersion: TOPOLOGY_TYPES_CONTRACT_VERSION,

    localDependencyVersionsCompatible:
      TOPOLOGY_TYPES_CONTRACT_VERSION === 1 &&
      types.localDependencyVersionsCompatible,

    geometryCompatibleShape: types.geometryCompatibleShape,

    topologyCompatibleShape: types.topologyCompatibleShape,

    types,

    ...GATES,
  });
}

function createTopologyUtilsSelfCheckContext() {
  const results = [];

  const workspace = {
    workspaceId: "workspace",
    workspaceRevision: 1,
  };

  const ref = (id, revision = 0) => createTopologyReference(id, revision);

  const gr = (role, id) => ({
    role,
    reference: createTopologyGeometryReference(id, 0),
  });

  const relationship = (role, id, orientation = "forward", revision = 0) => ({
    role,
    orientation,
    reference: ref(id, revision),
  });

  const seed = (id, geometryReferences = [], relationships = []) => ({
    id,
    revision: 0,
    owner: workspace,
    orientation: "forward",
    geometryReferences,
    relationships,
  });

  const vertex = (id) =>
    createTopologyVertex(seed(id, [gr("point", `p${id}`)]));

  const edge = (id, start, end) =>
    createTopologyEdge(
      seed(
        id,
        [gr("curve", `c${id}`)],
        [relationship("startVertex", start), relationship("endVertex", end)],
      ),
    );

  const wire = (id, uses) => createTopologyWire(seed(id, [], uses));

  const face = (id, wid) =>
    createTopologyFace(
      seed(id, [gr("surface", `s${id}`)], [relationship("outerWire", wid)]),
    );

  const shell = (id, fs) =>
    createTopologyShell(
      seed(
        id,
        [],
        fs.map((f) => relationship("face", f)),
      ),
    );

  const base = () => [
    vertex("a"),
    vertex("b"),
    vertex("c"),
    edge("e1", "a", "b"),
    edge("e2", "b", "c"),
    edge("e3", "c", "a"),
  ];

  const open = () => wire("w", [relationship("edge", "e1"), relationship("edge", "e2")]);

  const closed = () =>
    wire("w", [relationship("edge", "e1"), relationship("edge", "e2"), relationship("edge", "e3")]);

  const check = (name, fn) => {
    try {
      results.push(
        freeze({
          name,
          passed: fn() === true,
        }),
      );
    } catch {
      results.push(
        freeze({
          name,
          passed: false,
        }),
      );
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

  const graph = (rows) => inspectTopologyGraph(rows, workspace);

  const path = (rows) => inspectTopologyWire("w", rows, workspace);

  const incidence = (rows) =>
    inspectTopologyShellEdgeIncidence("sh", rows, workspace);

  return {
    results,
    workspace,
    ref,
    relationship,
    vertex,
    edge,
    wire,
    face,
    shell,
    base,
    open,
    closed,
    check,
    rejects,
    graph,
    path,
    incidence,
  };
}

function runTopologyReferenceSelfChecks(context) {
  const { workspace, ref, vertex, edge, check, rejects } = context;

  check(
    "reference identity key",
    () => topologyReferenceIdentityKey(ref("a")) === '["topology","a"]',
  );

  check(
    "revision key",
    () => topologyReferenceKey(ref("a", 2)) === '["topology","a",2]',
  );

  check(
    "namespace isolation",
    () =>
      !compareTopologyReferences(
        ref("a"),
        createTopologyGeometryReference("a", 0),
      ).sameTarget,
  );

  check(
    "same revision",
    () => compareTopologyReferences(ref("a"), ref("a")).sameRevision,
  );

  check("different revision", () => {
    const r = compareTopologyReferences(ref("a"), ref("a", 1));

    return r.sameTarget && !r.sameRevision;
  });

  check("resolved ref rejected", () =>
    rejects(() =>
      topologyReferenceKey({
        ...ref("a"),
        resolved: true,
      }),
    ),
  );

  check(
    "owner comparison",
    () =>
      sameTopologyOwner(workspace, { ...workspace }) &&
      !sameTopologyOwner(workspace, {
        ...workspace,
        workspaceRevision: 2,
      }),
  );

  check("invalid owner rejected", () =>
    rejects(() => sameTopologyOwner(workspace, {})),
  );

  check(
    "orientation reversal",
    () =>
      reverseTopologyOrientation("forward") === "reversed" &&
      reverseTopologyOrientation("reversed") === "forward",
  );

  check(
    "unknown orientation refused",
    () =>
      rejects(() => reverseTopologyOrientation("internal")) &&
      rejects(() => reverseTopologyOrientation("external")),
  );

  check(
    "role rules reused",
    () =>
      getTopologyRelationshipRule("edge", "startVertex").targets[0] ===
        "vertex" &&
      getTopologyGeometryRule("face", "surface").target === "surface",
  );

  check(
    "unknown role returns null",
    () =>
      getTopologyRelationshipRule("edge", "constructor") === null &&
      getTopologyGeometryRule("wire", "curve") === null,
  );

  check(
    "canonical equality",
    () =>
      sameTopologyDescriptor(vertex("a"), vertex("a")) &&
      !sameTopologyDescriptor(vertex("a"), {
        ...vertex("a"),
        revision: 1,
      }),
  );

  check("revision increment", () => nextTopologyRevision(1, 1) === 2);

  check("stale revision", () => rejects(() => nextTopologyRevision(1, 0)));

  check("revision overflow", () =>
    rejects(() =>
      nextTopologyRevision(Number.MAX_SAFE_INTEGER, Number.MAX_SAFE_INTEGER),
    ),
  );

  check(
    "revision inspection",
    () =>
      inspectTopologyRevision(
        vertex("a"),
        {
          ...vertex("a"),
          revision: 1,
        },
        0,
      ).structurallyValid,
  );

  check(
    "relationship selector",
    () =>
      getTopologyRelationships(edge("e", "a", "b"), "endVertex")[0].reference
        .id === "b",
  );

  check(
    "geometry selector",
    () =>
      getTopologyGeometryReferences(vertex("a"), "point")[0].reference.id ===
      "pa",
  );

  check("invalid relationship role", () =>
    rejects(() => getTopologyRelationships(vertex("a"), "edge")),
  );

  check("reference projection", () => {
    const refs = collectTopologyReferences(edge("e", "a", "b"));

    return (
      refs.length === 3 &&
      refs[0].orientation === null &&
      refs[2].reference.id === "b" &&
      Object.isFrozen(refs[2].reference)
    );
  });

  check(
    "forward endpoints",
    () =>
      getOrientedEdgeEndpoints(edge("e", "a", "b"), "forward").start.id === "a",
  );

  check(
    "reverse endpoints",
    () =>
      getOrientedEdgeEndpoints(edge("e", "a", "b"), "reversed").start.id ===
      "b",
  );

  check(
    "same declared vertex",
    () =>
      getOrientedEdgeEndpoints(edge("e", "a", "a"), "forward")
        .sameDeclaredVertex,
  );

  check(
    "explicit occurrence orientation",
    () =>
      rejects(() => getOrientedEdgeEndpoints(edge("e", "a", "b"))) &&
      rejects(() => getOrientedEdgeEndpoints(vertex("a"), "forward")),
  );

}

function runTopologyGraphSelfChecks(context) {
  const {
    workspace,
    relationship,
    vertex,
    wire,
    face,
    shell,
    base,
    open,
    closed,
    check,
    graph,
    path,
    incidence,
  } = context;

  check("deterministic graph", () => {
    const rows = [...base(), open()];

    return (
      canonicalSerialize(graph(rows).data) ===
      canonicalSerialize(graph([...rows].reverse()).data)
    );
  });

  check("graph depth and counts", () => {
    const d = graph([...base(), closed()]).data;

    return (
      d.countsByType.vertex === 3 &&
      d.countsByType.edge === 3 &&
      d.dependencyDepth === 2 &&
      d.uniqueDependencyEdges === 9
    );
  });

  check("dependency-first ordering", () => {
    const d = graph([...base(), open()]).data;

    return (
      d.dependencyFirstIds.indexOf("a") < d.dependencyFirstIds.indexOf("e1") &&
      d.dependencyFirstIds.indexOf("e1") < d.dependencyFirstIds.indexOf("w")
    );
  });

  check("shared occurrences deduplicated for graph", () => {
    const d = graph([
      ...base(),

      wire("w", [relationship("edge", "e1"), relationship("edge", "e1", "reversed")]),
    ]).data;

    return d.relationshipOccurrences === 8 && d.uniqueDependencyEdges === 7;
  });

  check("empty graph", () => graph([]).data.dependencyFirstIds.length === 0);

  check(
    "duplicate snapshot rejected",
    () => !graph([vertex("a"), vertex("a")]).acceptedForInspection,
  );

  check(
    "missing topology target rejected",
    () => !graph([open()]).acceptedForInspection,
  );

  check(
    "workspace mismatch rejected",
    () =>
      !inspectTopologyGraph(base(), {
        ...workspace,
        workspaceRevision: 2,
      }).acceptedForInspection,
  );

  check("open wire connected", () => {
    const d = path([...base(), open()]).data;

    return d.connectedByReference && !d.closedByReference;
  });

  check("closed by reference only", () => {
    const r = path([...base(), closed()]);

    return (
      r.data.connectedByReference &&
      r.data.closedByReference &&
      !r.continuityVerified &&
      !r.geometryValidityVerified
    );
  });

  check("reversed wire occurrences", () => {
    const d = path([
      ...base(),

      wire("w", [relationship("edge", "e2", "reversed"), relationship("edge", "e1", "reversed")]),
    ]).data;

    return (
      d.connectedByReference &&
      d.endpoints[0].start.id === "c" &&
      d.endpoints[1].end.id === "a"
    );
  });

  check("wire break", () => {
    const d = path([
      ...base(),

      wire("w", [relationship("edge", "e1"), relationship("edge", "e3")]),
    ]).data;

    return (
      !d.connectedByReference && !d.closedByReference && d.breaks.length === 1
    );
  });

  check("indeterminate wire orientation", () => {
    const d = path([
      ...base(),

      wire("w", [relationship("edge", "e1", "internal"), relationship("edge", "e2")]),
    ]).data;

    return (
      d.connectedByReference === null &&
      d.closedByReference === null &&
      d.unsupportedUses.length === 1
    );
  });

  check(
    "stale occurrence rejected",
    () =>
      !path([...base(), wire("w", [relationship("edge", "e1", "forward", 1)])])
        .acceptedForInspection,
  );

  check("shell incidence once", () => {
    const r = incidence([
      ...base(),
      closed(),
      face("f1", "w"),
      shell("sh", ["f1"]),
    ]);

    return (
      r.data.edgesUsedOnce.length === 3 &&
      r.data.edgeUses === 3 &&
      !r.manifoldnessVerified
    );
  });

  check("shell incidence twice", () => {
    const r = incidence([
      ...base(),
      closed(),
      face("f1", "w"),
      face("f2", "w"),
      shell("sh", ["f1", "f2"]),
    ]);

    return (
      r.data.edgesUsedTwice.length === 3 &&
      r.data.edgeUses === 6 &&
      !r.manifoldnessVerified
    );
  });

  check("shell incidence more than twice", () => {
    const r = incidence([
      ...base(),
      closed(),
      face("f1", "w"),
      face("f2", "w"),
      face("f3", "w"),
      shell("sh", ["f1", "f2", "f3"]),
    ]);

    return r.data.edgesUsedMoreThanTwice.length === 3 && r.data.edgeUses === 9;
  });

  check(
    "missing shell rejected",
    () => !incidence(base()).acceptedForInspection,
  );

  check("read-only detached projections", () => {
    const rows = [...base(), open()];

    const result = graph(rows);

    rows.pop();

    return (
      result.data.countsByType.wire === 1 &&
      Object.isFrozen(result.data.adjacency[0].childIds) &&
      Object.isFrozen(result.validationReport.issues)
    );
  });

  check("nonserializable input rejected", () => {
    const rows = [];

    rows.push(rows);

    return !graph(rows).acceptedForInspection;
  });

  check(
    "collection limit",
    () =>
      !graph(
        Array.from({ length: P.maxDescriptors + 1 }, (_, i) =>
          vertex(String(i)),
        ),
      ).acceptedForInspection,
  );

  check("pending technical gates", () => {
    const r = graph(base());

    return (
      r.acceptedForInspection &&
      !r.valid &&
      !r.complete &&
      !r.integrationVerified &&
      !r.executionAuthorized &&
      !r.workspaceMutationAuthorized &&
      !r.topologyGenerated &&
      r.technicalAcceptance === "pending"
    );
  });

  check("diagnostics pending", () => {
    const d = topologyUtilsDiagnostics({});

    return (
      d.localDependencyVersionsCompatible &&
      !d.topologyCompatibleShape &&
      !d.geometryCompatibleShape &&
      !d.runtimeVerified
    );
  });
}

export function runTopologyUtilsSelfChecks() {
  const context = createTopologyUtilsSelfCheckContext();
  runTopologyReferenceSelfChecks(context);
  runTopologyGraphSelfChecks(context);

  const { results } = context;

  return freeze({
    passed: results.every((r) => r.passed),
    results: freeze(results),

    ...GATES,
  });
}

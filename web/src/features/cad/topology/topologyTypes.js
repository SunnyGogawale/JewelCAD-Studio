// JewelCAD 6.2.7 — detached topology contracts, never a CAD kernel.
// Type/role/orientation rules below are local v1 proposals, not verified
// aliases for native topology or unavailable geometryConstants.js exports.
// Ordinary serializable data only; no proxies, live handles or workspace stores.

import {
  GEOMETRY_UTILS_COORDINATES as COORDINATES,
  GEOMETRY_UTILS_LIMITS as LIMITS,
  immutableCopy,
  boundedCollection,
  canonicalSerialize,
  validateResourceBudget,
  nextRevision,
} from "../geometry/geometryUtils.js";

import {
  GEOMETRY_VALIDATION_CONTRACT_VERSION,
  validateGeometryReference,
} from "../geometry/geometryValidation.js";

import {
  GEOMETRY_REGISTRY_CONTRACT_VERSION,
  GEOMETRY_REGISTRY_GATES,
  createGeometryRegistry,
  geometryRegistryDiagnostics,
} from "../geometry/geometryRegistry.js";

const freeze = Object.freeze;
const own = Object.hasOwn;

export const TOPOLOGY_TYPES_CONTRACT_VERSION = 1;

export const TOPOLOGY_TYPE = freeze({
  VERTEX: "vertex",
  EDGE: "edge",
  WIRE: "wire",
  FACE: "face",
  SHELL: "shell",
  SOLID: "solid",
  COMPOUND: "compound",
});

export const TOPOLOGY_ORIENTATION = freeze({
  FORWARD: "forward",
  REVERSED: "reversed",
  INTERNAL: "internal",
  EXTERNAL: "external",
});

export const TOPOLOGY_TYPES_GATES = freeze({
  ...GEOMETRY_REGISTRY_GATES,
  topologyGenerated: false,
  topologyContractVerified: false,
  geometryValidityVerified: false,
  manufacturingVerified: false,
});

const GATES = TOPOLOGY_TYPES_GATES;

export const TOPOLOGY_TYPES_LIMITS = freeze({
  maxDescriptors: LIMITS.geometries,

  maxRelationshipsPerDescriptor: LIMITS.dependencies,

  maxTopologyReferences: LIMITS.topologyReferences,

  maxGeometryReferences: LIMITS.references,

  maxDependencyEdges: LIMITS.dependencyEdges,

  maxDependencyDepth: LIMITS.dependencyDepth,

  maxSnapshotBytes: LIMITS.snapshotBytes,

  maxIssues: 250,
});

const P = TOPOLOGY_TYPES_LIMITS;

const KINDS = freeze(Object.values(TOPOLOGY_TYPE));

const ORIENTATIONS = freeze(Object.values(TOPOLOGY_ORIENTATION));

const many = P.maxRelationshipsPerDescriptor;

// Local relationship cardinality contracts.
// These do not establish geometric validity.
export const TOPOLOGY_RELATIONSHIP_RULES = immutableCopy({
  vertex: {},

  edge: {
    startVertex: {
      targets: ["vertex"],
      min: 1,
      max: 1,
    },
    endVertex: {
      targets: ["vertex"],
      min: 1,
      max: 1,
    },
  },

  wire: {
    edge: {
      targets: ["edge"],
      min: 1,
      max: many,
    },
  },

  face: {
    outerWire: {
      targets: ["wire"],
      min: 1,
      max: 1,
    },
    innerWire: {
      targets: ["wire"],
      min: 0,
      max: many,
    },
  },

  shell: {
    face: {
      targets: ["face"],
      min: 1,
      max: many,
    },
  },

  solid: {
    outerShell: {
      targets: ["shell"],
      min: 1,
      max: 1,
    },
    innerShell: {
      targets: ["shell"],
      min: 0,
      max: many,
    },
  },

  compound: {
    member: {
      targets: KINDS,
      min: 1,
      max: many,
    },
  },
});

export const TOPOLOGY_GEOMETRY_RULES = immutableCopy({
  vertex: {
    point: {
      target: "point",
      min: 1,
    },
  },

  edge: {
    curve: {
      target: "curve",
      min: 1,
    },
  },

  wire: {},

  face: {
    surface: {
      target: "surface",
      min: 1,
    },
  },

  shell: {},

  solid: {
    solid: {
      target: "solid",
      min: 0,
    },
  },

  compound: {
    compound: {
      target: "compound",
      min: 0,
    },
  },
});

const INPUT_KEYS = freeze([
  "id",
  "type",
  "revision",
  "owner",
  "orientation",
  "geometryReferences",
  "relationships",
]);

const FULL_KEYS = freeze([
  ...INPUT_KEYS,
  "contractVersion",
  "coordinates",
  "materialized",
]);

class Fault extends Error {
  constructor(code, path) {
    super(code);
    this.code = code;
    this.path = path;
  }
}

function need(ok, code, path) {
  if (!ok) {
    throw new Fault(code, path);
  }
}

const isId = (v) =>
  typeof v === "string" &&
  v.length > 0 &&
  v.length <= 128 &&
  v.trim() === v &&
  !v.split("").some((character) => {
    const code = character.charCodeAt(0);
    return code <= 31 || code === 127;
  });

const isRev = (v) => Number.isSafeInteger(v) && v >= 0;

export const isTopologyType = (v) => KINDS.includes(v);

export const isTopologyOrientation = (v) => ORIENTATIONS.includes(v);

export const isTopologyIdentifier = isId;

export const isTopologyRevision = isRev;

function exact(value, required, optional, path) {
  need(
    value && typeof value === "object" && !Array.isArray(value),
    "INVALID_RECORD",
    path,
  );

  need(
    required.every((k) => own(value, k)) &&
      Object.keys(value).every(
        (k) => required.includes(k) || optional.includes(k),
      ),
    "SCHEMA_MISMATCH",
    path,
  );
}

function array(value, max, path) {
  need(Array.isArray(value) && value.length <= max, "COLLECTION_LIMIT", path);

  return value;
}

function copy(value, bytes, path) {
  try {
    return immutableCopy(value, bytes);
  } catch {
    throw new Fault("INVALID_OR_OVERSIZED_SERIALIZATION", path);
  }
}

function owner(value, path) {
  exact(value, ["workspaceId", "workspaceRevision"], [], path);

  need(
    isId(value.workspaceId) && isRev(value.workspaceRevision),
    "INVALID_WORKSPACE_CONTEXT",
    path,
  );
}

function sameOwner(a, b) {
  return (
    a.workspaceId === b.workspaceId &&
    a.workspaceRevision === b.workspaceRevision
  );
}

function conventions(value, path) {
  exact(value, Object.keys(COORDINATES), [], path);

  need(
    Object.entries(COORDINATES).every(([k, v]) => value[k] === v),
    "COORDINATE_MISMATCH",
    path,
  );
}

function reference(value, type, path) {
  // Reuse the confirmed geometry reference schema.
  exact(
    value,
    ["id", "type", "revision", "contractVersion", "resolved"],
    [],
    path,
  );

  need(value.type === type, "REFERENCE_TYPE_MISMATCH", path);

  const report = validateGeometryReference(value);

  need(
    report.structurallyValid === true && report.errorCount === 0,
    "INVALID_REFERENCE",
    path,
  );
}

function makeReference(id, revision, type) {
  const r = copy(
    {
      id,
      revision,
      type,
      contractVersion: 1,
      resolved: false,
    },
    4096,
    "$.reference",
  );

  reference(r, type, "$.reference");

  return r;
}

export function createTopologyReference(id, revision) {
  return makeReference(id, revision, "topology");
}

export function createTopologyGeometryReference(id, revision) {
  return makeReference(id, revision, "geometry");
}

function reporter(scope) {
  const issues = [];

  let errorCount = 0;
  let blockerCount = 0;

  const stats = {
    descriptors: 0,
    topologyReferences: 0,
    geometryReferences: 0,
    dependencyEdges: 0,
    dependencyDepth: 0,
    snapshotBytes: 0,
  };

  function add(code, path, severity = "error") {
    if (severity === "error") {
      errorCount++;
    } else {
      blockerCount++;
    }

    if (issues.length < P.maxIssues) {
      issues.push(freeze({ code, path, severity }));
    }
  }

  function attempt(path, fn, fallback = "VALIDATION_FAILED") {
    try {
      return {
        ok: true,
        value: fn(),
      };
    } catch (e) {
      add(
        e instanceof Fault ? e.code : fallback,
        e instanceof Fault ? e.path : path,
      );

      return { ok: false };
    }
  }

  add("TOPOLOGY_UPSTREAM_CONTRACTS_PENDING", "$", "blocker");

  function finish() {
    return freeze({
      scope,

      contractVersion: TOPOLOGY_TYPES_CONTRACT_VERSION,

      structurallyValid: errorCount === 0,

      valid: false,
      complete: false,

      errorCount,
      blockerCount,

      truncated: errorCount + blockerCount > issues.length,

      stats: freeze(stats),
      issues: freeze(issues),

      ...GATES,
    });
  }

  return {
    add,
    attempt,
    stats,
    finish,
  };
}

function context(input, report, required) {
  if (input === undefined && !required) {
    report.add("WORKSPACE_CONTEXT_UNVERIFIED", "$.workspace", "blocker");

    return undefined;
  }

  return report.attempt("$.workspace", () => {
    const w = copy(input, 4096, "$.workspace");

    owner(w, "$.workspace");

    return w;
  }).value;
}

function cardinality(counts, rules, path) {
  for (const [role, rule] of Object.entries(rules)) {
    const n = counts.get(role) ?? 0;

    need(
      n >= rule.min && n <= (rule.max ?? 1),
      "ROLE_CARDINALITY",
      `${path  }.${  role}`,
    );
  }
}

function descriptor(d, workspace, path, report) {
  exact(d, FULL_KEYS, ["metadata"], path);

  need(isId(d.id), "INVALID_IDENTIFIER", `${path  }.id`);

  need(isRev(d.revision), "INVALID_REVISION", `${path  }.revision`);

  need(isTopologyType(d.type), "INVALID_TOPOLOGY_TYPE", `${path  }.type`);

  need(
    isTopologyOrientation(d.orientation),
    "INVALID_ORIENTATION",
    `${path  }.orientation`,
  );

  need(
    d.contractVersion === TOPOLOGY_TYPES_CONTRACT_VERSION,
    "CONTRACT_VERSION_MISMATCH",
    path,
  );

  need(d.materialized === false, "MATERIALIZATION_FORBIDDEN", path);

  conventions(d.coordinates, `${path  }.coordinates`);

  owner(d.owner, `${path  }.owner`);

  if (workspace) {
    need(
      sameOwner(d.owner, workspace),
      "WORKSPACE_REVISION_MISMATCH",
      `${path  }.owner`,
    );
  }

  if (own(d, "metadata")) {
    copy(d.metadata, LIMITS.metadataBytes, `${path  }.metadata`);
  }

  const geometryRules = TOPOLOGY_GEOMETRY_RULES[d.type];

  const gCounts = new Map();

  const geometry = array(
    d.geometryReferences,
    P.maxGeometryReferences,
    `${path  }.geometryReferences`,
  );

  report.stats.geometryReferences += geometry.length;

  for (let i = 0; i < geometry.length; i++) {
    const g = geometry[i];

    const at = `${path  }.geometryReferences[${  i  }]`;

    exact(g, ["role", "reference"], [], at);

    need(
      typeof g.role === "string" && own(geometryRules, g.role),
      "INVALID_GEOMETRY_ROLE",
      at,
    );

    reference(g.reference, "geometry", `${at  }.reference`);

    gCounts.set(g.role, (gCounts.get(g.role) ?? 0) + 1);
  }

  cardinality(gCounts, geometryRules, `${path  }.geometryReferences`);

  const rules = TOPOLOGY_RELATIONSHIP_RULES[d.type];

  const counts = new Map();
  const seen = new Set();
  const revisions = new Map();

  const relationships = array(
    d.relationships,
    P.maxRelationshipsPerDescriptor,
    `${path  }.relationships`,
  );

  report.stats.topologyReferences += relationships.length;

  for (let i = 0; i < relationships.length; i++) {
    const r = relationships[i];

    const at = `${path  }.relationships[${  i  }]`;

    exact(r, ["role", "reference", "orientation"], [], at);

    need(
      typeof r.role === "string" && own(rules, r.role),
      "INVALID_RELATIONSHIP_ROLE",
      at,
    );

    need(
      isTopologyOrientation(r.orientation),
      "INVALID_ORIENTATION",
      `${at  }.orientation`,
    );

    reference(r.reference, "topology", `${at  }.reference`);

    const { id, revision } = r.reference;

    need(id !== d.id, "SELF_REFERENCE", at);

    need(
      !revisions.has(id) || revisions.get(id) === revision,
      "CONFLICTING_REFERENCE_REVISION",
      at,
    );

    revisions.set(id, revision);

    // A closed edge may share its start/end vertex.
    // A wire may use an edge in distinct orientations.
    // Other duplicate targets are rejected locally.
    let keyParts;

    if (d.type === "edge") {
      keyParts = [r.role, id];
    } else if (d.type === "wire") {
      keyParts = [id, r.orientation];
    } else {
      keyParts = [id];
    }

    const key = JSON.stringify(keyParts);

    need(!seen.has(key), "DUPLICATE_RELATIONSHIP", at);

    seen.add(key);

    counts.set(r.role, (counts.get(r.role) ?? 0) + 1);
  }

  cardinality(counts, rules, `${path  }.relationships`);

  return d;
}

function budget(report) {
  const {
    descriptors,
    topologyReferences,
    geometryReferences,
    dependencyEdges,
    dependencyDepth,
    snapshotBytes,
  } = report.stats;

  const valid =
    descriptors <= P.maxDescriptors &&
    validateResourceBudget({
      topologyReferences,
      references: geometryReferences,
      dependencyEdges,
      dependencyDepth,
      snapshotBytes,
    }).valid;

  if (!valid) {
    report.add("RESOURCE_LIMIT_EXCEEDED", "$.budget");
  }

  return valid;
}

export function validateTopologyDescriptor(input, workspace) {
  const report = reporter("descriptor");

  const w = context(workspace, report, false);

  const outcome = report.attempt("$.descriptor", () => {
    const d = copy(input, LIMITS.descriptorBytes, "$.descriptor");

    report.stats.descriptors = 1;

    report.stats.snapshotBytes = new TextEncoder().encode(
      canonicalSerialize(d),
    ).length;

    return descriptor(d, w, "$.descriptor", report);
  });

  if (outcome.ok) {
    if (outcome.value.relationships.length) {
      report.add(
        "TOPOLOGY_TARGETS_UNVERIFIED",
        "$.descriptor.relationships",
        "blocker",
      );
    }

    if (outcome.value.geometryReferences.length) {
      report.add(
        "GEOMETRY_TARGETS_UNVERIFIED",
        "$.descriptor.geometryReferences",
        "blocker",
      );
    }
  }

  budget(report);

  return report.finish();
}

export function createTopologyDescriptor(input) {
  const value = copy(input, LIMITS.descriptorBytes, "$.descriptor");

  exact(value, INPUT_KEYS, ["metadata"], "$.descriptor");

  const d = copy(
    {
      ...value,
      coordinates: COORDINATES,

      contractVersion: TOPOLOGY_TYPES_CONTRACT_VERSION,

      materialized: false,
    },
    LIMITS.descriptorBytes,
    "$.descriptor",
  );

  const r = validateTopologyDescriptor(d, d.owner);

  if (!r.structurallyValid) {
    throw new TypeError(
      r.issues.find((i) => i.severity === "error")?.code ?? "INVALID_TOPOLOGY",
    );
  }

  return d;
}

function typed(type, input) {
  const value = copy(input, LIMITS.descriptorBytes, "$.descriptor");

  exact(
    value,
    INPUT_KEYS.filter((k) => k !== "type"),
    ["metadata"],
    "$.descriptor",
  );

  return createTopologyDescriptor({
    ...value,
    type,
  });
}

export const createTopologyVertex = (input) => typed("vertex", input);

export const createTopologyEdge = (input) => typed("edge", input);

export const createTopologyWire = (input) => typed("wire", input);

export const createTopologyFace = (input) => typed("face", input);

export const createTopologyShell = (input) => typed("shell", input);

export const createTopologySolid = (input) => typed("solid", input);

export const createTopologyCompound = (input) => typed("compound", input);

export function validateTopologyReference(input) {
  const report = reporter("reference-shape");

  report.attempt("$.reference", () =>
    reference(copy(input, 4096, "$.reference"), "topology", "$.reference"),
  );

  return report.finish();
}

export function validateTopologyRevision(
  previous,
  candidate,
  expectedRevision,
) {
  const report = reporter("revision");

  report.attempt("$.revision", () => {
    const a = copy(previous, LIMITS.descriptorBytes, "$.previous");

    const b = copy(candidate, LIMITS.descriptorBytes, "$.candidate");

    descriptor(a, undefined, "$.previous", report);

    descriptor(b, a.owner, "$.candidate", report);

    need(
      a.id === b.id && a.type === b.type,
      "TOPOLOGY_IDENTITY_MISMATCH",
      "$.candidate",
    );

    let next;

    try {
      next = nextRevision(a.revision, expectedRevision);
    } catch {
      throw new Fault("STALE_OR_OVERFLOW_REVISION", "$.revision");
    }

    need(
      b.revision === next,
      "NON_SEQUENTIAL_REVISION",
      "$.candidate.revision",
    );
  });

  budget(report);

  report.add("DETACHED_REVISION_ONLY", "$.revision", "blocker");

  return report.finish();
}

function graph(nodes, ambiguous, report) {
  const edges = new Map();
  const reverse = new Map();

  for (const id of nodes.keys()) {
    edges.set(id, new Set());
    reverse.set(id, []);
  }

  for (const [id, node] of nodes) {
    const { d, path } = node;

    for (let i = 0; i < d.relationships.length; i++) {
      const r = d.relationships[i];

      const at = `${path  }.relationships[${  i  }]`;

      const targetId = r.reference.id;

      if (ambiguous.has(targetId)) {
        report.add("AMBIGUOUS_TOPOLOGY_TARGET", at);

        continue;
      }

      const target = nodes.get(targetId);

      if (!target) {
        report.add("MISSING_TOPOLOGY_TARGET", at);

        continue;
      }

      if (target.d.revision !== r.reference.revision) {
        report.add("STALE_TOPOLOGY_REFERENCE", at);
      }

      if (!sameOwner(d.owner, target.d.owner)) {
        report.add("CROSS_WORKSPACE_REFERENCE", at);
      }

      if (
        !TOPOLOGY_RELATIONSHIP_RULES[d.type][r.role].targets.includes(
          target.d.type,
        )
      ) {
        report.add("RELATIONSHIP_TARGET_TYPE_MISMATCH", at);
      }

      // Unique containment edges despite repeated oriented uses.
      // Retain stale edges so invalid revisions cannot hide a cycle.
      if (!edges.get(id).has(targetId)) {
        edges.get(id).add(targetId);

        reverse.get(targetId).push(id);

        report.stats.dependencyEdges++;
      }
    }
  }

  // Iterative topological ordering and cycle detection.
  const remaining = new Map();
  const depth = new Map();
  const queue = [];

  for (const [id, targets] of edges) {
    remaining.set(id, targets.size);
    depth.set(id, 0);

    if (!targets.size) {
      queue.push(id);
    }
  }

  for (let i = 0; i < queue.length; i++) {
    const id = queue[i];
    const n = depth.get(id);

    report.stats.dependencyDepth = Math.max(report.stats.dependencyDepth, n);

    for (const parent of reverse.get(id)) {
      depth.set(parent, Math.max(depth.get(parent), n + 1));

      const rest = remaining.get(parent) - 1;

      remaining.set(parent, rest);

      if (rest === 0) {
        queue.push(parent);
      }
    }
  }

  if (queue.length !== nodes.size) {
    report.add("TOPOLOGY_DEPENDENCY_CYCLE", "$.topologies");
  }
}

function inspectGeometryTargets(nodes, workspace, geometries, report) {
  if (geometries === undefined) {
    if (report.stats.geometryReferences) {
      report.add("GEOMETRY_TARGETS_UNVERIFIED", "$.geometries", "blocker");
    }

    return;
  }

  if (!workspace) {
    return;
  }

  const result = report.attempt("$.geometries", () =>
    createGeometryRegistry(geometries, workspace),
  );

  if (!result.ok) {
    return;
  }

  const r = result.value;

  if (!r.acceptedForInspection) {
    report.add("GEOMETRY_REGISTRY_REJECTED", "$.geometries");

    return;
  }

  if (!r.report.valid) {
    report.add("GEOMETRY_REGISTRY_INCOMPLETE", "$.geometries", "blocker");
  }

  for (const { d, path } of nodes.values()) {
    for (let i = 0; i < d.geometryReferences.length; i++) {
      const g = d.geometryReferences[i];

      const at = `${path  }.geometryReferences[${  i  }]`;

      const target = r.registry.getDescriptor(g.reference.id);

      if (!target) {
        report.add("MISSING_GEOMETRY_TARGET", at);

        continue;
      }

      if (target.revision !== g.reference.revision) {
        report.add("STALE_GEOMETRY_REFERENCE", at);
      }

      if (!sameOwner(d.owner, target.owner)) {
        report.add("CROSS_WORKSPACE_REFERENCE", at);
      }

      if (target.type !== TOPOLOGY_GEOMETRY_RULES[d.type][g.role].target) {
        report.add("GEOMETRY_TARGET_TYPE_MISMATCH", at);
      }
    }
  }
}

export function validateTopologyCollection(input, workspace, geometries) {
  const report = reporter("collection");

  const w = context(workspace, report, true);

  const snapshot = report.attempt(
    "$.topologies",
    () => {
      const rows = boundedCollection(input, P.maxDescriptors);

      report.stats.snapshotBytes = new TextEncoder().encode(
        canonicalSerialize(rows, P.maxSnapshotBytes),
      ).length;

      return rows;
    },
    "INVALID_OR_OVERSIZED_TOPOLOGY_COLLECTION",
  );

  if (!snapshot.ok) {
    return report.finish();
  }

  report.stats.descriptors = snapshot.value.length;

  const seen = new Set();
  const ambiguous = new Set();
  const nodes = new Map();

  snapshot.value.forEach((d, i) => {
    const path = `$.topologies[${  i  }]`;

    if (d && isId(d.id)) {
      if (seen.has(d.id)) {
        ambiguous.add(d.id);

        report.add("DUPLICATE_IDENTIFIER", `${path  }.id`);
      }

      seen.add(d.id);
    }

    const outcome = report.attempt(path, () => descriptor(d, w, path, report));

    if (outcome.ok && !nodes.has(d.id)) {
      nodes.set(d.id, { d, path });
    }
  });

  for (const id of ambiguous) {
    nodes.delete(id);
  }

  if (budget(report)) {
    graph(nodes, ambiguous, report);

    if (budget(report)) {
      inspectGeometryTargets(nodes, w, geometries, report);
    }
  }

  // No closure, manifoldness, geometric continuity
  // or materialized B-rep claim.
  return report.finish();
}

export function topologyTypesDiagnostics(modules = {}) {
  const geometry = geometryRegistryDiagnostics(modules);

  return freeze({
    contractVersion: TOPOLOGY_TYPES_CONTRACT_VERSION,

    validationVersion: GEOMETRY_VALIDATION_CONTRACT_VERSION,

    registryVersion: GEOMETRY_REGISTRY_CONTRACT_VERSION,

    localDependencyVersionsCompatible:
      GEOMETRY_VALIDATION_CONTRACT_VERSION === 1 &&
      GEOMETRY_REGISTRY_CONTRACT_VERSION === 1,

    geometryCompatibleShape: geometry.compatibleShape,

    geometry,

    // Actual topology constants and kernel contracts
    // must be reviewed separately.
    topologyCompatibleShape: false,

    ...GATES,
  });
}

function createTopologyTypesSelfCheckContext() {
  const results = [];

  const workspace = {
    workspaceId: "w",
    workspaceRevision: 2,
  };

  const ref = (id, rev = 0) => createTopologyReference(id, rev);

  const geo = (role, id, rev = 0) => ({
    role,
    reference: createTopologyGeometryReference(id, rev),
  });

  const relationship = (role, id, orientation = "forward", rev = 0) => ({
    role,
    orientation,
    reference: ref(id, rev),
  });

  const seed = (id, geometryReferences = [], relationships = []) => ({
    id,
    revision: 0,
    owner: workspace,
    orientation: "forward",
    geometryReferences,
    relationships,
  });

  const v = () => createTopologyVertex(seed("v", [geo("point", "p")]));

  const e = () =>
    createTopologyEdge(
      seed(
        "e",
        [geo("curve", "c")],
        [relationship("startVertex", "v"), relationship("endVertex", "v")],
      ),
    );

  const w = () => createTopologyWire(seed("w1", [], [relationship("edge", "e")]));

  const f = () =>
    createTopologyFace(
      seed("f", [geo("surface", "s")], [relationship("outerWire", "w1")]),
    );

  const sh = () => createTopologyShell(seed("sh", [], [relationship("face", "f")]));

  const so = () =>
    createTopologySolid(seed("so", [], [relationship("outerShell", "sh")]));

  const co = () =>
    createTopologyCompound(seed("co", [], [relationship("member", "so")]));

  const rows = () => [co(), so(), sh(), f(), w(), e(), v()];

  const geometry = (id, type, subtype, parameters) => ({
    id,
    revision: 0,
    owner: workspace,
    coordinates: COORDINATES,
    type,
    subtype,
    parameters,
    dependencies: [],
    contractVersion: 1,
    materialized: false,
  });

  const xyz = (x, y, z) => ({
    x,
    y,
    z,
  });

  const geos = () => [
    geometry("p", "point", null, {
      position: xyz(0, 0, 0),
    }),

    geometry("c", "curve", "line", {
      start: xyz(0, 0, 0),
      end: xyz(1, 0, 0),
    }),

    geometry("s", "surface", "plane", {
      origin: xyz(0, 0, 0),
      normal: xyz(0, 1, 0),
      xDirection: xyz(1, 0, 0),
    }),
  ];

  const local = (d) =>
    validateTopologyDescriptor(d, workspace).structurallyValid;

  const collection = (items, geometries) =>
    validateTopologyCollection(items, workspace, geometries);

  const has = (r, code) => r.issues.some((i) => i.code === code);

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

  return {
    results,
    workspace,
    ref,
    geo,
    relationship,
    seed,
    v,
    e,
    w,
    f,
    sh,
    so,
    co,
    rows,
    geos,
    local,
    collection,
    has,
    check,
    rejects,
  };
}

function runTopologyTypesExtendedSelfChecks(selfChecks) {
  const {
    check,
    ref,
    v,
    collection,
    has,
    seed,
    geo,
    relationship,
    rows,
    geos,
  } = selfChecks;

  check(
    "reference shape",
    () =>
      validateTopologyReference(ref("a")).structurallyValid &&
      !validateTopologyReference({
        ...ref("a"),
        resolved: true,
      }).structurallyValid,
  );

  check(
    "revision sequence",
    () =>
      validateTopologyRevision(v(), { ...v(), revision: 1 }, 0)
        .structurallyValid,
  );

  check(
    "revision stale",
    () =>
      !validateTopologyRevision(v(), { ...v(), revision: 1 }, 1)
        .structurallyValid,
  );

  check(
    "revision jump",
    () =>
      !validateTopologyRevision(v(), { ...v(), revision: 2 }, 0)
        .structurallyValid,
  );

  check(
    "revision overflow",
    () =>
      !validateTopologyRevision(
        {
          ...v(),
          revision: Number.MAX_SAFE_INTEGER,
        },
        v(),
        Number.MAX_SAFE_INTEGER,
      ).structurallyValid,
  );

  check(
    "revision identity",
    () =>
      !validateTopologyRevision(
        v(),
        {
          ...v(),
          id: "new",
          revision: 1,
        },
        0,
      ).structurallyValid,
  );

  check(
    "collection limit",
    () =>
      !collection(Array.from({ length: P.maxDescriptors + 1 }, v))
        .structurallyValid,
  );

  check("depth limit", () => {
    const items = Array.from({ length: 66 }, (_, i) =>
      i === 65
        ? createTopologyVertex(seed("n65", [geo("point", "p")]))
        : createTopologyCompound(
            seed(`n${i}`, [], [relationship("member", `n${i + 1}`)]),
          ),
    );

    return has(collection(items), "RESOURCE_LIMIT_EXCEEDED");
  });

  check("immutable detached data", () => {
    const input = seed("v", [geo("point", "p")]);

    const d = createTopologyVertex(input);

    input.geometryReferences[0].role = "invalid";

    return (
      Object.isFrozen(d) &&
      Object.isFrozen(d.owner) &&
      Object.isFrozen(d.geometryReferences[0].reference) &&
      d.geometryReferences[0].role === "point"
    );
  });

  check("nonserializable metadata", () => {
    const bad = {};

    bad.self = bad;

    return selfChecks.rejects(() =>
      createTopologyVertex({
        ...seed("v", [geo("point", "p")]),
        metadata: bad,
      }),
    );
  });

  check("acceptance gate", () => {
    const r = collection(rows(), geos());

    return (
      r.structurallyValid &&
      !r.valid &&
      !r.complete &&
      !r.executionAuthorized &&
      !r.workspaceMutationAuthorized &&
      !r.topologyGenerated &&
      r.technicalAcceptance === "pending"
    );
  });

  check("integration pending", () => {
    const r = topologyTypesDiagnostics({});

    return (
      r.localDependencyVersionsCompatible &&
      !r.geometryCompatibleShape &&
      !r.topologyCompatibleShape &&
      !r.integrationVerified
    );
  });
}

export function runTopologyTypesSelfChecks() {
  const selfChecks = createTopologyTypesSelfCheckContext();
  const {
    results,
    workspace,
    ref,
    geo,
    relationship,
    seed,
    v,
    e,
    w,
    f,
    sh,
    so,
    co,
    rows,
    geos,
    local,
    collection,
    has,
    check,
    rejects,
  } = selfChecks;

  for (const [name, fn] of [
    ["vertex", v],
    ["edge", e],
    ["wire", w],
    ["face", f],
    ["shell", sh],
    ["solid", so],
    ["compound", co],
  ]) {
    check(`${name} descriptor`, () => fn().type === name && local(fn()));
  }

  check(
    "all kinds collection",
    () => collection(rows(), geos()).structurallyValid,
  );

  check("depth", () => collection(rows()).stats.dependencyDepth === 6);

  check("closed-edge distinct roles", () => local(e()));

  check("oriented repeated wire edge", () =>
    local(
      createTopologyWire(
        seed(
          "wire",
          [],
          [relationship("edge", "e", "forward"), relationship("edge", "e", "reversed")],
        ),
      ),
    ),
  );

  check("duplicate wire occurrence", () =>
    rejects(() =>
      createTopologyWire(
        seed("wire", [], [relationship("edge", "e"), relationship("edge", "e")]),
      ),
    ),
  );

  check(
    "type and orientation enums",
    () =>
      isTopologyType("vertex") &&
      !isTopologyType("mesh") &&
      isTopologyOrientation("internal") &&
      !isTopologyOrientation("left"),
  );

  check("invalid geometry reference type", () =>
    rejects(() =>
      createTopologyVertex(
        seed("v", [
          {
            role: "point",
            reference: ref("bad"),
          },
        ]),
      ),
    ),
  );

  check("invalid geometry role", () =>
    rejects(() => createTopologyVertex(seed("v", [geo("curve", "c")]))),
  );

  check("required geometry role", () =>
    rejects(() => createTopologyVertex(seed("v"))),
  );

  check("required edge endpoints", () =>
    rejects(() => createTopologyEdge(seed("e", [geo("curve", "c")]))),
  );

  check("invalid orientation", () =>
    rejects(() =>
      createTopologyWire({
        ...seed("wire", [], [relationship("edge", "e")]),
        orientation: "left",
      }),
    ),
  );

  check("duplicate IDs", () =>
    has(collection([v(), v()]), "DUPLICATE_IDENTIFIER"),
  );

  check("missing topology target", () =>
    has(collection([e()]), "MISSING_TOPOLOGY_TARGET"),
  );

  check("target type mismatch", () =>
    has(
      collection([
        v(),

        createTopologyWire(seed("bad", [], [relationship("edge", "v")])),
      ]),
      "RELATIONSHIP_TARGET_TYPE_MISMATCH",
    ),
  );

  check("self reference", () =>
    rejects(() =>
      createTopologyCompound(seed("same", [], [relationship("member", "same")])),
    ),
  );

  check("nested compound cycle", () =>
    has(
      collection([
        createTopologyCompound(seed("a", [], [relationship("member", "b")])),

        createTopologyCompound(seed("b", [], [relationship("member", "a")])),
      ]),
      "TOPOLOGY_DEPENDENCY_CYCLE",
    ),
  );

  check("stale topology reference", () =>
    has(collection([e(), { ...v(), revision: 1 }]), "STALE_TOPOLOGY_REFERENCE"),
  );

  check("missing geometry", () =>
    has(collection([v()], []), "MISSING_GEOMETRY_TARGET"),
  );

  check("stale geometry", () =>
    has(
      collection([v()], [{ ...geos()[0], revision: 1 }]),
      "STALE_GEOMETRY_REFERENCE",
    ),
  );

  check("wrong geometry kind", () =>
    has(
      collection([v()], [{ ...geos()[1], id: "p" }]),
      "GEOMETRY_TARGET_TYPE_MISMATCH",
    ),
  );

  check("geometry unverified", () =>
    has(collection([v()]), "GEOMETRY_TARGETS_UNVERIFIED"),
  );

  check("workspace mismatch", () =>
    has(
      collection([
        {
          ...v(),

          owner: {
            ...workspace,
            workspaceRevision: 1,
          },
        },
      ]),
      "WORKSPACE_REVISION_MISMATCH",
    ),
  );

  check(
    "coordinate mismatch",
    () =>
      !local({
        ...v(),

        coordinates: {
          ...COORDINATES,
          upAxis: "Z",
        },
      }),
  );

  check(
    "materialization rejected",
    () =>
      !local({
        ...v(),
        materialized: true,
      }),
  );

  check(
    "unrecognized execution flag",
    () =>
      !local({
        ...v(),
        executionAuthorized: true,
      }),
  );

  runTopologyTypesExtendedSelfChecks(selfChecks);

  return freeze({
    passed: results.every((r) => r.passed),
    results: freeze(results),
    ...GATES,
  });
}

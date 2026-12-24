// JewelCAD 6.2.9 — detached topology validation, not native B-rep validation.
// The v1 role/orientation conventions are local contracts, not kernel semantics.
// Accept ordinary serializable data only; never provide live objects or proxies.
import {
  GEOMETRY_UTILS_COORDINATES as COORDINATES,
  GEOMETRY_UTILS_LIMITS as GEOMETRY_LIMITS,
  boundedCollection,
  immutableCopy,
  canonicalSerialize,
} from "../geometry/geometryUtils.js";
import {
  TOPOLOGY_TYPES_CONTRACT_VERSION,
  TOPOLOGY_TYPES_GATES,
  TOPOLOGY_TYPE as TYPE,
  TOPOLOGY_ORIENTATION as ORIENTATION,
  validateTopologyCollection,
  validateTopologyDescriptor,
  validateTopologyReference,
  createTopologyReference,
  createTopologyGeometryReference,
  createTopologyVertex,
  createTopologyEdge,
  createTopologyWire,
  createTopologyFace,
  createTopologyShell,
  createTopologySolid,
  createTopologyCompound,
} from "./topologyTypes.js";
import {
  TOPOLOGY_UTILS_CONTRACT_VERSION,
  TOPOLOGY_UTILS_GATES,
  TOPOLOGY_UTILS_LIMITS,
  getOrientedEdgeEndpoints,
  inspectTopologyRevision,
  topologyUtilsDiagnostics,
} from "./topologyUtils.js";

const freeze = Object.freeze;
export const TOPOLOGY_VALIDATION_CONTRACT_VERSION = 1;
// Confirmed v1 gate names. Do not inherit a future upstream authorization.
const expectedTypeGates = freeze({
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
});
const expectedUtilsGates = freeze({
  ...expectedTypeGates,
  nativeOrientationVerified: false,
  continuityVerified: false,
  manifoldnessVerified: false,
});
export const TOPOLOGY_VALIDATION_GATES = freeze({
  ...expectedUtilsGates,
  topologyValidationVerified: false,
  shellClosureVerified: false,
});
export const TOPOLOGY_VALIDATION_LIMITS = freeze({
  ...TOPOLOGY_UTILS_LIMITS,
  // Global per-report caps, not per-shell allowances.
  maxIncidenceVisits: GEOMETRY_LIMITS.dependencyEdges,
  maxReportBytes: TOPOLOGY_UTILS_LIMITS.maxSnapshotBytes,
});
const P = TOPOLOGY_VALIDATION_LIMITS;
const GATES = TOPOLOGY_VALIDATION_GATES;
export const TOPOLOGY_VALIDATION_CODES = freeze({
  UPSTREAM_PENDING: "TOPOLOGY_VALIDATION_UPSTREAM_PENDING",
  VERSION_MISMATCH: "TOPOLOGY_VALIDATION_VERSION_MISMATCH",
  SOURCE_REJECTED: "TOPOLOGY_COLLECTION_REJECTED",
  INVALID_INPUT: "INVALID_OR_OVERSIZED_TOPOLOGY_INPUT",
  INCOMPATIBLE_REPORT: "INCOMPATIBLE_TOPOLOGY_REPORT",
  ORIENTATION_PENDING: "NATIVE_ORIENTATION_UNVERIFIED",
  WIRE_ORIENTATION_PENDING: "WIRE_REFERENCE_ORIENTATION_UNVERIFIED",
  WIRE_DISCONNECTED: "WIRE_REFERENCE_DISCONNECTED",
  FACE_BOUNDARY_OPEN: "FACE_BOUNDARY_OPEN_BY_REFERENCE",
  FACE_BOUNDARY_PENDING: "FACE_BOUNDARY_REFERENCE_CLOSURE_UNVERIFIED",
  SINGLE_INCIDENCE: "SHELL_SINGLE_EDGE_INCIDENCE",
  MULTIPLE_INCIDENCE: "SHELL_EDGE_INCIDENCE_ABOVE_TWO",
  SOLID_SHELL_PENDING: "SOLID_SHELL_REFERENCE_CLOSURE_UNVERIFIED",
  BUDGET: "TOPOLOGY_ANALYSIS_RESOURCE_LIMIT",
  REPORT_LIMIT: "TOPOLOGY_VALIDATION_REPORT_LIMIT",
  ANALYSIS_FAILED: "TOPOLOGY_ANALYSIS_FAILED",
});
const C = TOPOLOGY_VALIDATION_CODES;
const directional = (o) =>
  o === ORIENTATION.FORWARD || o === ORIENTATION.REVERSED;
const sameRef = (a, b) =>
  a.type === b.type && a.id === b.id && a.revision === b.revision;
const safeCount = (n) => Number.isSafeInteger(n) && n >= 0;
const sameGates = (actual, expected) =>
  Object.keys(actual).length === Object.keys(expected).length &&
  Object.entries(expected).every(
    ([k, v]) => Object.hasOwn(actual, k) && actual[k] === v,
  );
const versionsCompatible = () =>
  TOPOLOGY_TYPES_CONTRACT_VERSION === 1 &&
  TOPOLOGY_UTILS_CONTRACT_VERSION === 1 &&
  sameGates(TOPOLOGY_TYPES_GATES, expectedTypeGates) &&
  sameGates(TOPOLOGY_UTILS_GATES, expectedUtilsGates);
const sourceStatKeys = freeze([
  "descriptors",
  "topologyReferences",
  "geometryReferences",
  "dependencyEdges",
  "dependencyDepth",
  "snapshotBytes",
]);
const sourceCompatible = (r) =>
  r?.contractVersion === 1 &&
  r.scope === "collection" &&
  typeof r.structurallyValid === "boolean" &&
  r.valid === false &&
  r.complete === false &&
  safeCount(r.errorCount) &&
  safeCount(r.blockerCount) &&
  r.structurallyValid === (r.errorCount === 0) &&
  Array.isArray(r.issues) &&
  r.issues.length <= P.maxIssues &&
  typeof r.truncated === "boolean" &&
  r.truncated === r.errorCount + r.blockerCount > r.issues.length &&
  r.errorCount + r.blockerCount >= r.issues.length &&
  r.issues.every(
    (i) =>
      i &&
      typeof i.code === "string" &&
      i.code.length <= 128 &&
      typeof i.path === "string" &&
      i.path.length <= 256 &&
      (i.severity === "error" || i.severity === "blocker"),
  ) &&
  r.issues.filter((i) => i.severity === "error").length <= r.errorCount &&
  r.issues.filter((i) => i.severity === "blocker").length <= r.blockerCount &&
  sourceStatKeys.every((k) => safeCount(r.stats?.[k])) &&
  Object.entries(expectedTypeGates).every(([k, v]) => r[k] === v);

const emptyStats = () => ({
  descriptors: 0,
  topologyReferences: 0,
  geometryReferences: 0,
  dependencyEdges: 0,
  dependencyDepth: 0,
  snapshotBytes: 0,
  orientationUsesUnverified: 0,
  wiresInspected: 0,
  faceBoundariesInspected: 0,
  shellsInspected: 0,
  solidShellUsesInspected: 0,
  incidenceVisits: 0,
  expandedEdgeUses: 0,
});
function reporter() {
  const stats = emptyStats(),
    issues = [],
    wires = [],
    shells = [];
  let errorCount = 0,
    blockerCount = 0,
    warningCount = 0;
  let sourceStructurallyValid = null,
    sourceTruncated = false;
  const priority = { error: 3, blocker: 2, warning: 1 };
  function retain(issue) {
    if (issues.length < P.maxIssues) {
      issues.push(issue);
      return;
    }
    for (let i = issues.length - 1; i >= 0; i--) {
      if (priority[issues[i].severity] < priority[issue.severity]) {
        issues[i] = issue;
        break;
      }
    }
  }
  function add(code, path, severity = "error") {
    if (severity === "error") errorCount++;
    else if (severity === "blocker") blockerCount++;
    else warningCount++;
    retain({ code, path, severity });
  }
  function merge(r) {
    sourceStructurallyValid = r.structurallyValid;
    sourceTruncated = r.truncated === true;
    errorCount += r.errorCount;
    blockerCount += r.blockerCount;
    for (const issue of r.issues) retain(issue);
    // Copy only confirmed source counters, never arbitrary upstream fields.
    for (const key of sourceStatKeys) stats[key] = r.stats[key];
  }
  function finish(analysisComplete) {
    const data = {
      scope: "topology-validation",
      contractVersion: TOPOLOGY_VALIDATION_CONTRACT_VERSION,
      coordinates: COORDINATES,
      sourceStructurallyValid,
      analysisComplete,
      structurallyValid:
        errorCount === 0 &&
        sourceStructurallyValid === true &&
        analysisComplete,
      valid: false,
      complete: false,
      errorCount,
      blockerCount,
      warningCount,
      truncated:
        sourceTruncated ||
        errorCount + blockerCount + warningCount > issues.length,
      stats,
      issues: [...issues].sort(
        (a, b) => priority[b.severity] - priority[a.severity],
      ),
      wires,
      shells,
      ...GATES,
    };
    try {
      return immutableCopy(data, P.maxReportBytes);
    } catch {
      // No partial oversized payload or raw exception is returned.
      return immutableCopy(
        {
          ...data,
          structurallyValid: false,
          analysisComplete: false,
          errorCount: errorCount + 1,
          truncated: true,
          wires: [],
          shells: [],
          issues: [{ code: C.REPORT_LIMIT, path: "$", severity: "error" }],
        },
        P.maxReportBytes,
      );
    }
  }
  add(C.UPSTREAM_PENDING, "$", "blocker");
  return { stats, wires, shells, add, merge, finish };
}

function inspectOrientations(rows, report) {
  for (const [i, d] of rows.entries()) {
    const at = `$.topologies[${i}]`;
    const inspect = (o, path) => {
      if (!directional(o)) {
        report.stats.orientationUsesUnverified++;
        report.add(C.ORIENTATION_PENDING, path, "blocker");
      }
    };
    inspect(d.orientation, `${at}.orientation`);
    d.relationships.forEach((r, j) =>
      inspect(r.orientation, `${at}.relationships[${j}].orientation`),
    );
  }
}

function wireStatus(known, connected) {
  if (!known) return "ORIENTATION_UNVERIFIED";
  return connected ? "REFERENCE_CONNECTED" : "REFERENCE_DISCONNECTED";
}

function inspectFaceBoundaries(rows, summaries, report) {
  for (const [i, d] of rows.entries()) {
    if (d.type !== TYPE.FACE) continue;
    for (const [j, use] of d.relationships.entries()) {
      report.stats.faceBoundariesInspected++;
      const summary = summaries.get(use.reference.id);
      const at = `$.topologies[${i}].relationships[${j}]`;
      if (summary.closedByReference === null || !directional(use.orientation))
        report.add(C.FACE_BOUNDARY_PENDING, at, "blocker");
      else if (!summary.closedByReference)
        report.add(C.FACE_BOUNDARY_OPEN, at, "blocker");
    }
  }
}

function inspectWires(rows, nodes, report) {
  const summaries = new Map(),
    endpointCache = new Map();
  function endpoints(use) {
    const edge = nodes.get(use.reference.id).descriptor;
    // Each edge/orientation pair is validated once, not per wire occurrence.
    const key = JSON.stringify([edge.id, use.orientation]);
    if (!endpointCache.has(key))
      endpointCache.set(key, getOrientedEdgeEndpoints(edge, use.orientation));
    return endpointCache.get(key);
  }
  for (const { descriptor: d, path } of nodes.values()) {
    if (d.type !== TYPE.WIRE) continue;
    let first = null,
      previous = null,
      breakCount = 0,
      unsupportedUses = 0;
    for (const use of d.relationships) {
      if (!directional(use.orientation)) {
        unsupportedUses++;
        continue;
      }
      const e = endpoints(use);
      if (!first) first = e.start;
      if (previous && !sameRef(previous, e.start)) breakCount++;
      previous = e.end;
    }
    // Unknown uses must not be skipped to produce a false path conclusion.
    const known = unsupportedUses === 0;
    const connected = known ? breakCount === 0 : null;
    const closed = known ? connected && sameRef(previous, first) : null;
    const summary = {
      wireId: d.id,
      occurrenceCount: d.relationships.length,
      unsupportedUses,
      breakCount: known ? breakCount : null,
      connectedByReference: connected,
      closedByReference: closed,
      status: wireStatus(known, connected),
    };
    report.wires.push(summary);
    summaries.set(d.id, summary);
    report.stats.wiresInspected++;
    if (!known) report.add(C.WIRE_ORIENTATION_PENDING, path, "blocker");
    // This is an explicit local ordered-reference policy, not geometric continuity.
    else if (!connected)
      report.add(C.WIRE_DISCONNECTED, `${path}.relationships`);
  }
  inspectFaceBoundaries(rows, summaries, report);
}

// Bound expanded occurrences across ALL shells. No native orientation composition,
// geometric adjacency, watertightness or manifoldness inference from counts.
class AnalysisBudgetError extends Error {}
function inspectShells(nodes, report) {
  const summaries = new Map();
  function chargeVisit() {
    if (report.stats.incidenceVisits >= P.maxIncidenceVisits)
      throw new AnalysisBudgetError();
    report.stats.incidenceVisits++;
  }
  for (const { descriptor: shell, path } of nodes.values()) {
    if (shell.type !== TYPE.SHELL) continue;
    const counts = new Map();
    let edgeUses = 0,
      wireUses = 0;
    for (const faceUse of shell.relationships) {
      chargeVisit();
      const face = nodes.get(faceUse.reference.id).descriptor;
      for (const wireUse of face.relationships) {
        chargeVisit();
        const wire = nodes.get(wireUse.reference.id).descriptor;
        const n = wire.relationships.length;
        if (report.stats.expandedEdgeUses + n > P.maxExpandedEdgeUses)
          throw new AnalysisBudgetError();
        report.stats.expandedEdgeUses += n;
        wireUses++;
        edgeUses += n;
        for (const edgeUse of wire.relationships) {
          chargeVisit();
          const id = edgeUse.reference.id;
          counts.set(id, (counts.get(id) ?? 0) + 1);
        }
      }
    }
    let edgesUsedOnce = 0,
      edgesUsedTwice = 0,
      edgesUsedMoreThanTwice = 0;
    for (const count of counts.values()) {
      if (count === 1) edgesUsedOnce++;
      else if (count === 2) edgesUsedTwice++;
      else edgesUsedMoreThanTwice++;
    }
    const summary = {
      shellId: shell.id,
      faceUses: shell.relationships.length,
      wireUses,
      edgeUses,
      distinctEdges: counts.size,
      edgesUsedOnce,
      edgesUsedTwice,
      edgesUsedMoreThanTwice,
    };
    report.shells.push(summary);
    summaries.set(shell.id, summary);
    report.stats.shellsInspected++;
    if (edgesUsedOnce) report.add(C.SINGLE_INCIDENCE, path, "warning");
    if (edgesUsedMoreThanTwice)
      report.add(C.MULTIPLE_INCIDENCE, path, "warning");
  }
  for (const { descriptor: d, path } of nodes.values()) {
    if (d.type !== TYPE.SOLID) continue;
    for (const [i, use] of d.relationships.entries()) {
      report.stats.solidShellUsesInspected++;
      const s = summaries.get(use.reference.id);
      if (
        s.edgesUsedOnce ||
        s.edgesUsedMoreThanTwice ||
        !directional(use.orientation)
      )
        report.add(
          C.SOLID_SHELL_PENDING,
          `${path}.relationships[${i}]`,
          "blocker",
        );
    }
  }
}

// Shape-only and detached revision checks retain the earlier contracts verbatim.
// They do not establish target existence, workspace mutation or acceptance.
export const validateTopologyDescriptorContract = validateTopologyDescriptor;
export const validateTopologyReferenceContract = validateTopologyReference;
export const validateTopologyRevisionCompatibility = inspectTopologyRevision;

export function validateTopologySnapshot(topologies, workspace, geometries) {
  const report = reporter();
  if (!versionsCompatible()) {
    report.add(C.VERSION_MISMATCH, "$");
    return report.finish(false);
  }
  let rows, source;
  try {
    rows = boundedCollection(topologies, P.maxDescriptors);
    // Authoritative local source: roles, targets, duplicate IDs, ownership,
    // exact revisions, coordinate conventions, geometry refs, DAG and budgets.
    source = validateTopologyCollection(rows, workspace, geometries);
  } catch {
    report.add(C.INVALID_INPUT, "$.topologies");
    return report.finish(false);
  }
  try {
    if (!sourceCompatible(source)) throw new Error(C.INCOMPATIBLE_REPORT);
    report.merge(source);
  } catch {
    report.add(C.INCOMPATIBLE_REPORT, "$");
    return report.finish(false);
  }
  if (!source.structurallyValid) {
    report.add(C.SOURCE_REJECTED, "$.topologies");
    return report.finish(false);
  }
  try {
    const nodes = new Map(
      rows.map((descriptor, i) => [
        descriptor.id,
        { descriptor, path: `$.topologies[${i}]` },
      ]),
    );
    inspectOrientations(rows, report);
    inspectWires(rows, nodes, report);
    inspectShells(nodes, report);
    return report.finish(true);
  } catch (error) {
    report.add(
      error instanceof AnalysisBudgetError ? C.BUDGET : C.ANALYSIS_FAILED,
      "$.analysis",
    );
    return report.finish(false);
  }
}

export function serializeTopologyValidation(topologies, workspace, geometries) {
  // Serialize this module's own report, not arbitrary caller-supplied reports.
  return canonicalSerialize(
    validateTopologySnapshot(topologies, workspace, geometries),
    P.maxReportBytes,
  );
}
export function topologyValidationDiagnostics(modules = {}) {
  const upstream = topologyUtilsDiagnostics(modules);
  return freeze({
    contractVersion: TOPOLOGY_VALIDATION_CONTRACT_VERSION,
    topologyTypesVersion: TOPOLOGY_TYPES_CONTRACT_VERSION,
    topologyUtilsVersion: TOPOLOGY_UTILS_CONTRACT_VERSION,
    localDependencyVersionsCompatible:
      versionsCompatible() && upstream.localDependencyVersionsCompatible,
    geometryCompatibleShape: upstream.geometryCompatibleShape,
    topologyCompatibleShape: upstream.topologyCompatibleShape,
    coordinates: COORDINATES,
    limits: P,
    upstream,
    ...GATES,
  });
}

function createTopologyValidationSelfCheckContext() {
  const results = [],
    owner = { workspaceId: "w", workspaceRevision: 1 };
  const gr = (role, id) => ({
    role,
    reference: createTopologyGeometryReference(id, 0),
  });
  const relationship = (role, id, orientation = "forward", rev = 0) => ({
    role,
    orientation,
    reference: createTopologyReference(id, rev),
  });
  const seed = (id, geometryReferences = [], relationships = []) => ({
    id,
    revision: 0,
    owner,
    orientation: "forward",
    geometryReferences,
    relationships,
  });
  const vertex = (id) =>
    createTopologyVertex(seed(id, [gr("point", `p${id}`)]));
  const edge = (id, a, b) =>
    createTopologyEdge(
      seed(
        id,
        [gr("curve", `c${id}`)],
        [relationship("startVertex", a), relationship("endVertex", b)],
      ),
    );
  const wire = (uses) => createTopologyWire(seed("w1", [], uses));
  const face = (id) =>
    createTopologyFace(
      seed(id, [gr("surface", `s${id}`)], [relationship("outerWire", "w1")]),
    );
  const shell = (ids) =>
    createTopologyShell(
      seed(
        "sh",
        [],
        ids.map((id) => relationship("face", id)),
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
  const open = () =>
    wire([relationship("edge", "e1"), relationship("edge", "e2")]);
  const closed = () =>
    wire([
      relationship("edge", "e1"),
      relationship("edge", "e2"),
      relationship("edge", "e3"),
    ]);
  const validate = (rows, geometries) =>
    validateTopologySnapshot(rows, owner, geometries);
  const has = (r, code) => r.issues.some((i) => i.code === code);
  const check = (name, fn) => {
    try {
      results.push(freeze({ name, passed: fn() === true }));
    } catch {
      results.push(freeze({ name, passed: false }));
    }
  };

  return {
    results,
    owner,
    relationship,
    seed,
    vertex,
    wire,
    face,
    shell,
    base,
    open,
    closed,
    validate,
    has,
    check,
  };
}

function runTopologyValidationGeometryChecks(context) {
  const {
    relationship,
    seed,
    vertex,
    wire,
    face,
    shell,
    base,
    open,
    closed,
    validate,
    has,
    check,
  } = context;

  check("empty snapshot", () => validate([]).structurallyValid);
  check(
    "source coordinates",
    () =>
      validate([]).coordinates.upAxis === "Y" &&
      validate([]).coordinates.lengthUnit === "mm",
  );
  check("open wire connected", () => {
    const r = validate([...base(), open()]);
    return (
      r.structurallyValid &&
      r.wires[0].connectedByReference &&
      !r.wires[0].closedByReference
    );
  });
  check("closed reference wire", () => {
    const r = validate([...base(), closed()]);
    return (
      r.structurallyValid &&
      r.wires[0].closedByReference &&
      !r.continuityVerified
    );
  });
  check(
    "reversed edge occurrences",
    () =>
      validate([
        ...base(),
        wire([
          relationship("edge", "e2", "reversed"),
          relationship("edge", "e1", "reversed"),
        ]),
      ]).wires[0].connectedByReference,
  );
  check("disconnected reference wire", () => {
    const r = validate([
      ...base(),
      wire([relationship("edge", "e1"), relationship("edge", "e3")]),
    ]);
    return (
      r.sourceStructurallyValid &&
      !r.structurallyValid &&
      has(r, C.WIRE_DISCONNECTED)
    );
  });
  check("unknown orientation remains indeterminate", () => {
    const r = validate([
      ...base(),
      wire([
        relationship("edge", "e1", "internal"),
        relationship("edge", "e3"),
      ]),
    ]);
    return (
      r.wires[0].connectedByReference === null &&
      r.wires[0].breakCount === null &&
      has(r, C.WIRE_ORIENTATION_PENDING)
    );
  });
  check("descriptor orientation diagnostic", () =>
    has(
      validate([{ ...vertex("a"), orientation: "external" }]),
      C.ORIENTATION_PENDING,
    ),
  );
  check("open face boundary blocker", () =>
    has(validate([...base(), open(), face("f")]), C.FACE_BOUNDARY_OPEN),
  );
  check(
    "closed face boundary counts",
    () =>
      validate([...base(), closed(), face("f")]).stats
        .faceBoundariesInspected === 1,
  );
  check("single shell incidence", () => {
    const r = validate([...base(), closed(), face("f"), shell(["f"])]);
    return r.shells[0].edgesUsedOnce === 3 && has(r, C.SINGLE_INCIDENCE);
  });
  check("double shell incidence not manifold proof", () => {
    const r = validate([
      ...base(),
      closed(),
      face("f"),
      face("g"),
      shell(["f", "g"]),
    ]);
    return r.shells[0].edgesUsedTwice === 3 && !r.manifoldnessVerified;
  });
  check("more than two incidences", () => {
    const r = validate([
      ...base(),
      closed(),
      face("f"),
      face("g"),
      face("h"),
      shell(["f", "g", "h"]),
    ]);
    return (
      r.shells[0].edgesUsedMoreThanTwice === 3 && has(r, C.MULTIPLE_INCIDENCE)
    );
  });
  check("solid shell closure pending", () =>
    has(
      validate([
        ...base(),
        closed(),
        face("f"),
        shell(["f"]),
        createTopologySolid(
          seed("sol", [], [relationship("outerShell", "sh")]),
        ),
      ]),
      C.SOLID_SHELL_PENDING,
    ),
  );
}

function runTopologyValidationContractChecks(context) {
  const {
    owner,
    relationship,
    seed,
    vertex,
    wire,
    face,
    base,
    open,
    closed,
    validate,
    has,
    check,
  } = context;

  check("duplicate ids", () =>
    has(validate([vertex("a"), vertex("a")]), "DUPLICATE_IDENTIFIER"),
  );
  check("missing dependency", () =>
    has(validate([open()]), "MISSING_TOPOLOGY_TARGET"),
  );
  check("wrong relationship target", () =>
    has(
      validate([vertex("a"), wire([relationship("edge", "a")])]),
      "RELATIONSHIP_TARGET_TYPE_MISMATCH",
    ),
  );
  check("stale topology reference", () =>
    has(
      validate([...base(), wire([relationship("edge", "e1", "forward", 1)])]),
      "STALE_TOPOLOGY_REFERENCE",
    ),
  );
  check("dependency cycle", () =>
    has(
      validate([
        createTopologyCompound(seed("x", [], [relationship("member", "y")])),
        createTopologyCompound(seed("y", [], [relationship("member", "x")])),
      ]),
      "TOPOLOGY_DEPENDENCY_CYCLE",
    ),
  );
  check("stale workspace", () =>
    has(
      validateTopologySnapshot(base(), { ...owner, workspaceRevision: 2 }),
      "WORKSPACE_REVISION_MISMATCH",
    ),
  );
  check("missing geometry", () =>
    has(validate([vertex("a")], []), "MISSING_GEOMETRY_TARGET"),
  );
  check("unverified geometry", () =>
    has(validate([vertex("a")]), "GEOMETRY_TARGETS_UNVERIFIED"),
  );
  check(
    "geometry target supplied",
    () =>
      validate(
        [vertex("a")],
        [
          {
            id: "pa",
            type: "point",
            subtype: null,
            revision: 0,
            owner,
            coordinates: COORDINATES,
            parameters: { position: { x: 0, y: 0, z: 0 } },
            dependencies: [],
            contractVersion: 1,
            materialized: false,
          },
        ],
      ).structurallyValid,
  );
  check("revision delegation", () => {
    const v = vertex("a");
    return (
      validateTopologyRevisionCompatibility(v, { ...v, revision: 1 }, 0)
        .structurallyValid &&
      !validateTopologyRevisionCompatibility(v, { ...v, revision: 1 }, 1)
        .structurallyValid
    );
  });
  check(
    "descriptor and reference delegation",
    () =>
      validateTopologyDescriptorContract(vertex("a"), owner)
        .structurallyValid &&
      !validateTopologyReferenceContract({
        ...createTopologyReference("a", 0),
        resolved: true,
      }).structurallyValid,
  );
  check(
    "materialization refused",
    () => !validate([{ ...vertex("a"), materialized: true }]).structurallyValid,
  );
  check(
    "execution flag refused",
    () =>
      !validate([{ ...vertex("a"), executionAuthorized: true }])
        .structurallyValid,
  );
  check(
    "invalid coordinate rejected",
    () =>
      !validate([
        { ...vertex("a"), coordinates: { ...COORDINATES, upAxis: "Z" } },
      ]).structurallyValid,
  );
  check(
    "collection bound",
    () => !validate(Array(P.maxDescriptors + 1).fill(null)).structurallyValid,
  );
  check("cyclic payload", () => {
    const rows = [];
    rows.push(rows);
    return !validate(rows).structurallyValid;
  });
  check("immutable report", () => {
    const rows = [...base(), open()],
      r = validate(rows);
    rows.pop();
    return (
      r.wires.length === 1 &&
      Object.isFrozen(r.wires[0]) &&
      Object.isFrozen(r.issues)
    );
  });
  check("bounded diagnostic issues", () => {
    const r = validate(
      Array.from({ length: P.maxIssues + 1 }, (_, i) => ({
        ...vertex(`v${i}`),
        orientation: "internal",
      })),
    );
    return (
      r.structurallyValid &&
      r.truncated &&
      r.issues.length <= P.maxIssues &&
      r.stats.orientationUsesUnverified === P.maxIssues + 1
    );
  });
  check("late errors retained over blockers", () => {
    const unknown = Array.from({ length: P.maxIssues + 1 }, (_, i) => ({
      ...vertex(`v${i}`),
      orientation: "internal",
    }));
    const r = validate([
      ...unknown,
      ...base(),
      wire([relationship("edge", "e1"), relationship("edge", "e3")]),
    ]);
    return (
      r.truncated &&
      !r.structurallyValid &&
      r.issues[0].severity === "error" &&
      has(r, C.WIRE_DISCONNECTED)
    );
  });
  check("nonserializable accessors refused without invocation", () => {
    let accessed = false;
    const bad = { ...vertex("a") };
    Object.defineProperty(bad, "metadata", {
      enumerable: true,
      get() {
        accessed = true;
        return {};
      },
    });
    const r = validate([bad]);
    return !r.structurallyValid && !accessed;
  });
  check("dependency depth budget", () => {
    const rows = Array.from({ length: P.maxDependencyDepth + 2 }, (_, i) =>
      i === P.maxDependencyDepth + 1
        ? vertex(`n${i}`)
        : createTopologyCompound(
            seed(`n${i}`, [], [relationship("member", `n${i + 1}`)]),
          ),
    );
    return has(validate(rows), "RESOURCE_LIMIT_EXCEEDED");
  });
  check("safe report serialization", () => {
    const rows = [...base(), closed()];
    const s = serializeTopologyValidation(rows, owner);
    return (
      s === serializeTopologyValidation(rows, owner) &&
      !JSON.parse(s).executionAuthorized
    );
  });
  check("analysis budget before further expansion", () => {
    const rows = [...base(), closed()];
    const count = Math.floor(P.maxExpandedEdgeUses / 3) + 1;
    // Several shells share a face set; each source descriptor stays bounded.
    const faceCount = 100;
    const fs = Array.from({ length: faceCount }, (_, i) => face(`f${i}`));
    const ss = Array.from({ length: Math.ceil(count / faceCount) }, (_, i) =>
      createTopologyShell(
        seed(
          `sh${i}`,
          [],
          fs.map((f) => relationship("face", f.id)),
        ),
      ),
    );
    const r = validate([...rows, ...fs, ...ss]);
    return (
      r.sourceStructurallyValid &&
      !r.analysisComplete &&
      !r.structurallyValid &&
      has(r, C.BUDGET) &&
      r.stats.expandedEdgeUses <= P.maxExpandedEdgeUses
    );
  });
  check("full acceptance remains pending", () => {
    const r = validate([...base(), closed()]);
    return (
      r.structurallyValid &&
      r.analysisComplete &&
      !r.valid &&
      !r.complete &&
      !r.executionAuthorized &&
      !r.runtimeVerified &&
      !r.materialized &&
      !r.workspaceMutationAuthorized &&
      !r.topologyGenerated &&
      !r.integrationVerified &&
      r.technicalAcceptance === "pending"
    );
  });
  check("diagnostics remain pending", () => {
    const d = topologyValidationDiagnostics();
    return (
      d.localDependencyVersionsCompatible &&
      !d.topologyCompatibleShape &&
      !d.geometryCompatibleShape &&
      !d.topologyValidationVerified
    );
  });
}

export function runTopologyValidationSelfChecks() {
  const context = createTopologyValidationSelfCheckContext();
  runTopologyValidationGeometryChecks(context);
  runTopologyValidationContractChecks(context);

  const { results } = context;

  return freeze({
    passed: results.every((r) => r.passed),
    results: freeze(results),
    ...GATES,
  });
}

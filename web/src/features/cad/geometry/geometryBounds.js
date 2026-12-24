// JewelCAD 6.2.12 — numeric AABB descriptors and detached evidence only.
// Never construct CAD geometry, infer native trimming, or use live objects/proxies.
import {
  GEOMETRY_UTILS_COORDINATES as COORDINATES,
  GEOMETRY_UTILS_LIMITS as LIMITS,
  coordinate,
  vector3,
  immutableCopy,
  boundedCollection,
  canonicalSerialize,
} from "./geometryUtils.js";
import { GEOMETRY_VALIDATION_POLICY } from "./geometryValidation.js";
import {
  GEOMETRY_REFERENCES_CONTRACT_VERSION,
  GEOMETRY_REFERENCES_GATES,
  GEOMETRY_REFERENCES_LIMITS,
  createGeometryReference,
  createReferenceDescriptor,
  createGeometryReferenceResolver,
  geometryReferencesDiagnostics,
} from "./geometryReferences.js";

const freeze = Object.freeze,
  AXES = freeze(["x", "y", "z"]);
export const GEOMETRY_BOUNDS_CONTRACT_VERSION = 1;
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
  topologyRegistryVerified: false,
  referenceResolutionVerified: false,
  dependencyCompatibilityVerified: false,
});
export const GEOMETRY_BOUNDS_GATES = freeze({
  ...expectedGates,
  geometryBoundsVerified: false,
});
export const GEOMETRY_BOUNDS_LIMITS = freeze({
  maxPoints: LIMITS.pointsPerCurve,
  maxBoxes: LIMITS.geometries,
  maxDescriptors: GEOMETRY_REFERENCES_LIMITS.maxGeometryDescriptors,
  maxMemberVisits: LIMITS.references,
  maxDependencyDepth: LIMITS.dependencyDepth,
  maxBoxBytes: 4096,
});
export const GEOMETRY_BOUNDS_EVIDENCE = freeze({
  COORDINATES: "DECLARED_COORDINATES",
  PARAMETERS: "ANALYTIC_PARAMETER_ENVELOPE",
  CONTROL_POINTS: "CONTROL_POINTS_ONLY",
  MEMBERS: "DECLARED_MEMBER_ENVELOPES",
  NONE: "UNAVAILABLE",
});
export const GEOMETRY_BOUNDS_CODES = freeze({
  OK: "DETACHED_BOUNDS_AVAILABLE",
  INVALID: "INVALID_AABB",
  EMPTY: "EMPTY_BOUNDS_INPUT",
  VERSION: "BOUNDS_CONTRACT_MISMATCH",
  SOURCE: "REFERENCE_RESOLVER_REJECTED",
  UNSUPPORTED: "BOUNDS_CONTRACT_UNVERIFIED",
  RANGE: "BOUND_ENDPOINT_OUTSIDE_COORDINATE_DOMAIN",
  TRIM: "SURFACE_TRIM_UNVERIFIED",
  PLACEMENT: "PRIMITIVE_PLACEMENT_UNVERIFIED",
  FEATURE: "FEATURE_BOUNDS_UNVERIFIED",
  MEMBER: "COMPOUND_MEMBER_BOUNDS_UNAVAILABLE",
  TOPOLOGY: "TOPOLOGY_BOUNDS_UNVERIFIED",
  BUDGET: "BOUNDS_RESOURCE_LIMIT",
  CYCLE: "BOUNDS_DEPENDENCY_CYCLE",
  INPUT: "INVALID_BOUNDS_INPUT",
});
const P = GEOMETRY_BOUNDS_LIMITS,
  C = GEOMETRY_BOUNDS_CODES;
const E = GEOMETRY_BOUNDS_EVIDENCE,
  GATES = GEOMETRY_BOUNDS_GATES;
const gatesMatch = (r) =>
  r && Object.entries(expectedGates).every(([k, v]) => r[k] === v);
const compatible = () =>
  GEOMETRY_REFERENCES_CONTRACT_VERSION === 1 &&
  Object.keys(GEOMETRY_REFERENCES_GATES).length ===
    Object.keys(expectedGates).length &&
  gatesMatch(GEOMETRY_REFERENCES_GATES);
function need(ok, code) {
  if (!ok) throw new TypeError(code);
}
function xyz(fn) {
  return vector3({ x: fn("x"), y: fn("y"), z: fn("z") });
}
function makeBox(min, max) {
  const lo = coordinate(min),
    hi = coordinate(max);
  need(
    AXES.every((k) => lo[k] <= hi[k]),
    C.INVALID,
  );
  return freeze({
    type: "aabb",
    contractVersion: GEOMETRY_BOUNDS_CONTRACT_VERSION,
    coordinates: COORDINATES,
    min: lo,
    max: hi,
    materialized: false,
    executionAuthorized: false,
    geometryBoundsVerified: false,
  });
}
export function createGeometryBounds(min, max) {
  need(compatible(), C.VERSION);
  return makeBox(min, max);
}
function readBox(input) {
  const b = immutableCopy(input, P.maxBoxBytes);
  need(
    b &&
      b.type === "aabb" &&
      b.contractVersion === 1 &&
      b.materialized === false &&
      b.executionAuthorized === false &&
      b.geometryBoundsVerified === false &&
      Object.keys(b).length === 8 &&
      canonicalSerialize(b.coordinates) === canonicalSerialize(COORDINATES),
    C.INVALID,
  );
  return createGeometryBounds(b.min, b.max);
}
function spans(b) {
  return xyz((k) => b.max[k] - b.min[k]);
}
function analyze(b, tolerance) {
  need(
    Number.isFinite(tolerance) && tolerance >= 0,
    "INVALID_BOUNDS_TOLERANCE",
  );
  const size = spans(b),
    center = xyz((k) => b.min[k] + size[k] / 2);
  const zeroAxes = freeze(AXES.filter((k) => size[k] === 0));
  const nearZeroAxes = freeze(AXES.filter((k) => size[k] <= tolerance));
  return freeze({
    size,
    center,
    zeroAxes,
    nearZeroAxes,
    dimension: 3 - zeroAxes.length,
    nearDegenerate: nearZeroAxes.length > 0,
    // Box diagnostics only, never geometry or material volume.
    boxVolume: size.x * size.y * size.z,
    boxDiagonal: Math.hypot(size.x, size.y, size.z),
  });
}
export function inspectGeometryBounds(
  input,
  tolerance = GEOMETRY_VALIDATION_POLICY.tolerance,
) {
  try {
    const bounds = readBox(input);
    return freeze({
      structurallyValid: true,
      code: C.OK,
      bounds,
      diagnostics: analyze(bounds, tolerance),
      valid: false,
      complete: false,
      ...GATES,
    });
  } catch {
    return freeze({
      structurallyValid: false,
      code: C.INVALID,
      bounds: null,
      diagnostics: null,
      valid: false,
      complete: false,
      ...GATES,
    });
  }
}
export function geometryBoundsFromPoints(input) {
  const points = boundedCollection(input, P.maxPoints);
  need(points.length > 0, C.EMPTY);
  // Do not perform pairwise degeneracy checks merely to find extrema.
  const p = coordinate(points[0]),
    min = { ...p },
    max = { ...p };
  for (let i = 1; i < points.length; i++) {
    const v = coordinate(points[i]);
    for (const k of AXES) {
      min[k] = Math.min(min[k], v[k]);
      max[k] = Math.max(max[k], v[k]);
    }
  }
  return createGeometryBounds(min, max);
}
export function geometryBoundsContainsPoint(input, point) {
  const b = readBox(input),
    p = coordinate(point);
  return AXES.every((k) => p[k] >= b.min[k] && p[k] <= b.max[k]);
}
export function geometryBoundsContainsBounds(outer, inner) {
  const a = readBox(outer),
    b = readBox(inner);
  return AXES.every((k) => a.min[k] <= b.min[k] && a.max[k] >= b.max[k]);
}
function overlaps(a, b) {
  return AXES.every((k) => a.min[k] <= b.max[k] && b.min[k] <= a.max[k]);
}
export function geometryBoundsIntersects(left, right) {
  return overlaps(readBox(left), readBox(right));
}
export function intersectGeometryBounds(left, right) {
  const a = readBox(left),
    b = readBox(right);
  // Closed boxes: touching faces, edges and vertices are intersections.
  return overlaps(a, b)
    ? makeBox(
        xyz((k) => Math.max(a.min[k], b.min[k])),
        xyz((k) => Math.min(a.max[k], b.max[k])),
      )
    : null;
}
function merge(a, b) {
  return makeBox(
    xyz((k) => Math.min(a.min[k], b.min[k])),
    xyz((k) => Math.max(a.max[k], b.max[k])),
  );
}
export function unionGeometryBounds(left, right) {
  return merge(readBox(left), readBox(right));
}
export function unionGeometryBoundsCollection(input) {
  const rows = boundedCollection(input, P.maxBoxes);
  need(rows.length > 0, C.EMPTY);
  return rows
    .slice(1)
    .reduce((box, item) => merge(box, readBox(item)), readBox(rows[0]));
}

const available = (bounds, evidence) => ({
  code: C.OK,
  bounds,
  evidence,
  cause: null,
});
const absent = (code, cause = null) => ({
  code,
  bounds: null,
  evidence: E.NONE,
  cause,
});
function radialEnvelope(center, radius) {
  // Intentionally loose cube around a declared center; no actual curve evaluation.
  try {
    return available(
      makeBox(
        xyz((k) => center[k] - radius),
        xyz((k) => center[k] + radius),
      ),
      E.PARAMETERS,
    );
  } catch {
    return absent(C.RANGE);
  }
}
function inspectParameters(d) {
  const p = d.parameters,
    kind = d.subtype;
  if (d.type === "point")
    return available(geometryBoundsFromPoints([p.position]), E.COORDINATES);
  if (d.type === "curve") {
    if (kind === "line")
      return available(
        geometryBoundsFromPoints([p.start, p.end]),
        E.COORDINATES,
      );
    if (kind === "polyline")
      return available(geometryBoundsFromPoints(p.points), E.COORDINATES);
    if (kind === "spline")
      return available(
        geometryBoundsFromPoints(p.controlPoints),
        E.CONTROL_POINTS,
      );
    if (kind === "circle" || kind === "arc")
      return radialEnvelope(p.center, p.radius);
    if (kind === "ellipse")
      return radialEnvelope(p.center, p.radiusX + p.radiusY);
  }
  if (d.type === "surface" || d.type === "solid") {
    if (kind === "sphere") return radialEnvelope(p.center, p.radius);
    if (kind === "torus")
      return radialEnvelope(p.center, p.majorRadius + p.minorRadius);
    if (d.type === "surface") {
      if (kind === "bspline")
        return available(
          geometryBoundsFromPoints(p.controlPoints),
          E.CONTROL_POINTS,
        );
      return absent(C.TRIM);
    }
    if (kind === "feature") return absent(C.FEATURE);
    // The local schemas do not confirm origin/anchor and native placement semantics.
    if (["box", "cylinder", "cone"].includes(kind)) return absent(C.PLACEMENT);
  }
  return absent(C.UNSUPPORTED);
}

function makeInspector(resolver) {
  function inspectReference(input, expectedWorkspace) {
    const stats = { descriptors: 0, memberVisits: 0, dependencyDepth: 0 };
    const memo = new Map(),
      active = new Set();
    function derive(ref, depth) {
      stats.dependencyDepth = Math.max(stats.dependencyDepth, depth);
      if (depth > P.maxDependencyDepth) return absent(C.BUDGET);
      const k = JSON.stringify([ref.type, ref.id, ref.revision]);
      if (memo.has(k)) return memo.get(k);
      if (active.has(k)) return absent(C.CYCLE);
      if (stats.descriptors >= P.maxDescriptors) return absent(C.BUDGET);
      const d = resolver.getDescriptor(ref, expectedWorkspace);
      if (!d) return absent(C.SOURCE);
      stats.descriptors++;
      active.add(k);
      let out;
      if (d.type !== "compound") out = inspectParameters(d);
      else {
        let box = null;
        for (const member of d.parameters.memberReferences) {
          if (stats.memberVisits >= P.maxMemberVisits) {
            out = absent(C.BUDGET);
            break;
          }
          stats.memberVisits++;
          const child = derive(member, depth + 1);
          if (!child.bounds) {
            out =
              child.code === C.BUDGET || child.code === C.CYCLE
                ? child
                : absent(C.MEMBER, child.cause ?? child.code);
            break;
          }
          box = box ? merge(box, child.bounds) : child.bounds;
        }
        if (!out) out = box ? available(box, E.MEMBERS) : absent(C.EMPTY);
      }
      active.delete(k);
      memo.set(k, out);
      return out;
    }
    const match = resolver.resolveReference(input, expectedWorkspace);
    function finish(out) {
      return freeze({
        acceptedForInspection: match.matchedByReference,
        available: out.bounds !== null,
        source: match.target,
        ...out,
        coversGeometry: false,
        diagnostics: out.bounds
          ? analyze(out.bounds, GEOMETRY_VALIDATION_POLICY.tolerance)
          : null,
        stats: freeze(stats),
        valid: false,
        complete: false,
        ...GATES,
      });
    }
    if (!match.matchedByReference) return finish(absent(match.code));
    if (match.reference.type !== "geometry") return finish(absent(C.TOPOLOGY));
    let out;
    try {
      out = derive(match.reference, 0);
    } catch {
      out = absent(C.INPUT);
    }
    return finish(out);
  }
  // Inspect a single reference per call; no implicit multi-root work multiplication.
  return freeze({
    workspace: resolver.workspace,
    referenceReport: resolver.report,
    upstreamReports: resolver.upstreamReports,
    inspectReference,
    ...GATES,
  });
}
export function createGeometryBoundsInspector(
  geometries,
  topologies,
  workspace,
) {
  if (!compatible())
    return freeze({
      acceptedForInspection: false,
      inspector: null,
      code: C.VERSION,
      ...GATES,
    });
  const r = createGeometryReferenceResolver(geometries, topologies, workspace);
  const accepted = r.acceptedForInspection && gatesMatch(r);
  return freeze({
    acceptedForInspection: accepted,
    inspector: accepted ? makeInspector(r.resolver) : null,
    code: accepted ? "OK" : C.SOURCE,
    referenceCode: r.code,
    referenceReport: r.report,
    upstreamReports: r.upstreamReports,
    ...GATES,
  });
}
export function inspectGeometryDescriptorBounds(input, workspace) {
  try {
    const d = immutableCopy(input, LIMITS.descriptorBytes);
    const r = createGeometryBoundsInspector([d], undefined, workspace);
    if (!r.acceptedForInspection)
      return freeze({
        ...r,
        available: false,
        bounds: null,
        coversGeometry: false,
      });
    return freeze({
      ...r.inspector.inspectReference(
        createGeometryReference(d.id, d.revision),
        workspace,
      ),
      referenceReport: r.referenceReport,
      upstreamReports: r.upstreamReports,
    });
  } catch {
    return freeze({
      acceptedForInspection: false,
      code: C.INPUT,
      available: false,
      bounds: null,
      coversGeometry: false,
      ...GATES,
    });
  }
}
export function geometryBoundsDiagnostics(modules = {}) {
  const references = geometryReferencesDiagnostics(modules);
  return freeze({
    contractVersion: GEOMETRY_BOUNDS_CONTRACT_VERSION,
    localDependencyVersionsCompatible:
      compatible() && references.localDependencyVersionsCompatible,
    geometryCompatibleShape: references.geometryCompatibleShape,
    topologyCompatibleShape: references.topologyCompatibleShape,
    coordinates: COORDINATES,
    limits: P,
    references,
    ...GATES,
  });
}

export function runGeometryBoundsSelfChecks() {
  const results = [],
    w = { workspaceId: "w", workspaceRevision: 1 };
  const vec = (x, y, z) => ({ x, y, z }),
    v = (n) => vec(n, n, n);
  const box = (a, b) => createGeometryBounds(v(a), v(b));
  const d = (id, type, subtype, parameters) => ({
    id,
    type,
    subtype,
    parameters,
    revision: 0,
    owner: w,
    coordinates: COORDINATES,
    dependencies: [],
    contractVersion: 1,
    materialized: false,
  });
  const point = (id, position) => d(id, "point", null, { position });
  const compound = (id, ids) =>
    d(id, "compound", null, {
      memberReferences: ids.map((k) => createGeometryReference(k, 0)),
    });
  const inspect = (descriptor) =>
    inspectGeometryDescriptorBounds(descriptor, w);
  const create = (rows) => createGeometryBoundsInspector(rows, undefined, w);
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
  check(
    "immutable AABB",
    () => Object.isFrozen(box(0, 1)) && Object.isFrozen(box(0, 1).min),
  );
  check(
    "coordinate convention",
    () =>
      box(0, 1).coordinates.upAxis === "Y" &&
      box(0, 1).coordinates.lengthUnit === "mm",
  );
  check("input detachment", () => {
    const p = v(0),
      b = createGeometryBounds(p, v(1));
    p.x = 9;
    return b.min.x === 0;
  });
  check("inverted endpoints rejected", () => rejects(() => box(1, 0)));
  check("NaN rejected", () => rejects(() => box(NaN, 1)));
  check("Infinity rejected", () => rejects(() => box(0, Infinity)));
  check("coercion rejected", () => rejects(() => box("0", 1)));
  check("coordinate domain enforced", () =>
    rejects(() => box(0, Number.MAX_SAFE_INTEGER)),
  );
  check(
    "unauthorized flags rejected",
    () =>
      !inspectGeometryBounds({ ...box(0, 1), materialized: true })
        .structurallyValid,
  );
  check(
    "extra descriptor fields rejected",
    () =>
      !inspectGeometryBounds({ ...box(0, 1), unknown: true }).structurallyValid,
  );
  check(
    "wrong coordinates rejected",
    () =>
      !inspectGeometryBounds({
        ...box(0, 1),
        coordinates: { ...COORDINATES, upAxis: "Z" },
      }).structurallyValid,
  );
  check("extents center and volume", () => {
    const r = inspectGeometryBounds(box(-2, 2)).diagnostics;
    return (
      r.size.x === 4 &&
      r.center.y === 0 &&
      r.boxVolume === 64 &&
      r.dimension === 3
    );
  });
  check("flat box remains structurally valid", () => {
    const r = inspectGeometryBounds(createGeometryBounds(v(0), vec(1, 1, 0)));
    return (
      r.structurallyValid &&
      r.diagnostics.dimension === 2 &&
      r.diagnostics.zeroAxes[0] === "z"
    );
  });
  check("near degeneracy does not collapse coordinates", () => {
    const r = inspectGeometryBounds(box(0, 1e-8));
    return r.diagnostics.nearDegenerate && r.diagnostics.dimension === 3;
  });
  check("point extrema", () => {
    const r = geometryBoundsFromPoints([vec(3, -1, 7), vec(-2, 5, 1)]);
    return r.min.x === -2 && r.max.z === 7 && r.min.y === -1;
  });
  check("empty point collection", () =>
    rejects(() => geometryBoundsFromPoints([])),
  );
  check(
    "point containment inclusive",
    () =>
      geometryBoundsContainsPoint(box(0, 2), v(2)) &&
      !geometryBoundsContainsPoint(box(0, 2), v(3)),
  );
  check(
    "box containment",
    () =>
      geometryBoundsContainsBounds(box(0, 3), box(1, 2)) &&
      !geometryBoundsContainsBounds(box(1, 2), box(0, 3)),
  );
  check(
    "touching closed bounds",
    () =>
      geometryBoundsIntersects(box(0, 1), box(1, 2)) &&
      intersectGeometryBounds(box(0, 1), box(1, 2)).min.x === 1,
  );
  check(
    "disjoint intersection",
    () =>
      !geometryBoundsIntersects(box(0, 1), box(2, 3)) &&
      intersectGeometryBounds(box(0, 1), box(2, 3)) === null,
  );
  check(
    "overlapping intersection",
    () => intersectGeometryBounds(box(0, 2), box(1, 3)).max.x === 2,
  );
  check("union enclosure", () =>
    geometryBoundsContainsBounds(
      unionGeometryBounds(box(0, 1), box(3, 4)),
      box(3, 4),
    ),
  );
  check(
    "collection union",
    () =>
      unionGeometryBoundsCollection([box(0, 1), box(-2, -1), box(4, 5)]).max
        .z === 5,
  );
  check("empty union rejected", () =>
    rejects(() => unionGeometryBoundsCollection([])),
  );
  check("point count protected", () =>
    rejects(() => geometryBoundsFromPoints(Array(P.maxPoints + 1).fill(v(0)))),
  );
  check("box count protected", () =>
    rejects(() =>
      unionGeometryBoundsCollection(Array(P.maxBoxes + 1).fill(box(0, 1))),
    ),
  );
  check("detached point evidence", () => {
    const r = inspect(point("p", v(3)));
    return (
      r.available &&
      r.evidence === E.COORDINATES &&
      r.diagnostics.dimension === 0 &&
      !r.coversGeometry
    );
  });
  check(
    "line endpoint envelope",
    () =>
      inspect(d("l", "curve", "line", { start: v(-1), end: v(2) })).bounds.max
        .z === 2,
  );
  check(
    "polyline extrema",
    () =>
      inspect(
        d("l", "curve", "polyline", {
          points: [v(0), v(2), v(-1)],
          closed: false,
        }),
      ).bounds.min.x === -1,
  );
  check("spline controls not curve proof", () => {
    const r = inspect(
      d("s", "curve", "spline", {
        controlPoints: [v(0), v(2)],
        degree: 1,
        closed: false,
      }),
    );
    return r.available && r.evidence === E.CONTROL_POINTS && !r.coversGeometry;
  });
  check("circle conservative parameter cube", () => {
    const r = inspect(
      d("c", "curve", "circle", {
        center: v(0),
        normal: vec(0, 1, 0),
        radius: 2,
      }),
    );
    return (
      r.evidence === E.PARAMETERS &&
      r.bounds.min.y === -2 &&
      r.bounds.max.y === 2
    );
  });
  check("arc does not infer trimmed extrema", () => {
    const r = inspect(
      d("a", "curve", "arc", {
        center: v(0),
        normal: vec(0, 1, 0),
        xDirection: vec(1, 0, 0),
        radius: 3,
        startAngle: 0,
        sweepAngle: Math.PI / 2,
      }),
    );
    return (
      r.available &&
      r.evidence === E.PARAMETERS &&
      r.bounds.min.x === -3 &&
      !r.coversGeometry
    );
  });
  check(
    "ellipse loose envelope",
    () =>
      inspect(
        d("e", "curve", "ellipse", {
          center: v(0),
          normal: vec(0, 1, 0),
          xDirection: vec(1, 0, 0),
          radiusX: 3,
          radiusY: 2,
        }),
      ).bounds.max.x === 5,
  );
  check(
    "torus radial envelope",
    () =>
      inspect(
        d("t", "surface", "torus", {
          center: v(0),
          axis: vec(0, 1, 0),
          majorRadius: 5,
          minorRadius: 2,
        }),
      ).bounds.max.z === 7,
  );
  check("bspline control net evidence", () => {
    const r = inspect(
      d("s", "surface", "bspline", {
        controlPoints: [vec(0, 0, 0), vec(1, 0, 0), vec(0, 1, 0), vec(1, 1, 1)],
        uCount: 2,
        vCount: 2,
        uDegree: 1,
        vDegree: 1,
      }),
    );
    return r.available && r.evidence === E.CONTROL_POINTS;
  });
  check(
    "negative tolerance rejected",
    () => !inspectGeometryBounds(box(0, 1), -1).structurallyValid,
  );
  check("detached input accessor rejected", () => {
    const b = { ...box(0, 1) };
    let accessed = false;
    Object.defineProperty(b, "min", {
      enumerable: true,
      get() {
        accessed = true;
        return v(0);
      },
    });
    return !inspectGeometryBounds(b).structurallyValid && !accessed;
  });
  check(
    "sphere parameter envelope",
    () =>
      inspect(d("s", "surface", "sphere", { center: v(1), radius: 2 })).bounds
        .max.x === 3,
  );
  check(
    "plane trim unavailable",
    () =>
      inspect(
        d("p", "surface", "plane", {
          origin: v(0),
          normal: vec(0, 1, 0),
          xDirection: vec(1, 0, 0),
        }),
      ).code === C.TRIM,
  );
  check(
    "box placement unverified",
    () =>
      inspect(
        d("b", "solid", "box", {
          primitiveType: "box",
          origin: v(0),
          width: 1,
          height: 1,
          depth: 1,
        }),
      ).code === C.PLACEMENT,
  );
  check("derived endpoint not clamped", () => {
    const r = inspect(
      d("s", "surface", "sphere", { center: v(99999), radius: 2 }),
    );
    return !r.available && r.code === C.RANGE;
  });
  check(
    "invalid geometry rejected by upstream",
    () => !inspect(point("p", vec(NaN, 0, 0))).available,
  );
  check("compound union", () => {
    const r = create([
      point("a", v(0)),
      point("b", v(5)),
      compound("c", ["a", "b"]),
    ]).inspector.inspectReference(createGeometryReference("c", 0), w);
    return (
      r.available &&
      r.evidence === E.MEMBERS &&
      r.bounds.max.x === 5 &&
      r.stats.memberVisits === 2
    );
  });
  check("shared members memoized", () => {
    const r = create([
      point("a", v(1)),
      compound("b", ["a"]),
      compound("c", ["a", "b"]),
    ]).inspector.inspectReference(createGeometryReference("c", 0), w);
    return (
      r.available && r.stats.descriptors === 3 && r.stats.memberVisits === 3
    );
  });
  check("no partial compound result", () => {
    const feature = d("f", "solid", "feature", {
      featureId: "unverified",
      featureRevision: 0,
    });
    const r = create([
      point("a", v(1)),
      feature,
      compound("c", ["a", "f"]),
    ]).inspector.inspectReference(createGeometryReference("c", 0), w);
    return !r.available && r.code === C.MEMBER && r.cause === C.FEATURE;
  });
  check(
    "missing compound reference rejected",
    () => !create([compound("c", ["missing"])]).acceptedForInspection,
  );
  check(
    "stale reference rejected",
    () =>
      !create([point("a", v(0))]).inspector.inspectReference(
        createGeometryReference("a", 1),
        w,
      ).acceptedForInspection,
  );
  check(
    "stale workspace rejected",
    () =>
      !create([point("a", v(0))]).inspector.inspectReference(
        createGeometryReference("a", 0),
        { ...w, workspaceRevision: 2 },
      ).acceptedForInspection,
  );
  check(
    "external reference remains unavailable",
    () =>
      !create([]).inspector.inspectReference(
        createReferenceDescriptor("feature", "f", 0),
        w,
      ).available,
  );
  check("technical gates unchanged", () => {
    const r = inspect(point("p", v(0)));
    return (
      r.available &&
      !r.valid &&
      !r.complete &&
      !r.geometryBoundsVerified &&
      !r.executionAuthorized &&
      !r.workspaceMutationAuthorized &&
      r.technicalAcceptance === "pending"
    );
  });
  check("upstream diagnostics pending", () => {
    const r = geometryBoundsDiagnostics();
    return (
      r.localDependencyVersionsCompatible &&
      !r.geometryCompatibleShape &&
      !r.topologyCompatibleShape
    );
  });
  return freeze({
    passed: results.every((r) => r.passed),
    results: freeze(results),
    ...GATES,
  });
}

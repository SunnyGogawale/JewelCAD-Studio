// JewelCAD 6.2.13 — numeric measurements of detached declarations only.
// No native evaluation, material volume, weight, or manufacturing validation.
import {
  GEOMETRY_UTILS_COORDINATES as COORDINATES,
  GEOMETRY_UTILS_LIMITS as LIMITS,
  boundedCollection,
  coordinate,
  distance,
  immutableCopy,
  canonicalSerialize,
} from "./geometryUtils.js";
import {
  GEOMETRY_VALIDATION_CONTRACT_VERSION,
  GEOMETRY_VALIDATION_POLICY as POLICY,
} from "./geometryValidation.js";
import {
  GEOMETRY_REFERENCES_CONTRACT_VERSION,
  GEOMETRY_REFERENCES_GATES,
  createGeometryReference,
  createGeometryReferenceResolver,
} from "./geometryReferences.js";
import {
  GEOMETRY_BOUNDS_CONTRACT_VERSION,
  GEOMETRY_BOUNDS_GATES,
  createGeometryBounds,
  inspectGeometryBounds,
  geometryBoundsDiagnostics,
} from "./geometryBounds.js";

const freeze = Object.freeze,
  EMPTY = freeze([]);
export const GEOMETRY_METRICS_CONTRACT_VERSION = 1;
const referenceGates = freeze({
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
const boundsGates = freeze({
  ...referenceGates,
  geometryBoundsVerified: false,
});
export const GEOMETRY_METRICS_GATES = freeze({
  ...boundsGates,
  geometryMetricsVerified: false,
  materialVolumeVerified: false,
});
export const GEOMETRY_METRICS_LIMITS = freeze({
  maxPoints: Math.min(LIMITS.pointsPerCurve, LIMITS.controlPoints),
  maxSegments: LIMITS.pointsPerCurve,
  maxMeasurements: 8,
  maxInputBytes: LIMITS.descriptorBytes,
  maxMeasurementBytes: 2048,
});
export const GEOMETRY_METRICS_EVIDENCE = freeze({
  COORDINATES: "DECLARED_COORDINATES",
  PARAMETERS: "DECLARED_PARAMETERS",
  ANALYTIC: "IDEAL_ANALYTIC_FORMULA",
  CONTROL_POLYGON: "CONTROL_POLYGON_ONLY",
  BOX: "AABB_DESCRIPTOR_ONLY",
});
export const GEOMETRY_METRICS_CODES = freeze({
  OK: "DETACHED_METRICS_AVAILABLE",
  INVALID: "INVALID_METRICS_INPUT",
  VERSION: "METRICS_CONTRACT_MISMATCH",
  BUDGET: "METRICS_RESOURCE_LIMIT",
  SOURCE: "REFERENCE_RESOLVER_REJECTED",
  NO_SCALAR: "NO_SUPPORTED_SCALAR_METRIC",
  TOPOLOGY: "TOPOLOGY_METRICS_UNVERIFIED",
  COMPOUND: "COMPOUND_AGGREGATION_UNVERIFIED",
  FEATURE: "FEATURE_METRICS_UNVERIFIED",
  BOX: "INVALID_AABB",
});
const P = GEOMETRY_METRICS_LIMITS,
  E = GEOMETRY_METRICS_EVIDENCE;
const C = GEOMETRY_METRICS_CODES,
  GATES = GEOMETRY_METRICS_GATES;
const gatesMatch = (actual, expected) =>
  actual &&
  Object.entries(expected).every(([key, value]) => actual[key] === value);
const gateContract = (actual, expected) =>
  gatesMatch(actual, expected) &&
  Object.keys(actual).length === Object.keys(expected).length;
const compatible = () =>
  GEOMETRY_VALIDATION_CONTRACT_VERSION === 1 &&
  GEOMETRY_REFERENCES_CONTRACT_VERSION === 1 &&
  GEOMETRY_BOUNDS_CONTRACT_VERSION === 1 &&
  gateContract(GEOMETRY_REFERENCES_GATES, referenceGates) &&
  gateContract(GEOMETRY_BOUNDS_GATES, boundsGates) &&
  canonicalSerialize(COORDINATES) ===
    canonicalSerialize({
      handedness: "right",
      upAxis: "Y",
      lengthUnit: "mm",
      angleUnit: "rad",
    }) &&
  Number.isFinite(POLICY.tolerance) &&
  POLICY.tolerance >= 0;
function need(ok, code = C.INVALID) {
  if (!ok) throw new TypeError(code);
}

// Evidence and units are fixed per kind. Callers cannot promote their metrics.
export const GEOMETRY_MEASUREMENT_CONTRACTS = freeze(
  Object.fromEntries(
    [
      ["coordinateDistance", "mm", E.COORDINATES],
      ["lineLength", "mm", E.COORDINATES],
      ["polylineLength", "mm", E.COORDINATES],
      ["controlPolygonLength", "mm", E.CONTROL_POLYGON],
      ["circleCircumference", "mm", E.ANALYTIC],
      ["arcLength", "mm", E.ANALYTIC],
      ["radius", "mm", E.PARAMETERS],
      ["radiusX", "mm", E.PARAMETERS],
      ["radiusY", "mm", E.PARAMETERS],
      ["majorRadius", "mm", E.PARAMETERS],
      ["minorRadius", "mm", E.PARAMETERS],
      ["bottomRadius", "mm", E.PARAMETERS],
      ["topRadius", "mm", E.PARAMETERS],
      ["width", "mm", E.PARAMETERS],
      ["height", "mm", E.PARAMETERS],
      ["depth", "mm", E.PARAMETERS],
      ["semiAngle", "rad", E.PARAMETERS],
      ["startAngle", "rad", E.PARAMETERS],
      ["sweepAngle", "rad", E.PARAMETERS],
      ["boxSizeX", "mm", E.BOX],
      ["boxSizeY", "mm", E.BOX],
      ["boxSizeZ", "mm", E.BOX],
      ["boxDiagonal", "mm", E.BOX],
      ["boxSurfaceArea", "mm^2", E.BOX],
      ["boxVolume", "mm^3", E.BOX],
    ].map(([kind, unit, evidence]) => [kind, freeze({ unit, evidence })]),
  ),
);
function measurement(kind, value) {
  const schema = Object.hasOwn(GEOMETRY_MEASUREMENT_CONTRACTS, kind)
    ? GEOMETRY_MEASUREMENT_CONTRACTS[kind]
    : null;
  const signed = kind === "startAngle" || kind === "sweepAngle";
  need(
    schema &&
      Number.isFinite(value) &&
      (signed ? Math.abs(value) <= 2 * Math.PI : value >= 0),
  );
  return immutableCopy(
    {
      type: "measurement",
      contractVersion: GEOMETRY_METRICS_CONTRACT_VERSION,
      kind,
      value,
      ...schema,
      coordinates: COORDINATES,
      materialized: false,
      executionAuthorized: false,
      geometryMetricsVerified: false,
    },
    P.maxMeasurementBytes,
  );
}
function finish(
  code,
  metrics = EMPTY,
  diagnostics = null,
  source = null,
  accepted = false,
) {
  need(metrics.length <= P.maxMeasurements, C.BUDGET);
  return freeze({
    acceptedForInspection: accepted,
    available: metrics.length > 0,
    code,
    source,
    measurements: freeze(metrics),
    diagnostics,
    valid: false,
    complete: false,
    actualGeometryMeasured: false,
    coversGeometry: false,
    ...GATES,
  });
}

// Count near-zero segments without removing points or silently closing input.
function chain(input, closed, kind) {
  need(typeof closed === "boolean");
  need(Array.isArray(input), C.INVALID);
  need(input.length <= P.maxPoints, C.BUDGET);
  const points = boundedCollection(input, P.maxPoints).map(coordinate);
  need(points.length >= (closed ? 3 : 2));
  const count = points.length - 1 + Number(closed);
  need(count <= P.maxSegments, C.BUDGET);
  let sum = 0,
    compensation = 0,
    zeroSegments = 0,
    nearZeroSegments = 0;
  for (let i = 0; i < count; i++) {
    const length = distance(points[i], points[(i + 1) % points.length]);
    if (length === 0) zeroSegments++;
    if (length <= POLICY.tolerance) nearZeroSegments++;
    // Compensated addition; no coordinate or geometry mutation.
    const adjusted = length - compensation,
      next = sum + adjusted;
    compensation = next - sum - adjusted;
    sum = next;
  }
  const diagnostics = freeze({
    pointCount: points.length,
    segmentCount: count,
    closed,
    zeroSegments,
    nearZeroSegments,
    nearDegenerate: nearZeroSegments > 0,
    tolerance: POLICY.tolerance,
  });
  return finish(C.OK, [measurement(kind, sum)], diagnostics, null, true);
}
export function inspectGeometryCoordinateDistance(a, b) {
  if (!compatible()) return finish(C.VERSION);
  try {
    const length = distance(a, b);
    return finish(
      C.OK,
      [measurement("coordinateDistance", length)],
      freeze({
        zeroDistance: length === 0,
        nearDegenerate: length <= POLICY.tolerance,
        tolerance: POLICY.tolerance,
      }),
      null,
      true,
    );
  } catch {
    return finish(C.INVALID);
  }
}
export function inspectPolylineMetrics(points, closed = false) {
  if (!compatible()) return finish(C.VERSION);
  try {
    return chain(points, closed, "polylineLength");
  } catch (error) {
    return finish(
      error instanceof TypeError && error.message === C.BUDGET
        ? C.BUDGET
        : C.INVALID,
    );
  }
}
export function inspectBoundingBoxMetrics(input) {
  if (!compatible()) return finish(C.VERSION);
  const report = inspectGeometryBounds(input);
  if (!report.structurallyValid || !gatesMatch(report, boundsGates))
    return finish(C.BOX);
  const {
    size: { x, y, z },
    boxDiagonal,
    boxVolume,
  } = report.diagnostics;
  return finish(
    C.OK,
    [
      measurement("boxSizeX", x),
      measurement("boxSizeY", y),
      measurement("boxSizeZ", z),
      measurement("boxDiagonal", boxDiagonal),
      measurement("boxSurfaceArea", 2 * (x * y + y * z + z * x)),
      measurement("boxVolume", boxVolume),
    ],
    report.diagnostics,
    null,
    true,
  );
}

function parameters(p, keys, extra = EMPTY) {
  return finish(
    C.OK,
    [...keys.map((key) => measurement(key, p[key])), ...extra],
    null,
    null,
    true,
  );
}
function inspectDeclaration(d) {
  const p = d.parameters,
    kind = d.subtype;
  if (d.type === "curve") {
    switch (kind) {
      case "line":
        return chain([p.start, p.end], false, "lineLength");
      case "polyline":
        return chain(p.points, p.closed, "polylineLength");
      case "circle":
        return parameters(
          p,
          ["radius"],
          [measurement("circleCircumference", 2 * Math.PI * p.radius)],
        );
      case "arc":
        return parameters(
          p,
          ["radius", "startAngle", "sweepAngle"],
          [measurement("arcLength", p.radius * Math.abs(p.sweepAngle))],
        );
      case "ellipse":
        return parameters(p, ["radiusX", "radiusY"]);
      // No implicit closure of spline controls: periodic native semantics unverified.
      case "spline":
        return chain(p.controlPoints, false, "controlPolygonLength");
    }
  }
  if (d.type === "surface" || d.type === "solid") {
    switch (kind) {
      case "sphere":
        return parameters(p, ["radius"]);
      case "torus":
        return parameters(p, ["majorRadius", "minorRadius"]);
      case "box":
        return parameters(p, ["width", "height", "depth"]);
      case "cylinder":
        return parameters(
          p,
          d.type === "solid" ? ["radius", "height"] : ["radius"],
        );
      case "cone":
        return parameters(
          p,
          d.type === "solid"
            ? ["bottomRadius", "topRadius", "height"]
            : ["radius", "semiAngle"],
        );
      case "feature":
        return finish(C.FEATURE, EMPTY, null, null, true);
    }
  }
  // No aggregation of shared members, inference of trimmed area, or native evaluation.
  return finish(
    d.type === "compound" ? C.COMPOUND : C.NO_SCALAR,
    EMPTY,
    null,
    null,
    true,
  );
}
function makeInspector(resolver) {
  function inspectReference(input, expectedWorkspace) {
    const match = resolver.resolveReference(input, expectedWorkspace);
    if (!gatesMatch(match, referenceGates)) return finish(C.VERSION);
    if (!match.matchedByReference) return finish(match.code);
    if (match.reference.type !== "geometry")
      return finish(C.TOPOLOGY, EMPTY, null, match.target, true);
    const d = resolver.getDescriptor(match.reference, expectedWorkspace);
    if (!d) return finish(C.SOURCE);
    try {
      const result = inspectDeclaration(d);
      return freeze({ ...result, source: match.target });
    } catch {
      return finish(C.INVALID, EMPTY, null, match.target, true);
    }
  }
  return freeze({
    workspace: resolver.workspace,
    referenceReport: resolver.report,
    upstreamReports: resolver.upstreamReports,
    inspectReference,
    ...GATES,
  });
}
export function createGeometryMetricsInspector(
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
  const accepted = r.acceptedForInspection && gatesMatch(r, referenceGates);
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
export function inspectGeometryDescriptorMetrics(input, workspace) {
  try {
    const d = immutableCopy(input, P.maxInputBytes);
    const r = createGeometryMetricsInspector([d], undefined, workspace);
    const result = r.acceptedForInspection
      ? r.inspector.inspectReference(
          createGeometryReference(d.id, d.revision),
          workspace,
        )
      : finish(r.code);
    return freeze({
      ...result,
      referenceCode: r.referenceCode,
      referenceReport: r.referenceReport,
      upstreamReports: r.upstreamReports,
    });
  } catch {
    return finish(C.INVALID);
  }
}
export function geometryMetricsDiagnostics(modules = {}) {
  const bounds = geometryBoundsDiagnostics(modules);
  return freeze({
    contractVersion: GEOMETRY_METRICS_CONTRACT_VERSION,
    localDependencyVersionsCompatible:
      compatible() && bounds.localDependencyVersionsCompatible,
    geometryCompatibleShape: bounds.geometryCompatibleShape,
    topologyCompatibleShape: bounds.topologyCompatibleShape,
    coordinates: COORDINATES,
    limits: P,
    evidence: E,
    bounds,
    ...GATES,
  });
}

function createGeometryMetricsSelfCheckContext() {
  const results = [],
    w = { workspaceId: "w", workspaceRevision: 1 };
  const v = (x, y = 0, z = 0) => ({ x, y, z });
  const axis = v(0, 1),
    xDirection = v(1);
  const d = (id, type, subtype, descriptorParameters) => ({
    id,
    type,
    subtype,
    parameters: descriptorParameters,
    revision: 0,
    owner: w,
    coordinates: COORDINATES,
    dependencies: [],
    contractVersion: 1,
    materialized: false,
  });
  const inspect = (type, subtype, inputParameters) =>
    inspectGeometryDescriptorMetrics(d("g", type, subtype, inputParameters), w);
  const value = (r, kind) => r.measurements.find((m) => m.kind === kind)?.value;
  const evidence = (r, kind) =>
    r.measurements.find((m) => m.kind === kind)?.evidence;
  const near = (a, b) => Math.abs(a - b) <= 1e-9;
  const check = (name, fn) => {
    try {
      results.push(freeze({ name, passed: fn() === true }));
    } catch {
      results.push(freeze({ name, passed: false }));
    }
  };
  const cd = inspectGeometryCoordinateDistance,
    poly = inspectPolylineMetrics;
  const circle = (radius) =>
    inspect("curve", "circle", { center: v(0), normal: axis, radius });
  const arc = (sweepAngle) =>
    inspect("curve", "arc", {
      center: v(0),
      normal: axis,
      xDirection,
      radius: 2,
      startAngle: -1,
      sweepAngle,
    });
  const box = () => createGeometryBounds(v(0), v(2, 3, 4));
  const bm = inspectBoundingBoxMetrics;
  const ref = createGeometryReference("g", 0);
  const line = () => d("g", "curve", "line", { start: v(0), end: v(3, 4) });
  return {
    results,
    w,
    v,
    axis,
    xDirection,
    d,
    inspect,
    value,
    evidence,
    near,
    check,
    cd,
    poly,
    circle,
    arc,
    box,
    bm,
    ref,
    line,
  };
}

function runGeometryMetricsPrimitiveChecks(context) {
  const {
    w,
    v,
    axis,
    xDirection,
    inspect,
    value,
    evidence,
    near,
    check,
    cd,
    poly,
    circle,
    arc,
    line,
  } = context;
  check(
    "3D distance",
    () => value(cd(v(0), v(2, 3, 6)), "coordinateDistance") === 7,
  );
  check("identical points", () => cd(v(0), v(0)).diagnostics.zeroDistance);
  check("near degeneracy", () => cd(v(0), v(1e-8)).diagnostics.nearDegenerate);
  check("NaN rejected", () => !cd(v(NaN), v(1)).available);
  check("Infinity rejected", () => !cd(v(Infinity), v(1)).available);
  check("numeric coercion rejected", () => !cd(v("0"), v(1)).available);
  check("coordinate domain enforced", () => !cd(v(100001), v(1)).available);
  check(
    "large finite distance",
    () => value(cd(v(-100000), v(100000)), "coordinateDistance") === 200000,
  );
  check("immutable measurement", () => {
    const r = cd(v(0), v(1));
    return (
      Object.isFrozen(r.measurements) &&
      Object.isFrozen(r.measurements[0]) &&
      Object.isFrozen(r.measurements[0].coordinates) &&
      Object.isFrozen(r.diagnostics)
    );
  });
  check("accessor not invoked", () => {
    let called = false;
    const p = {
      y: 0,
      z: 0,
      get x() {
        called = true;
        return 0;
      },
    };
    return !cd(p, v(1)).available && !called;
  });
  check(
    "open polyline",
    () => value(poly([v(0), v(3), v(3, 4)]), "polylineLength") === 7,
  );
  check(
    "closed polyline",
    () => value(poly([v(0), v(3), v(3, 4)], true), "polylineLength") === 12,
  );
  check(
    "duplicate segment diagnosed",
    () => poly([v(0), v(0), v(1)]).diagnostics.zeroSegments === 1,
  );
  check(
    "closure duplicate diagnosed",
    () => poly([v(0), v(1), v(0)], true).diagnostics.zeroSegments === 1,
  );
  check(
    "near-zero segment counted",
    () => poly([v(0), v(1e-8), v(1)]).diagnostics.nearZeroSegments === 1,
  );
  check(
    "short closed list rejected",
    () => !poly([v(0), v(1)], true).available,
  );
  check(
    "non-boolean closed rejected",
    () => !poly([v(0), v(1)], "false").available,
  );
  check(
    "collection budget",
    () => poly(Array(P.maxPoints + 1).fill(v(0))).code === C.BUDGET,
  );
  check(
    "maximum point count",
    () =>
      value(
        poly(Array.from({ length: P.maxPoints }, (_, i) => v(i))),
        "polylineLength",
      ) ===
      P.maxPoints - 1,
  );
  check("sparse collection rejected", () => !poly(Array(2)).available);
  check(
    "line length",
    () =>
      value(inspectGeometryDescriptorMetrics(line(), w), "lineLength") === 5,
  );
  check(
    "degenerate line rejected upstream",
    () => !inspect("curve", "line", { start: v(0), end: v(0) }).available,
  );
  check("circle ideal circumference", () =>
    near(value(circle(2), "circleCircumference"), 4 * Math.PI),
  );
  check(
    "circle evidence distinction",
    () =>
      evidence(circle(2), "radius") === E.PARAMETERS &&
      evidence(circle(2), "circleCircumference") === E.ANALYTIC,
  );
  check("invalid radius rejected", () => !circle(-2).available);
  check("positive arc sweep length", () =>
    near(value(arc(Math.PI / 2), "arcLength"), Math.PI),
  );
  check("negative arc sweep length", () =>
    near(value(arc(-Math.PI / 2), "arcLength"), Math.PI),
  );
  check(
    "signed angle retained",
    () =>
      value(arc(-1), "sweepAngle") === -1 &&
      value(arc(-1), "startAngle") === -1,
  );
  check("excess sweep rejected", () => !arc(7).available);
  check("ellipse radii only", () => {
    const r = inspect("curve", "ellipse", {
      center: v(0),
      normal: axis,
      xDirection,
      radiusX: 4,
      radiusY: 2,
    });
    return (
      r.measurements.length === 2 &&
      value(r, "radiusX") === 4 &&
      value(r, "radiusY") === 2
    );
  });
  check("spline control chain not native length", () => {
    const r = inspect("curve", "spline", {
      controlPoints: [v(0), v(2), v(2, 3)],
      degree: 2,
      closed: true,
    });
    return (
      value(r, "controlPolygonLength") === 5 &&
      evidence(r, "controlPolygonLength") === E.CONTROL_POLYGON &&
      !r.actualGeometryMeasured
    );
  });
}

function runGeometryMetricsInspectorChecks(context) {
  const {
    w,
    v,
    axis,
    xDirection,
    inspect,
    value,
    evidence,
    near,
    check,
    d,
    box,
    bm,
    ref,
    line,
  } = context;

  check("box primitive parameters only", () => {
    const r = inspect("solid", "box", {
      primitiveType: "box",
      origin: v(0),
      width: 2,
      height: 3,
      depth: 4,
    });
    return (
      r.measurements.length === 3 &&
      value(r, "width") === 2 &&
      value(r, "boxVolume") === undefined
    );
  });
  check("cone tip zero is allowed", () => {
    const r = inspect("solid", "cone", {
      primitiveType: "cone",
      origin: v(0),
      axis,
      height: 3,
      bottomRadius: 2,
      topRadius: 0,
    });
    return value(r, "topRadius") === 0 && value(r, "height") === 3;
  });
  check(
    "surface cone angle",
    () =>
      value(
        inspect("surface", "cone", {
          origin: v(0),
          axis,
          radius: 2,
          semiAngle: 0.5,
        }),
        "semiAngle",
      ) === 0.5,
  );
  check(
    "solid cylinder parameters",
    () =>
      value(
        inspect("solid", "cylinder", {
          primitiveType: "cylinder",
          origin: v(0),
          axis,
          radius: 2,
          height: 4,
        }),
        "height",
      ) === 4,
  );
  check(
    "torus radii",
    () =>
      value(
        inspect("surface", "torus", {
          center: v(0),
          axis,
          majorRadius: 4,
          minorRadius: 1,
        }),
        "majorRadius",
      ) === 4,
  );
  check(
    "sphere radius only",
    () =>
      inspect("solid", "sphere", {
        primitiveType: "sphere",
        center: v(0),
        radius: 2,
      }).measurements.length === 1,
  );
  check(
    "plane no scalar",
    () =>
      inspect("surface", "plane", { origin: v(0), normal: axis, xDirection })
        .code === C.NO_SCALAR,
  );
  check(
    "point no scalar",
    () => inspect("point", null, { position: v(0) }).code === C.NO_SCALAR,
  );
  check(
    "feature unavailable",
    () =>
      inspect("solid", "feature", { featureId: "f", featureRevision: 0 })
        .code === C.FEATURE,
  );
  check("box extents", () => value(bm(box()), "boxSizeZ") === 4);
  check("box diagonal", () =>
    near(value(bm(box()), "boxDiagonal"), Math.sqrt(29)),
  );
  check(
    "box area and volume",
    () =>
      value(bm(box()), "boxSurfaceArea") === 52 &&
      value(bm(box()), "boxVolume") === 24,
  );
  check(
    "box volume evidence",
    () =>
      evidence(bm(box()), "boxVolume") === E.BOX &&
      bm(box()).measurements.find((m) => m.kind === "boxVolume").unit ===
        "mm^3",
  );
  check("flat box diagnostic", () => {
    const r = bm(createGeometryBounds(v(0), v(2, 3, 0)));
    return (
      r.diagnostics.dimension === 2 &&
      r.diagnostics.nearDegenerate &&
      value(r, "boxVolume") === 0
    );
  });
  check(
    "modified box authorization rejected",
    () => !bm({ ...box(), executionAuthorized: true }).available,
  );
  check(
    "stale geometry revision",
    () =>
      !createGeometryMetricsInspector(
        [line()],
        undefined,
        w,
      ).inspector.inspectReference(createGeometryReference("g", 1), w)
        .available,
  );
  check(
    "stale workspace revision",
    () =>
      !createGeometryMetricsInspector(
        [line()],
        undefined,
        w,
      ).inspector.inspectReference(ref, { ...w, workspaceRevision: 2 })
        .available,
  );
  check(
    "workspace isolation",
    () =>
      !createGeometryMetricsInspector(
        [line()],
        undefined,
        w,
      ).inspector.inspectReference(ref, { ...w, workspaceId: "other" })
        .available,
  );
  check(
    "duplicate identifiers rejected",
    () =>
      !createGeometryMetricsInspector([line(), line()], undefined, w)
        .acceptedForInspection,
  );
  check("detached snapshot isolated", () => {
    const l = line(),
      r = createGeometryMetricsInspector([l], undefined, w);
    l.parameters.end.x = 99;
    return value(r.inspector.inspectReference(ref, w), "lineLength") === 5;
  });
  check("no compound aggregation", () => {
    const c = d("c", "compound", null, { memberReferences: [ref] });
    const r = createGeometryMetricsInspector([line(), c], undefined, w);
    return (
      r.inspector.inspectReference(createGeometryReference("c", 0), w).code ===
      C.COMPOUND
    );
  });
  check(
    "restricted input rejected",
    () =>
      !inspectGeometryDescriptorMetrics({ ...line(), materialized: true }, w)
        .available,
  );
  check("all gates remain pending", () => {
    const r = bm(box());
    return (
      r.available &&
      !r.actualGeometryMeasured &&
      !r.valid &&
      !r.complete &&
      !r.coversGeometry &&
      gatesMatch(r, GATES)
    );
  });
  check("upstream diagnostic shape remains pending", () => {
    const r = geometryMetricsDiagnostics();
    return (
      r.localDependencyVersionsCompatible &&
      !r.geometryCompatibleShape &&
      !r.topologyCompatibleShape
    );
  });
}

export function runGeometryMetricsSelfChecks() {
  const context = createGeometryMetricsSelfCheckContext();
  runGeometryMetricsPrimitiveChecks(context);
  runGeometryMetricsInspectorChecks(context);

  const { results } = context;

  return freeze({
    passed: results.every((r) => r.passed),
    results: freeze(results),
    ...GATES,
  });
}

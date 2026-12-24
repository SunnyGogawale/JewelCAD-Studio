// JewelCAD Studio 6.2.5 — detached descriptor validation only.
// Reviewed dependency: geometryUtils.js (6.2.4). Other contracts are bound
// explicitly, after source review. No runtime objects, proxies or CAD execution.
import {
  GEOMETRY_UTILS_COORDINATES as COORDINATES,
  GEOMETRY_UTILS_LIMITS as LIMITS,
  immutableCopy,
  canonicalSerialize,
  validateResourceBudget,
  coordinate,
  vector3,
  distance,
  magnitude,
  dot,
  nearlyEqual,
  inspectPoints,
  geometryUtilsDiagnostics,
  bindGeometryContracts,
} from "./geometryUtils.js";

export const GEOMETRY_VALIDATION_CONTRACT_VERSION = 1;

export const GEOMETRY_VALIDATION_GATES = Object.freeze({
  technicalAcceptance: "pending",
  runtimeVerified: false,
  executionAuthorized: false,
  materialized: false,
});

const POLICY = Object.freeze({
  minLength: 0.001,
  maxLength: 100000,
  minRadius: 0.001,
  maxRadius: 50000,
  minAngle: 1e-6,
  tolerance: 1e-6,
  maxDegree: 10,
  maxIssues: 250,
  maxPairChecks: 1000000,
});

export const GEOMETRY_VALIDATION_POLICY = POLICY;

const TAU = 2 * Math.PI;
const own = Object.hasOwn;
const types = ["point", "curve", "surface", "solid", "compound"];

const referenceTypes = ["geometry", "topology", "feature", "object", "sketch"];

const flags = [
  "materialized",
  "executionAuthorized",
  "runtimeActive",
  "runtimeVerified",
  "resolved",
];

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

function object(value, path) {
  need(
    value !== null && typeof value === "object" && !Array.isArray(value),
    "INVALID_RECORD",
    path,
  );

  return value;
}

function exact(value, keys, path) {
  object(value, path);

  need(
    Object.keys(value).length === keys.length &&
      keys.every((k) => own(value, k)),
    "PARAMETER_SCHEMA_MISMATCH",
    path,
  );
}

function id(value, path) {
  need(
    typeof value === "string" &&
      value.length > 0 &&
      value.length <= 128 &&
      value.trim() === value &&
      !Array.from(value, (character) => character.codePointAt(0)).some(
        (codePoint) => codePoint <= 0x1f || codePoint === 0x7f,
      ),
    "INVALID_IDENTIFIER",
    path,
  );
}

function rev(value, path) {
  need(Number.isSafeInteger(value) && value >= 0, "INVALID_REVISION", path);
}

function count(value, min, max, path) {
  need(
    Number.isSafeInteger(value) && value >= min && value <= max,
    "INVALID_COUNT",
    path,
  );
}

function range(value, min, max, path) {
  need(
    Number.isFinite(value) && value >= min && value <= max,
    "INVALID_RANGE",
    path,
  );
}

function length(value, path) {
  range(value, POLICY.minLength, POLICY.maxLength, path);
}

function radius(value, path) {
  range(value, POLICY.minRadius, POLICY.maxRadius, path);
}

function coords(value, path) {
  exact(value, ["x", "y", "z"], path);

  try {
    return coordinate(value);
  } catch {
    throw new Fault("INVALID_COORDINATES", path);
  }
}

function direction(value, path) {
  exact(value, ["x", "y", "z"], path);

  try {
    need(
      nearlyEqual(magnitude(vector3(value)), 1, POLICY.tolerance),
      "INVALID_DIRECTION",
      path,
    );
  } catch {
    throw new Fault("INVALID_DIRECTION", path);
  }
}

function axes(normal, xDirection, path) {
  direction(normal, `${path}.normal`);
  direction(xDirection, `${path}.xDirection`);

  need(
    nearlyEqual(dot(normal, xDirection), 0, POLICY.tolerance),
    "NON_ORTHOGONAL_AXES",
    path,
  );
}

function bool(value, path) {
  need(typeof value === "boolean", "INVALID_BOOLEAN", path);
}

function list(value, min, max, path) {
  need(
    Array.isArray(value) && value.length >= min && value.length <= max,
    "COLLECTION_LIMIT",
    path,
  );

  return value;
}

function locked(value) {
  if (value && typeof value === "object") {
    Object.values(value).forEach(locked);
    Object.freeze(value);
  }

  return value;
}

function reporter(scope, upstream) {
  const issues = [];
  let errorCount = 0;
  let blockerCount = 0;

  const stats = {
    geometries: 0,
    references: 0,
    dependencies: 0,
    dependencyEdges: 0,
    dependencyDepth: 0,
    payloadBytes: 0,
    pairChecks: 0,
  };

  function add(code, path, severity = "error") {
    if (severity === "error") {
      errorCount++;
    } else {
      blockerCount++;
    }

    if (issues.length < POLICY.maxIssues) {
      issues.push({ code, path, severity });
    }
  }

  function attempt(path, fn, fallback = "VALIDATION_FAILED") {
    try {
      return {
        ok: true,
        value: fn(),
      };
    } catch (error) {
      // Do not copy native errors or untrusted input into diagnostic reports.
      add(
        error instanceof Fault ? error.code : fallback,
        error instanceof Fault ? error.path : path,
      );

      return { ok: false };
    }
  }

  if (!upstream) {
    add("UPSTREAM_CONTRACTS_PENDING", "$", "blocker");
  }

  function finish() {
    const valid = errorCount === 0 && blockerCount === 0;

    return locked({
      scope,
      contractVersion: GEOMETRY_VALIDATION_CONTRACT_VERSION,
      valid,
      complete: valid,
      structurallyValid: errorCount === 0,
      upstreamBound: Boolean(upstream),
      errorCount,
      blockerCount,
      truncated: errorCount + blockerCount > issues.length,
      issues,
      stats,
      ...GEOMETRY_VALIDATION_GATES,
    });
  }

  return { add, attempt, finish, stats };
}

function detached(input, bytes, path) {
  try {
    return immutableCopy(input, bytes);
  } catch {
    throw new Fault("INVALID_OR_OVERSIZED_SERIALIZATION", path);
  }
}

function conventions(value, path) {
  exact(value, Object.keys(COORDINATES), path);

  need(
    Object.entries(COORDINATES).every(([k, v]) => value[k] === v),
    "COORDINATE_CONVENTION_MISMATCH",
    path,
  );
}

function restricted(value, path) {
  for (const key of flags) {
    if (own(value, key)) {
      need(value[key] === false, "RESTRICTED_CAPABILITY", `${path}.${key}`);
    }
  }
}

function ref(value, path) {
  exact(value, ["id", "type", "revision", "contractVersion", "resolved"], path);

  id(value.id, `${path}.id`);
  rev(value.revision, `${path}.revision`);

  need(referenceTypes.includes(value.type), "INVALID_REFERENCE_TYPE", path);

  need(
    value.contractVersion === 1 && value.resolved === false,
    "INVALID_REFERENCE",
    path,
  );

  return value;
}

function refs(value, max, path) {
  const seen = new Set();

  return list(value, 0, max, path).map((r, i) => {
    ref(r, `${path}[${i}]`);

    const key = JSON.stringify([r.type, r.id]);

    need(!seen.has(key), "DUPLICATE_REFERENCE", `${path}[${i}]`);

    seen.add(key);

    return r;
  });
}

function pointList(items, min, max, path) {
  list(items, min, max, path).forEach((p, i) => {
    coords(p, `${path}[${i}]`);
  });
}

function controlPoints(items, min, max, path) {
  pointList(items, min, max, path);

  need(
    items.some((p) => distance(p, items[0]) >= POLICY.minLength),
    "COLLAPSED_CONTROL_POINTS",
    path,
  );
}

function polyline(items, closed, path, report) {
  pointList(items, closed ? 3 : 2, LIMITS.pointsPerCurve, path);

  const pairs = (items.length * (items.length - 1)) / 2;

  need(
    report.stats.pairChecks + pairs <= POLICY.maxPairChecks,
    "DIAGNOSTIC_WORK_LIMIT",
    path,
  );

  report.stats.pairChecks += pairs;

  const result = inspectPoints(items, closed, POLICY.tolerance);

  need(result.valid, "DEGENERATE_POLYLINE", path);
}

function parameterHelpers(p, path) {
  const fields = (keys) => exact(p, keys.split(" "), path);
  const point = (key) => coords(p[key], `${path}.${key}`);
  const dir = (key) => direction(p[key], `${path}.${key}`);
  const len = (key) => length(p[key], `${path}.${key}`);
  const rad = (key) => radius(p[key], `${path}.${key}`);
  const degree = (key) => count(p[key], 1, POLICY.maxDegree, `${path}.${key}`);

  const torus = () => {
    point("center");
    dir("axis");
    rad("majorRadius");
    rad("minorRadius");

    need(p.majorRadius > p.minorRadius, "DEGENERATE_TORUS", path);
  };

  return { fields, point, dir, len, rad, degree, torus };
}

function pointParameters(subtype, p, helpers) {
  if (subtype !== null) return false;
  helpers.fields("position");
  helpers.point("position");
  return true;
}

function curveParameters(subtype, p, path, report, helpers) {
  const { fields, point, dir, rad, degree } = helpers;
  switch (subtype) {
    case "line":
      fields("start end");
      point("start");
      point("end");
      length(distance(p.start, p.end), path);
      return true;
    case "polyline":
      fields("points closed");
      bool(p.closed, `${path}.closed`);
      polyline(p.points, p.closed, `${path}.points`, report);
      return true;
    case "circle":
      fields("center normal radius");
      point("center");
      dir("normal");
      rad("radius");
      return true;
    case "arc":
      fields("center normal xDirection radius startAngle sweepAngle");
      point("center");
      axes(p.normal, p.xDirection, path);
      rad("radius");
      range(p.startAngle, -TAU, TAU, `${path}.startAngle`);
      range(Math.abs(p.sweepAngle), POLICY.minAngle, TAU, `${path}.sweepAngle`);
      need(Number.isFinite(p.sweepAngle), "INVALID_ANGLE", `${path}.sweepAngle`);
      return true;
    case "ellipse":
      fields("center normal xDirection radiusX radiusY");
      point("center");
      axes(p.normal, p.xDirection, path);
      rad("radiusX");
      rad("radiusY");
      return true;
    case "spline":
      fields("controlPoints degree closed");
      degree("degree");
      bool(p.closed, `${path}.closed`);
      controlPoints(p.controlPoints, p.degree + 1, LIMITS.controlPoints, `${path}.controlPoints`);
      return true;
    default:
      return false;
  }
}

function surfaceParameters(subtype, p, path, helpers) {
  const { fields, point, dir, rad, degree, torus } = helpers;
  switch (subtype) {
    case "plane":
      fields("origin normal xDirection");
      point("origin");
      axes(p.normal, p.xDirection, path);
      return true;
    case "cylinder":
      fields("origin axis radius");
      point("origin");
      dir("axis");
      rad("radius");
      return true;
    case "cone":
      fields("origin axis radius semiAngle");
      point("origin");
      dir("axis");
      rad("radius");
      range(p.semiAngle, POLICY.minAngle, Math.PI / 2 - POLICY.minAngle, `${path}.semiAngle`);
      return true;
    case "sphere":
      fields("center radius");
      point("center");
      rad("radius");
      return true;
    case "torus":
      fields("center axis majorRadius minorRadius");
      torus();
      return true;
    case "bspline": {
      fields("controlPoints uCount vCount uDegree vDegree");
      degree("uDegree");
      degree("vDegree");
      count(p.uCount, p.uDegree + 1, LIMITS.controlPoints, `${path}.uCount`);
      count(p.vCount, p.vDegree + 1, LIMITS.controlPoints, `${path}.vCount`);
      const total = p.uCount * p.vCount;
      need(
        total <= LIMITS.controlPoints &&
          Array.isArray(p.controlPoints) &&
          p.controlPoints.length === total,
        "INVALID_SURFACE_GRID",
        path,
      );
      controlPoints(p.controlPoints, total, LIMITS.controlPoints, `${path}.controlPoints`);
      return true;
    }
    default:
      return false;
  }
}

function solidParameters(subtype, p, path, helpers) {
  const { fields, point, dir, len, rad, torus } = helpers;
  if (subtype === "feature") {
    fields("featureId featureRevision");
    id(p.featureId, `${path}.featureId`);
    rev(p.featureRevision, `${path}.featureRevision`);
    return true;
  }
  need(p?.primitiveType === subtype, "PRIMITIVE_TYPE_MISMATCH", path);
  switch (subtype) {
    case "box":
      fields("primitiveType origin width height depth");
      point("origin");
      len("width");
      len("height");
      len("depth");
      return true;
    case "cylinder":
      fields("primitiveType origin axis radius height");
      point("origin");
      dir("axis");
      rad("radius");
      len("height");
      return true;
    case "cone":
      fields("primitiveType origin axis bottomRadius topRadius height");
      point("origin");
      dir("axis");
      len("height");
      for (const key of ["bottomRadius", "topRadius"]) {
        if (p[key] !== 0) rad(key);
      }
      need(p.bottomRadius > 0 || p.topRadius > 0, "DEGENERATE_CONE", path);
      return true;
    case "sphere":
      fields("primitiveType center radius");
      point("center");
      rad("radius");
      return true;
    case "torus":
      fields("primitiveType center axis majorRadius minorRadius");
      torus();
      return true;
    default:
      return false;
  }
}

function compoundParameters(subtype, p, path, fields) {
  if (subtype !== null) return false;
  fields("memberReferences");
  const members = refs(p.memberReferences, LIMITS.childrenPerCompound, `${path}.memberReferences`);
  need(
    members.length > 0 && members.every((reference) => reference.type === "geometry"),
    "INVALID_COMPOUND_MEMBERS",
    path,
  );
  return true;
}

function parameters(type, subtype, p, path, report) {
  const helpers = parameterHelpers(p, path);
  if (type === "point" && pointParameters(subtype, p, helpers)) return;
  if (type === "curve" && curveParameters(subtype, p, path, report, helpers)) return;
  if (type === "surface" && surfaceParameters(subtype, p, path, helpers)) return;
  if (type === "solid" && solidParameters(subtype, p, path, helpers)) return;
  if (type === "compound" && compoundParameters(subtype, p, path, helpers.fields)) return;
  throw new Fault("UNSUPPORTED_GEOMETRY_SUBTYPE", path);
}

function workspace(input, report) {
  if (input === undefined) {
    report.add("WORKSPACE_REVISION_PENDING", "$.workspace", "blocker");

    return undefined;
  }

  return report.attempt("$.workspace", () => {
    const w = detached(input, 4096, "$.workspace");

    exact(w, ["workspaceId", "workspaceRevision"], "$.workspace");

    id(w.workspaceId, "$.workspace.workspaceId");
    rev(w.workspaceRevision, "$.workspace.workspaceRevision");

    return w;
  }).value;
}

function owner(value, context, path) {
  object(value, path);

  id(value.workspaceId, `${path}.workspaceId`);
  rev(value.workspaceRevision, `${path}.workspaceRevision`);

  if (context) {
    need(value.workspaceId === context.workspaceId, "WORKSPACE_MISMATCH", path);

    need(
      value.workspaceRevision === context.workspaceRevision,
      "STALE_WORKSPACE_REVISION",
      path,
    );
  }
}

function descriptor(d, context, path, report, upstream) {
  object(d, path);

  id(d.id, `${path}.id`);
  rev(d.revision, `${path}.revision`);

  need(d.contractVersion === 1, "CONTRACT_VERSION_MISMATCH", path);

  need(d.materialized === false, "MATERIALIZATION_FORBIDDEN", path);

  restricted(d, path);

  conventions(d.coordinates, `${path}.coordinates`);

  owner(d.owner, context, `${path}.owner`);

  need(types.includes(d.type), "INVALID_GEOMETRY_TYPE", path);

  object(d.parameters, `${path}.parameters`);

  parameters(d.type, d.subtype, d.parameters, `${path}.parameters`, report);

  const dependencies = refs(
    d.dependencies,
    LIMITS.dependencies,
    `${path}.dependencies`,
  );

  if (own(d, "metadata")) {
    detached(d.metadata, LIMITS.metadataBytes, `${path}.metadata`);
  }

  if (upstream) {
    upstream.normalizeDescriptor(d);
  }

  const references = dependencies.map((r, i) => ({
    r,
    path: `${path}.dependencies[${i}]`,
  }));

  if (d.type === "compound") {
    d.parameters.memberReferences.forEach((r, i) => {
      references.push({
        r,
        path: `${path}.parameters.memberReferences[${i}]`,
      });
    });
  }

  if (d.type === "solid" && d.subtype === "feature") {
    // The feature is external to this geometry snapshot; no lookup is performed.
    references.push({
      r: {
        id: d.parameters.featureId,
        type: "feature",
        revision: d.parameters.featureRevision,
      },
      path: `${path}.parameters.featureId`,
    });
  }

  return {
    d,
    references,
    dependencyCount: dependencies.length,
  };
}

function graph(nodes, ambiguous, report) {
  const edges = new Map();
  const reverse = new Map();

  for (const key of nodes.keys()) {
    edges.set(key, new Set());
    reverse.set(key, []);
  }

  for (const [key, node] of nodes) {
    for (const { r, path } of node.references) {
      if (r.type !== "geometry") {
        report.add("EXTERNAL_REFERENCE_UNVERIFIED", path, "blocker");

        continue;
      }

      if (ambiguous.has(r.id)) {
        report.add("AMBIGUOUS_REFERENCE", path);
        continue;
      }

      const target = nodes.get(r.id);

      if (!target) {
        report.add("MISSING_GEOMETRY_REFERENCE", path);
        continue;
      }

      if (r.revision !== target.d.revision) {
        report.add("STALE_REFERENCE", path);
      }

      if (
        node.d.owner.workspaceId !== target.d.owner.workspaceId ||
        node.d.owner.workspaceRevision !== target.d.owner.workspaceRevision
      ) {
        report.add("CROSS_WORKSPACE_REFERENCE", path);
      }

      // Keep stale edges so cycles cannot be hidden by stale revisions.
      if (!edges.get(key).has(r.id)) {
        edges.get(key).add(r.id);
        reverse.get(r.id).push(key);

        report.stats.dependencyEdges++;
      }
    }
  }

  // Iterative Kahn algorithm. O(V + E).
  const remaining = new Map();
  const depths = new Map();
  const queue = [];

  for (const [key, targets] of edges) {
    remaining.set(key, targets.size);
    depths.set(key, 0);

    if (!targets.size) {
      queue.push(key);
    }
  }

  for (let i = 0; i < queue.length; i++) {
    const key = queue[i];
    const depth = depths.get(key);

    report.stats.dependencyDepth = Math.max(
      report.stats.dependencyDepth,
      depth,
    );

    for (const parent of reverse.get(key)) {
      depths.set(parent, Math.max(depths.get(parent), depth + 1));

      const left = remaining.get(parent) - 1;

      remaining.set(parent, left);

      if (!left) {
        queue.push(parent);
      }
    }
  }

  if (queue.length !== nodes.size) {
    report.add("DEPENDENCY_CYCLE", "$.geometries");
  }
}

function budget(usage, report, upstream) {
  if (!validateResourceBudget(usage).valid) {
    report.add("RESOURCE_LIMIT_EXCEEDED", "$.budget");

    return false;
  }

  if (
    upstream &&
    !report.attempt(
      "$.budget",
      () => {
        need(
          upstream.budget(usage) === true,
          "UPSTREAM_BUDGET_REJECTED",
          "$.budget",
        );
      },
      "UPSTREAM_BUDGET_FAILED",
    ).ok
  ) {
    return false;
  }

  return true;
}

function validateSet(input, context, upstream, scope) {
  const report = reporter(scope, upstream);
  const w = workspace(context, report);

  const snapshot = report.attempt("$.geometries", () => {
    const data = detached(input, LIMITS.snapshotBytes, "$.geometries");

    list(data, 0, LIMITS.geometries, "$.geometries");

    return data;
  });

  if (!snapshot.ok) {
    return report.finish();
  }

  report.stats.payloadBytes = new TextEncoder().encode(
    canonicalSerialize(snapshot.value),
  ).length;

  report.stats.geometries = snapshot.value.length;

  const seen = new Set();
  const ambiguous = new Set();
  const nodes = new Map();

  snapshot.value.forEach((d, i) => {
    const path = `$.geometries[${i}]`;

    const outcome = report.attempt(
      path,
      () => {
        object(d, path);
        id(d.id, `${path}.id`);

        if (seen.has(d.id)) {
          ambiguous.add(d.id);

          report.add("DUPLICATE_IDENTIFIER", `${path}.id`);
        }

        seen.add(d.id);

        return descriptor(d, w, path, report, upstream);
      },
      "DESCRIPTOR_OR_UPSTREAM_VALIDATION_FAILED",
    );

    if (outcome.ok) {
      const node = outcome.value;

      report.stats.references += node.references.length;
      report.stats.dependencies += node.dependencyCount;

      if (!nodes.has(d.id)) {
        nodes.set(d.id, node);
      }
    }
  });

  for (const key of ambiguous) {
    nodes.delete(key);
  }

  const usage = {
    geometries: report.stats.geometries,
    references: report.stats.references,
    dependencies: report.stats.dependencies,
    snapshotBytes: report.stats.payloadBytes,
  };

  // Bound work before starting relational validation.
  if (budget(usage, report, upstream)) {
    graph(nodes, ambiguous, report);

    budget(
      {
        ...usage,
        dependencyEdges: report.stats.dependencyEdges,
        dependencyDepth: report.stats.dependencyDepth,
      },
      report,
      upstream,
    );
  }

  return report.finish();
}

function parameterReport(type, subtype, input, upstream) {
  const report = reporter("parameters", upstream);

  report.attempt(
    "$.parameters",
    () => {
      const p = detached(input, LIMITS.descriptorBytes, "$.parameters");

      object(p, "$.parameters");

      parameters(type, subtype, p, "$.parameters", report);

      if (upstream) {
        need(
          upstream.parameters(type, subtype, p).valid === true,
          "UPSTREAM_PARAMETER_REJECTED",
          "$.parameters",
        );
      }
    },
    "PARAMETER_OR_UPSTREAM_VALIDATION_FAILED",
  );

  return report.finish();
}

function referenceReport(input, upstream) {
  const report = reporter("reference-shape", upstream);

  report.attempt(
    "$.reference",
    () => {
      const r = ref(detached(input, 4096, "$.reference"), "$.reference");

      if (upstream) {
        need(
          upstream.compareReferences(r, r).sameRevision === true,
          "UPSTREAM_REFERENCE_REJECTED",
          "$.reference",
        );
      }
    },
    "REFERENCE_OR_UPSTREAM_VALIDATION_FAILED",
  );

  // Target revision is checked in the collection.
  return report.finish();
}

function tokenData(input) {
  const path = "$.token";

  object(input, path);

  need(
    Object.getPrototypeOf(input) === Object.prototype ||
      Object.getPrototypeOf(input) === null,
    "TOKEN_SCHEMA",
    path,
  );

  const keys = [
    "geometryId",
    "geometryRevision",
    "workspaceId",
    "workspaceRevision",
    "contentToken",
    "contractVersion",
    "authenticated",
  ];

  need(Reflect.ownKeys(input).length === keys.length, "TOKEN_SCHEMA", path);

  const token = Object.fromEntries(
    keys.map((k) => {
      const d = Object.getOwnPropertyDescriptor(input, k);

      need(d?.enumerable && own(d, "value"), "TOKEN_SCHEMA", path);

      return [k, d.value];
    }),
  );

  id(token.geometryId, path);
  id(token.workspaceId, path);

  rev(token.geometryRevision, path);
  rev(token.workspaceRevision, path);

  need(
    token.contractVersion === 1 &&
      token.authenticated === false &&
      typeof token.contentToken === "string" &&
      token.contentToken.length > 0 &&
      token.contentToken.length <= LIMITS.descriptorBytes &&
      new TextEncoder().encode(token.contentToken).length <=
        LIMITS.descriptorBytes,
    "TOKEN_SCHEMA",
    path,
  );

  return Object.freeze(token);
}

function revisionReport(input, token, context, upstream) {
  const report = reporter("revision-token", upstream);
  const w = workspace(context, report);

  report.attempt(
    "$.token",
    () => {
      const d = detached(input, LIMITS.descriptorBytes, "$.descriptor");

      descriptor(d, w, "$.descriptor", report, upstream);

      const t = tokenData(token);

      need(
        t.geometryId === d.id &&
          t.geometryRevision === d.revision &&
          t.workspaceId === d.owner.workspaceId &&
          t.workspaceRevision === d.owner.workspaceRevision,
        "STALE_REVISION_TOKEN",
        "$.token",
      );

      if (upstream) {
        need(
          upstream.isCurrent(t, d) === true,
          "REVISION_CONTENT_MISMATCH",
          "$.token",
        );
      }
    },
    "REVISION_OR_UPSTREAM_VALIDATION_FAILED",
  );

  return report.finish();
}

function api(upstream = null) {
  return Object.freeze({
    validateGeometryParameters: (type, subtype, p) =>
      parameterReport(type, subtype, p, upstream),

    validateGeometryReference: (input) => referenceReport(input, upstream),

    validateGeometryDescriptor: (input, context) =>
      validateSet([input], context, upstream, "descriptor"),

    validateGeometryCollection: (input, context) =>
      validateSet(input, context, upstream, "collection"),

    validateGeometryRevisionToken: (input, token, context) =>
      revisionReport(input, token, context, upstream),

    ...GEOMETRY_VALIDATION_GATES,
  });
}

const standalone = api();

export const {
  validateGeometryParameters,
  validateGeometryReference,
  validateGeometryDescriptor,
  validateGeometryCollection,
  validateGeometryRevisionToken,
} = standalone;

export function geometryValidationDiagnostics(modules = {}) {
  const upstream = geometryUtilsDiagnostics(modules);
  const policyIssues = [];

  try {
    const expected = {
      minRadius: POLICY.minRadius,
      maxRadius: POLICY.maxRadius,
      minAngle: POLICY.minAngle,
      maxCurveDegree: POLICY.maxDegree,
      maxSurfaceDegree: POLICY.maxDegree,
    };

    for (const [key, value] of Object.entries(expected)) {
      if (modules.config?.GEOMETRY_NUMERIC_CONFIG?.[key] !== value) {
        policyIssues.push(`NUMERIC_POLICY.${key}`);
      }
    }
  } catch {
    policyIssues.push("UNREADABLE_NUMERIC_POLICY");
  }

  return locked({
    compatibleShape: upstream.compatibleShape && !policyIssues.length,

    upstreamIssues: upstream.issues,

    policyIssues,

    integrationVerified: false,

    ...GEOMETRY_VALIDATION_GATES,
  });
}

export function bindGeometryValidationContracts(modules) {
  // Caller must inspect imported modules and transitive side effects first.
  // Propagate incompatibility instead of guessing names or rewriting contracts.
  if (!geometryValidationDiagnostics(modules).compatibleShape) {
    throw new TypeError("CONTRACT_MISMATCH");
  }

  return api(bindGeometryContracts(modules));
}

function checkGeometryParameterCases({
  check,
  local,
  xyz,
  origin,
  xAxis,
  yAxis,
  link,
}) {
  check("point", () => local("point", null, { position: origin }));
  check(
    "coordinate limit",
    () => !local("point", null, { position: xyz(100001, 0, 0) }),
  );
  check(
    "non-finite coordinate",
    () => !local("point", null, { position: xyz(NaN, 0, 0) }),
  );
  check("line", () => local("curve", "line", { start: origin, end: xAxis }));
  check("zero line", () => !local("curve", "line", { start: origin, end: origin }));
  check(
    "polyline",
    () => local("curve", "polyline", { points: [origin, xAxis, yAxis], closed: true }),
  );
  check(
    "repeated point",
    () => !local("curve", "polyline", { points: [origin, xAxis, origin], closed: false }),
  );
  check(
    "collinear loop",
    () => !local("curve", "polyline", { points: [origin, xAxis, xyz(2, 0, 0)], closed: true }),
  );
  check(
    "circle",
    () => local("curve", "circle", { center: origin, normal: yAxis, radius: 2 }),
  );
  check(
    "nonunit axis",
    () => !local("curve", "circle", { center: origin, normal: xyz(2, 0, 0), radius: 2 }),
  );
  check(
    "arc",
    () => local("curve", "arc", {
      center: origin,
      normal: yAxis,
      xDirection: xAxis,
      radius: 2,
      startAngle: 0,
      sweepAngle: Math.PI,
    }),
  );
  check(
    "ellipse axes",
    () => !local("curve", "ellipse", {
      center: origin,
      normal: yAxis,
      xDirection: yAxis,
      radiusX: 2,
      radiusY: 1,
    }),
  );
  check(
    "spline repeated controls",
    () => local("curve", "spline", { controlPoints: [origin, origin, xAxis], degree: 2, closed: false }),
  );
  check(
    "spline degree",
    () => !local("curve", "spline", { controlPoints: [origin, xAxis], degree: 2, closed: false }),
  );
  check(
    "plane",
    () => local("surface", "plane", { origin, normal: yAxis, xDirection: xAxis }),
  );
  check(
    "surface cone",
    () => local("surface", "cone", { origin, axis: yAxis, radius: 2, semiAngle: Math.PI / 4 }),
  );
  check(
    "surface grid",
    () => local("surface", "bspline", {
      controlPoints: [origin, xAxis, yAxis, xyz(1, 1, 0)],
      uCount: 2,
      vCount: 2,
      uDegree: 1,
      vDegree: 1,
    }),
  );
  check(
    "invalid surface grid",
    () => !local("surface", "bspline", {
      controlPoints: [origin, xAxis],
      uCount: 2,
      vCount: 2,
      uDegree: 1,
      vDegree: 1,
    }),
  );
  check(
    "box",
    () => local("solid", "box", { primitiveType: "box", origin, width: 1, height: 2, depth: 3 }),
  );
  check(
    "primitive mismatch",
    () => !local("solid", "sphere", { primitiveType: "box", center: origin, radius: 2 }),
  );
  check(
    "negative radius",
    () => !local("solid", "sphere", { primitiveType: "sphere", center: origin, radius: -1 }),
  );
  check(
    "torus degeneracy",
    () => !local("solid", "torus", {
      primitiveType: "torus",
      center: origin,
      axis: yAxis,
      majorRadius: 1,
      minorRadius: 1,
    }),
  );
  check(
    "compound",
    () => local("compound", null, { memberReferences: [link("a")] }),
  );
  check(
    "empty compound",
    () => !local("compound", null, { memberReferences: [] }),
  );
}

export function runGeometryValidationSelfChecks() {
  const results = [];

  const xyz = (x, y, z) => ({ x, y, z });

  const o = xyz(0, 0, 0);
  const x = xyz(1, 0, 0);
  const y = xyz(0, 1, 0);

  const w = {
    workspaceId: "workspace",
    workspaceRevision: 3,
  };

  const make = (
    descriptorId,
    type = "point",
    subtype = null,
    descriptorParameters = { position: o },
    dependencies = [],
  ) => ({
    id: descriptorId,
    revision: 0,
    type,
    subtype,
    parameters: descriptorParameters,
    dependencies,
    coordinates: COORDINATES,
    contractVersion: 1,
    owner: w,
    materialized: false,
  });

  const link = (referenceId, revision = 0, type = "geometry") => ({
    id: referenceId,
    revision,
    type,
    contractVersion: 1,
    resolved: false,
  });

  const check = (name, fn) => {
    try {
      results.push({
        name,
        passed: fn() === true,
      });
    } catch {
      results.push({
        name,
        passed: false,
      });
    }
  };

  const local = (type, subtype, p) =>
    validateGeometryParameters(type, subtype, p).structurallyValid;

  const has = (r, code) => r.issues.some((issue) => issue.code === code);

  const collection = (...items) => validateGeometryCollection(items, w);

  checkGeometryParameterCases({
    check,
    local,
    xyz,
    origin: o,
    xAxis: x,
    yAxis: y,
    link,
  });

  check("duplicate id", () =>
    has(collection(make("a"), make("a")), "DUPLICATE_IDENTIFIER"),
  );

  check("duplicate refs", () =>
    has(
      collection(
        make("a", "point", null, { position: o }, [link("b"), link("b")]),
      ),
      "DUPLICATE_REFERENCE",
    ),
  );

  const chain = (a, b, revision = 0) =>
    make(a, "point", null, { position: o }, [link(b, revision)]);

  check("missing reference", () =>
    has(collection(chain("a", "b")), "MISSING_GEOMETRY_REFERENCE"),
  );

  check("stale reference", () =>
    has(collection(chain("a", "b", 1), make("b")), "STALE_REFERENCE"),
  );

  check(
    "acyclic dependency",
    () => collection(chain("a", "b"), make("b")).stats.dependencyDepth === 1,
  );

  check("self cycle", () =>
    has(collection(chain("a", "a")), "DEPENDENCY_CYCLE"),
  );

  check("two-node cycle", () =>
    has(collection(chain("a", "b"), chain("b", "a")), "DEPENDENCY_CYCLE"),
  );

  check("depth budget", () => {
    const items = Array.from({ length: 66 }, (_, i) =>
      i === 65 ? make(String(i)) : chain(String(i), String(i + 1)),
    );

    return has(validateGeometryCollection(items, w), "RESOURCE_LIMIT_EXCEEDED");
  });

  check("workspace mismatch", () =>
    has(
      collection({
        ...make("a"),
        owner: {
          ...w,
          workspaceId: "other",
        },
      }),
      "WORKSPACE_MISMATCH",
    ),
  );

  check("stale workspace", () =>
    has(
      collection({
        ...make("a"),
        owner: {
          ...w,
          workspaceRevision: 2,
        },
      }),
      "STALE_WORKSPACE_REVISION",
    ),
  );

  check("wrong conventions", () =>
    has(
      collection({
        ...make("a"),
        coordinates: {
          ...COORDINATES,
          upAxis: "Z",
        },
      }),
      "COORDINATE_CONVENTION_MISMATCH",
    ),
  );

  check("materialized rejection", () =>
    has(
      collection({
        ...make("a"),
        materialized: true,
      }),
      "MATERIALIZATION_FORBIDDEN",
    ),
  );

  check("restricted flag", () =>
    has(
      collection({
        ...make("a"),
        executionAuthorized: true,
      }),
      "RESTRICTED_CAPABILITY",
    ),
  );

  check("external pending", () =>
    has(
      collection(
        make("a", "point", null, { position: o }, [
          link("external", 0, "feature"),
        ]),
      ),
      "EXTERNAL_REFERENCE_UNVERIFIED",
    ),
  );

  check("stale token", () =>
    has(
      validateGeometryRevisionToken(
        make("a"),
        {
          geometryId: "a",
          geometryRevision: 1,
          workspaceId: w.workspaceId,
          workspaceRevision: w.workspaceRevision,
          contentToken: "detached",
          contractVersion: 1,
          authenticated: false,
        },
        w,
      ),
      "STALE_REVISION_TOKEN",
    ),
  );

  check("nonserializable", () => {
    const bad = make("a");

    bad.metadata = {
      self: bad,
    };

    return has(collection(bad), "INVALID_OR_OVERSIZED_SERIALIZATION");
  });

  check("gate invariant", () => {
    const r = collection(make("a"));

    return (
      r.structurallyValid &&
      !r.valid &&
      !r.complete &&
      !r.executionAuthorized &&
      r.technicalAcceptance === "pending" &&
      Object.isFrozen(r.issues)
    );
  });

  check("missing integration", () => {
    try {
      bindGeometryValidationContracts({});
    } catch (error) {
      return error.message === "CONTRACT_MISMATCH";
    }

    return false;
  });

  return locked({
    passed: results.every((r) => r.passed),
    results,
    ...GEOMETRY_VALIDATION_GATES,
  });
}

// JewelCAD 6.2.4. Detached data only. No runtime imports or mutable registry.
// Inputs must be ordinary data, never live objects or JavaScript proxies.
const freeze = Object.freeze;
const finite = Number.isFinite;
const own = Object.hasOwn;
const tau = 2 * Math.PI;
export const GEOMETRY_UTILS_COORDINATES = freeze({
  handedness: "right",
  upAxis: "Y",
  lengthUnit: "mm",
  angleUnit: "rad",
});
export const GEOMETRY_UTILS_LIMITS = freeze({
  pointsPerCurve: 1000,
  geometries: 1000,
  references: 1000,
  dependencies: 1000,
  dependencyEdges: 20000,
  dependencyDepth: 64,
  payloadDepth: 20,
  payloadNodes: 100000,
  descriptorBytes: 1048576,
  snapshotBytes: 1048576,
  metadataBytes: 16384,
  controlPoints: 1000,
  topologyReferences: 5000,
  features: 1000,
  childrenPerCompound: 1000,
  curvesPerGeometry: 1000,
  surfacesPerGeometry: 1000,
  operations: 100,
  vertices: 250000,
  triangles: 250000,
  indices: 750000,
});
const limits = GEOMETRY_UTILS_LIMITS;
const epsilon = 1e-6;
const zero = 1e-9;
const coordinateLimit = 100000;
const minimumLength = 0.001;
const gates = freeze({
  technicalAcceptance: "pending",
  runtimeVerified: false,
  executionAuthorized: false,
  materialized: false,
});
function requireValue(condition, code = "INVALID_DATA") {
  if (!condition) throw new TypeError(code);
}
function number(n) {
  requireValue(finite(n), "INVALID_NUMBER");
  return n === 0 ? 0 : n;
}
function tolerance(n) {
  requireValue(number(n) >= 0, "INVALID_TOLERANCE");
  return n;
}
export const isGeometryFiniteNumber = finite;
export function nearlyEqual(a, b, tol = epsilon) {
  return Math.abs(number(a) - number(b)) <= tolerance(tol);
}
export function compareNumbers(a, b, tol = epsilon) {
  if (nearlyEqual(a, b, tol)) return 0;
  return a < b ? -1 : 1;
}

// Canonical JSON for this module. Sort UTF-16 keys including numeric-looking keys.
// Charge UTF-8 bytes before joining large fragments. Never call input accessors.
function field(obj, key) {
  const d = Object.getOwnPropertyDescriptor(obj, key);
  requireValue(d?.enumerable && own(d, "value"), "INVALID_FIELD");
  return d.value;
}
function record(obj) {
  requireValue(obj !== null && typeof obj === "object" && !Array.isArray(obj));
  const proto = Object.getPrototypeOf(obj);
  requireValue(
    proto === null || proto === Object.prototype,
    "INVALID_PROTOTYPE",
  );
}
function arraySize(arr, max) {
  requireValue(
    Array.isArray(arr) && Object.getPrototypeOf(arr) === Array.prototype,
  );
  requireValue(arr.length <= max, "COLLECTION_LIMIT");
  requireValue(Reflect.ownKeys(arr).length === arr.length + 1, "INVALID_ARRAY");
  return arr.length;
}
export function canonicalSerialize(value, maxBytes = limits.descriptorBytes) {
  requireValue(
    Number.isSafeInteger(maxBytes) &&
      maxBytes > 0 &&
      maxBytes <= limits.descriptorBytes,
    "INVALID_BUDGET",
  );
  const encoder = new TextEncoder();
  const stack = new Set();
  let remaining = maxBytes;
  let nodes = 0;
  function charge(text) {
    remaining -= encoder.encode(text).length;
    requireValue(remaining >= 0, "BYTE_LIMIT");
    return text;
  }
  function quote(s) {
    requireValue(s.length <= 16384, "STRING_LIMIT");
    return charge(JSON.stringify(s));
  }
  function visit(v, depth) {
    requireValue(
      depth <= limits.payloadDepth && ++nodes <= limits.payloadNodes,
      "PAYLOAD_LIMIT",
    );
    if (v === null || typeof v === "boolean") return charge(String(v));
    if (typeof v === "number") return charge(String(number(v)));
    if (typeof v === "string") return quote(v);
    requireValue(typeof v === "object" && !stack.has(v), "NON_SERIALIZABLE");
    stack.add(v);
    const parts = [];
    const array = Array.isArray(v);
    if (array) {
      const size = arraySize(v, 10000);
      charge("[]");
      for (let i = 0; i < size; i++) {
        if (i) charge(",");
        parts.push(visit(field(v, i), depth + 1));
      }
    } else {
      record(v);
      const keys = Reflect.ownKeys(v);
      requireValue(
        keys.length <= 256 &&
          keys.every(
            (k) =>
              typeof k === "string" &&
              k.length <= 256 &&
              !["__proto__", "constructor", "prototype", "toJSON"].includes(k),
          ),
        "INVALID_KEY",
      );
      charge("{}");
      for (const k of keys.sort()) {
        if (parts.length) charge(",");
        parts.push(`${quote(k)}${charge(":")}${visit(field(v, k), depth + 1)}`);
      }
    }
    stack.delete(v);
    return array ? `[${parts.join(",")}]` : `{${parts.join(",")}}`;
  }
  return visit(value, 0);
}
function lock(copy) {
  if (copy && typeof copy === "object") {
    for (const child of Object.values(copy)) lock(child);
    freeze(copy);
  }
  return copy;
}
export function immutableCopy(value, maxBytes) {
  return lock(JSON.parse(canonicalSerialize(value, maxBytes)));
}
export function validateResourceBudget(input) {
  try {
    const usage = immutableCopy(input, 4096);
    record(usage);
    const keys = Object.keys(usage);
    requireValue(keys.length > 0);
    const invalid = keys.filter(
      (k) =>
        !own(limits, k) ||
        !Number.isSafeInteger(usage[k]) ||
        usage[k] < 0 ||
        usage[k] > limits[k],
    );
    return lock({ valid: !invalid.length, invalid });
  } catch {
    return lock({ valid: false, invalid: ["INVALID_BUDGET"] });
  }
}
export function boundedCollection(items, max = limits.geometries) {
  requireValue(
    Number.isSafeInteger(max) && max >= 0 && max <= limits.geometries,
  );
  arraySize(items, max);
  return immutableCopy(items, limits.snapshotBytes);
}
function identifier(id) {
  requireValue(
    typeof id === "string" &&
      id.length > 0 &&
      id.length <= 128 &&
      id.trim() === id &&
      !Array.from(id, (character) => character.codePointAt(0)).some(
        (codePoint) => codePoint <= 0x1f || codePoint === 0x7f,
      ),
    "INVALID_IDENTIFIER",
  );
  return id;
}
export function uniqueById(items) {
  const list = boundedCollection(items);
  const seen = new Set();
  for (const item of list) {
    record(item);
    const id = identifier(field(item, "id"));
    requireValue(!seen.has(id), "DUPLICATE_IDENTIFIER");
    seen.add(id);
  }
  return list;
}

// Vector arithmetic allows finite intermediates outside the point domain.
const xyz = (x, y, z) =>
  freeze({
    x: number(x),
    y: number(y),
    z: number(z),
  });
export function vector3(v) {
  if (Array.isArray(v)) {
    requireValue(arraySize(v, 3) === 3);
    return xyz(field(v, 0), field(v, 1), field(v, 2));
  }
  record(v);
  requireValue(Reflect.ownKeys(v).length === 3, "INVALID_VECTOR");
  return xyz(field(v, "x"), field(v, "y"), field(v, "z"));
}
export function coordinate(v) {
  const p = vector3(v);
  requireValue(
    Math.max(Math.abs(p.x), Math.abs(p.y), Math.abs(p.z)) <= coordinateLimit,
    "COORDINATE_LIMIT",
  );
  return p;
}
export function add(left, right) {
  const a = vector3(left),
    b = vector3(right);
  return xyz(a.x + b.x, a.y + b.y, a.z + b.z);
}
export function subtract(left, right) {
  const a = vector3(left),
    b = vector3(right);
  return xyz(a.x - b.x, a.y - b.y, a.z - b.z);
}
export function scale(value, factor) {
  const v = vector3(value),
    s = number(factor);
  return xyz(v.x * s, v.y * s, v.z * s);
}
export function dot(left, right) {
  const a = vector3(left),
    b = vector3(right);
  return number(a.x * b.x + a.y * b.y + a.z * b.z);
}
export function cross(left, right) {
  const a = vector3(left),
    b = vector3(right);
  return xyz(
    a.y * b.z - a.z * b.y,
    a.z * b.x - a.x * b.z,
    a.x * b.y - a.y * b.x,
  );
}
export function magnitude(value) {
  const v = vector3(value);
  return number(Math.hypot(v.x, v.y, v.z));
}
export function normalize(value) {
  const v = vector3(value);
  const size = magnitude(v);
  requireValue(size > zero, "ZERO_DIRECTION");
  return scale(v, 1 / size);
}
function separation(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
}
export function distance(a, b) {
  return separation(coordinate(a), coordinate(b));
}
export function normalizeAngle(radians) {
  const r = number(radians) % tau;
  const result = r < 0 ? r + tau : r;
  return result === tau || result === 0 ? 0 : result;
}
export function signedAngle(radians) {
  const a = normalizeAngle(radians);
  return a >= Math.PI ? a - tau : a;
}
export function angularDistance(a, b) {
  return Math.abs(signedAngle(normalizeAngle(a) - normalizeAngle(b)));
}
export const toRadians = (degrees) => number(number(degrees) * (Math.PI / 180));
export const toDegrees = (radians) => number(number(radians) * (180 / Math.PI));
export function angleBetween(a, b) {
  const u = normalize(a),
    v = normalize(b);
  return Math.atan2(magnitude(cross(u, v)), dot(u, v));
}

export function rightHandedBasis(input) {
  const data = immutableCopy(input, 2048);
  record(data);
  const origin = coordinate(data.origin);
  const u = vector3(data.u),
    v = vector3(data.v),
    normal = vector3(data.normal);
  requireValue(
    [u, v, normal].every((axis) => nearlyEqual(magnitude(axis), 1)) &&
      [dot(u, v), dot(v, normal), dot(normal, u)].every((d) =>
        nearlyEqual(d, 0),
      ) &&
      magnitude(subtract(cross(u, v), normal)) <= epsilon,
    "INVALID_BASIS",
  );
  return freeze({ origin, u, v, normal });
}
// Local [u,v,normalOffset] in mm. Use the dual basis for rounded input axes.
export function toLocal(world, basis) {
  const { origin, u, v, normal } = rightHandedBasis(basis);
  const d = subtract(coordinate(world), origin);
  const det = dot(u, cross(v, normal));
  return xyz(
    dot(d, cross(v, normal)) / det,
    dot(d, cross(normal, u)) / det,
    dot(d, cross(u, v)) / det,
  );
}
export function toWorld(local, basis) {
  const { origin, u, v, normal } = rightHandedBasis(basis);
  const p = vector3(local);
  return coordinate(
    add(origin, add(add(scale(u, p.x), scale(v, p.y)), scale(normal, p.z))),
  );
}

// Explicit point-list policy. Do not apply to spline control points implicitly.
export function inspectPoints(items, closed = false, tol = epsilon) {
  requireValue(typeof closed === "boolean");
  tolerance(tol);
  const points = boundedCollection(items, limits.pointsPerCurve).map(
    coordinate,
  );
  const n = points.length;
  const issues = [];
  let count = 0,
    duplicatePairs = 0;
  function issue(code, i, j) {
    count++;
    if (issues.length < 250) issues.push({ code, i, j });
  }
  if (n < (closed ? 3 : 2)) issue("TOO_FEW_POINTS", null, null);
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      if (separation(points[i], points[j]) <= tol) {
        duplicatePairs++;
        issue("DUPLICATE_POINT", i, j);
      }
    }
    if (i + 1 < n || (closed && n > 1)) {
      const j = (i + 1) % n;
      const length = separation(points[i], points[j]);
      if (length < minimumLength) issue("SHORT_SEGMENT", i, j);
      if (length > coordinateLimit) issue("LONG_SEGMENT", i, j);
    }
  }
  if (closed && n >= 3) {
    const base = points.find((p) => separation(p, points[0]) > zero);
    if (base) {
      const direction = normalize(subtract(base, points[0]));
      if (
        points.every(
          (p) => magnitude(cross(direction, subtract(p, points[0]))) <= epsilon,
        )
      )
        issue("COLLINEAR_LOOP", null, null);
    }
  }
  return lock({
    valid: count === 0,
    count,
    duplicatePairs,
    issues,
    truncated: count > issues.length,
  });
}
export function uniquePoints(items, tol = epsilon) {
  const points = boundedCollection(items, limits.pointsPerCurve).map(
    coordinate,
  );
  requireValue(
    !inspectPoints(points, false, tol).duplicatePairs,
    "DUPLICATE_POINT",
  );
  return freeze(points);
}

function revision(value) {
  requireValue(Number.isSafeInteger(value) && value >= 0, "INVALID_REVISION");
  return value;
}
export function nextRevision(current, expected) {
  requireValue(revision(current) === revision(expected), "STALE_REVISION");
  return revision(current + 1);
}
export function inspectParameters(parameters) {
  const data = immutableCopy(parameters);
  record(data);
  return lock(
    Object.keys(data)
      .sort()
      .map((name) => {
        const value = data[name];
        return {
          name,
          kind: parameterKind(value),
          count: Array.isArray(value) ? value.length : null,
        };
      }),
  );
}
function parameterKind(value) {
  if (value === null) return "null";
  if (Array.isArray(value)) return "array";
  return typeof value;
}

// Trusted, separately reviewed module namespaces supplied by the caller.
// Export checks cannot prove purity, semantic equivalence or runtime readiness.
const required = {
  config: ["validateGeometryResourceBudget"],
  constants: ["isGeometryType"],
  types: [
    "validateGeometryDescriptor",
    "validateGeometryParameters",
    "validateGeometryReference",
    "createGeometryRevisionToken",
    "validateGeometryRevisionToken",
    "serializeGeometryData",
  ],
  kernel: ["isCadKernelFiniteNumber"],
};
function matches(actual, expected) {
  return Object.entries(expected).every(
    ([key, value]) =>
      actual !== null &&
      actual !== undefined &&
      own(actual, key) &&
      actual[key] === value,
  );
}
function inspectRequiredFunctions(modules, issues) {
  for (const [name, keys] of Object.entries(required)) {
    for (const key of keys) {
      if (typeof modules[name]?.[key] !== "function") {
        issues.push(`${name}.${key}`);
      }
    }
  }
}
function inspectVersions(modules, issues) {
  const { config, constants, types } = modules;
  if (
    config?.GEOMETRY_CONTRACT_VERSION !== 1 ||
    constants?.GEOMETRY_CONSTANTS_CONTRACT_VERSION !== 1 ||
    types?.GEOMETRY_TYPES_CONTRACT_VERSION !== 1
  ) {
    issues.push("VERSION");
  }
}
function inspectCoordinates(modules, issues) {
  const { config, constants, types, kernel } = modules;
  const coordinates = [
    config?.GEOMETRY_COORDINATES,
    kernel?.CAD_KERNEL_UTILS_COORDINATES,
    types?.GEOMETRY_TYPES_COORDINATES,
    constants?.GEOMETRY_COORDINATE_SYSTEM,
  ];
  if (
    !coordinates.every((value) => matches(value, GEOMETRY_UTILS_COORDINATES))
  ) {
    issues.push("COORDINATES");
  }
}
function inspectNumericPolicy(config, issues) {
  if (
    !matches(config?.GEOMETRY_NUMERIC_CONFIG, {
      maxCoordinate: coordinateLimit,
      minLength: minimumLength,
      maxLength: coordinateLimit,
    })
  ) {
    issues.push("NUMERIC_POLICY");
  }
  if (
    !matches(config?.GEOMETRY_TOLERANCES, {
      linear: epsilon,
      angular: epsilon,
      pointEquality: epsilon,
      zeroLength: zero,
    })
  ) {
    issues.push("TOLERANCES");
  }
}
function inspectResourceLimits(config, issues) {
  for (const [key, value] of Object.entries(limits)) {
    const limitKey = config?.GEOMETRY_RESOURCE_BUDGET_KEYS?.[key];
    if (
      typeof limitKey !== "string" ||
      config?.GEOMETRY_RESOURCE_LIMITS?.[limitKey] !== value
    ) {
      issues.push(`LIMIT.${key}`);
    }
  }
}
function inspectRestrictions(config, issues) {
  const flags = config?.GEOMETRY_RESTRICTIONS;
  if (
    !flags ||
    !Object.keys(flags).length ||
    !Object.values(flags).every((value) => value === false)
  ) {
    issues.push("RESTRICTIONS");
  }
}
export function geometryUtilsDiagnostics(modules = {}) {
  const issues = [];
  try {
    const { config } = modules;
    inspectRequiredFunctions(modules, issues);
    inspectVersions(modules, issues);
    inspectCoordinates(modules, issues);
    inspectNumericPolicy(config, issues);
    inspectResourceLimits(config, issues);
    inspectRestrictions(config, issues);
  } catch {
    issues.push("UNREADABLE_CONTRACT");
  }
  return lock({ ...gates, compatibleShape: issues.length === 0, issues });
}
function valid(report) {
  return report?.valid === true && report.complete !== false;
}
export function bindGeometryContracts(modules) {
  requireValue(
    geometryUtilsDiagnostics(modules).compatibleShape,
    "CONTRACT_MISMATCH",
  );
  const { config, constants, types, kernel } = modules;
  requireValue(
    kernel.isCadKernelFiniteNumber(1) === true &&
      kernel.isCadKernelFiniteNumber(Infinity) === false &&
      kernel.isCadKernelFiniteNumber("1") === false &&
      constants.isGeometryType("point") === true &&
      !valid(types.validateGeometryDescriptor({})) &&
      !valid(types.validateGeometryReference({})) &&
      valid(config.validateGeometryResourceBudget({ pointsPerCurve: 1 })) &&
      !valid(config.validateGeometryResourceBudget({ pointsPerCurve: 1001 })),
    "CONTRACT_PROBE_FAILED",
  );

  function budget(input) {
    const usage = immutableCopy(input, 4096);
    return (
      validateResourceBudget(usage).valid &&
      valid(config.validateGeometryResourceBudget(usage))
    );
  }
  function parameters(type, subtype, input, id = null) {
    identifier(type);
    if (subtype !== null) identifier(subtype);
    if (id !== null) identifier(id);
    const data = immutableCopy(input);
    const fields = inspectParameters(data);
    return freeze({
      fields,
      valid:
        constants.isGeometryType(type) === true &&
        valid(types.validateGeometryParameters(type, subtype, data, id)),
    });
  }
  function normalizeDescriptor(input) {
    const d = immutableCopy(input);
    record(d);
    identifier(d.id);
    revision(d.revision);
    requireValue(
      d.contractVersion === 1 &&
        matches(d.coordinates, GEOMETRY_UTILS_COORDINATES) &&
        d.materialized === false &&
        d.executionAuthorized !== true &&
        d.runtimeActive !== true &&
        d.resolved !== true,
      "UNSAFE_DESCRIPTOR",
    );
    requireValue(
      valid(types.validateGeometryDescriptor(d)) &&
        parameters(d.type, d.subtype, d.parameters, d.id).valid,
      "INVALID_DESCRIPTOR",
    );
    if (own(d, "metadata"))
      canonicalSerialize(d.metadata, limits.metadataBytes);
    const text = canonicalSerialize(d);
    requireValue(
      types.serializeGeometryData(d) === text,
      "SERIALIZATION_MISMATCH",
    );
    requireValue(
      budget({ descriptorBytes: new TextEncoder().encode(text).length }),
      "DESCRIPTOR_LIMIT",
    );
    return d;
  }
  function reference(input) {
    const r = immutableCopy(input, 4096);
    record(r);
    identifier(r.id);
    identifier(r.type);
    revision(r.revision);
    requireValue(
      r.contractVersion === 1 &&
        r.resolved === false &&
        valid(types.validateGeometryReference(r)),
      "INVALID_REFERENCE",
    );
    return r;
  }
  function compareReferences(left, right) {
    const a = reference(left),
      b = reference(right);
    const sameTarget = a.type === b.type && a.id === b.id;
    return freeze({
      sameTarget,
      sameRevision: sameTarget && a.revision === b.revision,
    });
  }
  function tokenFor(d) {
    const raw = types.createGeometryRevisionToken(d);
    record(raw);
    const keys = [
      "geometryId",
      "geometryRevision",
      "workspaceId",
      "workspaceRevision",
      "contentToken",
      "contractVersion",
      "authenticated",
    ];
    requireValue(Reflect.ownKeys(raw).length === keys.length, "TOKEN_SCHEMA");
    const token = freeze(
      Object.fromEntries(keys.map((k) => [k, field(raw, k)])),
    );
    requireValue(
      token.geometryId === d.id &&
        token.geometryRevision === d.revision &&
        identifier(token.workspaceId) === d.owner.workspaceId &&
        revision(token.workspaceRevision) === d.owner.workspaceRevision &&
        token.contractVersion === 1 &&
        token.authenticated === false &&
        typeof token.contentToken === "string" &&
        token.contentToken.length > 0 &&
        token.contentToken.length <= limits.descriptorBytes &&
        new TextEncoder().encode(token.contentToken).length <=
          limits.descriptorBytes &&
        valid(types.validateGeometryRevisionToken(token, d)),
      "TOKEN_MISMATCH",
    );
    return token;
  }
  function createToken(input) {
    return tokenFor(normalizeDescriptor(input));
  }
  function isCurrent(candidate, currentDescriptor) {
    try {
      const expected = createToken(currentDescriptor);
      record(candidate);
      return (
        Reflect.ownKeys(candidate).length === Object.keys(expected).length &&
        Object.keys(expected).every((k) => field(candidate, k) === expected[k])
      );
    } catch {
      return false;
    }
  }
  return freeze({
    budget,
    parameters,
    normalizeDescriptor,
    compareReferences,
    createToken,
    isCurrent,
    ...gates,
  });
}

export function runGeometryUtilsSelfChecks() {
  const results = [];
  function check(name, fn) {
    try {
      results.push({ name, passed: fn() === true });
    } catch {
      results.push({ name, passed: false });
    }
  }
  function rejects(name, fn, code) {
    check(name, () => {
      try {
        fn();
      } catch (error) {
        return error instanceof TypeError && error.message === code;
      }
      return false;
    });
  }
  const x = [1, 0, 0],
    y = [0, 1, 0],
    z = [0, 0, 1];
  const basis = { origin: [4, 2, 1], u: x, v: [0, 0, -1], normal: y };
  check("finite", () => !finite("2") && !finite(NaN) && !finite(Infinity));
  check(
    "tolerance",
    () => nearlyEqual(0, epsilon) && !nearlyEqual(0, 2 * epsilon),
  );
  rejects(
    "negative tolerance",
    () => nearlyEqual(1, 1, -1),
    "INVALID_TOLERANCE",
  );
  check("dot and cross", () => dot(x, y) === 0 && dot(cross(x, y), z) === 1);
  check("length", () => distance([0, 0, 0], [3, 4, 0]) === 5);
  check("unit", () => nearlyEqual(magnitude(normalize([1, 2, 3])), 1));
  rejects("zero", () => normalize([0, 0, 0]), "ZERO_DIRECTION");
  rejects(
    "overflow",
    () => scale([Number.MAX_VALUE, 0, 0], 2),
    "INVALID_NUMBER",
  );
  check("XZ orientation", () => toWorld([0, 1, 0], basis).z === 0);
  check(
    "round trip",
    () => distance(toLocal(toWorld(x, basis), basis), x) <= epsilon,
  );
  rejects(
    "reflection",
    () => rightHandedBasis({ ...basis, v: z }),
    "INVALID_BASIS",
  );
  check(
    "angles",
    () =>
      signedAngle(Math.PI) === -Math.PI &&
      angularDistance(0, tau) === 0 &&
      nearlyEqual(angleBetween(x, y), toRadians(90)),
  );
  check(
    "canonical",
    () => canonicalSerialize({ b: -0, a: 1 }) === '{"a":1,"b":0}',
  );
  rejects("UTF-8 budget", () => canonicalSerialize("é", 3), "BYTE_LIMIT");
  const cycle = {};
  cycle.self = cycle;
  rejects("cycle", () => immutableCopy(cycle), "NON_SERIALIZABLE");
  rejects(
    "accessor",
    () =>
      immutableCopy({
        get x() {
          throw new Error();
        },
      }),
    "INVALID_FIELD",
  );
  rejects("sparse", () => immutableCopy(new Array(2)), "INVALID_ARRAY");
  check("detachment", () => {
    const copy = immutableCopy({ x });
    return copy.x !== x && Object.isFrozen(copy.x) && !Object.isFrozen(x);
  });
  rejects(
    "duplicate IDs",
    () => uniqueById([{ id: "a" }, { id: "a" }]),
    "DUPLICATE_IDENTIFIER",
  );
  rejects(
    "near repeat",
    () => uniquePoints([x, y, [1, 0, 1e-7]]),
    "DUPLICATE_POINT",
  );
  check(
    "closed degeneracy",
    () => !inspectPoints([x, scale(x, 2), scale(x, 3)], true).valid,
  );
  check("valid loop", () => inspectPoints([x, y, z], true).valid);
  check(
    "budgets",
    () =>
      validateResourceBudget({ geometries: 1000 }).valid &&
      !validateResourceBudget({ geometries: 1001 }).valid &&
      !validateResourceBudget({ unknown: 0 }).valid,
  );
  rejects("stale", () => nextRevision(3, 2), "STALE_REVISION");
  rejects(
    "revision overflow",
    () => nextRevision(Number.MAX_SAFE_INTEGER, Number.MAX_SAFE_INTEGER),
    "INVALID_REVISION",
  );
  rejects(
    "missing contracts",
    () => bindGeometryContracts({}),
    "CONTRACT_MISMATCH",
  );
  return lock({
    ...gates,
    passed: results.every((r) => r.passed),
    results,
  });
}

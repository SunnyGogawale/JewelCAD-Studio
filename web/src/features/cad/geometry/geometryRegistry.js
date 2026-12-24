// JewelCAD Studio 6.2.6 — immutable, detached geometry registry.
// Upstream files are not imported until their actual contracts are reviewed.
// No workspace store, native resources, CAD execution or persistence.

import {
  GEOMETRY_UTILS_COORDINATES as COORDINATES,
  GEOMETRY_UTILS_LIMITS as LIMITS,
  boundedCollection,
  immutableCopy,
  canonicalSerialize,
  validateResourceBudget,
  nextRevision,
} from "./geometryUtils.js";

import {
  GEOMETRY_VALIDATION_CONTRACT_VERSION,
  GEOMETRY_VALIDATION_GATES,
  validateGeometryCollection,
  geometryValidationDiagnostics,
  bindGeometryValidationContracts,
} from "./geometryValidation.js";

export const GEOMETRY_REGISTRY_CONTRACT_VERSION = 1;

export const GEOMETRY_REGISTRY_GATES = Object.freeze({
  ...GEOMETRY_VALIDATION_GATES,
  integrationVerified: false,
  workspaceMutationAuthorized: false,
});

const GATES = GEOMETRY_REGISTRY_GATES;
const EMPTY = Object.freeze([]);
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

const validId = (value) =>
  typeof value === "string" &&
  value.length > 0 &&
  value.length <= 128 &&
  value.trim() === value &&
  !value.split("").some((character) => {
    const code = character.charCodeAt(0);
    return code <= 31 || code === 127;
  });

const validRevision = (value) => Number.isSafeInteger(value) && value >= 0;

const typedKey = (type, id) => JSON.stringify([type, id]);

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
    code: "OK",
    report: registry.validationReport,
    ...GATES,
  });
}

function workspaceContext(input) {
  const data = immutableCopy(input, 4096);

  if (
    !data ||
    Array.isArray(data) ||
    typeof data !== "object" ||
    Object.keys(data).length !== 2 ||
    !own(data, "workspaceId") ||
    !own(data, "workspaceRevision") ||
    !validId(data.workspaceId) ||
    !validRevision(data.workspaceRevision)
  ) {
    throw new TypeError("INVALID_WORKSPACE_CONTEXT");
  }

  return data;
}

function append(index, key, item) {
  if (!index.has(key)) {
    index.set(key, []);
  }

  index.get(key).push(item);
}

function appendUnique(index, key, item) {
  if (!index.has(key)) {
    index.set(key, new Set());
  }

  index.get(key).add(item);
}

function lockArrays(index) {
  for (const values of index.values()) {
    freeze(values);
  }
}

function freezeIdSets(index) {
  for (const [key, values] of index) {
    index.set(key, freeze([...values].sort(compare)));
  }
}

function projectedReference(sourceId, role, ordinal, r) {
  // Index projection only, not a new geometry-reference contract.
  return freeze({
    sourceId,
    role,
    ordinal,
    targetType: r.type,
    targetId: r.id,
    targetRevision: r.revision,
  });
}

function referencesOf(d) {
  const rows = d.dependencies.map((r, i) =>
    projectedReference(d.id, "dependency", i, r),
  );

  if (d.type === "compound") {
    d.parameters.memberReferences.forEach((r, i) => {
      rows.push(projectedReference(d.id, "compound-member", i, r));
    });
  }

  if (d.type === "solid" && d.subtype === "feature") {
    rows.push(
      projectedReference(d.id, "feature-origin", 0, {
        type: "feature",
        id: d.parameters.featureId,
        revision: d.parameters.featureRevision,
      }),
    );
  }

  return freeze(rows);
}

function buildIndexes(geometries) {
  const byId = new Map();
  const byType = new Map();
  const bySubtype = new Map();
  const references = new Map();
  const referencers = new Map();
  const dependencies = new Map();
  const dependents = new Map();

  for (const d of geometries) {
    byId.set(d.id, d);

    append(byType, d.type, d);

    append(bySubtype, typedKey(d.type, d.subtype), d);

    const rows = referencesOf(d);

    references.set(d.id, rows);

    for (const row of rows) {
      appendUnique(referencers, typedKey(row.targetType, row.targetId), d.id);

      if (row.targetType === "geometry") {
        appendUnique(dependencies, d.id, row.targetId);

        appendUnique(dependents, row.targetId, d.id);
      }
    }
  }

  lockArrays(byType);
  lockArrays(bySubtype);

  [referencers, dependencies, dependents].forEach(freezeIdSets);

  // Maps remain private to the registry closure.
  // No mutable index is returned.
  return {
    byId,
    byType,
    bySubtype,
    references,
    referencers,
    dependencies,
    dependents,
  };
}

function createSnapshot(input, context, revision, validate) {
  let report = null;
  let workspace;

  try {
    workspace = workspaceContext(context);
  } catch {
    return failure("INVALID_WORKSPACE_CONTEXT");
  }

  try {
    if (GEOMETRY_VALIDATION_CONTRACT_VERSION !== 1) {
      return failure("VALIDATION_VERSION_MISMATCH");
    }

    const rows = boundedCollection(input);

    // Sort valid string IDs before validation so report
    // paths match snapshot order.
    const sortable = rows.every(
      (d) => d && typeof d === "object" && validId(d.id),
    );

    const geometries = freeze(
      sortable ? [...rows].sort((a, b) => compare(a.id, b.id)) : [...rows],
    );

    report = validate(geometries, workspace);

    if (
      report?.scope !== "collection" ||
      report.contractVersion !== 1 ||
      report.structurallyValid !== true ||
      report.errorCount !== 0 ||
      report.executionAuthorized !== false ||
      report.runtimeVerified !== false ||
      report.materialized !== false ||
      report.technicalAcceptance !== "pending"
    ) {
      return failure("GEOMETRY_VALIDATION_REJECTED", report);
    }

    const snapshot = freeze({
      contractVersion: GEOMETRY_REGISTRY_CONTRACT_VERSION,
      registryRevision: revision,
      workspace,
      coordinates: COORDINATES,
      geometries,
      ...GATES,
    });

    const snapshotBytes = new TextEncoder().encode(
      canonicalSerialize(snapshot, LIMITS.snapshotBytes),
    ).length;

    if (
      !validateResourceBudget({
        geometries: geometries.length,
        references: report.stats.references,
        dependencies: report.stats.dependencies,
        dependencyEdges: report.stats.dependencyEdges,
        dependencyDepth: report.stats.dependencyDepth,
        snapshotBytes,
      }).valid
    ) {
      return failure("REGISTRY_RESOURCE_LIMIT", report);
    }

    return success(
      makeRegistry(snapshot, report, snapshotBytes, validate),
      true,
    );
  } catch {
    // Never expose untrusted/native exception messages.
    return failure("INVALID_OR_OVERSIZED_REGISTRY_INPUT", report);
  }
}

function makeRegistry(snapshot, report, snapshotBytes, validate) {
  const indexes = buildIndexes(snapshot.geometries);

  const stats = freeze({
    geometries: snapshot.geometries.length,
    types: indexes.byType.size,
    subtypes: indexes.bySubtype.size,
    references: report.stats.references,
    dependencyEdges: report.stats.dependencyEdges,
    dependencyDepth: report.stats.dependencyDepth,
    snapshotBytes,
  });

  const registry = freeze({
    snapshot,
    validationReport: report,
    stats,

    getDescriptor,
    getByType,
    getBySubtype,
    getReferencerIds,

    getReferences: (id) => idsFrom(indexes.references, id),

    getDependencyIds: (id) => idsFrom(indexes.dependencies, id),

    getDependentIds: (id) => idsFrom(indexes.dependents, id),

    proposeSnapshot,
    proposeRegistration,

    ...GATES,
  });

  function getDescriptor(id, expectedRevision) {
    if (!validId(id)) {
      return null;
    }

    const d = indexes.byId.get(id);

    if (
      !d ||
      (expectedRevision !== undefined &&
        (!validRevision(expectedRevision) || d.revision !== expectedRevision))
    ) {
      return null;
    }

    return d;
  }

  function getByType(type) {
    return validId(type) ? (indexes.byType.get(type) ?? EMPTY) : EMPTY;
  }

  function getBySubtype(type, subtype) {
    if (!validId(type) || (subtype !== null && !validId(subtype))) {
      return EMPTY;
    }

    return indexes.bySubtype.get(typedKey(type, subtype)) ?? EMPTY;
  }

  function getReferencerIds(type, id) {
    if (!validId(type) || !validId(id)) {
      return EMPTY;
    }

    return indexes.referencers.get(typedKey(type, id)) ?? EMPTY;
  }

  function idsFrom(index, id) {
    return validId(id) ? (index.get(id) ?? EMPTY) : EMPTY;
  }

  function proposeSnapshot(input, expectedRegistryRevision) {
    // A proposal is local to this captured immutable registry.
    if (
      !validRevision(expectedRegistryRevision) ||
      expectedRegistryRevision !== snapshot.registryRevision
    ) {
      return failure("STALE_REGISTRY_REVISION");
    }

    // Compare the candidate to the exact captured baseline.
    // No workspace update.
    const candidate = createSnapshot(
      input,
      snapshot.workspace,
      snapshot.registryRevision,
      validate,
    );

    if (!candidate.acceptedForInspection) {
      return candidate;
    }

    const next = candidate.registry;

    let changed =
      next.snapshot.geometries.length !== snapshot.geometries.length;

    for (const old of snapshot.geometries) {
      const d = next.getDescriptor(old.id);

      // Deletion/reuse is deferred pending lifecycle
      // and tombstone contracts.
      if (!d) {
        return failure("REMOVAL_NOT_SUPPORTED", candidate.report);
      }

      if (canonicalSerialize(d) === canonicalSerialize(old)) {
        continue;
      }

      changed = true;

      try {
        if (d.revision !== nextRevision(old.revision, old.revision)) {
          return failure(
            "STALE_OR_NON_SEQUENTIAL_DESCRIPTOR",
            candidate.report,
          );
        }
      } catch {
        return failure("DESCRIPTOR_REVISION_OVERFLOW", candidate.report);
      }
    }

    if (!changed) {
      return success(registry, false);
    }

    let revision;

    try {
      revision = nextRevision(
        snapshot.registryRevision,
        expectedRegistryRevision,
      );
    } catch {
      return failure("REGISTRY_REVISION_OVERFLOW", candidate.report);
    }

    // Reuse already validated immutable data.
    // Re-check the larger revision header.
    const updated = freeze({
      ...next.snapshot,
      registryRevision: revision,
    });

    try {
      const bytes = new TextEncoder().encode(
        canonicalSerialize(updated, LIMITS.snapshotBytes),
      ).length;

      if (
        !validateResourceBudget({
          snapshotBytes: bytes,
        }).valid
      ) {
        return failure("REGISTRY_RESOURCE_LIMIT", candidate.report);
      }

      return success(
        makeRegistry(updated, candidate.report, bytes, validate),
        true,
      );
    } catch {
      return failure("REGISTRY_SNAPSHOT_LIMIT", candidate.report);
    }
  }

  function proposeRegistration(input, expectedRegistryRevision) {
    if (
      !validRevision(expectedRegistryRevision) ||
      expectedRegistryRevision !== snapshot.registryRevision
    ) {
      return failure("STALE_REGISTRY_REVISION");
    }

    try {
      const descriptor = immutableCopy(input, LIMITS.descriptorBytes);

      if (descriptor && indexes.byId.has(descriptor.id)) {
        return failure("DUPLICATE_IDENTIFIER");
      }

      if (snapshot.geometries.length >= LIMITS.geometries) {
        return failure("REGISTRY_RESOURCE_LIMIT");
      }

      return proposeSnapshot(
        [...snapshot.geometries, descriptor],
        expectedRegistryRevision,
      );
    } catch {
      return failure("INVALID_OR_OVERSIZED_DESCRIPTOR");
    }
  }

  return registry;
}

export function createGeometryRegistry(geometries, workspace) {
  // Standalone validation always retains the upstream pending blocker.
  return createSnapshot(geometries, workspace, 0, validateGeometryCollection);
}

export function geometryRegistryDiagnostics(modules = {}) {
  const validation = geometryValidationDiagnostics(modules);

  return freeze({
    contractVersion: GEOMETRY_REGISTRY_CONTRACT_VERSION,

    validationVersion: GEOMETRY_VALIDATION_CONTRACT_VERSION,

    compatibleShape:
      GEOMETRY_VALIDATION_CONTRACT_VERSION === 1 && validation.compatibleShape,

    validation,

    ...GATES,
  });
}

export function bindGeometryRegistryContracts(modules) {
  // Invoke only after reviewing all actual upstream imports
  // for side effects.
  const validation = bindGeometryValidationContracts(modules);

  return freeze({
    createGeometryRegistry: (geometries, workspace) =>
      createSnapshot(
        geometries,
        workspace,
        0,
        validation.validateGeometryCollection,
      ),

    ...GATES,
  });
}

function registrySelfCheckContext() {
  const results = [];

  const workspace = {
    workspaceId: "workspace",
    workspaceRevision: 2,
  };

  const pt = (x) => ({
    x,
    y: 0,
    z: 0,
  });

  const ref = (id, revision = 0, type = "geometry") => ({
    id,
    revision,
    type,
    contractVersion: 1,
    resolved: false,
  });

  const make = (id, revision = 0, dependencies = []) => ({
    id,
    revision,
    type: "point",
    subtype: null,

    parameters: {
      position: pt(0),
    },

    dependencies,
    coordinates: COORDINATES,
    owner: workspace,
    contractVersion: 1,
    materialized: false,
  });

  const compound = (id, members, dependencies = []) => ({
    ...make(id, 0, dependencies),
    type: "compound",

    parameters: {
      memberReferences: members,
    },
  });

  const create = (rows) => createGeometryRegistry(rows, workspace);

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

  const rejected = (r, code) =>
    r.acceptedForInspection === false && r.code === code;

  const base = () => create([make("b", 0, [ref("a")]), make("a")]).registry;

  return {
    results,
    workspace,
    pt,
    ref,
    make,
    compound,
    create,
    check,
    rejected,
    base,
  };
}

function runRegistryProposalSelfChecks(context) {
  const { check, base, make, create, pt, ref, rejected } = context;

  check("stale proposal revision", () =>
    rejected(
      base().proposeRegistration(make("c"), 1),
      "STALE_REGISTRY_REVISION",
    ),
  );

  check("registration is detached", () => {
    const old = base();

    const r = old.proposeRegistration(make("c"), 0);

    return (
      r.changed &&
      r.registry.snapshot.registryRevision === 1 &&
      r.registry.getDescriptor("c").id === "c" &&
      old.getDescriptor("c") === null &&
      old.snapshot.registryRevision === 0
    );
  });

  check("new baseline rejects stale revision", () => {
    const updated = base().proposeRegistration(make("c"), 0).registry;

    return rejected(
      updated.proposeRegistration(make("d"), 0),
      "STALE_REGISTRY_REVISION",
    );
  });

  check("no-op retains identity", () => {
    const old = base();

    const r = old.proposeSnapshot([...old.snapshot.geometries].reverse(), 0);

    return r.acceptedForInspection && !r.changed && r.registry === old;
  });

  check("stale descriptor content", () => {
    const old = base();

    const edited = {
      ...make("a"),

      parameters: {
        position: pt(9),
      },
    };

    return rejected(
      old.proposeSnapshot([edited, make("b", 0, [ref("a")])], 0),
      "STALE_OR_NON_SEQUENTIAL_DESCRIPTOR",
    );
  });

  check("atomic revision update", () => {
    const old = base();

    const r = old.proposeSnapshot(
      [make("a", 1), make("b", 1, [ref("a", 1)])],
      0,
    );

    return (
      r.acceptedForInspection &&
      r.registry.getDescriptor("a", 1) !== null &&
      r.registry.getDescriptor("b").revision === 1 &&
      old.getDescriptor("a").revision === 0
    );
  });

  check("revision jump rejected", () =>
    rejected(
      create([make("a")]).registry.proposeSnapshot([make("a", 2)], 0),
      "STALE_OR_NON_SEQUENTIAL_DESCRIPTOR",
    ),
  );

  check("removal deferred", () =>
    rejected(
      create([make("a")]).registry.proposeSnapshot([], 0),
      "REMOVAL_NOT_SUPPORTED",
    ),
  );
}

export function runGeometryRegistrySelfChecks() {
  const {
    results,
    workspace,
    pt,
    ref,
    make,
    compound,
    create,
    check,
    rejected,
    base,
  } = registrySelfCheckContext();

  check("empty registry", () => create([]).registry.stats.geometries === 0);

  check(
    "deterministic ID ordering",
    () =>
      base()
        .snapshot.geometries.map((d) => d.id)
        .join(",") === "a,b",
  );

  check(
    "deterministic snapshots",
    () =>
      canonicalSerialize(base().snapshot) ===
      canonicalSerialize(
        create([make("a"), make("b", 0, [ref("a")])]).registry.snapshot,
      ),
  );

  check("descriptor lookup", () => base().getDescriptor("b", 0).id === "b");

  check("stale lookup", () => base().getDescriptor("b", 1) === null);

  check("missing lookup", () => base().getDescriptor("missing") === null);

  check(
    "type and subtype index",
    () =>
      base().getByType("point").length === 2 &&
      base().getBySubtype("point", null).length === 2,
  );

  check(
    "unknown selectors",
    () =>
      base().getBySubtype("curve", "line").length === 0 &&
      base().getReferences("missing").length === 0,
  );

  check(
    "dependency index",
    () =>
      base().getDependencyIds("b")[0] === "a" &&
      base().getDependentIds("a")[0] === "b",
  );

  check(
    "reference index",
    () =>
      base().getReferences("b")[0].targetRevision === 0 &&
      base().getReferencerIds("geometry", "a")[0] === "b",
  );

  check("compound references", () => {
    const r = create([
      compound("c", [ref("a")], [ref("a")]),
      make("a"),
    ]).registry;

    return (
      r.getReferences("c").length === 2 &&
      r.getDependencyIds("c").length === 1 &&
      r.getReferencerIds("geometry", "a").length === 1
    );
  });

  check("external references pending", () => {
    const r = create([make("a", 0, [ref("ext", 0, "feature")])]);

    return (
      r.acceptedForInspection &&
      r.registry.getReferencerIds("feature", "ext")[0] === "a" &&
      !r.report.valid &&
      r.report.issues.some((i) => i.code === "EXTERNAL_REFERENCE_UNVERIFIED")
    );
  });

  check("feature origin projection", () => {
    const d = {
      ...make("a"),
      type: "solid",
      subtype: "feature",

      parameters: {
        featureId: "f",
        featureRevision: 4,
      },
    };

    return create([d]).registry.getReferences("a")[0].role === "feature-origin";
  });

  check("deep immutable detachment", () => {
    const source = make("a");
    const r = create([source]).registry;

    source.parameters.position.x = 7;

    return (
      r.getDescriptor("a").parameters.position.x === 0 &&
      Object.isFrozen(r.snapshot) &&
      Object.isFrozen(r.snapshot.geometries) &&
      Object.isFrozen(r.getDescriptor("a").parameters.position) &&
      Object.isFrozen(r.getByType("point")) &&
      Object.isFrozen(r.getReferences("a"))
    );
  });

  check("duplicate IDs", () =>
    rejected(create([make("a"), make("a")]), "GEOMETRY_VALIDATION_REJECTED"),
  );

  check("duplicate registration", () =>
    rejected(base().proposeRegistration(make("a"), 0), "DUPLICATE_IDENTIFIER"),
  );

  check("missing target", () =>
    rejected(
      create([make("a", 0, [ref("missing")])]),
      "GEOMETRY_VALIDATION_REJECTED",
    ),
  );

  check("cycle rejection", () =>
    rejected(
      create([make("a", 0, [ref("b")]), make("b", 0, [ref("a")])]),
      "GEOMETRY_VALIDATION_REJECTED",
    ),
  );

  check("stale reference rejection", () =>
    rejected(
      create([make("a", 1), make("b", 0, [ref("a")])]),
      "GEOMETRY_VALIDATION_REJECTED",
    ),
  );

  check("workspace required", () =>
    rejected(
      createGeometryRegistry([], undefined),
      "INVALID_WORKSPACE_CONTEXT",
    ),
  );

  check("workspace revision required", () =>
    rejected(
      create([
        {
          ...make("a"),
          owner: {
            ...workspace,
            workspaceRevision: 1,
          },
        },
      ]),
      "GEOMETRY_VALIDATION_REJECTED",
    ),
  );

  check("materialization rejected", () =>
    rejected(
      create([
        {
          ...make("a"),
          materialized: true,
        },
      ]),
      "GEOMETRY_VALIDATION_REJECTED",
    ),
  );

  runRegistryProposalSelfChecks({
    check,
    base,
    make,
    create,
    pt,
    ref,
    rejected,
  });

  check("collection bound", () =>
    rejected(
      create(
        Array.from({ length: LIMITS.geometries + 1 }, (_, i) =>
          make(String(i)),
        ),
      ),
      "INVALID_OR_OVERSIZED_REGISTRY_INPUT",
    ),
  );

  check("nonserializable rejected", () => {
    const d = make("a");

    d.metadata = {
      self: d,
    };

    return rejected(create([d]), "INVALID_OR_OVERSIZED_REGISTRY_INPUT");
  });

  check(
    "prototype-like ID",
    () =>
      create([make("__proto__")]).registry.getDescriptor("__proto__").id ===
      "__proto__",
  );

  check("acceptance stays pending", () => {
    const r = create([make("a")]);

    return (
      r.acceptedForInspection &&
      r.report.structurallyValid &&
      !r.report.valid &&
      !r.executionAuthorized &&
      !r.workspaceMutationAuthorized &&
      !r.registry.integrationVerified &&
      r.technicalAcceptance === "pending"
    );
  });

  check("missing upstream binding", () => {
    try {
      bindGeometryRegistryContracts({});
    } catch (e) {
      return e.message === "CONTRACT_MISMATCH";
    }

    return false;
  });

  return freeze({
    passed: results.every((r) => r.passed),
    results: freeze(results),
    ...GATES,
  });
}

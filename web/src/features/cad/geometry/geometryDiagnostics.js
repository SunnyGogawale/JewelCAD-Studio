// JewelCAD 6.2.14 — explicit, detached structural diagnostics only.
// No dynamic imports, startup checks, native evaluation or acceptance promotion.
import * as utils from "./geometryUtils.js";
import * as validation from "./geometryValidation.js";
import * as registry from "./geometryRegistry.js";
import * as types from "../topology/topologyTypes.js";
import * as topologyUtils from "../topology/topologyUtils.js";
import * as topologyValidation from "../topology/topologyValidation.js";
import * as topologyRegistry from "../topology/topologyRegistry.js";
import * as references from "./geometryReferences.js";
import * as bounds from "./geometryBounds.js";
import * as metrics from "./geometryMetrics.js";

const freeze = Object.freeze;
export const GEOMETRY_DIAGNOSTICS_CONTRACT_VERSION = 1;
const base = freeze({
  technicalAcceptance: "pending",
  runtimeVerified: false,
  executionAuthorized: false,
  materialized: false,
});
const registryGates = freeze({
  ...base,
  integrationVerified: false,
  workspaceMutationAuthorized: false,
});
const typeGates = freeze({
  ...registryGates,
  topologyGenerated: false,
  topologyContractVerified: false,
  geometryValidityVerified: false,
  manufacturingVerified: false,
});
const utilityGates = freeze({
  ...typeGates,
  nativeOrientationVerified: false,
  continuityVerified: false,
  manifoldnessVerified: false,
});
const validationGates = freeze({
  ...utilityGates,
  topologyValidationVerified: false,
  shellClosureVerified: false,
});
const topologyRegistryGates = freeze({
  ...validationGates,
  topologyRegistryVerified: false,
});
const referenceGates = freeze({
  ...topologyRegistryGates,
  referenceResolutionVerified: false,
  dependencyCompatibilityVerified: false,
});
const boundsGates = freeze({
  ...referenceGates,
  geometryBoundsVerified: false,
});
const metricGates = freeze({
  ...boundsGates,
  geometryMetricsVerified: false,
  materialVolumeVerified: false,
});
export const GEOMETRY_DIAGNOSTICS_GATES = freeze({
  ...metricGates,
  diagnosticsVerified: false,
});
export const GEOMETRY_DIAGNOSTICS_RESTRICTIONS = freeze({
  openCascadeInitialization: false,
  wasmExecution: false,
  geometryWorkerExecution: false,
  nativeAllocation: false,
  cadExecution: false,
  geometryGeneration: false,
  topologyGeneration: false,
  workspaceMutation: false,
  commandRegistration: false,
  transactionExecution: false,
  undoRedoExecution: false,
  snappingExecution: false,
  constraintSolving: false,
  manufacturingValidation: false,
  nativeMeasurements: false,
  materialVolumeCalculation: false,
  geometryExport: false,
  projectPersistence: false,
  backendIntegration: false,
});
export const GEOMETRY_DIAGNOSTICS_LIMITS = freeze({
  maxModules: 10,
  maxChecksPerModule: 100,
  maxChecks: 1000,
  maxCheckNameLength: 128,
  maxReportBytes: 262144,
  maxIssues: 64,
});
const P = GEOMETRY_DIAGNOSTICS_LIMITS,
  GATES = GEOMETRY_DIAGNOSTICS_GATES;
const coordinates = freeze({
  handedness: "right",
  upAxis: "Y",
  lengthUnit: "mm",
  angleUnit: "rad",
});
const expectedLimits = freeze({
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
const topologyLimits = freeze({
  maxDescriptors: expectedLimits.geometries,
  maxRelationshipsPerDescriptor: expectedLimits.dependencies,
  maxTopologyReferences: expectedLimits.topologyReferences,
  maxGeometryReferences: expectedLimits.references,
  maxDependencyEdges: expectedLimits.dependencyEdges,
  maxDependencyDepth: expectedLimits.dependencyDepth,
  maxSnapshotBytes: expectedLimits.snapshotBytes,
  maxIssues: 250,
});
const topologyUtilityLimits = freeze({
  ...topologyLimits,
  maxExpandedEdgeUses: 5000,
});
const topologyValidationLimits = freeze({
  ...topologyUtilityLimits,
  maxIncidenceVisits: 20000,
  maxReportBytes: 1048576,
});
const topologyRegistryLimits = freeze({
  ...topologyValidationLimits,
  maxGeometryDescriptors: 1000,
});

// Fixed, reviewed namespaces only. Utility v1 has no exported version/gate object.
const modules = freeze(
  [
    [
      "geometryUtils.js",
      utils,
      null,
      null,
      base,
      "runGeometryUtilsSelfChecks",
      26,
      "canonicalSerialize immutableCopy boundedCollection coordinate distance cross nextRevision validateResourceBudget geometryUtilsDiagnostics",
      "GEOMETRY_UTILS_COORDINATES GEOMETRY_UTILS_LIMITS",
    ],
    [
      "geometryValidation.js",
      validation,
      "GEOMETRY_VALIDATION",
      base,
      base,
      "runGeometryValidationSelfChecks",
      42,
      "validateGeometryParameters validateGeometryDescriptor validateGeometryCollection validateGeometryReference validateGeometryRevisionToken geometryValidationDiagnostics",
      "GEOMETRY_VALIDATION_POLICY",
    ],
    [
      "geometryRegistry.js",
      registry,
      "GEOMETRY_REGISTRY",
      registryGates,
      registryGates,
      "runGeometryRegistrySelfChecks",
      35,
      "createGeometryRegistry geometryRegistryDiagnostics",
      "",
    ],
    [
      "topologyTypes.js",
      types,
      "TOPOLOGY_TYPES",
      typeGates,
      typeGates,
      "runTopologyTypesSelfChecks",
      44,
      "createTopologyDescriptor createTopologyVertex createTopologyEdge createTopologyWire createTopologyFace createTopologyShell createTopologySolid createTopologyCompound createTopologyReference createTopologyGeometryReference validateTopologyDescriptor validateTopologyCollection validateTopologyReference validateTopologyRevision topologyTypesDiagnostics",
      "TOPOLOGY_TYPE TOPOLOGY_ORIENTATION TOPOLOGY_RELATIONSHIP_RULES TOPOLOGY_GEOMETRY_RULES TOPOLOGY_TYPES_LIMITS",
    ],
    [
      "topologyUtils.js",
      topologyUtils,
      "TOPOLOGY_UTILS",
      utilityGates,
      utilityGates,
      "runTopologyUtilsSelfChecks",
      48,
      "inspectTopologyGraph inspectTopologyWire inspectTopologyShellEdgeIncidence compareTopologyReferences inspectTopologyRevision topologyUtilsDiagnostics",
      "TOPOLOGY_UTILS_LIMITS",
    ],
    [
      "topologyValidation.js",
      topologyValidation,
      "TOPOLOGY_VALIDATION",
      validationGates,
      validationGates,
      "runTopologyValidationSelfChecks",
      39,
      "validateTopologySnapshot validateTopologyRevisionCompatibility serializeTopologyValidation topologyValidationDiagnostics",
      "TOPOLOGY_VALIDATION_LIMITS TOPOLOGY_VALIDATION_CODES",
    ],
    [
      "topologyRegistry.js",
      topologyRegistry,
      "TOPOLOGY_REGISTRY",
      topologyRegistryGates,
      topologyRegistryGates,
      "runTopologyRegistrySelfChecks",
      45,
      "createTopologyRegistry topologyRegistryDiagnostics",
      "TOPOLOGY_REGISTRY_LIMITS TOPOLOGY_REGISTRY_CODES",
    ],
    [
      "geometryReferences.js",
      references,
      "GEOMETRY_REFERENCES",
      referenceGates,
      referenceGates,
      "runGeometryReferencesSelfChecks",
      45,
      "createGeometryReference createReferenceDescriptor createGeometryReferenceResolver compareGeometryReferences geometryReferencesDiagnostics",
      "GEOMETRY_REFERENCE_TYPE GEOMETRY_REFERENCES_LIMITS GEOMETRY_REFERENCE_CODES",
    ],
    [
      "geometryBounds.js",
      bounds,
      "GEOMETRY_BOUNDS",
      boundsGates,
      boundsGates,
      "runGeometryBoundsSelfChecks",
      51,
      "createGeometryBounds inspectGeometryBounds createGeometryBoundsInspector inspectGeometryDescriptorBounds geometryBoundsDiagnostics",
      "GEOMETRY_BOUNDS_LIMITS GEOMETRY_BOUNDS_EVIDENCE GEOMETRY_BOUNDS_CODES",
    ],
    [
      "geometryMetrics.js",
      metrics,
      "GEOMETRY_METRICS",
      metricGates,
      metricGates,
      "runGeometryMetricsSelfChecks",
      55,
      "inspectGeometryCoordinateDistance inspectPolylineMetrics inspectBoundingBoxMetrics createGeometryMetricsInspector inspectGeometryDescriptorMetrics geometryMetricsDiagnostics",
      "GEOMETRY_METRICS_LIMITS GEOMETRY_METRICS_EVIDENCE GEOMETRY_METRICS_CODES GEOMETRY_MEASUREMENT_CONTRACTS",
    ],
  ].map(freeze),
);
const same = (a, b) => {
  try {
    return utils.canonicalSerialize(a) === utils.canonicalSerialize(b);
  } catch {
    return false;
  }
};
const gatesMatch = (actual, expected) =>
  actual !== null &&
  actual !== undefined &&
  Object.entries(expected).every(([k, v]) => actual[k] === v);
const gateContract = (actual, expected) =>
  gatesMatch(actual, expected) && same(actual, expected);
const words = (text) => (text ? text.split(" ") : []);
function inspectModule([
  file,
  ns,
  prefix,
  gates,
  ,
  runner,
  ,
  functions,
  objects,
]) {
  const missing = [runner, ...words(functions)].filter(
    (k) => typeof ns[k] !== "function",
  );
  missing.push(
    ...words(objects).filter(
      (k) => !ns[k] || typeof ns[k] !== "object" || !Object.isFrozen(ns[k]),
    ),
  );
  const version = prefix ? ns[`${prefix}_CONTRACT_VERSION`] : null;
  const versionCompatible = prefix ? version === 1 : null;
  const gateCompatible = prefix
    ? gateContract(ns[`${prefix}_GATES`], gates)
    : null;
  return {
    file,
    missingOrInvalidExports: missing,
    version: Number.isSafeInteger(version) ? version : null,
    versionCompatible,
    gateCompatible,
    compatibleLocalShape:
      !missing.length &&
      versionCompatible !== false &&
      gateCompatible !== false,
  };
}
function checks() {
  const results = [];
  function check(name, fn) {
    try {
      results.push({ name, passed: fn() === true });
    } catch {
      results.push({ name, passed: false });
    }
  }
  return { results, check };
}
function contractChecks() {
  const { results, check } = checks(),
    r = expectedLimits;
  check("utility resource budgets", () => same(utils.GEOMETRY_UTILS_LIMITS, r));
  check(
    "utility budget boundary",
    () =>
      utils.validateResourceBudget({ pointsPerCurve: r.pointsPerCurve })
        .valid &&
      !utils.validateResourceBudget({ pointsPerCurve: r.pointsPerCurve + 1 })
        .valid,
  );
  check("numeric validation budget", () =>
    same(validation.GEOMETRY_VALIDATION_POLICY, {
      minLength: 0.001,
      maxLength: 100000,
      minRadius: 0.001,
      maxRadius: 50000,
      minAngle: 1e-6,
      tolerance: 1e-6,
      maxDegree: 10,
      maxIssues: 250,
      maxPairChecks: 1000000,
    }),
  );
  check("topology types budgets", () =>
    same(types.TOPOLOGY_TYPES_LIMITS, topologyLimits),
  );
  check("topology utility budgets", () =>
    same(topologyUtils.TOPOLOGY_UTILS_LIMITS, topologyUtilityLimits),
  );
  check("topology validation budgets", () =>
    same(
      topologyValidation.TOPOLOGY_VALIDATION_LIMITS,
      topologyValidationLimits,
    ),
  );
  check("topology registry budgets", () =>
    same(topologyRegistry.TOPOLOGY_REGISTRY_LIMITS, topologyRegistryLimits),
  );
  check("reference budgets", () =>
    same(references.GEOMETRY_REFERENCES_LIMITS, {
      maxGeometryDescriptors: 1000,
      maxTopologyDescriptors: 1000,
      maxReferenceUses: 7000,
      maxBatchReferences: 1000,
      maxDependencyEdges: 20000,
      maxDependencyDepth: 64,
      maxSnapshotBytes: 1048576,
      maxIndexBytes: 1048576,
      maxReportBytes: 1048576,
      maxIssues: 250,
    }),
  );
  check("bounds budgets", () =>
    same(bounds.GEOMETRY_BOUNDS_LIMITS, {
      maxPoints: 1000,
      maxBoxes: 1000,
      maxDescriptors: 1000,
      maxMemberVisits: 1000,
      maxDependencyDepth: 64,
      maxBoxBytes: 4096,
    }),
  );
  check("metrics budgets", () =>
    same(metrics.GEOMETRY_METRICS_LIMITS, {
      maxPoints: 1000,
      maxSegments: 1000,
      maxMeasurements: 8,
      maxInputBytes: 1048576,
      maxMeasurementBytes: 2048,
    }),
  );
  check("bounds evidence catalog", () =>
    same(bounds.GEOMETRY_BOUNDS_EVIDENCE, {
      COORDINATES: "DECLARED_COORDINATES",
      PARAMETERS: "ANALYTIC_PARAMETER_ENVELOPE",
      CONTROL_POINTS: "CONTROL_POINTS_ONLY",
      MEMBERS: "DECLARED_MEMBER_ENVELOPES",
      NONE: "UNAVAILABLE",
    }),
  );
  check("metrics evidence and units", () => {
    const evidence = {
      COORDINATES: "DECLARED_COORDINATES",
      PARAMETERS: "DECLARED_PARAMETERS",
      ANALYTIC: "IDEAL_ANALYTIC_FORMULA",
      CONTROL_POLYGON: "CONTROL_POLYGON_ONLY",
      BOX: "AABB_DESCRIPTOR_ONLY",
    };
    const expected = Object.fromEntries(
      [
        [
          "coordinateDistance lineLength polylineLength",
          "mm",
          evidence.COORDINATES,
        ],
        ["controlPolygonLength", "mm", evidence.CONTROL_POLYGON],
        ["circleCircumference arcLength", "mm", evidence.ANALYTIC],
        [
          "radius radiusX radiusY majorRadius minorRadius bottomRadius topRadius width height depth",
          "mm",
          evidence.PARAMETERS,
        ],
        ["semiAngle startAngle sweepAngle", "rad", evidence.PARAMETERS],
        ["boxSizeX boxSizeY boxSizeZ boxDiagonal", "mm", evidence.BOX],
        ["boxSurfaceArea", "mm^2", evidence.BOX],
        ["boxVolume", "mm^3", evidence.BOX],
      ].flatMap(([names, unit, source]) =>
        words(names).map((kind) => [kind, { unit, evidence: source }]),
      ),
    );
    return (
      same(metrics.GEOMETRY_METRICS_EVIDENCE, evidence) &&
      same(metrics.GEOMETRY_MEASUREMENT_CONTRACTS, expected)
    );
  });
  check(
    "diagnostic limits",
    () =>
      modules.length === P.maxModules &&
      modules.every((m) => m[6] <= P.maxChecksPerModule) &&
      modules.reduce((n, m) => n + m[6], 0) <= P.maxChecks &&
      P.maxReportBytes <= r.descriptorBytes,
  );
  return results;
}
function fixtures() {
  const w = { workspaceId: "diagnostics", workspaceRevision: 1 };
  const v = (x, y = 0, z = 0) => ({ x, y, z });
  const o = v(0),
    x = v(1),
    y = v(0, 1),
    xy = v(1, 1);
  const radial = { center: o, radius: 2 },
    axis = { origin: o, axis: y, radius: 2 };
  const torus = { center: o, axis: y, majorRadius: 4, minorRadius: 1 };
  // Local schema coverage, not a native modeling or operation catalog.
  const entries = [
    ["point", null, { position: o }, "DECLARED_COORDINATES", []],
    [
      "curve",
      "line",
      { start: o, end: x },
      "DECLARED_COORDINATES",
      ["lineLength"],
    ],
    [
      "curve",
      "polyline",
      { points: [o, x, xy], closed: false },
      "DECLARED_COORDINATES",
      ["polylineLength"],
    ],
    [
      "curve",
      "circle",
      { ...radial, normal: y },
      "ANALYTIC_PARAMETER_ENVELOPE",
      ["radius", "circleCircumference"],
    ],
    [
      "curve",
      "arc",
      { ...radial, normal: y, xDirection: x, startAngle: 0, sweepAngle: 1 },
      "ANALYTIC_PARAMETER_ENVELOPE",
      ["radius", "startAngle", "sweepAngle", "arcLength"],
    ],
    [
      "curve",
      "ellipse",
      { center: o, normal: y, xDirection: x, radiusX: 3, radiusY: 2 },
      "ANALYTIC_PARAMETER_ENVELOPE",
      ["radiusX", "radiusY"],
    ],
    [
      "curve",
      "spline",
      { controlPoints: [o, x], degree: 1, closed: false },
      "CONTROL_POINTS_ONLY",
      ["controlPolygonLength"],
    ],
    ["surface", "plane", { origin: o, normal: y, xDirection: x }, null, []],
    ["surface", "cylinder", axis, null, ["radius"]],
    [
      "surface",
      "cone",
      { ...axis, semiAngle: 0.5 },
      null,
      ["radius", "semiAngle"],
    ],
    ["surface", "sphere", radial, "ANALYTIC_PARAMETER_ENVELOPE", ["radius"]],
    [
      "surface",
      "torus",
      torus,
      "ANALYTIC_PARAMETER_ENVELOPE",
      ["majorRadius", "minorRadius"],
    ],
    [
      "surface",
      "bspline",
      {
        controlPoints: [o, x, y, xy],
        uCount: 2,
        vCount: 2,
        uDegree: 1,
        vDegree: 1,
      },
      "CONTROL_POINTS_ONLY",
      [],
    ],
    [
      "solid",
      "box",
      { primitiveType: "box", origin: o, width: 1, height: 2, depth: 3 },
      null,
      ["width", "height", "depth"],
    ],
    [
      "solid",
      "cylinder",
      { primitiveType: "cylinder", ...axis, height: 3 },
      null,
      ["radius", "height"],
    ],
    [
      "solid",
      "cone",
      {
        primitiveType: "cone",
        origin: o,
        axis: y,
        bottomRadius: 2,
        topRadius: 0,
        height: 3,
      },
      null,
      ["bottomRadius", "topRadius", "height"],
    ],
    [
      "solid",
      "sphere",
      { primitiveType: "sphere", ...radial },
      "ANALYTIC_PARAMETER_ENVELOPE",
      ["radius"],
    ],
    [
      "solid",
      "torus",
      { primitiveType: "torus", ...torus },
      "ANALYTIC_PARAMETER_ENVELOPE",
      ["majorRadius", "minorRadius"],
    ],
    [
      "solid",
      "feature",
      { featureId: "planned-feature", featureRevision: 0 },
      null,
      [],
    ],
    [
      "compound",
      null,
      { memberReferences: [references.createGeometryReference("point", 0)] },
      "DECLARED_MEMBER_ENVELOPES",
      [],
    ],
  ];
  const rows = entries.map(([type, subtype, parameters]) => ({
    id: subtype ? `${type}-${subtype}` : type,
    type,
    subtype,
    parameters,
    revision: 0,
    owner: w,
    coordinates,
    dependencies: [],
    contractVersion: 1,
    materialized: false,
  }));
  const relationship = (role, id) => ({
    role,
    reference: types.createTopologyReference(id, 0),
    orientation: "forward",
  });
  const geo = (role, id) => ({
    role,
    reference: types.createTopologyGeometryReference(id, 0),
  });
  const top = (type, geometryReferences, relationships) =>
    types.createTopologyDescriptor({
      id: `top-${type}`,
      type,
      revision: 0,
      owner: w,
      orientation: "forward",
      geometryReferences,
      relationships,
    });
  const topologies = [
    top("vertex", [geo("point", "point")], []),
    top(
      "edge",
      [geo("curve", "curve-line")],
      [
        relationship("startVertex", "top-vertex"),
        relationship("endVertex", "top-vertex"),
      ],
    ),
    top("wire", [], [relationship("edge", "top-edge")]),
    top(
      "face",
      [geo("surface", "surface-plane")],
      [relationship("outerWire", "top-wire")],
    ),
    top("shell", [], [relationship("face", "top-face")]),
    top("solid", [], [relationship("outerShell", "top-shell")]),
    top("compound", [], [relationship("member", "top-solid")]),
  ];
  return { w, entries, rows, topologies };
}
function validMetricMeasurement(item) {
  const schema = metrics.GEOMETRY_MEASUREMENT_CONTRACTS[item.kind];
  return (
    schema &&
    item.unit === schema.unit &&
    item.evidence === schema.evidence &&
    Number.isFinite(item.value) &&
    item.materialized === false &&
    item.executionAuthorized === false &&
    item.geometryMetricsVerified === false
  );
}
function boundsCoveragePassed(result, expectedEvidence) {
  if (!result?.acceptedForInspection || !gatesMatch(result, boundsGates))
    return false;
  if (result.available !== (expectedEvidence !== null) || result.coversGeometry)
    return false;
  return expectedEvidence === null
    ? result.bounds === null
    : result.evidence === expectedEvidence;
}
function metricsCoveragePassed(result, expectedKinds) {
  return Boolean(
    result?.acceptedForInspection &&
    gatesMatch(result, metricGates) &&
    result.available === (expectedKinds.length > 0) &&
    !result.actualGeometryMeasured &&
    same(
      result.measurements.map((item) => item.kind),
      expectedKinds,
    ) &&
    result.measurements.every(validMetricMeasurement),
  );
}
function inspectGeometryCoverageRow({ descriptor, boundsResult, metricsResult, row }) {
  const [, , , expectedBounds, expectedMetrics] = row;
  const shape = validation.validateGeometryParameters(
    descriptor.type,
    descriptor.subtype,
    descriptor.parameters,
  );
  const boundsPassed = boundsCoveragePassed(boundsResult, expectedBounds);
  const metricsPassed = metricsCoveragePassed(metricsResult, expectedMetrics);
  return {
    type: descriptor.type,
    subtype: descriptor.subtype,
    parameterShapePassed: shape.structurallyValid === true,
    boundsExpected: expectedBounds !== null,
    boundsEvidenceExpected: expectedBounds,
    boundsEvidenceActual: boundsResult?.evidence ?? null,
    boundsCode: boundsResult?.code ?? null,
    boundsPassed,
    metricsExpected: expectedMetrics,
    metricsActual: metricsResult?.measurements.map((item) => item.kind) ?? [],
    metricsCode: metricsResult?.code ?? null,
    metricsPassed,
  };
}
function inspectCoverage() {
  const { w, entries, rows, topologies } = fixtures();
  const bi = bounds.createGeometryBoundsInspector(rows, topologies, w);
  const mi = metrics.createGeometryMetricsInspector(rows, topologies, w);
  const geometry = rows.map((descriptor, i) => {
    const ref = references.createGeometryReference(descriptor.id, descriptor.revision);
    const b = bi.inspector?.inspectReference(ref, w),
      m = mi.inspector?.inspectReference(ref, w);
    return inspectGeometryCoverageRow({
      descriptor,
      boundsResult: b,
      metricsResult: m,
      row: entries[i],
    });
  });
  const topology = topologies.map((d) => ({
    type: d.type,
    structurallyValid:
      types.validateTopologyDescriptor(d, w).structurallyValid === true,
  }));
  const t = types.validateTopologyCollection(topologies, w, rows);
  const r = references.createGeometryReferenceResolver(rows, topologies, w);
  const { results, check } = checks();
  check("geometry and topology namespace matching", () => {
    if (!r.acceptedForInspection) return false;
    const g = r.resolver.resolveReference(
      references.createGeometryReference("point", 0),
      w,
    );
    const topologyMatch = r.resolver.resolveReference(
      types.createTopologyReference("top-vertex", 0),
      w,
    );
    return (
      g.matchedByReference &&
      topologyMatch.matchedByReference &&
      g.resolved === false &&
      topologyMatch.resolved === false
    );
  });
  check(
    "all declared reference namespaces",
    () =>
      same(Object.values(references.GEOMETRY_REFERENCE_TYPE), [
        "geometry",
        "topology",
        "feature",
        "object",
        "sketch",
      ]) &&
      Object.values(references.GEOMETRY_REFERENCE_TYPE).every(
        (type) =>
          validation.validateGeometryReference(
            references.createReferenceDescriptor(type, "fixture", 0),
          ).structurallyValid,
      ),
  );
  check(
    "stale geometry revision",
    () =>
      r.resolver?.resolveReference(
        references.createGeometryReference("point", 1),
        w,
      ).code === "STALE_REFERENCE_REVISION",
  );
  check(
    "stale workspace revision",
    () =>
      r.resolver?.resolveReference(
        references.createGeometryReference("point", 0),
        { ...w, workspaceRevision: 2 },
      ).code === "WORKSPACE_CONTEXT_MISMATCH",
  );
  check("topology bounds and metrics unavailable", () => {
    const ref = types.createTopologyReference("top-vertex", 0);
    return (
      bi.inspector?.inspectReference(ref, w).code ===
        "TOPOLOGY_BOUNDS_UNVERIFIED" &&
      mi.inspector?.inspectReference(ref, w).code ===
        "TOPOLOGY_METRICS_UNVERIFIED"
    );
  });
  check(
    "topology type and orientation coverage",
    () =>
      same(Object.values(types.TOPOLOGY_TYPE), [
        "vertex",
        "edge",
        "wire",
        "face",
        "shell",
        "solid",
        "compound",
      ]) &&
      same(Object.values(types.TOPOLOGY_ORIENTATION), [
        "forward",
        "reversed",
        "internal",
        "external",
      ]) &&
      topology.every((row) => row.structurallyValid),
  );
  check(
    "native topology remains unverified",
    () => t.structurallyValid && t.valid === false && gatesMatch(t, typeGates),
  );
  const passed =
    geometry.every(
      (g) => g.parameterShapePassed && g.boundsPassed && g.metricsPassed,
    ) && results.every((row) => row.passed);
  return { passed, geometry, topology, referenceChecks: results };
}

const blockers = freeze([
  "PHASE_3_FIVE_STEPS_DEFERRED",
  "PHASE_4_TECHNICAL_ACCEPTANCE_PENDING",
  "PHASE_5_7_4_WORKSPACE_INTEGRATION_BLOCKED",
  "PHASE_5_TECHNICAL_ACCEPTANCE_PENDING",
  "PHASE_6_1_AUDIT_REMEDIATION_PENDING",
  "GEOMETRY_CONFIG_SOURCE_UNVERIFIED",
  "GEOMETRY_CONSTANTS_SOURCE_UNVERIFIED",
  "GEOMETRY_TYPES_SOURCE_UNVERIFIED",
  "KERNEL_SOURCE_CONTRACTS_UNVERIFIED",
  "GEOMETRY_UTILS_VERSION_EXPORT_UNAVAILABLE",
  "PROJECT_LINT_FORMAT_BUILD_UNVERIFIED",
  "PHASE_6_2_ACCEPTANCE_PENDING",
]);
function lockedReport(report) {
  try {
    return utils.immutableCopy(report, P.maxReportBytes);
  } catch {
    return freeze({
      contractVersion: 1,
      passed: false,
      code: "DIAGNOSTIC_REPORT_LIMIT_OR_SERIALIZATION",
      blockers,
      ...GATES,
    });
  }
}
function classifyContracts(contracts) {
  const evidenceNames = [
    "bounds evidence catalog",
    "metrics evidence and units",
  ];
  const resources = contracts.filter((row) => !evidenceNames.includes(row.name));
  const evidenceChecks = contracts.filter((row) =>
    evidenceNames.includes(row.name),
  );
  return {
    resources,
    evidenceChecks,
    budgetCompatible:
      resources.length > 0 && resources.every((row) => row.passed),
    evidenceCompatible:
      evidenceChecks.length === 2 && evidenceChecks.every((row) => row.passed),
  };
}
function inspectUpstream(coordinatesCompatible, budgetCompatible, evidenceCompatible) {
  if (!coordinatesCompatible || !budgetCompatible || !evidenceCompatible)
    return { upstream: null, coverage: null };
  try {
    const diagnostics = metrics.geometryMetricsDiagnostics();
    const upstream = {
      localDependencyVersionsCompatible:
        diagnostics.localDependencyVersionsCompatible === true,
      geometryCompatibleShape: diagnostics.geometryCompatibleShape === true,
      topologyCompatibleShape: diagnostics.topologyCompatibleShape === true,
      gateCompatible: gatesMatch(diagnostics, metricGates),
      coordinatesCompatible: same(diagnostics.coordinates, coordinates),
    };
    const canInspectCoverage =
      upstream.localDependencyVersionsCompatible &&
      upstream.gateCompatible &&
      upstream.coordinatesCompatible;
    return {
      upstream,
      coverage: canInspectCoverage ? inspectCoverage() : null,
    };
  } catch {
    return { upstream: null, coverage: null };
  }
}
function diagnosticIssues({
  localExportsCompatible,
  coordinatesCompatible,
  budgetCompatible,
  evidenceCompatible,
  coverage,
}) {
  const issues = blockers.map((code) => ({ severity: "blocker", code }));
  if (!localExportsCompatible)
    issues.push({ severity: "error", code: "LOCAL_EXPORT_OR_VERSION_MISMATCH" });
  if (!coordinatesCompatible)
    issues.push({ severity: "error", code: "COORDINATE_CONTRACT_MISMATCH" });
  if (!budgetCompatible)
    issues.push({ severity: "error", code: "RESOURCE_CONTRACT_MISMATCH" });
  if (!evidenceCompatible)
    issues.push({ severity: "error", code: "MEASUREMENT_EVIDENCE_MISMATCH" });
  if (!coverage?.passed)
    issues.push({ severity: "error", code: "LOCAL_COVERAGE_FAILED_OR_BLOCKED" });
  return issues;
}
export function geometryDiagnostics() {
  const moduleReports = modules.map(inspectModule);
  const localExportsCompatible = moduleReports.every(
    (row) => row.compatibleLocalShape,
  );
  const contracts = localExportsCompatible ? contractChecks() : [];
  const { resources, evidenceChecks, budgetCompatible, evidenceCompatible } =
    classifyContracts(contracts);
  const coordinatesCompatible =
    localExportsCompatible &&
    same(utils.GEOMETRY_UTILS_COORDINATES, coordinates);
  const { upstream, coverage } = inspectUpstream(
    coordinatesCompatible,
    budgetCompatible,
    evidenceCompatible,
  );
  const passed =
    localExportsCompatible &&
    coordinatesCompatible &&
    budgetCompatible &&
    evidenceCompatible &&
    upstream?.localDependencyVersionsCompatible === true &&
    coverage?.passed === true;
  const issues = diagnosticIssues({
    localExportsCompatible,
    coordinatesCompatible,
    budgetCompatible,
    evidenceCompatible,
    coverage,
  });
  return lockedReport({
    contractVersion: GEOMETRY_DIAGNOSTICS_CONTRACT_VERSION,
    passed,
    code: passed
      ? "LOCAL_STRUCTURAL_DIAGNOSTICS_PASSED"
      : "LOCAL_DIAGNOSTICS_FAILED_OR_BLOCKED",
    moduleReports,
    coordinates,
    coordinatesCompatible,
    budgetCompatible,
    resources,
    evidenceCompatible,
    evidenceChecks,
    issues: issues.slice(0, P.maxIssues),
    issuesTruncated: issues.length > P.maxIssues,
    upstream,
    coverage,
    geometryCompatibleShape: upstream?.geometryCompatibleShape === true,
    topologyCompatibleShape: upstream?.topologyCompatibleShape === true,
    restrictions: GEOMETRY_DIAGNOSTICS_RESTRICTIONS,
    blockers,
    selfChecksExecuted: false,
    ...GATES,
  });
}
function normalizeSuite(report, expected, expectedCount) {
  if (
    !gatesMatch(report, expected) ||
    !Array.isArray(report.results) ||
    report.results.length !== expectedCount ||
    expectedCount > P.maxChecksPerModule ||
    !report.results.every(
      (r) =>
        r &&
        typeof r.name === "string" &&
        r.name.length > 0 &&
        r.name.length <= P.maxCheckNameLength &&
        typeof r.passed === "boolean",
    )
  )
    return null;
  const results = report.results.map(({ name, passed }) => ({ name, passed }));
  if (report.passed !== results.every((r) => r.passed)) return null;
  return results;
}
export function runGeometryDiagnosticsSelfChecks() {
  const diagnostics = geometryDiagnostics();
  const suites = modules.map(
    ([file, ns, , , expected, runner, expectedCount]) => {
      if (!diagnostics.passed)
        return { file, status: "not-run", expectedCount, results: [] };
      try {
        const results = normalizeSuite(ns[runner](), expected, expectedCount);
        if (results)
          return {
            file,
            status: results.every((r) => r.passed) ? "passed" : "failed",
            expectedCount,
            results,
          };
      } catch {
        /* Do not expose exception stack or arbitrary payload. */
      }
      return { file, status: "invalid-report", expectedCount, results: [] };
    },
  );
  const { results, check } = checks();
  check("local diagnostics", () => diagnostics.passed === true);
  check(
    "read-only report",
    () =>
      Object.isFrozen(diagnostics) &&
      Object.isFrozen(diagnostics.moduleReports),
  );
  check(
    "geometry schema inventory",
    () => diagnostics.coverage?.geometry.length === 20,
  );
  check(
    "topology schema inventory",
    () => diagnostics.coverage?.topology.length === 7,
  );
  check(
    "no implicit self-check execution",
    () => diagnostics.selfChecksExecuted === false,
  );
  check(
    "missing source blockers retained",
    () =>
      diagnostics.blockers.includes("GEOMETRY_TYPES_SOURCE_UNVERIFIED") &&
      diagnostics.blockers.includes("KERNEL_SOURCE_CONTRACTS_UNVERIFIED"),
  );
  check(
    "previous phase blockers retained",
    () =>
      diagnostics.blockers.includes("PHASE_3_FIVE_STEPS_DEFERRED") &&
      diagnostics.blockers.includes(
        "PHASE_5_7_4_WORKSPACE_INTEGRATION_BLOCKED",
      ),
  );
  check(
    "no invented utility version",
    () => diagnostics.moduleReports[0].version === null,
  );
  check("execution restrictions remain false", () =>
    Object.values(GEOMETRY_DIAGNOSTICS_RESTRICTIONS).every((v) => v === false),
  );
  check("acceptance remains pending", () => gatesMatch(diagnostics, GATES));
  check(
    "incompatible gate rejected",
    () =>
      !gateContract({ ...metricGates, executionAuthorized: true }, metricGates),
  );
  check(
    "extra gate rejected",
    () => !gateContract({ ...metricGates, unexpected: false }, metricGates),
  );
  check(
    "invalid self-check report rejected",
    () =>
      normalizeSuite(
        { ...base, passed: true, results: [{ name: "bad", passed: false }] },
        base,
        1,
      ) === null,
  );
  check(
    "incorrect self-check count rejected",
    () =>
      normalizeSuite({ ...base, passed: true, results: [] }, base, 1) === null,
  );
  check(
    "report serialization",
    () =>
      typeof utils.canonicalSerialize(diagnostics, P.maxReportBytes) ===
      "string",
  );
  check(
    "evidence contracts independently pinned",
    () => diagnostics.evidenceCompatible === true,
  );
  check(
    "diagnostic issue budget",
    () =>
      diagnostics.issues.length <= P.maxIssues &&
      diagnostics.issuesTruncated === false &&
      diagnostics.issues.every((i) => i.severity === "blocker"),
  );
  check(
    "upstream acceptance not promoted",
    () =>
      diagnostics.geometryCompatibleShape === false &&
      diagnostics.topologyCompatibleShape === false &&
      !diagnostics.integrationVerified,
  );
  suites.push({
    file: "geometryDiagnostics.js",
    status: results.every((r) => r.passed) ? "passed" : "failed",
    expectedCount: results.length,
    results,
  });
  const total = suites.reduce((n, s) => n + s.results.length, 0);
  const passedCount = suites.reduce(
    (n, s) => n + s.results.filter((r) => r.passed).length,
    0,
  );
  const expectedCount = suites.reduce((n, s) => n + s.expectedCount, 0);
  const passed =
    total <= P.maxChecks &&
    total === expectedCount &&
    passedCount === total &&
    suites.every((s) => s.status === "passed");
  return lockedReport({
    contractVersion: GEOMETRY_DIAGNOSTICS_CONTRACT_VERSION,
    passed,
    code: passed
      ? "STRUCTURAL_SELF_CHECKS_PASSED"
      : "SELF_CHECKS_FAILED_OR_BLOCKED",
    total,
    passedCount,
    failedCount: total - passedCount,
    expectedCount,
    unreportedCount: expectedCount - total,
    upstreamSuitesExecuted: suites
      .slice(0, -1)
      .filter((s) => s.status !== "not-run").length,
    suites,
    diagnostics,
    selfChecksExecuted: true,
    ...GATES,
  });
}

// JewelCAD 6.2.15 — contract-only acceptance reporting.
// Explicit local structural verification is not technical acceptance or execution.
import { immutableCopy, canonicalSerialize } from "./geometryUtils.js";
import {
  GEOMETRY_DIAGNOSTICS_CONTRACT_VERSION,
  GEOMETRY_DIAGNOSTICS_GATES,
  GEOMETRY_DIAGNOSTICS_LIMITS,
  GEOMETRY_DIAGNOSTICS_RESTRICTIONS,
  runGeometryDiagnosticsSelfChecks,
} from "./geometryDiagnostics.js";

const freeze = Object.freeze;
export const GEOMETRY_ACCEPTANCE_CONTRACT_VERSION = 1;
const diagnosticGates = freeze({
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
  geometryBoundsVerified: false,
  geometryMetricsVerified: false,
  materialVolumeVerified: false,
  diagnosticsVerified: false,
});
export const GEOMETRY_ACCEPTANCE_GATES = freeze({
  ...diagnosticGates,
  sourceDeliveryVerified: false,
  acceptanceVerified: false,
});
export const GEOMETRY_ACCEPTANCE_RESTRICTIONS = freeze({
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
export const GEOMETRY_ACCEPTANCE_LIMITS = freeze({
  maxEvidenceBytes: 262144,
  maxReportBytes: 65536,
  maxSuites: 11,
  maxChecks: 1000,
  maxChecksPerSuite: 100,
  maxCheckNameLength: 128,
  maxIssues: 64,
});
export const GEOMETRY_ACCEPTANCE_STATUS = freeze({
  VERIFIED_LOCAL: "verified-local",
  REPORTED_ONLY: "reported-only",
  FAILED: "failed",
  NOT_RUN: "not-run",
  BLOCKED: "blocked",
  RESTRICTED: "restricted",
});
const P = GEOMETRY_ACCEPTANCE_LIMITS,
  S = GEOMETRY_ACCEPTANCE_STATUS;
const GATES = GEOMETRY_ACCEPTANCE_GATES;
const coordinates = freeze({
  handedness: "right",
  upAxis: "Y",
  lengthUnit: "mm",
  angleUnit: "rad",
});
const expectedDiagnosticLimits = freeze({
  maxModules: 10,
  maxChecksPerModule: 100,
  maxChecks: 1000,
  maxCheckNameLength: 128,
  maxReportBytes: 262144,
  maxIssues: 64,
});

// Pin the reviewed diagnostic v1 inventory. Future changes require review.
const suites = freeze(
  [
    ["geometryUtils.js", 26],
    ["geometryValidation.js", 42],
    ["geometryRegistry.js", 35],
    ["topologyTypes.js", 44],
    ["topologyUtils.js", 48],
    ["topologyValidation.js", 39],
    ["topologyRegistry.js", 45],
    ["geometryReferences.js", 45],
    ["geometryBounds.js", 51],
    ["geometryMetrics.js", 55],
    ["geometryDiagnostics.js", 18],
  ].map(freeze),
);
const expectedTotal = suites.reduce((n, row) => n + row[1], 0);
export const GEOMETRY_ACCEPTANCE_BLOCKERS = freeze([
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
const blockers = GEOMETRY_ACCEPTANCE_BLOCKERS;
export const GEOMETRY_ACCEPTANCE_CRITERIA = freeze(
  [
    [
      "DIAGNOSTIC_CONTRACT",
      "local",
      "Reviewed diagnostic contract version, flags and report limits",
    ],
    [
      "LOCAL_SOURCE_EXPORTS",
      "local",
      "Ten upstream namespaces and required local exports",
    ],
    ["COORDINATES", "local", "Right-handed Y-up, millimeters and radians"],
    ["GEOMETRY_SCHEMA", "local", "Twenty detached geometry schema cases"],
    ["TOPOLOGY_SCHEMA", "local", "Seven detached topology types"],
    [
      "REFERENCES",
      "local",
      "Namespace, revision and detached reference checks",
    ],
    ["BOUNDS", "local", "Expected AABB evidence and unavailable cases"],
    ["METRICS", "local", "Expected measurement kinds, units and evidence"],
    [
      "RESOURCE_BUDGETS",
      "local",
      "Reviewed resource limits and evidence report budget",
    ],
    [
      "STRUCTURAL_SELF_CHECKS",
      "local",
      "All 448 expected upstream diagnostic self-checks",
    ],
    [
      "RESTRICTIONS",
      "local",
      "Restricted capability and pending gate declarations",
    ],
    [
      "ALL_SOURCE_FILES",
      "gate",
      "Complete fifteen-file Phase 6.2 inventory and upstream kernel sources",
    ],
    [
      "PREVIOUS_PHASES",
      "gate",
      "Deferred Phase 3 work and Phase 4, 5 and 6.1 blockers",
    ],
    [
      "PROJECT_VERIFICATION",
      "gate",
      "Project imports, formatting, lint and production build",
    ],
    [
      "INTEGRATION_VERIFICATION",
      "gate",
      "Full geometry, topology and kernel contract compatibility",
    ],
    [
      "RUNTIME_VERIFICATION",
      "restricted",
      "Native kernel and geometry runtime verification",
    ],
    [
      "FINAL_ACCEPTANCE",
      "gate",
      "Separate final integration audit and technical acceptance decision",
    ],
    [
      "EXECUTION_AUTHORIZATION",
      "restricted",
      "Separate explicit authorization; never granted here",
    ],
  ].map(([id, scope, description]) =>
    freeze({ id, scope, description, required: true }),
  ),
);

const same = (a, b) => {
  try {
    return (
      canonicalSerialize(a, P.maxEvidenceBytes) ===
      canonicalSerialize(b, P.maxEvidenceBytes)
    );
  } catch {
    return false;
  }
};
const gatesMatch = (value) =>
  value !== null &&
  value !== undefined &&
  Object.entries(diagnosticGates).every(
    ([key, expected]) => value[key] === expected,
  );
const exactKeys = (value, keys) =>
  value !== null &&
  typeof value === "object" &&
  !Array.isArray(value) &&
  Object.keys(value).length === keys.length &&
  keys.every((key) => Object.hasOwn(value, key));
const words = (value) => (value ? value.split(" ") : []);
function compatible() {
  return (
    GEOMETRY_DIAGNOSTICS_CONTRACT_VERSION === 1 &&
    typeof runGeometryDiagnosticsSelfChecks === "function" &&
    same(GEOMETRY_DIAGNOSTICS_GATES, diagnosticGates) &&
    same(GEOMETRY_DIAGNOSTICS_RESTRICTIONS, GEOMETRY_ACCEPTANCE_RESTRICTIONS) &&
    same(GEOMETRY_DIAGNOSTICS_LIMITS, expectedDiagnosticLimits) &&
    suites.length === P.maxSuites &&
    expectedTotal <= P.maxChecks &&
    suites.every((row) => row[1] <= P.maxChecksPerSuite)
  );
}
function lockReport(report) {
  try {
    return immutableCopy(report, P.maxReportBytes);
  } catch {
    return freeze({
      contractVersion: 1,
      code: "ACCEPTANCE_REPORT_SERIALIZATION_FAILED",
      accepted: false,
      evidenceShapeValid: false,
      localStructuralChecksVerified: false,
      criteria: freeze([]),
      blockers,
      ...GATES,
    });
  }
}

// Expected positive diagnostic evidence, not native geometry.
const boundsUnavailable = freeze({
  surface: "SURFACE_TRIM_UNVERIFIED",
  solid: "PRIMITIVE_PLACEMENT_UNVERIFIED",
});
const geometryInventory = freeze(
  [
    ["point", null, "DECLARED_COORDINATES", ""],
    ["curve", "line", "DECLARED_COORDINATES", "lineLength"],
    ["curve", "polyline", "DECLARED_COORDINATES", "polylineLength"],
    [
      "curve",
      "circle",
      "ANALYTIC_PARAMETER_ENVELOPE",
      "radius circleCircumference",
    ],
    [
      "curve",
      "arc",
      "ANALYTIC_PARAMETER_ENVELOPE",
      "radius startAngle sweepAngle arcLength",
    ],
    ["curve", "ellipse", "ANALYTIC_PARAMETER_ENVELOPE", "radiusX radiusY"],
    ["curve", "spline", "CONTROL_POINTS_ONLY", "controlPolygonLength"],
    ["surface", "plane", null, ""],
    ["surface", "cylinder", null, "radius"],
    ["surface", "cone", null, "radius semiAngle"],
    ["surface", "sphere", "ANALYTIC_PARAMETER_ENVELOPE", "radius"],
    [
      "surface",
      "torus",
      "ANALYTIC_PARAMETER_ENVELOPE",
      "majorRadius minorRadius",
    ],
    ["surface", "bspline", "CONTROL_POINTS_ONLY", ""],
    ["solid", "box", null, "width height depth"],
    ["solid", "cylinder", null, "radius height"],
    ["solid", "cone", null, "bottomRadius topRadius height"],
    ["solid", "sphere", "ANALYTIC_PARAMETER_ENVELOPE", "radius"],
    [
      "solid",
      "torus",
      "ANALYTIC_PARAMETER_ENVELOPE",
      "majorRadius minorRadius",
    ],
    ["solid", "feature", null, ""],
    ["compound", null, "DECLARED_MEMBER_ENVELOPES", ""],
  ].map(freeze),
);
const topologyInventory = freeze([
  "vertex",
  "edge",
  "wire",
  "face",
  "shell",
  "solid",
  "compound",
]);
function checkRows(rows, names) {
  return same(
    rows,
    names.map((name) => ({ name, passed: true })),
  );
}
const resourceNames = freeze([
  "utility resource budgets",
  "utility budget boundary",
  "numeric validation budget",
  "topology types budgets",
  "topology utility budgets",
  "topology validation budgets",
  "topology registry budgets",
  "reference budgets",
  "bounds budgets",
  "metrics budgets",
  "diagnostic limits",
]);
const evidenceNames = freeze([
  "bounds evidence catalog",
  "metrics evidence and units",
]);
const referenceNames = freeze([
  "geometry and topology namespace matching",
  "all declared reference namespaces",
  "stale geometry revision",
  "stale workspace revision",
  "topology bounds and metrics unavailable",
  "topology type and orientation coverage",
  "native topology remains unverified",
]);
function coverageMatches(coverage) {
  const expected = geometryInventory.map(([type, subtype, evidence, names]) => {
    const kinds = words(names);
    return {
      type,
      subtype,
      parameterShapePassed: true,
      boundsExpected: evidence !== null,
      boundsEvidenceExpected: evidence,
      boundsEvidenceActual: evidence ?? "UNAVAILABLE",
      boundsCode: expectedBoundsCode(type, subtype, evidence),
      boundsPassed: true,
      metricsExpected: kinds,
      metricsActual: kinds,
      metricsCode: expectedMetricsCode(type, subtype, kinds),
      metricsPassed: true,
    };
  });
  return {
    geometry: same(coverage?.geometry, expected),
    topology: same(
      coverage?.topology,
      topologyInventory.map((type) => ({ type, structurallyValid: true })),
    ),
    references: checkRows(coverage?.referenceChecks, referenceNames),
    envelope:
      exactKeys(coverage, [
        "passed",
        "geometry",
        "topology",
        "referenceChecks",
      ]) && coverage.passed === true,
  };
}
function expectedBoundsCode(type, subtype, evidence) {
  if (evidence) return "DETACHED_BOUNDS_AVAILABLE";
  if (subtype === "feature") return "FEATURE_BOUNDS_UNVERIFIED";
  return boundsUnavailable[type];
}
function expectedMetricsCode(type, subtype, kinds) {
  if (kinds.length) return "DETACHED_METRICS_AVAILABLE";
  if (subtype === "feature") return "FEATURE_METRICS_UNVERIFIED";
  if (type === "compound") return "COMPOUND_AGGREGATION_UNVERIFIED";
  return "NO_SUPPORTED_SCALAR_METRIC";
}
function moduleReportsMatch(rows) {
  return same(
    rows,
    suites.slice(0, -1).map(([file], i) => ({
      file,
      missingOrInvalidExports: [],
      version: i === 0 ? null : 1,
      versionCompatible: i === 0 ? null : true,
      gateCompatible: i === 0 ? null : true,
      compatibleLocalShape: true,
    })),
  );
}
function suiteMatches(row, index) {
  const [file, count] = suites[index];
  return (
    exactKeys(row, ["file", "status", "expectedCount", "results"]) &&
    row.file === file &&
    row.status === "passed" &&
    row.expectedCount === count &&
    Array.isArray(row.results) &&
    row.results.length === count &&
    row.results.every(
      (r) =>
        exactKeys(r, ["name", "passed"]) &&
        r.passed === true &&
        typeof r.name === "string" &&
        r.name.length > 0 &&
        r.name.length <= P.maxCheckNameLength &&
        r.name.trim() === r.name &&
        !hasControlCharacters(r.name),
    ) &&
    new Set(row.results.map((r) => r.name)).size === count
  );
}
function hasControlCharacters(value) {
  return value.split("").some((character) => {
    const code = character.charCodeAt(0);
    return code <= 31 || code === 127;
  });
}
function outerReportKeys() {
  const gateKeys = Object.keys(diagnosticGates);
  return [
    "contractVersion",
    "passed",
    "code",
    "total",
    "passedCount",
    "failedCount",
    "expectedCount",
    "unreportedCount",
    "upstreamSuitesExecuted",
    "suites",
    "diagnostics",
    "selfChecksExecuted",
    ...gateKeys,
  ];
}
function diagnosticReportKeys() {
  return [
    "contractVersion",
    "passed",
    "code",
    "moduleReports",
    "coordinates",
    "coordinatesCompatible",
    "budgetCompatible",
    "resources",
    "evidenceCompatible",
    "evidenceChecks",
    "issues",
    "issuesTruncated",
    "upstream",
    "coverage",
    "geometryCompatibleShape",
    "topologyCompatibleShape",
    "restrictions",
    "blockers",
    "selfChecksExecuted",
    ...Object.keys(diagnosticGates),
  ];
}
function reportEnvelopeMatches(report, diagnostic) {
  return (
    exactKeys(report, outerReportKeys()) &&
    exactKeys(diagnostic, diagnosticReportKeys()) &&
    report.contractVersion === 1 &&
    diagnostic.contractVersion === 1 &&
    report.passed === true &&
    report.selfChecksExecuted === true &&
    report.code === "STRUCTURAL_SELF_CHECKS_PASSED" &&
    diagnostic.passed === true &&
    diagnostic.selfChecksExecuted === false &&
    diagnostic.code === "LOCAL_STRUCTURAL_DIAGNOSTICS_PASSED"
  );
}
function reportBlockersMatch(diagnostic) {
  return (
    same(diagnostic?.blockers, blockers) &&
    diagnostic?.issuesTruncated === false &&
    same(
      diagnostic?.issues,
      blockers.map((code) => ({ severity: "blocker", code })),
    )
  );
}
function reportUpstreamMatches(diagnostic) {
  return (
    same(diagnostic?.upstream, {
      coordinatesCompatible: true,
      gateCompatible: true,
      geometryCompatibleShape: false,
      localDependencyVersionsCompatible: true,
      topologyCompatibleShape: false,
    }) &&
    diagnostic?.geometryCompatibleShape === false &&
    diagnostic?.topologyCompatibleShape === false
  );
}
function reportCountsMatch(report) {
  return (
    report?.total === expectedTotal &&
    report?.expectedCount === expectedTotal &&
    report?.passedCount === expectedTotal &&
    report?.failedCount === 0 &&
    report?.unreportedCount === 0 &&
    report?.upstreamSuitesExecuted === P.maxSuites - 1
  );
}
function reportSuitesMatch(report) {
  return (
    Array.isArray(report?.suites) &&
    report.suites.length === suites.length &&
    report.suites.every(suiteMatches)
  );
}
function reportDiagnosticSections(diagnostic) {
  const c = coverageMatches(diagnostic?.coverage);
  const source = moduleReportsMatch(diagnostic?.moduleReports);
  const coordinateOK =
    same(diagnostic?.coordinates, coordinates) &&
    diagnostic?.coordinatesCompatible === true;
  const resourceOK =
    diagnostic?.budgetCompatible === true &&
    checkRows(diagnostic.resources, resourceNames);
  const evidenceOK =
    diagnostic?.evidenceCompatible === true &&
    checkRows(diagnostic.evidenceChecks, evidenceNames);
  const restrictionsOK =
    gatesMatch(diagnostic) &&
    same(diagnostic?.restrictions, GEOMETRY_ACCEPTANCE_RESTRICTIONS);
  return {
    coverage: c,
    LOCAL_SOURCE_EXPORTS: source,
    COORDINATES: coordinateOK,
    GEOMETRY_SCHEMA: c.geometry,
    TOPOLOGY_SCHEMA: c.topology,
    REFERENCES: c.references,
    BOUNDS: c.geometry && evidenceOK,
    METRICS: c.geometry && evidenceOK,
    RESOURCE_BUDGETS: resourceOK,
    RESTRICTIONS: restrictionsOK,
  };
}
function reportMatches(report) {
  const diagnostic = report?.diagnostics;
  const sections = reportDiagnosticSections(diagnostic);
  return {
    DIAGNOSTIC_CONTRACT:
      compatible() &&
      gatesMatch(report) &&
      reportEnvelopeMatches(report, diagnostic) &&
      reportBlockersMatch(diagnostic) &&
      reportUpstreamMatches(diagnostic) &&
      sections.coverage.envelope,
    ...Object.fromEntries(
      Object.entries(sections).filter(([key]) => key !== "coverage"),
    ),
    STRUCTURAL_SELF_CHECKS:
      reportCountsMatch(report) && reportSuitesMatch(report),
  };
}
function inspect(input) {
  try {
    const report = immutableCopy(input, P.maxEvidenceBytes);
    const checks = reportMatches(report);
    return {
      checks,
      valid: Object.values(checks).every((v) => v === true),
      bytes: new TextEncoder().encode(
        canonicalSerialize(report, P.maxEvidenceBytes),
      ).length,
    };
  } catch {
    return { checks: {}, valid: false, bytes: 0 };
  }
}
function acceptanceStatus(origin, evidenceValid, verified) {
  if (origin === "not-run") return S.NOT_RUN;
  if (!evidenceValid) return S.FAILED;
  if (verified) return S.VERIFIED_LOCAL;
  return S.REPORTED_ONLY;
}
function criterionStatus(scope, localStatus) {
  if (scope === "restricted") return S.RESTRICTED;
  if (scope === "gate") return S.BLOCKED;
  return localStatus;
}
function acceptanceCode(origin, evidenceValid, verified) {
  if (verified) return "LOCAL_EVIDENCE_VERIFIED_ACCEPTANCE_PENDING";
  if (origin === "not-run") return "ACCEPTANCE_EVIDENCE_NOT_RUN";
  if (evidenceValid) return "SUPPLIED_EVIDENCE_UNVERIFIED";
  return "ACCEPTANCE_EVIDENCE_REJECTED";
}
function build(input, origin) {
  const inspected =
    origin === "not-run"
      ? { checks: {}, valid: false, bytes: 0 }
      : inspect(input);
  const verified = origin === "local-execution" && inspected.valid;
  const localStatus = acceptanceStatus(origin, inspected.valid, verified);
  const criteria = GEOMETRY_ACCEPTANCE_CRITERIA.map((row) => ({
    ...row,
    status: criterionStatus(row.scope, localStatus),
    evidencePassed: row.scope === "local" && inspected.checks[row.id] === true,
  }));
  const issues = blockers.map((code) => ({ severity: "blocker", code }));
  if (origin === "not-run")
    issues.push({ severity: "info", code: "LOCAL_SELF_CHECKS_NOT_RUN" });
  else if (!inspected.valid)
    issues.push({
      severity: "error",
      code: "INCOMPLETE_OR_INCOMPATIBLE_DIAGNOSTIC_EVIDENCE",
    });
  else if (!verified)
    issues.push({
      severity: "blocker",
      code: "SUPPLIED_EVIDENCE_ORIGIN_UNVERIFIED",
    });
  return lockReport({
    contractVersion: GEOMETRY_ACCEPTANCE_CONTRACT_VERSION,
    code: acceptanceCode(origin, inspected.valid, verified),
    accepted: false,
    evidenceOrigin: origin,
    evidenceShapeValid: inspected.valid,
    localStructuralChecksVerified: verified,
    localExpectedChecks: expectedTotal,
    localVerifiedChecks: verified ? expectedTotal : 0,
    diagnosticEvidenceBytes: inspected.bytes,
    diagnosticEvidenceChecks: inspected.checks,
    criteria,
    blockers,
    issues: issues.slice(0, P.maxIssues),
    issuesTruncated: issues.length > P.maxIssues,
    restrictions: GEOMETRY_ACCEPTANCE_RESTRICTIONS,
    coordinates,
    fullSourceInventoryVerified: false,
    projectVerificationPassed: false,
    finalAuditCompleted: false,
    nextPhaseAuthorized: false,
    ...GATES,
  });
}

// No work at import time or on a read-only status request.
export function geometryAcceptance() {
  return build(null, "not-run");
}
// Caller-provided reports are never treated as freshly verified evidence.
export function inspectGeometryAcceptanceEvidence(input) {
  return build(input, "supplied-unverified");
}
function freshDiagnostics() {
  if (!compatible()) return null;
  try {
    return runGeometryDiagnosticsSelfChecks();
  } catch {
    return null;
  }
}
// Only this explicit path can mark fresh local structural evidence as verified.
export function runGeometryAcceptanceVerification() {
  return build(freshDiagnostics(), "local-execution");
}
export function runGeometryAcceptanceSelfChecks() {
  const raw = freshDiagnostics();
  const local = build(raw, "local-execution");
  const supplied = inspectGeometryAcceptanceEvidence(raw);
  const results = [];
  const check = (name, fn) => {
    try {
      results.push(freeze({ name, passed: fn() === true }));
    } catch {
      results.push(freeze({ name, passed: false }));
    }
  };
  const rejects = (change) => {
    const copy = JSON.parse(canonicalSerialize(raw, P.maxEvidenceBytes));
    change(copy);
    const report = inspectGeometryAcceptanceEvidence(copy);
    return (
      !report.evidenceShapeValid &&
      !report.accepted &&
      !report.localStructuralChecksVerified &&
      report.technicalAcceptance === "pending" &&
      !report.executionAuthorized
    );
  };
  check("reviewed diagnostic contract", compatible);
  check(
    "read-only status does not execute",
    () =>
      geometryAcceptance().code === "ACCEPTANCE_EVIDENCE_NOT_RUN" &&
      geometryAcceptance().localVerifiedChecks === 0,
  );
  check(
    "fresh local evidence verified",
    () =>
      local.localStructuralChecksVerified && local.localVerifiedChecks === 448,
  );
  check(
    "supplied valid evidence not verified",
    () =>
      supplied.evidenceShapeValid &&
      !supplied.localStructuralChecksVerified &&
      supplied.criteria
        .filter((r) => r.scope === "local")
        .every((r) => r.status === S.REPORTED_ONLY),
  );
  check(
    "immutable acceptance criteria",
    () =>
      Object.isFrozen(GEOMETRY_ACCEPTANCE_CRITERIA) &&
      Object.isFrozen(GEOMETRY_ACCEPTANCE_CRITERIA[0]) &&
      Object.isFrozen(local.criteria),
  );
  check("all previous blockers preserved", () =>
    same(local.blockers, blockers),
  );
  check(
    "no technical acceptance promotion",
    () =>
      !local.accepted &&
      local.technicalAcceptance === "pending" &&
      !local.acceptanceVerified &&
      !local.diagnosticsVerified,
  );
  check(
    "no execution or next-phase authorization",
    () => !local.executionAuthorized && !local.nextPhaseAuthorized,
  );
  check(
    "source delivery not automatically verified",
    () => !local.fullSourceInventoryVerified && !local.sourceDeliveryVerified,
  );
  check(
    "integration and runtime gates pending",
    () =>
      !local.integrationVerified &&
      !local.runtimeVerified &&
      !local.finalAuditCompleted,
  );
  check("restricted flags unchanged", () =>
    same(local.restrictions, GEOMETRY_ACCEPTANCE_RESTRICTIONS),
  );
  check("all nonlocal criteria remain gated", () =>
    local.criteria
      .filter((r) => r.scope !== "local")
      .every((r) => r.status === S.BLOCKED || r.status === S.RESTRICTED),
  );
  check(
    "missing evidence rejected",
    () => !inspectGeometryAcceptanceEvidence(null).evidenceShapeValid,
  );
  check("forged acceptance rejected", () =>
    rejects((r) => {
      r.technicalAcceptance = "accepted";
    }),
  );
  check("nested authorization rejected", () =>
    rejects((r) => {
      r.diagnostics.executionAuthorized = true;
    }),
  );
  check("extra outer field rejected", () =>
    rejects((r) => {
      r.runtimeActive = true;
    }),
  );
  check("restricted capability activation rejected", () =>
    rejects((r) => {
      r.diagnostics.restrictions.wasmExecution = true;
    }),
  );
  check("missing blocker rejected", () =>
    rejects((r) => {
      r.diagnostics.blockers.pop();
    }),
  );
  check("incorrect totals rejected", () =>
    rejects((r) => {
      r.passedCount--;
    }),
  );
  check("unexecuted suite rejected", () =>
    rejects((r) => {
      r.suites[0].status = "not-run";
    }),
  );
  check("duplicate suite rejected", () =>
    rejects((r) => {
      r.suites[1] = r.suites[0];
    }),
  );
  check("missing result rejected", () =>
    rejects((r) => {
      r.suites[0].results.pop();
    }),
  );
  check("failed check rejected", () =>
    rejects((r) => {
      r.suites[0].results[0].passed = false;
    }),
  );
  check("duplicate check name rejected", () =>
    rejects((r) => {
      r.suites[0].results[1].name = r.suites[0].results[0].name;
    }),
  );
  check("geometry case omitted rejected", () =>
    rejects((r) => {
      r.diagnostics.coverage.geometry.pop();
    }),
  );
  check("topology case substituted rejected", () =>
    rejects((r) => {
      r.diagnostics.coverage.topology[0].type = "solid";
    }),
  );
  check("stale reference check missing rejected", () =>
    rejects((r) => {
      r.diagnostics.coverage.referenceChecks.pop();
    }),
  );
  check("bounds evidence promotion rejected", () =>
    rejects((r) => {
      r.diagnostics.coverage.geometry[0].boundsEvidenceActual = "NATIVE";
    }),
  );
  check("metrics evidence mismatch rejected", () =>
    rejects((r) => {
      r.diagnostics.coverage.geometry[1].metricsActual = ["boxVolume"];
    }),
  );
  check("resource evidence failure rejected", () =>
    rejects((r) => {
      r.diagnostics.resources[0].passed = false;
    }),
  );
  check("missing export rejected", () =>
    rejects((r) => {
      r.diagnostics.moduleReports[0].missingOrInvalidExports = ["distance"];
    }),
  );
  check("invented utility version rejected", () =>
    rejects((r) => {
      r.diagnostics.moduleReports[0].version = 1;
    }),
  );
  check("coordinate mismatch rejected", () =>
    rejects((r) => {
      r.diagnostics.coordinates.upAxis = "Z";
    }),
  );
  check("nonserializable input rejected", () => {
    const cyclic = {};
    cyclic.self = cyclic;
    return !inspectGeometryAcceptanceEvidence(cyclic).evidenceShapeValid;
  });
  check(
    "oversized evidence rejected",
    () =>
      !inspectGeometryAcceptanceEvidence(
        Array.from({ length: 300 }, () => "x".repeat(1000)),
      ).evidenceShapeValid,
  );
  check("input accessor not invoked", () => {
    let called = false;
    const input = {
      get diagnostics() {
        called = true;
        return {};
      },
    };
    return (
      !inspectGeometryAcceptanceEvidence(input).evidenceShapeValid && !called
    );
  });
  check(
    "bounded serializable acceptance report",
    () => typeof canonicalSerialize(local, P.maxReportBytes) === "string",
  );
  const localPassed = results.every((r) => r.passed);
  return lockReport({
    contractVersion: GEOMETRY_ACCEPTANCE_CONTRACT_VERSION,
    passed: localPassed && local.localStructuralChecksVerified,
    results,
    acceptanceReport: local,
    newChecks: results.length,
    newPassedCount: results.filter((r) => r.passed).length,
    upstreamVerifiedCount: local.localVerifiedChecks,
    totalVerifiedCount:
      local.localVerifiedChecks + results.filter((r) => r.passed).length,
    ...GATES,
  });
}

// JewelCAD Studio 6.3.15 — acceptance reporting, never authorization.
// Local structural verification, supplied evidence and technical acceptance
// are intentionally separate. No runners execute at module initialization.
import * as config from "../config/featureConfig.js";
import * as constants from "../constants/featureConstants.js";
import * as types from "./featureTypes.js";
import * as utils from "./featureUtils.js";
import * as validation from "./featureValidation.js";
import * as registry from "./featureRegistry.js";
import * as graph from "./featureDependencyGraph.js";
import * as suppression from "./featureSuppression.js";
import * as regeneration from "./featureRegeneration.js";
import * as history from "./featureHistory.js";
import * as tree from "./featureTree.js";
import * as presentation from "./featurePresentation.js";
import * as selection from "./featureSelection.js";
import * as inspection from "./featureInspection.js";
import * as geometryAcceptance from "../geometry/geometryAcceptance.js";
import {
  canonicalSerialize,
  immutableCopy,
} from "../geometry/geometryUtils.js";

const freeze = Object.freeze,
  own = Object.hasOwn,
  EMPTY = freeze([]);
const L = config.FEATURE_RESOURCE_LIMITS;

export const FEATURE_ACCEPTANCE_VERSION = "1.0.0";
export const FEATURE_ACCEPTANCE_CONTRACT_VERSION = 1;
export const FEATURE_ACCEPTANCE_PHASE = "6.3.15";
export const FEATURE_ACCEPTANCE_MODE = "contract-only";
export const FEATURE_ACCEPTANCE_COORDINATES = config.FEATURE_COORDINATES;

export const FEATURE_ACCEPTANCE_GATES = freeze({
  ...inspection.FEATURE_INSPECTION_GATES,
  acceptanceVerified: false,
  acceptanceIntegrationVerified: false,
  authoritativeAcceptanceEvidenceVerified: false,
  phase63FinalAuditVerified: false,
  nextPhaseAuthorized: false,
});

export const FEATURE_ACCEPTANCE_RESTRICTIONS =
  inspection.FEATURE_INSPECTION_RESTRICTIONS;

export const FEATURE_ACCEPTANCE_BLOCKERS = freeze([
  ...inspection.FEATURE_INSPECTION_BLOCKERS,
  "PHASE_6_3_FINAL_INTEGRATION_AUDIT_PENDING",
  "FEATURE_ACCEPTANCE_AUTHORITATIVE_EVIDENCE_UNVERIFIED",
]);

export const FEATURE_ACCEPTANCE_LIMITS = freeze({
  maxSuites: 14,
  maxChecks: 1000,
  maxChecksPerSuite: 100,
  maxCheckNameLength: 160,
  maxEvidenceBytes: Math.min(L.snapshotBytes, 262144),
  maxReportBytes: Math.min(L.snapshotBytes, 262144),
  maxIssues: L.diagnosticIssues,
});

export const FEATURE_ACCEPTANCE_STATUS = freeze({
  VERIFIED_LOCAL: "verified-local",
  REPORTED_ONLY: "reported-only",
  FAILED: "failed",
  NOT_RUN: "not-run",
  BLOCKED: "blocked",
  RESTRICTED: "restricted",
});

export const FEATURE_ACCEPTANCE_CODE = freeze({
  NOT_RUN: "FEATURE_ACCEPTANCE_EVIDENCE_NOT_RUN",
  LOCAL: "FEATURE_ACCEPTANCE_LOCAL_STRUCTURAL_PASS",
  REPORTED: "FEATURE_ACCEPTANCE_SUPPLIED_EVIDENCE_ONLY",
  CONTRACT: "FEATURE_ACCEPTANCE_DEPENDENCY_CONTRACT_MISMATCH",
  EVIDENCE: "FEATURE_ACCEPTANCE_INVALID_EVIDENCE",
  FAILED: "FEATURE_ACCEPTANCE_STRUCTURAL_FAILURE",
  RUNNER: "FEATURE_ACCEPTANCE_RUNNER_FAILURE",
  BUDGET: "FEATURE_ACCEPTANCE_REPORT_RESOURCE_LIMIT",
});

const P = FEATURE_ACCEPTANCE_LIMITS,
  S = FEATURE_ACCEPTANCE_STATUS,
  C = FEATURE_ACCEPTANCE_CODE;

const GATES = FEATURE_ACCEPTANCE_GATES,
  BLOCKERS = FEATURE_ACCEPTANCE_BLOCKERS;

// Reviewed inventory; changes to counts, versions or required exports need review.
// Namespace objects and runners are private; the public manifest is pure data.
const definitions = [
  [
    config,
    "config/featureConfig.js",
    "Config",
    "CONFIG",
    32,
    ["validateFeatureConfig", "validateFeatureResourceBudget"],
  ],
  [
    constants,
    "constants/featureConstants.js",
    "Constants",
    "CONSTANTS",
    40,
    ["validateFeatureConstants"],
  ],
  [
    types,
    "features/featureTypes.js",
    "Types",
    "TYPES",
    67,
    [
      "createFeatureDescriptor",
      "validateFeatureDescriptor",
      "validateFeatureReference",
    ],
  ],
  [
    utils,
    "features/featureUtils.js",
    "Utils",
    "UTILS",
    59,
    ["compareFeatureIdentifiers", "createFeatureRevisionExpectation"],
  ],
  [
    validation,
    "features/featureValidation.js",
    "Validation",
    "VALIDATION",
    64,
    ["validateFeatureCollection", "validateFeatureParameters"],
  ],
  [
    registry,
    "features/featureRegistry.js",
    "Registry",
    "REGISTRY",
    72,
    ["createFeatureRegistry", "validateFeatureRegistrySnapshot"],
  ],
  [
    graph,
    "features/featureDependencyGraph.js",
    "DependencyGraph",
    "DEPENDENCY_GRAPH",
    76,
    ["createFeatureDependencyGraph", "validateFeatureDependencyGraphSnapshot"],
  ],
  [
    suppression,
    "features/featureSuppression.js",
    "Suppression",
    "SUPPRESSION",
    68,
    ["createFeatureSuppressionManager", "validateFeatureSuppressionSnapshot"],
  ],
  [
    regeneration,
    "features/featureRegeneration.js",
    "Regeneration",
    "REGENERATION",
    60,
    ["createFeatureRegenerationManager", "validateFeatureRegenerationSnapshot"],
  ],
  [
    history,
    "features/featureHistory.js",
    "History",
    "HISTORY",
    67,
    ["createFeatureHistoryManager", "validateFeatureHistorySnapshot"],
  ],
  [
    tree,
    "features/featureTree.js",
    "Tree",
    "TREE",
    66,
    ["createFeatureTree", "validateFeatureTreeSnapshot"],
  ],
  [
    presentation,
    "features/featurePresentation.js",
    "Presentation",
    "PRESENTATION",
    46,
    ["createFeaturePresentation", "validateFeaturePresentationSnapshot"],
  ],
  [
    selection,
    "features/featureSelection.js",
    "Selection",
    "SELECTION",
    55,
    [
      "createFeatureSelection",
      "validateFeatureSelectionSnapshot",
      "validateFeatureSelectionRequest",
    ],
  ],
  [
    inspection,
    "features/featureInspection.js",
    "Inspection",
    "INSPECTION",
    48,
    ["createFeatureInspection", "validateFeatureInspectionSnapshot"],
  ],
].map(([ns, path, name, prefix, expectedChecks, api], i) => {
  const base = "FEATURE_" + prefix;

  return freeze({
    ns,
    descriptor: freeze({
      id: prefix,
      path,
      phase: "6.3." + (i + 1),
      expectedChecks,
      contractVersion: 1,
      versionExport: base + "_CONTRACT_VERSION",
      phaseExport: base + "_PHASE",
      modeExport: base + "_MODE",
      gateExport: base + "_GATES",
      blockerExport: base + "_BLOCKERS",
      restrictionExport:
        prefix === "CONFIG" ? "FEATURE_RESTRICTIONS" : base + "_RESTRICTIONS",
      diagnosticExport: "feature" + name + "Diagnostics",
      runnerExport: "runFeature" + name + "SelfChecks",
      requiredFunctions: freeze(api),
    }),
  });
});

freeze(definitions);

export const FEATURE_ACCEPTANCE_MANIFEST = freeze(
  definitions.map((d) => d.descriptor),
);

export const FEATURE_ACCEPTANCE_EXPECTED_CHECKS =
  FEATURE_ACCEPTANCE_MANIFEST.reduce((n, d) => n + d.expectedChecks, 0);

export const FEATURE_ACCEPTANCE_CRITERIA = freeze(
  [
    ...FEATURE_ACCEPTANCE_MANIFEST.map((d) => [
      d.id,
      "suite",
      d.path + " reviewed structural checks",
    ]),
    [
      "DEPENDENCY_EXPORTS",
      "local",
      "Fourteen reviewed module namespaces and required exports",
    ],
    ["COORDINATES", "local", "Right-handed Y-up, millimeters and radians"],
    [
      "RESOURCE_BUDGETS",
      "local",
      "Reviewed configuration and bounded serialized evidence",
    ],
    [
      "RESTRICTIONS",
      "local",
      "All fifty-five restricted capability flags remain disabled",
    ],
    [
      "PREVIOUS_GATES",
      "gate",
      "Five deferred Phase 3 steps and all previous acceptance blockers",
    ],
    [
      "ALL_SOURCE_FILES",
      "gate",
      "Complete project and upstream dependency inventory",
    ],
    [
      "PROJECT_VERIFICATION",
      "gate",
      "Full application imports, formatting, lint and build",
    ],
    [
      "INTEGRATION_VERIFICATION",
      "gate",
      "Authoritative workspace and cross-domain compatibility",
    ],
    [
      "RUNTIME_VERIFICATION",
      "restricted",
      "Native CAD runtime verification remains unauthorized",
    ],
    [
      "FINAL_AUDIT",
      "gate",
      "Separate Phase 6.3 final integration and acceptance audit",
    ],
    [
      "EXECUTION_AUTHORIZATION",
      "restricted",
      "Separate explicit authorization; never granted here",
    ],
  ].map(([id, scope, description]) =>
    freeze({
      id,
      scope,
      description,
      required: true,
    }),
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

const exact = (v, keys) =>
  v !== null &&
  typeof v === "object" &&
  !Array.isArray(v) &&
  Object.keys(v).length === keys.length &&
  keys.every((k) => own(v, k));

const gatesMatch = (v, expected) =>
  v !== null &&
  typeof v === "object" &&
  Object.entries(expected).every(([k, x]) => own(v, k) && v[k] === x);

function safeGates(gates) {
  return (
    gates !== null &&
    typeof gates === "object" &&
    !Array.isArray(gates) &&
    Object.entries(gates).every(
      ([k, v]) =>
        v === false ||
        (k === "phase3DeferredSteps" && v === 5) ||
        (k === "technicalAcceptance" && v === "pending"),
    )
  );
}

function allDisabled(flags, count) {
  return (
    flags !== null &&
    typeof flags === "object" &&
    !Array.isArray(flags) &&
    Object.keys(flags).length === count &&
    Object.values(flags).every((v) => v === false)
  );
}

function uniqueStrings(items) {
  return (
    Array.isArray(items) &&
    items.every((x) => typeof x === "string" && x.length > 0) &&
    new Set(items).size === items.length
  );
}

function lock(value, max = P.maxReportBytes) {
  return immutableCopy(value, max);
}

function fallback(code = C.BUDGET) {
  return freeze({
    contractVersion: 1,
    code,
    evidenceOrigin: "unavailable",
    accepted: false,
    valid: false,
    complete: false,
    evidenceShapeValid: false,
    localStructuralChecksVerified: false,
    localVerifiedChecks: 0,
    reportedPassedChecks: 0,
    expectedChecks: FEATURE_ACCEPTANCE_EXPECTED_CHECKS,
    suiteResults: EMPTY,
    criteria: EMPTY,
    blockers: BLOCKERS,
    ...GATES,
  });
}

// Executes local diagnostics only, not structural runners or CAD operations.
export function inspectFeatureAcceptanceDependencies() {
  const rows = [];

  let parentGates = null,
    parentBlockers = EMPTY;

  for (const { ns, descriptor: d } of definitions) {
    let exportsValid = false,
      gatesValid = false,
      restrictionsValid = false,
      blockersValid = false,
      diagnosticsValid = false;

    try {
      exportsValid =
        ns[d.versionExport] === d.contractVersion &&
        ns[d.phaseExport] === d.phase &&
        ns[d.modeExport] === "contract-only" &&
        [d.diagnosticExport, d.runnerExport, ...d.requiredFunctions].every(
          (k) => own(ns, k) && typeof ns[k] === "function",
        );

      const gates = ns[d.gateExport],
        blockers = ns[d.blockerExport],
        restrictions = ns[d.restrictionExport];

      gatesValid =
        safeGates(gates) &&
        gatesMatch(gates, config.FEATURE_CONFIG_GATES) &&
        gatesMatch(GATES, gates) &&
        (!parentGates || gatesMatch(gates, parentGates));

      blockersValid =
        uniqueStrings(blockers) &&
        parentBlockers.every((x) => blockers.includes(x)) &&
        blockers.every((x) => BLOCKERS.includes(x));

      restrictionsValid =
        allDisabled(restrictions, 55) &&
        same(restrictions, config.FEATURE_RESTRICTIONS);

      if (exportsValid && gatesValid && restrictionsValid && blockersValid) {
        const r = ns[d.diagnosticExport]();

        diagnosticsValid =
          r.structurallyValid === true &&
          gatesMatch(r, gates) &&
          same(r.blockers, blockers);
      }

      parentGates = gates;

      parentBlockers = Array.isArray(blockers) ? blockers : EMPTY;
    } catch {
      /* fail closed */
    }

    rows.push(
      freeze({
        id: d.id,
        path: d.path,
        exportsValid,
        gatesValid,
        restrictionsValid,
        blockersValid,
        diagnosticsValid,
        structurallyValid:
          exportsValid &&
          gatesValid &&
          restrictionsValid &&
          blockersValid &&
          diagnosticsValid,
      }),
    );
  }

  const coordinatesValid = same(FEATURE_ACCEPTANCE_COORDINATES, {
    handedness: "right",
    upAxis: "Y",
    lengthUnit: "mm",
    angleUnit: "rad",
  });

  const budgetsValid =
    definitions.length === P.maxSuites &&
    FEATURE_ACCEPTANCE_EXPECTED_CHECKS === 820 &&
    FEATURE_ACCEPTANCE_EXPECTED_CHECKS <= P.maxChecks &&
    definitions.every(
      (x) => x.descriptor.expectedChecks <= P.maxChecksPerSuite,
    ) &&
    config.validateFeatureResourceBudget({
      snapshotBytes: P.maxReportBytes,
    }).valid === true;

  const restrictionsValid =
    allDisabled(FEATURE_ACCEPTANCE_RESTRICTIONS, 55) &&
    same(FEATURE_ACCEPTANCE_RESTRICTIONS, config.FEATURE_RESTRICTIONS) &&
    rows.every((r) => r.restrictionsValid);

  const blockersPreserved =
    uniqueStrings(BLOCKERS) &&
    BLOCKERS.length === 40 &&
    rows.every((r) => r.blockersValid);

  // Phase 6.2 has its own restriction vocabulary and gate contract;
  // do not alias it.
  const geometryContractCompatible =
    geometryAcceptance.GEOMETRY_ACCEPTANCE_CONTRACT_VERSION === 1 &&
    typeof geometryAcceptance.runGeometryAcceptanceSelfChecks === "function" &&
    safeGates(geometryAcceptance.GEOMETRY_ACCEPTANCE_GATES) &&
    geometryAcceptance.GEOMETRY_ACCEPTANCE_GATES.technicalAcceptance ===
      "pending" &&
    geometryAcceptance.GEOMETRY_ACCEPTANCE_GATES.executionAuthorized ===
      false &&
    allDisabled(geometryAcceptance.GEOMETRY_ACCEPTANCE_RESTRICTIONS, 19) &&
    geometryAcceptance.GEOMETRY_ACCEPTANCE_BLOCKERS.every((b) =>
      BLOCKERS.includes(b),
    );

  const structurallyValid =
    rows.every((r) => r.structurallyValid) &&
    coordinatesValid &&
    budgetsValid &&
    restrictionsValid &&
    blockersPreserved &&
    geometryContractCompatible &&
    safeGates(GATES);

  return freeze({
    structurallyValid,
    modules: freeze(rows),
    coordinatesValid,
    budgetsValid,
    restrictionsValid,
    blockersPreserved,
    geometryContractCompatible,
    blockers: BLOCKERS,
    ...GATES,
  });
}

const evidenceFields = freeze(["contractVersion", "suites"]);

const suiteFields = freeze([
  "id",
  "total",
  "passedCount",
  "failedCount",
  "passed",
  "checks",
  "gates",
]);

function readEvidence(input) {
  const evidence = lock(input, P.maxEvidenceBytes);

  if (
    !exact(evidence, evidenceFields) ||
    evidence.contractVersion !== 1 ||
    !Array.isArray(evidence.suites) ||
    evidence.suites.length !== P.maxSuites
  ) {
    throw new TypeError(C.EVIDENCE);
  }

  let total = 0,
    passed = 0;

  for (let i = 0; i < definitions.length; i++) {
    const { ns, descriptor: d } = definitions[i],
      suite = evidence.suites[i];

    if (
      !exact(suite, suiteFields) ||
      suite.id !== d.id ||
      suite.total !== d.expectedChecks ||
      !Array.isArray(suite.checks) ||
      suite.checks.length !== suite.total ||
      suite.total > P.maxChecksPerSuite ||
      !same(suite.gates, ns[d.gateExport])
    ) {
      throw new TypeError(C.EVIDENCE);
    }

    const seen = new Set();

    let successes = 0;

    for (const check of suite.checks) {
      if (
        !exact(check, ["name", "passed"]) ||
        typeof check.name !== "string" ||
        !check.name.trim() ||
        check.name.length > P.maxCheckNameLength ||
        typeof check.passed !== "boolean" ||
        seen.has(check.name)
      ) {
        throw new TypeError(C.EVIDENCE);
      }

      seen.add(check.name);

      successes += Number(check.passed);
    }

    if (
      suite.passedCount !== successes ||
      suite.failedCount !== suite.total - successes ||
      suite.passed !== (successes === suite.total)
    ) {
      throw new TypeError(C.EVIDENCE);
    }

    total += suite.total;
    passed += successes;

    if (total > P.maxChecks) {
      throw new TypeError(C.EVIDENCE);
    }
  }

  if (total !== FEATURE_ACCEPTANCE_EXPECTED_CHECKS) {
    throw new TypeError(C.EVIDENCE);
  }

  return {
    evidence,
    total,
    passed,
  };
}

function build(input, origin, dependency, forcedCode = null) {
  try {
    let evidence = null,
      total = 0,
      passed = 0,
      code = forcedCode;

    if (!code && !dependency.structurallyValid) {
      code = C.CONTRACT;
    }

    if (!code && origin !== "not-run") {
      try {
        ({ evidence, total, passed } = readEvidence(input));
      } catch {
        code = C.EVIDENCE;
      }
    }

    const local = origin === "local-execution" && evidence !== null;

    const localPass =
      local &&
      dependency.structurallyValid &&
      passed === FEATURE_ACCEPTANCE_EXPECTED_CHECKS;

    code ??=
      origin === "not-run"
        ? C.NOT_RUN
        : passed !== total
          ? C.FAILED
          : localPass
            ? C.LOCAL
            : C.REPORTED;

    const suiteResults = FEATURE_ACCEPTANCE_MANIFEST.map((d, i) => {
      const e = evidence?.suites[i];

      return {
        id: d.id,
        path: d.path,
        expected: d.expectedChecks,
        executedLocally: local,
        total: e?.total ?? 0,
        passedCount: e?.passedCount ?? 0,
        failedCount: e?.failedCount ?? 0,
        status: !e
          ? code === C.CONTRACT
            ? S.BLOCKED
            : code === C.NOT_RUN
              ? S.NOT_RUN
              : S.FAILED
          : !e.passed
            ? S.FAILED
            : local
              ? S.VERIFIED_LOCAL
              : S.REPORTED_ONLY,
      };
    });

    const byId = new Map(suiteResults.map((r) => [r.id, r.status]));

    const localCriteria = {
      DEPENDENCY_EXPORTS: dependency.structurallyValid,
      COORDINATES: dependency.coordinatesValid,
      RESOURCE_BUDGETS: dependency.budgetsValid,
      RESTRICTIONS: dependency.restrictionsValid,
    };

    const criteria = FEATURE_ACCEPTANCE_CRITERIA.map((c) => ({
      ...c,
      status:
        c.scope === "suite"
          ? byId.get(c.id)
          : c.scope === "local"
            ? localCriteria[c.id]
              ? S.VERIFIED_LOCAL
              : S.FAILED
            : c.scope === "restricted"
              ? S.RESTRICTED
              : S.BLOCKED,
    }));

    return lock({
      contractVersion: 1,
      code,
      evidenceOrigin: origin,

      accepted: false,
      valid: false,
      complete: false,

      evidenceShapeValid: evidence !== null,
      localStructuralChecksVerified: localPass,
      expectedChecks: FEATURE_ACCEPTANCE_EXPECTED_CHECKS,
      localVerifiedChecks: local ? passed : 0,

      reportedPassedChecks: evidence !== null && !local ? passed : 0,

      suiteResults,
      criteria,
      dependency,
      evidence,
      blockers: BLOCKERS,

      ...GATES,
    });
  } catch {
    return fallback();
  }
}

// Read-only status and supplied evidence never execute upstream self-checks.
export function featureAcceptance() {
  return build(null, "not-run", inspectFeatureAcceptanceDependencies());
}

export function inspectFeatureAcceptanceEvidence(input) {
  return build(
    input,
    "supplied-unverified",
    inspectFeatureAcceptanceDependencies(),
  );
}

// Explicit fresh execution of the fourteen reviewed detached self-check suites.
// No caller-provided function, evidence, authorization flag or callback is used.
export function runFeatureAcceptanceVerification() {
  const dependency = inspectFeatureAcceptanceDependencies();

  if (!dependency.structurallyValid) {
    return build(null, "not-run", dependency, C.CONTRACT);
  }

  const suites = [];

  try {
    for (const { ns, descriptor: d } of definitions) {
      const r = ns[d.runnerExport]();

      const expectedGates = ns[d.gateExport];

      if (!gatesMatch(r, expectedGates)) {
        return build(null, "local-execution", dependency, C.CONTRACT);
      }

      suites.push({
        id: d.id,
        total: r.total,
        passedCount: r.passedCount,
        failedCount: r.failedCount,
        passed: r.passed,
        checks: r.checks,
        gates: expectedGates,
      });
    }
  } catch {
    return build(null, "local-execution", dependency, C.RUNNER);
  }

  return build(
    {
      contractVersion: 1,
      suites,
    },
    "local-execution",
    dependency,
  );
}

export function featureAcceptanceDiagnostics() {
  const dependency = inspectFeatureAcceptanceDependencies();

  return freeze({
    code: dependency.structurallyValid
      ? "FEATURE_ACCEPTANCE_LOCAL_DIAGNOSTICS"
      : C.CONTRACT,

    structurallyValid: dependency.structurallyValid,
    dependency,
    criteria: FEATURE_ACCEPTANCE_CRITERIA,
    limits: P,
    blockers: BLOCKERS,

    ...GATES,
  });
}

// Synthetic evidence below tests the reporting contract only.
// It is never classified as locally executed upstream evidence.
// Run verification separately.
export function runFeatureAcceptanceSelfChecks() {
  const checks = [];

  const dependency = inspectFeatureAcceptanceDependencies();

  const check = (name, fn) => {
    let passed = false;

    try {
      passed = fn() === true;
    } catch {
      /* fail closed */
    }

    checks.push(
      freeze({
        name,
        passed,
      }),
    );
  };

  const fixture = () => ({
    contractVersion: 1,

    suites: definitions.map(({ ns, descriptor: d }) => ({
      id: d.id,
      total: d.expectedChecks,
      passedCount: d.expectedChecks,
      failedCount: 0,
      passed: true,

      checks: Array.from(
        {
          length: d.expectedChecks,
        },
        (_, i) => ({
          name: "synthetic-" + i,
          passed: true,
        }),
      ),

      gates: {
        ...ns[d.gateExport],
      },
    })),
  });

  const supplied = () => build(fixture(), "supplied-unverified", dependency);

  const rejects = (mutate) => {
    const e = fixture();

    mutate(e);

    const r = build(e, "supplied-unverified", dependency);

    return (
      !r.evidenceShapeValid &&
      !r.localStructuralChecksVerified &&
      r.localVerifiedChecks === 0 &&
      !r.accepted
    );
  };

  check(
    "reviewed module contracts",
    () => dependency.structurallyValid && dependency.modules.length === 14,
  );

  check(
    "manifest count",
    () =>
      FEATURE_ACCEPTANCE_EXPECTED_CHECKS === 820 &&
      FEATURE_ACCEPTANCE_MANIFEST.length === 14,
  );

  check(
    "manifest immutable",
    () =>
      Object.isFrozen(FEATURE_ACCEPTANCE_MANIFEST) &&
      Object.isFrozen(FEATURE_ACCEPTANCE_MANIFEST[0].requiredFunctions),
  );

  check(
    "criteria immutable",
    () =>
      Object.isFrozen(FEATURE_ACCEPTANCE_CRITERIA) &&
      Object.isFrozen(FEATURE_ACCEPTANCE_CRITERIA[0]),
  );

  check("not run never claims checks", () => {
    const r = featureAcceptance();

    return (
      r.code === C.NOT_RUN &&
      r.localVerifiedChecks === 0 &&
      r.suiteResults.every((x) => x.status === S.NOT_RUN)
    );
  });

  check("supplied evidence is reported only", () => {
    const r = supplied();

    return (
      r.evidenceShapeValid &&
      r.reportedPassedChecks === 820 &&
      !r.localStructuralChecksVerified &&
      r.suiteResults.every((x) => x.status === S.REPORTED_ONLY)
    );
  });

  check("supplied evidence never authorizes", () => {
    const r = supplied();

    return (
      !r.accepted &&
      !r.executionAuthorized &&
      !r.nextPhaseAuthorized &&
      r.technicalAcceptance === "pending"
    );
  });

  check("source and integration gates stay false", () => {
    const r = supplied();

    return (
      !r.sourceDeliveryVerified &&
      !r.integrationVerified &&
      !r.runtimeVerified &&
      !r.phase63TechnicalAcceptanceGranted
    );
  });

  check("missing suite rejected", () => rejects((e) => e.suites.pop()));

  check("extra suite rejected", () =>
    rejects((e) => e.suites.push(e.suites[0])),
  );

  check("duplicate suite rejected", () =>
    rejects((e) => {
      e.suites[1] = e.suites[0];
    }),
  );

  check("out of order suite rejected", () =>
    rejects((e) => e.suites.reverse()),
  );

  check("wrong version rejected", () =>
    rejects((e) => {
      e.contractVersion = 2;
    }),
  );

  check("wrong total rejected", () =>
    rejects((e) => {
      e.suites[0].total = 33;
    }),
  );

  check("missing check rejected", () =>
    rejects((e) => e.suites[0].checks.pop()),
  );

  check("duplicate check name rejected", () =>
    rejects((e) => {
      e.suites[0].checks[1].name = e.suites[0].checks[0].name;
    }),
  );

  check("empty check name rejected", () =>
    rejects((e) => {
      e.suites[0].checks[0].name = " ";
    }),
  );

  check("nonboolean status rejected", () =>
    rejects((e) => {
      e.suites[0].checks[0].passed = 1;
    }),
  );

  check("forged success count rejected", () =>
    rejects((e) => {
      e.suites[0].passedCount = 0;
    }),
  );

  check("forged failed count rejected", () =>
    rejects((e) => {
      e.suites[0].failedCount = 1;
    }),
  );

  check("forged suite pass rejected", () =>
    rejects((e) => {
      e.suites[0].passed = false;
    }),
  );

  check("forged gate rejected", () =>
    rejects((e) => {
      e.suites[0].gates.executionAuthorized = true;
    }),
  );

  check("unknown evidence field rejected", () =>
    rejects((e) => {
      e.executionAuthorized = true;
    }),
  );

  check("oversized evidence rejected", () =>
    rejects((e) => {
      e.extra = "x".repeat(P.maxEvidenceBytes + 1);
    }),
  );

  check("accessor rejected without invocation", () => {
    let called = false;

    const e = {
      contractVersion: 1,

      get suites() {
        called = true;

        return [];
      },
    };

    return (
      !build(e, "supplied-unverified", dependency).evidenceShapeValid && !called
    );
  });

  check("consistent failure reported", () => {
    const e = fixture();

    e.suites[0].checks[0].passed = false;
    e.suites[0].passedCount--;
    e.suites[0].failedCount++;
    e.suites[0].passed = false;

    const r = build(e, "supplied-unverified", dependency);

    return (
      r.evidenceShapeValid &&
      r.code === C.FAILED &&
      r.suiteResults[0].status === S.FAILED &&
      r.localVerifiedChecks === 0
    );
  });

  check("contract mismatch blocks evidence", () => {
    const r = build(fixture(), "supplied-unverified", {
      ...dependency,
      structurallyValid: false,
    });

    return r.code === C.CONTRACT && r.localVerifiedChecks === 0;
  });

  check("runner failure is not a pass", () => {
    const r = build(null, "local-execution", dependency, C.RUNNER);

    return (
      r.code === C.RUNNER &&
      !r.localStructuralChecksVerified &&
      r.localVerifiedChecks === 0
    );
  });

  check("blockers and deferrals preserved", () => {
    const r = supplied();

    return (
      r.phase3DeferredSteps === 5 &&
      same(r.blockers, BLOCKERS) &&
      r.blockers.length === 40
    );
  });

  check(
    "all restrictions disabled",
    () =>
      dependency.restrictionsValid &&
      allDisabled(FEATURE_ACCEPTANCE_RESTRICTIONS, 55),
  );

  check("runtime criteria restricted", () =>
    supplied()
      .criteria.filter((c) => c.scope === "restricted")
      .every((c) => c.status === S.RESTRICTED),
  );

  check("final audit and source delivery blocked", () =>
    supplied()
      .criteria.filter((c) => c.scope === "gate")
      .every((c) => c.status === S.BLOCKED),
  );

  check("immutable bounded report", () => {
    const r = supplied();

    return (
      Object.isFrozen(r) &&
      Object.isFrozen(r.suiteResults[0]) &&
      typeof canonicalSerialize(r, P.maxReportBytes) === "string"
    );
  });

  check("diagnostics does not authorize", () => {
    const r = featureAcceptanceDiagnostics();

    return (
      r.structurallyValid && !r.acceptanceVerified && !r.nextPhaseAuthorized
    );
  });

  const passedCount = checks.filter((c) => c.passed).length;

  return freeze({
    passed: passedCount === checks.length,
    total: checks.length,
    passedCount,
    failedCount: checks.length - passedCount,
    checks: freeze(checks),

    ...GATES,
  });
}

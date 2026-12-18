/**
 * JewelCAD Studio
 * Phase 5.7.5 — Basic Tools Acceptance
 *
 * Read-only, preview-only acceptance and verification service.
 *
 * Coordinates: Right-handed, Y-up
 * Length: Millimeters
 * Angles: Radians
 *
 * Step 5.7.4 remains blocked.
 * Technical acceptance remains pending.
 *
 * This module does not execute commands, mutate stores,
 * generate geometry, invoke workers or persist data.
 */

import * as config from "../config/basicToolsConfig.js";
import * as constants from "../constants/basicToolsConstants.js";
import * as utils from "./basicToolsUtils.js";
import * as workspaceUtils from "./workspaceUtils.js";

import * as commandTypes from "../commands/commandTypes.js";
import * as commandRegistry from "../commands/commandRegistry.js";
import * as commandValidation from "../commands/commandValidation.js";
import * as commandExecutor from "../commands/commandExecutor.js";
import * as commandTransaction from "../commands/commandTransaction.js";
import * as commandHistory from "../commands/commandHistory.js";

import * as sketchTypes from "../sketch/sketchTypes.js";
import * as sketchUtils from "../sketch/sketchUtils.js";

import * as line from "../sketch/primitives/line.js";
import * as polyline from "../sketch/primitives/polyline.js";
import * as circle from "../sketch/primitives/circle.js";
import * as arc from "../sketch/primitives/arc.js";
import * as ellipse from "../sketch/primitives/ellipse.js";
import * as spline from "../sketch/primitives/spline.js";

import * as moveCommand from "../commands/transforms/moveCommand.js";
import * as rotateCommand from "../commands/transforms/rotateCommand.js";
import * as scaleCommand from "../commands/transforms/scaleCommand.js";
import * as mirrorCommand from "../commands/transforms/mirrorCommand.js";

import * as duplicateCommand from "../commands/objects/duplicateCommand.js";
import * as deleteCommand from "../commands/objects/deleteCommand.js";
import * as objectCommands from "../commands/objects/objectCommands.js";

import * as rectangularArrayCommand from "../commands/arrays/rectangularArrayCommand.js";
import * as polarArrayCommand from "../commands/arrays/polarArrayCommand.js";

import * as snapConfig from "../snapping/snapConfig.js";
import * as snapUtils from "../snapping/snapUtils.js";
import * as snapEngine from "../snapping/snapEngine.js";

import * as constraintTypes from "../constraints/constraintTypes.js";
import * as constraintValidation from "../constraints/constraintValidation.js";

import * as basicToolsDiagnostics from "./basicToolsDiagnostics.js";
import * as sketchDiagnostics from "./sketchDiagnostics.js";
import * as commandDiagnostics from "./commandDiagnostics.js";

/* -------------------------------------------------------------------------- */
/* 01. Module metadata                                                        */
/* -------------------------------------------------------------------------- */

export const BASIC_TOOLS_ACCEPTANCE_VERSION = "1.0.0";

export const BASIC_TOOLS_ACCEPTANCE_PHASE = "5.7.5";

export const BASIC_TOOLS_ACCEPTANCE_MODE = "preview-only";

export const BASIC_TOOLS_ACCEPTANCE_EXECUTION_ENABLED = false;

export const BASIC_TOOLS_TECHNICAL_ACCEPTANCE_ENABLED = false;

export const BASIC_TOOLS_WORKSPACE_INTEGRATION_VERIFIED = false;

export const BASIC_TOOLS_ACCEPTANCE_METADATA = Object.freeze({
  application: "JewelCAD Studio",
  module: "Basic Tools Acceptance",
  version: BASIC_TOOLS_ACCEPTANCE_VERSION,
  phase: "5",
  step: BASIC_TOOLS_ACCEPTANCE_PHASE,
  mode: BASIC_TOOLS_ACCEPTANCE_MODE,
  technicalAcceptancePassed: false,
  workspaceIntegrationVerified: false,
  runtimeVerified: false,
  executionEnabled: false,
});

/* -------------------------------------------------------------------------- */
/* 02. Acceptance statuses                                                    */
/* -------------------------------------------------------------------------- */

export const ACCEPTANCE_STATUS = Object.freeze({
  PASSED: "passed",
  FAILED: "failed",
  BLOCKED: "blocked",
  UNVERIFIED: "unverified",
  SKIPPED: "skipped",
  WARNING: "warning",
});

export const ACCEPTANCE_SEVERITY = Object.freeze({
  INFO: "info",
  WARNING: "warning",
  ERROR: "error",
  CRITICAL: "critical",
});

export const ACCEPTANCE_CATEGORY = Object.freeze({
  CONFIGURATION: "configuration",
  CONSTANTS: "constants",
  UTILITIES: "utilities",
  CONTRACTS: "contracts",
  SKETCH: "sketch",
  TRANSFORMS: "transforms",
  OBJECTS: "objects",
  ARRAYS: "arrays",
  SNAPPING: "snapping",
  CONSTRAINTS: "constraints",
  REGISTRY: "registry",
  EXECUTOR: "executor",
  TRANSACTION: "transaction",
  HISTORY: "history",
  WORKSPACE: "workspace",
  DIAGNOSTICS: "diagnostics",
  PERFORMANCE: "performance",
  SECURITY: "security",
  BUILD: "build",
  ACCEPTANCE: "acceptance",
});

export const ACCEPTANCE_EVIDENCE_TYPE = Object.freeze({
  STATIC_CONTRACT: "static-contract",
  MODULE_EXPORT: "module-export",
  ISOLATED_CHECK: "isolated-check",
  SOURCE_INSPECTION: "source-inspection",
  RUNTIME_VERIFICATION: "runtime-verification",
  BUILD_VERIFICATION: "build-verification",
  MANUAL_VERIFICATION: "manual-verification",
  NONE: "none",
});

const STATUS_VALUES = Object.freeze(Object.values(ACCEPTANCE_STATUS));

const SEVERITY_VALUES = Object.freeze(Object.values(ACCEPTANCE_SEVERITY));

const CATEGORY_VALUES = Object.freeze(Object.values(ACCEPTANCE_CATEGORY));

const EVIDENCE_VALUES = Object.freeze(Object.values(ACCEPTANCE_EVIDENCE_TYPE));

/* -------------------------------------------------------------------------- */
/* 03. Coordinate conventions                                                 */
/* -------------------------------------------------------------------------- */

export const BASIC_TOOLS_ACCEPTANCE_COORDINATES = Object.freeze({
  handedness: "right",
  upAxis: "Y",
  lengthUnit: "mm",
  angleUnit: "rad",
});

/* -------------------------------------------------------------------------- */
/* 04. Resource limits                                                        */
/* -------------------------------------------------------------------------- */

export const BASIC_TOOLS_ACCEPTANCE_LIMITS = Object.freeze({
  maximumCriteria: 256,
  maximumModules: 64,
  maximumExportsPerModule: 512,
  maximumIdentifierLength: 128,
  maximumMessageLength: 2000,
  maximumDetailsBytes: 16384,
  maximumReportBytes: 1048576,
  maximumDiagnosticChecks: 500,
  maximumCommandIdentifiers: 256,
  maximumSelfChecks: 64,
  maximumDeferredPhase3Steps: 5,
});

/* -------------------------------------------------------------------------- */
/* 05. Restricted capabilities                                                */
/* -------------------------------------------------------------------------- */

export const BASIC_TOOLS_ACCEPTANCE_RESTRICTIONS = Object.freeze({
  commandExecution: false,
  commandRegistration: false,
  commandHistoryExecution: false,
  transactionExecution: false,
  transactionCommit: false,
  transactionRollback: false,
  proposalApplication: false,
  objectMaterialization: false,
  workspaceMutation: false,
  zustandMutation: false,
  historyRecording: false,
  historyMutation: false,
  undoExecution: false,
  redoExecution: false,
  exactCadModeling: false,
  geometryGeneration: false,
  geometryWorkerExecution: false,
  openCascadeExecution: false,
  previewGeometryExecution: false,
  transformCommandExecution: false,
  objectCommandExecution: false,
  arrayCommandExecution: false,
  sketchPrimitiveExecution: false,
  sketchInteraction: false,
  snappingExecution: false,
  constraintSolving: false,
  geometryExport: false,
  manufacturingValidation: false,
  projectPersistence: false,
  projectIntegration: false,
  workspaceIntegration: false,
  backendIntegration: false,
});

export const REQUIRED_DISABLED_FEATURES = Object.freeze([
  "sketchPrimitiveExecution",
  "sketchInteraction",
  "transformCommandExecution",
  "objectCommandExecution",
  "arrayCommandExecution",
  "snappingExecution",
  "constraintSolving",
  "commandExecution",
  "commandHistoryExecution",
  "workspaceIntegration",
  "previewGeometryExecution",
  "exactCadModeling",
  "geometryWorkerExecution",
  "openCascadeExecution",
  "geometryExport",
  "manufacturingValidation",
  "projectPersistence",
  "projectIntegration",
  "backendIntegration",
]);

/* -------------------------------------------------------------------------- */
/* 06. Development roadmap                                                    */
/* -------------------------------------------------------------------------- */

/**
 * These counts represent the conversation's source-delivery
 * baseline, not verified repository contents.
 *
 * Step 5.7.5 is counted as delivered when this source is supplied.
 * Step 5.7.4 remains blocked.
 */

export const BASIC_TOOLS_PHASE_ROADMAP = Object.freeze([
  Object.freeze({
    id: "5.1",
    name: "Basic Tool Foundation",
    plannedSteps: 6,
    deliveredSteps: 6,
    blockedSteps: 0,
    technicalAcceptancePassed: false,
  }),
  Object.freeze({
    id: "5.2",
    name: "Sketch Primitive Engine",
    plannedSteps: 8,
    deliveredSteps: 8,
    blockedSteps: 0,
    technicalAcceptancePassed: false,
  }),
  Object.freeze({
    id: "5.3",
    name: "Sketch Workspace UI",
    plannedSteps: 6,
    deliveredSteps: 6,
    blockedSteps: 0,
    technicalAcceptancePassed: false,
  }),
  Object.freeze({
    id: "5.4",
    name: "Transform Commands",
    plannedSteps: 8,
    deliveredSteps: 8,
    blockedSteps: 0,
    technicalAcceptancePassed: false,
  }),
  Object.freeze({
    id: "5.5",
    name: "Snapping and Constraints",
    plannedSteps: 6,
    deliveredSteps: 6,
    blockedSteps: 0,
    technicalAcceptancePassed: false,
  }),
  Object.freeze({
    id: "5.6",
    name: "Object Tree and Command History",
    plannedSteps: 6,
    deliveredSteps: 6,
    blockedSteps: 0,
    technicalAcceptancePassed: false,
  }),
  Object.freeze({
    id: "5.7",
    name: "Integration and Acceptance",
    plannedSteps: 5,
    deliveredSteps: 4,
    blockedSteps: 1,
    technicalAcceptancePassed: false,
  }),
]);

export const BASIC_TOOLS_DEFERRED_STEPS = Object.freeze([
  Object.freeze({
    step: "5.7.4",
    filePath: "web/src/features/cad/pages/WorkspacePage.jsx",
    status: ACCEPTANCE_STATUS.BLOCKED,
    reason:
      "Existing workspace source and integration contracts are unavailable.",
    sourceReplacementAuthorized: false,
    technicalAcceptancePassed: false,
  }),
]);

export const PREVIOUS_PHASE_ACCEPTANCE = Object.freeze({
  phase1: "unverified",
  phase2: "unverified",
  phase3: "deferred",
  phase3DeferredStepCount: 5,
  phase3DeferredStepIdentifiersVerified: false,
  phase4: "pending",
  phase4DeliveredSteps: 28,
  phase4PlannedSteps: 28,
  phase4TechnicalAcceptancePassed: false,
  exactCadFeasibilityVerified: false,
});

/* -------------------------------------------------------------------------- */
/* 07. Internal utilities                                                     */
/* -------------------------------------------------------------------------- */

function deepFreeze(value) {
  if (value === null || typeof value !== "object" || Object.isFrozen(value)) {
    return value;
  }

  for (const child of Object.values(value)) {
    deepFreeze(child);
  }

  return Object.freeze(value);
}

function isPlainObject(value) {
  return utils.isBasicPlainObject(value);
}

function getByteLength(value) {
  const serialized = JSON.stringify(value);

  if (typeof serialized !== "string") {
    return 0;
  }

  return new TextEncoder().encode(serialized).length;
}

function cloneSerializable(value) {
  return JSON.parse(JSON.stringify(value));
}

function isIdentifier(value) {
  return (
    typeof value === "string" &&
    value.length > 0 &&
    value.length <= BASIC_TOOLS_ACCEPTANCE_LIMITS.maximumIdentifierLength &&
    /^[a-zA-Z0-9][a-zA-Z0-9._:-]*$/.test(value)
  );
}

function normalizeMessage(value) {
  if (typeof value !== "string") {
    return "No acceptance message provided.";
  }

  return value
    .trim()
    .slice(0, BASIC_TOOLS_ACCEPTANCE_LIMITS.maximumMessageLength);
}

function normalizeError(error) {
  return normalizeMessage(
    error instanceof Error ? error.message : String(error),
  );
}

function normalizeDetails(value) {
  if (value === undefined || value === null) {
    return null;
  }

  try {
    const validation = utils.validateBasicSerializablePayload(value);

    if (validation?.valid !== true || validation.complete === false) {
      return {
        omitted: true,
        reason: "NON_SERIALIZABLE_DETAILS",
      };
    }

    if (
      getByteLength(value) > BASIC_TOOLS_ACCEPTANCE_LIMITS.maximumDetailsBytes
    ) {
      return {
        omitted: true,
        reason: "DETAILS_BUDGET_EXCEEDED",
      };
    }

    return cloneSerializable(value);
  } catch {
    return {
      omitted: true,
      reason: "DETAILS_INSPECTION_FAILED",
    };
  }
}

function getPercentage(completed, total) {
  if (
    !Number.isFinite(completed) ||
    !Number.isFinite(total) ||
    completed < 0 ||
    total <= 0 ||
    completed > total
  ) {
    return 0;
  }

  return Number(((completed / total) * 100).toFixed(2));
}

function sortIdentifiers(values) {
  return [...values].sort((left, right) => {
    if (left === right) {
      return 0;
    }

    return left < right ? -1 : 1;
  });
}

function getDuplicates(values) {
  const seen = new Set();
  const duplicates = new Set();

  for (const value of values) {
    if (seen.has(value)) {
      duplicates.add(value);
    }

    seen.add(value);
  }

  return sortIdentifiers(duplicates);
}

function getDifference(left, right) {
  const rightSet = new Set(right);

  return sortIdentifiers(left.filter((value) => !rightSet.has(value)));
}

function getOwnDataProperty(target, key) {
  if (target === null || typeof target !== "object") {
    return {
      exists: false,
      value: undefined,
    };
  }

  const descriptor = Object.getOwnPropertyDescriptor(target, key);

  if (!descriptor || !Object.hasOwn(descriptor, "value")) {
    return {
      exists: false,
      value: undefined,
    };
  }

  return {
    exists: true,
    value: descriptor.value,
  };
}

/* -------------------------------------------------------------------------- */
/* 08. Acceptance criterion contract                                          */
/* -------------------------------------------------------------------------- */

export function createAcceptanceCriterion({
  id,
  phase,
  category,
  title,
  status = ACCEPTANCE_STATUS.UNVERIFIED,
  severity = ACCEPTANCE_SEVERITY.INFO,
  evidenceType = ACCEPTANCE_EVIDENCE_TYPE.NONE,
  required = true,
  message = "",
  details = null,
} = {}) {
  if (!isIdentifier(id)) {
    throw new TypeError("Invalid acceptance criterion identifier.");
  }

  if (!BASIC_TOOLS_PHASE_ROADMAP.some((item) => item.id === phase)) {
    throw new TypeError("Invalid acceptance phase.");
  }

  if (!CATEGORY_VALUES.includes(category)) {
    throw new TypeError("Invalid acceptance category.");
  }

  if (!STATUS_VALUES.includes(status)) {
    throw new TypeError("Invalid acceptance status.");
  }

  if (!SEVERITY_VALUES.includes(severity)) {
    throw new TypeError("Invalid acceptance severity.");
  }

  if (!EVIDENCE_VALUES.includes(evidenceType)) {
    throw new TypeError("Invalid acceptance evidence type.");
  }

  if (typeof required !== "boolean") {
    throw new TypeError("Required must be a boolean.");
  }

  if (
    status === ACCEPTANCE_STATUS.PASSED &&
    ![
      ACCEPTANCE_EVIDENCE_TYPE.STATIC_CONTRACT,
      ACCEPTANCE_EVIDENCE_TYPE.MODULE_EXPORT,
      ACCEPTANCE_EVIDENCE_TYPE.ISOLATED_CHECK,
    ].includes(evidenceType)
  ) {
    throw new TypeError("Passed criteria require supported local evidence.");
  }

  return deepFreeze({
    id,
    phase,
    category,
    title: normalizeMessage(title),
    status,
    severity,
    evidenceType,
    required,
    message: normalizeMessage(message),
    details: normalizeDetails(details),
    previewOnly: true,
    runtimeVerified: false,
    technicalAcceptancePassed: false,
    executionEnabled: false,
    workspaceMutated: false,
  });
}

function createPassedCriterion(input) {
  return createAcceptanceCriterion({
    ...input,
    status: ACCEPTANCE_STATUS.PASSED,
    severity: ACCEPTANCE_SEVERITY.INFO,
    evidenceType:
      input.evidenceType ?? ACCEPTANCE_EVIDENCE_TYPE.STATIC_CONTRACT,
  });
}

function createFailedCriterion(input) {
  return createAcceptanceCriterion({
    ...input,
    status: ACCEPTANCE_STATUS.FAILED,
    severity: input.severity ?? ACCEPTANCE_SEVERITY.ERROR,
    evidenceType:
      input.evidenceType ?? ACCEPTANCE_EVIDENCE_TYPE.STATIC_CONTRACT,
  });
}

function createUnverifiedCriterion(input) {
  return createAcceptanceCriterion({
    ...input,
    status: ACCEPTANCE_STATUS.UNVERIFIED,
    severity: ACCEPTANCE_SEVERITY.WARNING,
  });
}

function createBlockedCriterion(input) {
  return createAcceptanceCriterion({
    ...input,
    status: ACCEPTANCE_STATUS.BLOCKED,
    severity: ACCEPTANCE_SEVERITY.WARNING,
  });
}

/* -------------------------------------------------------------------------- */
/* 09. Criterion collection                                                   */
/* -------------------------------------------------------------------------- */

export function validateAcceptanceCriteria(criteria) {
  const issues = [];

  if (!Array.isArray(criteria)) {
    return deepFreeze({
      valid: false,
      issues: ["Acceptance criteria must be an array."],
    });
  }

  if (criteria.length === 0) {
    issues.push("Acceptance criteria cannot be empty.");
  }

  if (criteria.length > BASIC_TOOLS_ACCEPTANCE_LIMITS.maximumCriteria) {
    return deepFreeze({
      valid: false,
      issues: ["Acceptance criterion budget exceeded."],
    });
  }

  const serialization = utils.validateBasicSerializablePayload(criteria);

  if (serialization?.valid !== true || serialization.complete === false) {
    return deepFreeze({
      valid: false,
      issues: ["Acceptance criteria are not serializable."],
    });
  }

  const identifiers = [];

  for (const criterion of criteria) {
    if (!isPlainObject(criterion)) {
      issues.push("Invalid acceptance criterion.");
      continue;
    }

    if (!isIdentifier(criterion.id)) {
      issues.push("Invalid acceptance criterion identifier.");
    } else {
      identifiers.push(criterion.id);
    }

    if (!STATUS_VALUES.includes(criterion.status)) {
      issues.push(`Invalid status: ${criterion.id}`);
    }

    if (!CATEGORY_VALUES.includes(criterion.category)) {
      issues.push(`Invalid category: ${criterion.id}`);
    }

    if (!SEVERITY_VALUES.includes(criterion.severity)) {
      issues.push(`Invalid severity: ${criterion.id}`);
    }

    if (!EVIDENCE_VALUES.includes(criterion.evidenceType)) {
      issues.push(`Invalid evidence: ${criterion.id}`);
    }

    if (
      !BASIC_TOOLS_PHASE_ROADMAP.some((phase) => phase.id === criterion.phase)
    ) {
      issues.push(`Invalid phase: ${criterion.id}`);
    }

    if (typeof criterion.required !== "boolean") {
      issues.push(`Invalid required flag: ${criterion.id}`);
    }

    if (
      criterion.status === ACCEPTANCE_STATUS.PASSED &&
      ![
        ACCEPTANCE_EVIDENCE_TYPE.STATIC_CONTRACT,
        ACCEPTANCE_EVIDENCE_TYPE.MODULE_EXPORT,
        ACCEPTANCE_EVIDENCE_TYPE.ISOLATED_CHECK,
      ].includes(criterion.evidenceType)
    ) {
      issues.push(`Unsupported passed evidence: ${criterion.id}`);
    }

    if (
      criterion.previewOnly !== true ||
      criterion.executionEnabled !== false ||
      criterion.runtimeVerified !== false ||
      criterion.technicalAcceptancePassed !== false ||
      criterion.workspaceMutated !== false
    ) {
      issues.push(`Invalid restriction flags: ${criterion.id}`);
    }
  }

  const duplicates = getDuplicates(identifiers);

  if (duplicates.length > 0) {
    issues.push("Duplicate acceptance criterion identifiers.");
  }

  return deepFreeze({
    valid: issues.length === 0,
    issueCount: issues.length,
    issues,
    duplicateIdentifiers: duplicates,
    criterionCount: criteria.length,
  });
}

function createAcceptanceCollector() {
  const criteria = [];
  const identifiers = new Set();

  let complete = true;

  function add(criterion) {
    if (criteria.length >= BASIC_TOOLS_ACCEPTANCE_LIMITS.maximumCriteria) {
      complete = false;
      return false;
    }

    if (identifiers.has(criterion.id)) {
      complete = false;
      return false;
    }

    identifiers.add(criterion.id);
    criteria.push(criterion);

    return true;
  }

  function addMany(items) {
    for (const item of items) {
      add(item);
    }
  }

  function snapshot() {
    return {
      criteria: [...criteria],
      complete,
    };
  }

  return Object.freeze({
    add,
    addMany,
    snapshot,
  });
}

/* -------------------------------------------------------------------------- */
/* 10. Dependency definitions                                                 */
/* -------------------------------------------------------------------------- */

const ACCEPTANCE_MODULES = Object.freeze(
  [
    {
      id: "basic-tools-config",
      phase: "5.1",
      module: config,
      requiredExports: [
        "BASIC_TOOLS_DEFAULT_CONFIG",
        "BASIC_TOOLS_FEATURES",
        "BASIC_TOOLS_COORDINATES",
        "validateBasicToolsConfig",
      ],
    },
    {
      id: "basic-tools-constants",
      phase: "5.1",
      module: constants,
      requiredExports: [
        "BASIC_COMMAND_ID",
        "BASIC_COMMAND_STATUS",
        "validateBasicToolsConstants",
      ],
    },
    {
      id: "basic-tools-utils",
      phase: "5.1",
      module: utils,
      requiredExports: [
        "isBasicPlainObject",
        "validateBasicSerializablePayload",
        "validateBasicResourceBudget",
      ],
    },
    {
      id: "workspace-utils",
      phase: "5.1",
      module: workspaceUtils,
      requiredExports: ["validateWorkspaceTransform"],
    },
    {
      id: "command-types",
      phase: "5.1",
      module: commandTypes,
      requiredExports: [
        "COMMAND_TYPE",
        "COMMAND_STATUS",
        "createCommandDescriptor",
        "validateCommandDescriptor",
      ],
    },
    {
      id: "command-registry",
      phase: "5.1",
      module: commandRegistry,
      requiredExports: ["commandRegistry"],
    },
    {
      id: "command-validation",
      phase: "5.1",
      module: commandValidation,
      requiredExports: [
        "validateRegisteredCommand",
        "validateCommandWorkspaceSnapshot",
        "validateCommandContext",
      ],
    },
    {
      id: "sketch-types",
      phase: "5.2",
      module: sketchTypes,
      requiredExports: [
        "createSketchEntity",
        "validateSketchEntity",
        "createSketchConstructionPlane",
        "validateSketchConstructionPlane",
      ],
    },
    {
      id: "sketch-utils",
      phase: "5.2",
      module: sketchUtils,
      requiredExports: [],
    },
    {
      id: "line",
      phase: "5.2",
      module: line,
      requiredExports: [],
    },
    {
      id: "polyline",
      phase: "5.2",
      module: polyline,
      requiredExports: [],
    },
    {
      id: "circle",
      phase: "5.2",
      module: circle,
      requiredExports: [],
    },
    {
      id: "arc",
      phase: "5.2",
      module: arc,
      requiredExports: [],
    },
    {
      id: "ellipse",
      phase: "5.2",
      module: ellipse,
      requiredExports: [],
    },
    {
      id: "spline",
      phase: "5.2",
      module: spline,
      requiredExports: [],
    },
    {
      id: "move-command",
      phase: "5.4",
      module: moveCommand,
      requiredExports: [],
    },
    {
      id: "rotate-command",
      phase: "5.4",
      module: rotateCommand,
      requiredExports: [
        "validateRotateTransform",
        "validateRotateSelection",
        "validateRotateWorkspaceSnapshot",
      ],
    },
    {
      id: "scale-command",
      phase: "5.4",
      module: scaleCommand,
      requiredExports: ["getScaleObjectWorldBasis", "validateResultScale"],
    },
    {
      id: "mirror-command",
      phase: "5.4",
      module: mirrorCommand,
      requiredExports: [],
    },
    {
      id: "duplicate-command",
      phase: "5.4",
      module: duplicateCommand,
      requiredExports: [],
    },
    {
      id: "delete-command",
      phase: "5.4",
      module: deleteCommand,
      requiredExports: [],
    },
    {
      id: "rectangular-array-command",
      phase: "5.4",
      module: rectangularArrayCommand,
      requiredExports: [],
    },
    {
      id: "polar-array-command",
      phase: "5.4",
      module: polarArrayCommand,
      requiredExports: [],
    },
    {
      id: "snap-config",
      phase: "5.5",
      module: snapConfig,
      requiredExports: [],
    },
    {
      id: "snap-utils",
      phase: "5.5",
      module: snapUtils,
      requiredExports: [],
    },
    {
      id: "snap-engine",
      phase: "5.5",
      module: snapEngine,
      requiredExports: [],
    },
    {
      id: "constraint-types",
      phase: "5.5",
      module: constraintTypes,
      requiredExports: [],
    },
    {
      id: "constraint-validation",
      phase: "5.5",
      module: constraintValidation,
      requiredExports: [],
    },
    {
      id: "object-commands",
      phase: "5.6",
      module: objectCommands,
      requiredExports: [
        "OBJECT_COMMAND_TYPE",
        "validateObjectCommandDescriptor",
        "validateObjectCommandSnapshot",
      ],
    },
    {
      id: "command-executor",
      phase: "5.6",
      module: commandExecutor,
      requiredExports: [],
    },
    {
      id: "command-transaction",
      phase: "5.6",
      module: commandTransaction,
      requiredExports: [],
    },
    {
      id: "command-history",
      phase: "5.6",
      module: commandHistory,
      requiredExports: [
        "validateCommandHistorySnapshot",
        "validateCommandHistoryCompatibility",
        "validateCommandHistoryRevisionToken",
        "getCommandHistoryStatistics",
        "inspectCommandHistoryUndoEligibility",
        "inspectCommandHistoryRedoEligibility",
      ],
    },
    {
      id: "basic-tools-diagnostics",
      phase: "5.7",
      module: basicToolsDiagnostics,
      requiredExports: [],
    },
    {
      id: "sketch-diagnostics",
      phase: "5.7",
      module: sketchDiagnostics,
      requiredExports: [],
    },
    {
      id: "command-diagnostics",
      phase: "5.7",
      module: commandDiagnostics,
      requiredExports: [
        "inspectCommandConfiguration",
        "inspectCommandDiagnosticRestrictions",
        "inspectCommandIdentifierCompatibility",
        "inspectCommandLifecycleCompatibility",
      ],
    },
  ].map((entry) =>
    Object.freeze({
      ...entry,
      requiredExports: Object.freeze(entry.requiredExports),
    }),
  ),
);

export const BASIC_TOOLS_ACCEPTANCE_MODULE_IDS = Object.freeze(
  ACCEPTANCE_MODULES.map((entry) => entry.id),
);

/* -------------------------------------------------------------------------- */
/* 11. Dependency inspection                                                  */
/* -------------------------------------------------------------------------- */

export function inspectAcceptanceModule(moduleId) {
  const definition = ACCEPTANCE_MODULES.find((entry) => entry.id === moduleId);

  if (!definition) {
    return deepFreeze({
      moduleId: null,
      available: false,
      exportPresenceVerified: false,
      semanticCompatibilityVerified: false,
      reason: "UNKNOWN_MODULE",
      executionInvoked: false,
    });
  }

  try {
    const exports = sortIdentifiers(Object.keys(definition.module));

    const missingExports = definition.requiredExports.filter(
      (name) => !Object.hasOwn(definition.module, name),
    );

    const exceedsBudget =
      exports.length > BASIC_TOOLS_ACCEPTANCE_LIMITS.maximumExportsPerModule;

    return deepFreeze({
      moduleId,
      phase: definition.phase,
      available: true,
      exportCount: exports.length,
      exports: exports.slice(
        0,
        BASIC_TOOLS_ACCEPTANCE_LIMITS.maximumExportsPerModule,
      ),
      requiredExports: [...definition.requiredExports],
      missingExports,
      exceedsBudget,
      exportPresenceVerified:
        definition.requiredExports.length > 0 &&
        missingExports.length === 0 &&
        !exceedsBudget,
      semanticCompatibilityVerified: false,
      executionInvoked: false,
    });
  } catch (error) {
    return deepFreeze({
      moduleId,
      phase: definition.phase,
      available: false,
      exportPresenceVerified: false,
      semanticCompatibilityVerified: false,
      error: normalizeError(error),
      executionInvoked: false,
    });
  }
}

export function inspectAcceptanceDependencies() {
  return deepFreeze(
    BASIC_TOOLS_ACCEPTANCE_MODULE_IDS.slice(
      0,
      BASIC_TOOLS_ACCEPTANCE_LIMITS.maximumModules,
    ).map(inspectAcceptanceModule),
  );
}

export function verifyAcceptanceDependencies() {
  return deepFreeze(
    inspectAcceptanceDependencies().map((module) => {
      const input = {
        id: `dependency.${module.moduleId}`,
        phase: module.phase,
        category: ACCEPTANCE_CATEGORY.CONTRACTS,
        title: `${module.moduleId} export inspection`,
        evidenceType: ACCEPTANCE_EVIDENCE_TYPE.MODULE_EXPORT,
        details: module,
      };

      if (
        !module.available ||
        module.exceedsBudget ||
        module.missingExports?.length > 0
      ) {
        return createFailedCriterion({
          ...input,
          message: "Expected module exports are unavailable.",
        });
      }

      if (!module.exportPresenceVerified) {
        return createUnverifiedCriterion({
          ...input,
          message:
            "Module imported; exact export and semantic contracts remain unverified.",
        });
      }

      return createPassedCriterion({
        ...input,
        message:
          "Expected export names are present. Runtime compatibility remains pending.",
      });
    }),
  );
}

/* -------------------------------------------------------------------------- */
/* 12. Configuration verification                                             */
/* -------------------------------------------------------------------------- */

export function verifyBasicToolsConfiguration() {
  const criteria = [];

  try {
    const result = config.validateBasicToolsConfig(
      config.BASIC_TOOLS_DEFAULT_CONFIG,
    );

    const input = {
      id: "foundation.configuration",
      phase: "5.1",
      category: ACCEPTANCE_CATEGORY.CONFIGURATION,
      title: "Basic Tools configuration",
      details: result,
    };

    criteria.push(
      result?.valid === true
        ? createPassedCriterion({
            ...input,
            message: "Configuration validator accepted the defaults.",
          })
        : createFailedCriterion({
            ...input,
            message: "Configuration validation failed.",
          }),
    );
  } catch (error) {
    criteria.push(
      createFailedCriterion({
        id: "foundation.configuration",
        phase: "5.1",
        category: ACCEPTANCE_CATEGORY.CONFIGURATION,
        title: "Basic Tools configuration",
        message: normalizeError(error),
      }),
    );
  }

  const mismatches = Object.entries(BASIC_TOOLS_ACCEPTANCE_COORDINATES)
    .filter(
      ([key, expected]) => config.BASIC_TOOLS_COORDINATES?.[key] !== expected,
    )
    .map(([key, expected]) => ({
      key,
      expected,
      actual: config.BASIC_TOOLS_COORDINATES?.[key] ?? null,
    }));

  const coordinateInput = {
    id: "foundation.coordinates",
    phase: "5.1",
    category: ACCEPTANCE_CATEGORY.CONFIGURATION,
    title: "Coordinate and unit conventions",
    details: { mismatches },
  };

  criteria.push(
    mismatches.length === 0
      ? createPassedCriterion({
          ...coordinateInput,
          message: "Right-handed Y-up, mm and rad conventions match.",
        })
      : createFailedCriterion({
          ...coordinateInput,
          severity: ACCEPTANCE_SEVERITY.CRITICAL,
          message: "Coordinate convention mismatch detected.",
        }),
  );

  try {
    const result = constants.validateBasicToolsConstants();

    const input = {
      id: "foundation.constants",
      phase: "5.1",
      category: ACCEPTANCE_CATEGORY.CONSTANTS,
      title: "Basic Tools constants",
      details: result,
    };

    criteria.push(
      result?.valid === true
        ? createPassedCriterion({
            ...input,
            message: "Shared constants validator accepted the definitions.",
          })
        : createFailedCriterion({
            ...input,
            message: "Shared constants validation failed.",
          }),
    );
  } catch (error) {
    criteria.push(
      createFailedCriterion({
        id: "foundation.constants",
        phase: "5.1",
        category: ACCEPTANCE_CATEGORY.CONSTANTS,
        title: "Basic Tools constants",
        message: normalizeError(error),
      }),
    );
  }

  return deepFreeze(criteria);
}

/* -------------------------------------------------------------------------- */
/* 13. Restricted capability verification                                     */
/* -------------------------------------------------------------------------- */

export function verifyRestrictedCapabilities() {
  const criteria = REQUIRED_DISABLED_FEATURES.map((capability) => {
    const property = getOwnDataProperty(
      config.BASIC_TOOLS_FEATURES,
      capability,
    );

    const input = {
      id: `restriction.${capability}`,
      phase: "5.7",
      category: ACCEPTANCE_CATEGORY.SECURITY,
      title: `${capability} restriction`,
    };

    if (!property.exists) {
      return createUnverifiedCriterion({
        ...input,
        message: "Required capability flag is unavailable.",
      });
    }

    if (property.value !== false) {
      return createFailedCriterion({
        ...input,
        severity: ACCEPTANCE_SEVERITY.CRITICAL,
        message: "Restricted capability is not explicitly disabled.",
        details: {
          capability,
          actual: property.value,
        },
      });
    }

    return createPassedCriterion({
      ...input,
      message: "Capability is explicitly disabled in configuration.",
    });
  });

  const sectionNames = ["commands", "history"];

  for (const section of sectionNames) {
    const enabled = config.BASIC_TOOLS_DEFAULT_CONFIG?.[section]?.enabled;

    const input = {
      id: `restriction.section.${section}`,
      phase: "5.7",
      category: ACCEPTANCE_CATEGORY.SECURITY,
      title: `${section} execution configuration`,
    };

    criteria.push(
      enabled === false
        ? createPassedCriterion({
            ...input,
            message: "Execution configuration is disabled.",
          })
        : createFailedCriterion({
            ...input,
            severity: ACCEPTANCE_SEVERITY.CRITICAL,
            message: "Execution configuration is not explicitly disabled.",
            details: {
              actual: enabled ?? null,
            },
          }),
    );
  }

  const moduleFlags = [
    {
      id: "object-execution",
      module: objectCommands,
      key: "OBJECT_COMMANDS_EXECUTION_ENABLED",
    },
    {
      id: "object-materialization",
      module: objectCommands,
      key: "OBJECT_COMMANDS_MATERIALIZATION_ENABLED",
    },
    {
      id: "sketch-execution",
      module: sketchTypes,
      key: "SKETCH_EXECUTION_ENABLED",
    },
    {
      id: "history-execution",
      module: commandHistory,
      key: "COMMAND_HISTORY_EXECUTION_ENABLED",
    },
    {
      id: "history-recording",
      module: commandHistory,
      key: "COMMAND_HISTORY_RECORDING_ENABLED",
    },
    {
      id: "history-undo",
      module: commandHistory,
      key: "COMMAND_HISTORY_UNDO_ENABLED",
    },
    {
      id: "history-redo",
      module: commandHistory,
      key: "COMMAND_HISTORY_REDO_ENABLED",
    },
    {
      id: "history-persistence",
      module: commandHistory,
      key: "COMMAND_HISTORY_PERSISTENCE_ENABLED",
    },
  ];

  for (const definition of moduleFlags) {
    const input = {
      id: `restriction.module.${definition.id}`,
      phase: "5.7",
      category: ACCEPTANCE_CATEGORY.SECURITY,
      title: definition.key,
    };

    const property = getOwnDataProperty(definition.module, definition.key);

    if (!property.exists) {
      criteria.push(
        createUnverifiedCriterion({
          ...input,
          message: "Expected module restriction flag is unavailable.",
        }),
      );

      continue;
    }

    criteria.push(
      property.value === false
        ? createPassedCriterion({
            ...input,
            message: "Module restriction flag is disabled.",
          })
        : createFailedCriterion({
            ...input,
            severity: ACCEPTANCE_SEVERITY.CRITICAL,
            message: "Module restriction flag is not disabled.",
          }),
    );
  }

  return deepFreeze(criteria);
}

/* -------------------------------------------------------------------------- */
/* 14. Command identifier compatibility                                       */
/* -------------------------------------------------------------------------- */

export function inspectAcceptanceIdentifiers(collection) {
  if (!isPlainObject(collection)) {
    return deepFreeze({
      valid: false,
      identifiers: [],
      duplicates: [],
      invalidEntries: [],
      reason: "INVALID_IDENTIFIER_COLLECTION",
    });
  }

  const entries = Object.entries(collection);

  if (
    entries.length > BASIC_TOOLS_ACCEPTANCE_LIMITS.maximumCommandIdentifiers
  ) {
    return deepFreeze({
      valid: false,
      identifiers: [],
      duplicates: [],
      invalidEntries: [],
      reason: "IDENTIFIER_BUDGET_EXCEEDED",
    });
  }

  const identifiers = [];
  const invalidEntries = [];

  for (const [key, value] of entries) {
    if (!isIdentifier(value)) {
      invalidEntries.push(key);
      continue;
    }

    identifiers.push(value);
  }

  const duplicates = getDuplicates(identifiers);

  return deepFreeze({
    valid:
      identifiers.length > 0 &&
      invalidEntries.length === 0 &&
      duplicates.length === 0,
    identifiers: sortIdentifiers(identifiers),
    duplicates,
    invalidEntries,
  });
}

export function compareAcceptanceIdentifierCollections(left, right) {
  const leftReport = inspectAcceptanceIdentifiers(left);
  const rightReport = inspectAcceptanceIdentifiers(right);

  const leftOnly = getDifference(
    leftReport.identifiers,
    rightReport.identifiers,
  );

  const rightOnly = getDifference(
    rightReport.identifiers,
    leftReport.identifiers,
  );

  return deepFreeze({
    valid:
      leftReport.valid &&
      rightReport.valid &&
      leftOnly.length === 0 &&
      rightOnly.length === 0,
    left: leftReport,
    right: rightReport,
    leftOnly,
    rightOnly,
    automaticMappingEnabled: false,
    automaticMigrationEnabled: false,
    automaticAliasRegistrationEnabled: false,
  });
}

export function verifyCommandIdentifierCompatibility() {
  const result = compareAcceptanceIdentifierCollections(
    constants.BASIC_COMMAND_ID,
    commandTypes.COMMAND_TYPE,
  );

  const input = {
    id: "foundation.command-identifiers",
    phase: "5.1",
    category: ACCEPTANCE_CATEGORY.CONTRACTS,
    title: "Command identifier compatibility",
    details: result,
  };

  return result.valid
    ? createPassedCriterion({
        ...input,
        message: "Shared command identifier sets match.",
      })
    : createFailedCriterion({
        ...input,
        message:
          "Command identifier mismatch detected. Explicit contract reconciliation is required.",
      });
}

/* -------------------------------------------------------------------------- */
/* 15. Command lifecycle compatibility                                        */
/* -------------------------------------------------------------------------- */

export function verifyCommandLifecycleCompatibility() {
  const result = compareAcceptanceIdentifierCollections(
    constants.BASIC_COMMAND_STATUS,
    commandTypes.COMMAND_STATUS,
  );

  const input = {
    id: "foundation.command-lifecycle",
    phase: "5.1",
    category: ACCEPTANCE_CATEGORY.CONTRACTS,
    title: "Command lifecycle compatibility",
    details: result,
  };

  return result.valid
    ? createPassedCriterion({
        ...input,
        message:
          "Lifecycle status identifiers match. Transition semantics remain unverified.",
      })
    : createFailedCriterion({
        ...input,
        message:
          "Lifecycle status definitions differ. No automatic mapping has been applied.",
      });
}

/* -------------------------------------------------------------------------- */
/* 16. Serialization verification                                             */
/* -------------------------------------------------------------------------- */

export function verifyAcceptanceSerialization() {
  const circular = {};
  circular.self = circular;

  const fixtures = [
    {
      id: "plain-object",
      expected: true,
      value: {
        id: "acceptance-fixture",
        position: { x: 0, y: 0, z: 0 },
      },
    },
    {
      id: "non-finite",
      expected: false,
      value: { value: Infinity },
    },
    {
      id: "undefined",
      expected: false,
      value: { value: undefined },
    },
    {
      id: "function",
      expected: false,
      value: { value: () => null },
    },
    {
      id: "native-object",
      expected: false,
      value: { value: new Date(0) },
    },
    {
      id: "sparse-array",
      expected: false,
      value: new Array(3),
    },
    {
      id: "circular-reference",
      expected: false,
      value: circular,
    },
  ];

  return deepFreeze(
    fixtures.map((fixture) => {
      const input = {
        id: `serialization.${fixture.id}`,
        phase: "5.1",
        category: ACCEPTANCE_CATEGORY.UTILITIES,
        title: `Serialization: ${fixture.id}`,
        evidenceType: ACCEPTANCE_EVIDENCE_TYPE.ISOLATED_CHECK,
      };

      try {
        const result = utils.validateBasicSerializablePayload(fixture.value);

        const actual = result?.valid === true;

        return actual === fixture.expected
          ? createPassedCriterion({
              ...input,
              message: "Serialization behavior matches expectations.",
              details: {
                expected: fixture.expected,
                actual,
              },
            })
          : createFailedCriterion({
              ...input,
              message: "Unexpected serialization behavior.",
              details: {
                expected: fixture.expected,
                actual,
              },
            });
      } catch (error) {
        return createFailedCriterion({
          ...input,
          message: normalizeError(error),
        });
      }
    }),
  );
}

/* -------------------------------------------------------------------------- */
/* 17. Resource budget verification                                           */
/* -------------------------------------------------------------------------- */

export function verifyAcceptanceResourceBudgets() {
  const limits = {
    objects: config.BASIC_TOOLS_OBJECT_CONFIG.maximumObjects,
    selectedObjects: config.BASIC_TOOLS_OBJECT_CONFIG.maximumSelectionSize,
    generatedObjects: config.BASIC_TOOLS_ARRAY_CONFIG.maximumGeneratedObjects,
    previewObjects: config.BASIC_TOOLS_PREVIEW_CONFIG.maximumPreviewObjects,
    previewVertices: config.BASIC_TOOLS_PREVIEW_CONFIG.maximumPreviewVertices,
    affectedObjects: config.BASIC_TOOLS_COMMAND_CONFIG.maximumAffectedObjects,
    commandsPerTransaction:
      config.BASIC_TOOLS_COMMAND_CONFIG.maximumCommandsPerTransaction,
    registeredCommands:
      config.BASIC_TOOLS_COMMAND_CONFIG.maximumRegisteredCommands,
  };

  const fixtures = [
    {
      id: "empty",
      resources: {},
      expected: true,
    },
    {
      id: "valid-objects",
      resources: { objects: 1 },
      expected: true,
    },
    {
      id: "negative-objects",
      resources: { objects: -1 },
      expected: false,
    },
    {
      id: "fractional-objects",
      resources: { objects: 1.5 },
      expected: false,
    },
    {
      id: "excessive-objects",
      resources: {
        objects: Number.MAX_SAFE_INTEGER,
      },
      expected: false,
    },
    {
      id: "unknown-resource",
      resources: {
        unsupportedResource: 1,
      },
      expected: false,
    },
  ];

  const criteria = fixtures.map((fixture) => {
    const input = {
      id: `resources.${fixture.id}`,
      phase: "5.7",
      category: ACCEPTANCE_CATEGORY.PERFORMANCE,
      title: `Resource budget: ${fixture.id}`,
      evidenceType: ACCEPTANCE_EVIDENCE_TYPE.ISOLATED_CHECK,
    };

    try {
      const usage = {
        ...Object.fromEntries(Object.keys(limits).map((key) => [key, 0])),
        ...fixture.resources,
      };
      const result = utils.validateBasicResourceBudget(usage, limits);

      const actual = result?.valid === true;

      return actual === fixture.expected
        ? createPassedCriterion({
            ...input,
            message: "Resource validation matches expectations.",
          })
        : createFailedCriterion({
            ...input,
            message: "Unexpected resource validation behavior.",
            details: {
              expected: fixture.expected,
              actual,
            },
          });
    } catch (error) {
      return createFailedCriterion({
        ...input,
        message: normalizeError(error),
      });
    }
  });

  const expectedLimits = [
    "objects",
    "selectedObjects",
    "generatedObjects",
    "previewObjects",
    "previewVertices",
    "affectedObjects",
    "commandsPerTransaction",
    "registeredCommands",
  ];

  const invalidLimits = expectedLimits.filter(
    (key) => !Number.isSafeInteger(limits?.[key]) || limits[key] <= 0,
  );

  const limitInput = {
    id: "resources.configured-limits",
    phase: "5.7",
    category: ACCEPTANCE_CATEGORY.PERFORMANCE,
    title: "Configured resource limits",
    details: { invalidLimits },
  };

  criteria.push(
    invalidLimits.length === 0
      ? createPassedCriterion({
          ...limitInput,
          message: "Expected resource limits are positive safe integers.",
        })
      : createFailedCriterion({
          ...limitInput,
          message: "Invalid or missing resource limits.",
        }),
  );

  return deepFreeze(criteria);
}

/* -------------------------------------------------------------------------- */
/* 18. Transform contract verification                                        */
/* -------------------------------------------------------------------------- */

export function verifyAcceptanceTransformContracts() {
  const validTransform = {
    position: { x: 0, y: 0, z: 0 },
    rotation: { x: 0, y: 0, z: 0 },
    scale: { x: 1, y: 1, z: 1 },
  };

  const fixtures = [
    {
      id: "identity",
      value: validTransform,
      expected: true,
    },
    {
      id: "zero-scale",
      value: {
        ...validTransform,
        scale: { x: 0, y: 1, z: 1 },
      },
      expected: false,
    },
    {
      id: "negative-scale",
      value: {
        ...validTransform,
        scale: { x: -1, y: 1, z: 1 },
      },
      expected: false,
    },
    {
      id: "non-finite-position",
      value: {
        ...validTransform,
        position: { x: Infinity, y: 0, z: 0 },
      },
      expected: false,
    },
  ];

  return deepFreeze(
    fixtures.map((fixture) => {
      const input = {
        id: `transform.${fixture.id}`,
        phase: "5.4",
        category: ACCEPTANCE_CATEGORY.TRANSFORMS,
        title: `Transform contract: ${fixture.id}`,
        evidenceType: ACCEPTANCE_EVIDENCE_TYPE.ISOLATED_CHECK,
      };

      try {
        const result = workspaceUtils.validateWorkspaceTransform(fixture.value);

        const actual = result?.valid === true;

        return actual === fixture.expected
          ? createPassedCriterion({
              ...input,
              message: "Transform validation matches expectations.",
            })
          : createFailedCriterion({
              ...input,
              message: "Unexpected transform validation behavior.",
              details: {
                expected: fixture.expected,
                actual,
              },
            });
      } catch (error) {
        return createFailedCriterion({
          ...input,
          message: normalizeError(error),
        });
      }
    }),
  );
}

/* -------------------------------------------------------------------------- */
/* 19. Sketch contract verification                                            */
/* -------------------------------------------------------------------------- */

export function verifyAcceptanceSketchContracts() {
  const criteria = [];

  for (const type of ["XY", "XZ", "YZ"]) {
    const input = {
      id: `sketch.plane.${type}`,
      phase: "5.2",
      category: ACCEPTANCE_CATEGORY.SKETCH,
      title: `${type} construction plane`,
      evidenceType: ACCEPTANCE_EVIDENCE_TYPE.ISOLATED_CHECK,
    };

    try {
      const plane = sketchTypes.createSketchConstructionPlane({
        id: `acceptance-plane-${type.toLowerCase()}`,
        type,
        origin: [0, 0, 0],
      });

      const validation = sketchTypes.validateSketchConstructionPlane(plane);

      const valid =
        validation?.valid === true &&
        plane.handedness === "right" &&
        plane.upAxis === "Y" &&
        plane.lengthUnit === "mm";

      criteria.push(
        valid
          ? createPassedCriterion({
              ...input,
              message: "Construction plane contract is valid.",
            })
          : createFailedCriterion({
              ...input,
              message: "Construction plane contract validation failed.",
            }),
      );
    } catch (error) {
      criteria.push(
        createFailedCriterion({
          ...input,
          message: normalizeError(error),
        }),
      );
    }
  }

  return deepFreeze(criteria);
}

/* -------------------------------------------------------------------------- */
/* 20. Read-only diagnostic adapters                                          */
/* -------------------------------------------------------------------------- */

/**
 * Only previously confirmed pure diagnostic functions are called.
 * Unknown diagnostic entry points are not guessed or invoked.
 */

const CONFIRMED_DIAGNOSTIC_PROVIDERS = Object.freeze([
  Object.freeze({
    id: "configuration",
    run: commandDiagnostics.inspectCommandConfiguration,
  }),
  Object.freeze({
    id: "restrictions",
    run: commandDiagnostics.inspectCommandDiagnosticRestrictions,
  }),
  Object.freeze({
    id: "identifiers",
    run: () => {
      const result = commandDiagnostics.inspectCommandIdentifierCompatibility();

      return [
        {
          id: "command:identifiers:compatibility",
          status: result.valid
            ? ACCEPTANCE_STATUS.PASSED
            : ACCEPTANCE_STATUS.FAILED,
          message: result.valid
            ? "Command identifiers are compatible."
            : "Command identifier reconciliation remains pending.",
          details: result,
          executionEnabled: false,
          mutationEnabled: false,
          technicalAcceptanceGranted: false,
        },
      ];
    },
  }),
  Object.freeze({
    id: "lifecycle",
    run: () => {
      const result = commandDiagnostics.inspectCommandLifecycleCompatibility();

      return [
        {
          id: "command:lifecycle:compatibility",
          status: result.valid
            ? ACCEPTANCE_STATUS.PASSED
            : ACCEPTANCE_STATUS.FAILED,
          message: result.valid
            ? "Command lifecycle identifiers are compatible."
            : "Command lifecycle reconciliation remains pending.",
          details: result,
          executionEnabled: false,
          mutationEnabled: false,
          technicalAcceptanceGranted: false,
        },
      ];
    },
  }),
]);

export function inspectDiagnosticProvider(providerId) {
  const provider = CONFIRMED_DIAGNOSTIC_PROVIDERS.find(
    (entry) => entry.id === providerId,
  );

  if (!provider || typeof provider.run !== "function") {
    return deepFreeze({
      providerId: isIdentifier(providerId) ? providerId : null,
      valid: false,
      status: ACCEPTANCE_STATUS.UNVERIFIED,
      checks: [],
      reason: "PROVIDER_UNAVAILABLE",
      executionInvoked: false,
    });
  }

  try {
    const result = provider.run();

    if (
      !Array.isArray(result) ||
      result.length === 0 ||
      result.length > BASIC_TOOLS_ACCEPTANCE_LIMITS.maximumDiagnosticChecks
    ) {
      return deepFreeze({
        providerId,
        valid: false,
        status: ACCEPTANCE_STATUS.FAILED,
        checks: [],
        reason: "INVALID_DIAGNOSTIC_RESULT",
        executionInvoked: false,
      });
    }

    const serialization = utils.validateBasicSerializablePayload(result);

    if (serialization?.valid !== true || serialization.complete === false) {
      throw new TypeError("Diagnostic result is not serializable.");
    }

    const identifiers = [];

    const checks = result.map((check) => {
      if (
        !isPlainObject(check) ||
        !isIdentifier(check.id) ||
        !STATUS_VALUES.includes(check.status) ||
        check.executionEnabled !== false ||
        check.mutationEnabled !== false ||
        check.technicalAcceptanceGranted !== false
      ) {
        throw new TypeError("Invalid diagnostic check contract.");
      }

      identifiers.push(check.id);

      return {
        id: check.id,
        status: check.status,
        message: normalizeMessage(check.message),
      };
    });

    if (getDuplicates(identifiers).length > 0) {
      throw new TypeError("Duplicate diagnostic identifiers.");
    }

    const failed = checks.filter(
      (check) => check.status === ACCEPTANCE_STATUS.FAILED,
    ).length;

    const allPassed = checks.every(
      (check) => check.status === ACCEPTANCE_STATUS.PASSED,
    );

    return deepFreeze({
      providerId,
      valid: true,
      status:
        failed > 0
          ? ACCEPTANCE_STATUS.FAILED
          : allPassed
            ? ACCEPTANCE_STATUS.PASSED
            : ACCEPTANCE_STATUS.UNVERIFIED,
      checkCount: checks.length,
      failedCount: failed,
      checks,
      executionInvoked: false,
      diagnosticFunctionInvoked: true,
      technicalAcceptancePassed: false,
    });
  } catch (error) {
    return deepFreeze({
      providerId,
      valid: false,
      status: ACCEPTANCE_STATUS.FAILED,
      checks: [],
      reason: normalizeError(error),
      executionInvoked: false,
    });
  }
}

export function verifyDiagnosticProviders() {
  const criteria = CONFIRMED_DIAGNOSTIC_PROVIDERS.map((provider) => {
    const report = inspectDiagnosticProvider(provider.id);

    const input = {
      id: `diagnostics.command.${provider.id}`,
      phase: "5.7",
      category: ACCEPTANCE_CATEGORY.DIAGNOSTICS,
      title: `Command diagnostics: ${provider.id}`,
      evidenceType: ACCEPTANCE_EVIDENCE_TYPE.ISOLATED_CHECK,
      details: report,
    };

    if (report.status === ACCEPTANCE_STATUS.PASSED) {
      return createPassedCriterion({
        ...input,
        message: "Confirmed diagnostic provider checks passed.",
      });
    }

    if (report.status === ACCEPTANCE_STATUS.FAILED) {
      return createFailedCriterion({
        ...input,
        message: "Diagnostic provider reported a failure.",
      });
    }

    return createUnverifiedCriterion({
      ...input,
      message: "Diagnostic provider remains partially unverified.",
    });
  });

  criteria.push(
    createUnverifiedCriterion({
      id: "diagnostics.basic-tools.semantic",
      phase: "5.7",
      category: ACCEPTANCE_CATEGORY.DIAGNOSTICS,
      title: "Basic Tools diagnostic aggregation",
      message: "Exact aggregation API requires source inspection.",
      details: {
        imported: Object.keys(basicToolsDiagnostics).length > 0,
        providerInvoked: false,
      },
    }),
    createUnverifiedCriterion({
      id: "diagnostics.sketch.semantic",
      phase: "5.7",
      category: ACCEPTANCE_CATEGORY.DIAGNOSTICS,
      title: "Sketch diagnostic aggregation",
      message: "Exact aggregation API requires source inspection.",
      details: {
        imported: Object.keys(sketchDiagnostics).length > 0,
        providerInvoked: false,
      },
    }),
  );

  return deepFreeze(criteria);
}

/* -------------------------------------------------------------------------- */
/* 21. Outstanding technical acceptance criteria                              */
/* -------------------------------------------------------------------------- */

const PENDING_CRITERIA = Object.freeze(
  [
    // Phase 5.1
    [
      "5.1",
      "contracts",
      "payload-compatibility",
      "Canonical command payload compatibility",
    ],
    [
      "5.1",
      "contracts",
      "lifecycle-transitions",
      "Deterministic command lifecycle transitions",
    ],
    [
      "5.1",
      "registry",
      "registry-routing",
      "Registry routing and duplicate prevention",
    ],
    [
      "5.1",
      "contracts",
      "context-compatibility",
      "Command context and permission compatibility",
    ],
    [
      "5.1",
      "contracts",
      "workspace-revision",
      "Workspace and object revision protection",
    ],

    // Phase 5.2
    [
      "5.2",
      "sketch",
      "line",
      "Line primitive geometry and degeneracy validation",
    ],
    [
      "5.2",
      "sketch",
      "polyline",
      "Polyline closure and duplicate point prevention",
    ],
    [
      "5.2",
      "sketch",
      "circle",
      "Circle radius and preview descriptor validation",
    ],
    ["5.2", "sketch", "arc", "Arc sweep and angular boundary validation"],
    ["5.2", "sketch", "ellipse", "Ellipse axes and rotation validation"],
    ["5.2", "sketch", "spline", "Spline control points and degree validation"],
    [
      "5.2",
      "sketch",
      "preview-budgets",
      "Primitive preview vertex and segment budgets",
    ],
    [
      "5.2",
      "sketch",
      "plane-projection",
      "Construction plane projection and round-trip conversion",
    ],

    // Phase 5.3
    [
      "5.3",
      "workspace",
      "sketch-store",
      "Serializable sketch store integration",
    ],
    [
      "5.3",
      "workspace",
      "use-sketch",
      "Sketch hook selector and lifecycle integration",
    ],
    [
      "5.3",
      "workspace",
      "sketch-interaction",
      "Pointer and keyboard interaction compatibility",
    ],
    [
      "5.3",
      "workspace",
      "sketch-toolbar",
      "Preview-only sketch toolbar integration",
    ],
    [
      "5.3",
      "workspace",
      "sketch-properties",
      "Sketch properties panel integration",
    ],
    [
      "5.3",
      "workspace",
      "sketch-preview",
      "Safe sketch preview descriptor consumption",
    ],

    // Phase 5.4
    ["5.4", "transforms", "move", "Move command preview proposal validation"],
    ["5.4", "transforms", "rotate", "Rotation convention and pivot validation"],
    [
      "5.4",
      "transforms",
      "scale",
      "Scale factors and world/local axis compatibility",
    ],
    ["5.4", "transforms", "mirror", "Mirror affine reflection compatibility"],
    ["5.4", "objects", "duplicate", "Duplicate object identifier protection"],
    ["5.4", "objects", "delete", "Delete proposal and dependency protection"],
    [
      "5.4",
      "arrays",
      "rectangular-array",
      "Rectangular array count and resource protection",
    ],
    [
      "5.4",
      "arrays",
      "polar-array",
      "Polar array angular and resource protection",
    ],

    // Phase 5.5
    [
      "5.5",
      "snapping",
      "snap-configuration",
      "Snapping configuration compatibility",
    ],
    [
      "5.5",
      "snapping",
      "snap-candidates",
      "Deterministic snap candidate ordering",
    ],
    [
      "5.5",
      "snapping",
      "snap-engine",
      "Read-only snapping proposal compatibility",
    ],
    [
      "5.5",
      "constraints",
      "constraint-types",
      "Constraint descriptor compatibility",
    ],
    [
      "5.5",
      "constraints",
      "constraint-validation",
      "Constraint reference and degeneracy validation",
    ],
    [
      "5.5",
      "workspace",
      "snap-indicator",
      "Read-only snap indicator integration",
    ],

    // Phase 5.6
    [
      "5.6",
      "objects",
      "object-commands",
      "Object command and hierarchy compatibility",
    ],
    [
      "5.6",
      "executor",
      "executor-contract",
      "Executor provider and request contract compatibility",
    ],
    [
      "5.6",
      "executor",
      "executor-cancellation",
      "Cancellation and timeout contract verification",
    ],
    [
      "5.6",
      "executor",
      "executor-concurrency",
      "Concurrency and stale request protection",
    ],
    [
      "5.6",
      "transaction",
      "transaction-contract",
      "Transaction descriptor compatibility",
    ],
    [
      "5.6",
      "transaction",
      "transaction-atomicity",
      "Atomic proposal aggregation and dependency ordering",
    ],
    [
      "5.6",
      "transaction",
      "transaction-revisions",
      "Sequential revision simulation compatibility",
    ],
    [
      "5.6",
      "history",
      "history-contract",
      "Command and transaction history compatibility",
    ],
    [
      "5.6",
      "history",
      "history-revisions",
      "History cursor and revision token protection",
    ],
    [
      "5.6",
      "history",
      "history-branching",
      "History branching and redo invalidation diagnostics",
    ],
    [
      "5.6",
      "history",
      "history-merge",
      "Continuous transform merge eligibility",
    ],
    [
      "5.6",
      "history",
      "history-hook",
      "Read-only command history hook integration",
    ],
    ["5.6", "history", "history-panel", "Disabled undo and redo controls"],

    // Phase 5.7
    [
      "5.7",
      "workspace",
      "phase4-regression",
      "Phase 4 workspace regression verification",
    ],
    [
      "5.7",
      "workspace",
      "viewport-camera",
      "Viewport and camera control preservation",
    ],
    [
      "5.7",
      "workspace",
      "object-tree",
      "Object tree and properties panel preservation",
    ],
    [
      "5.7",
      "workspace",
      "responsive-panels",
      "Responsive workspace panel behavior",
    ],
    [
      "5.7",
      "workspace",
      "theme",
      "Centralized Material UI theme compatibility",
    ],
    ["5.7", "workspace", "workspace-tokens", "Workspace token integration"],
    [
      "5.7",
      "workspace",
      "hidden-scrollbars",
      "Hidden scrollbars with retained scrolling",
    ],
    [
      "5.7",
      "performance",
      "selector-optimization",
      "Optimized Zustand selectors and memoization",
    ],
    [
      "5.7",
      "performance",
      "cleanup",
      "Resource cleanup and component unmount behavior",
    ],
    [
      "5.7",
      "performance",
      "runtime-budgets",
      "Runtime preview performance and resource limits",
    ],
    [
      "5.7",
      "security",
      "runtime-restrictions",
      "End-to-end restricted capability enforcement",
    ],
    ["5.7", "build", "formatting", "Repository formatting verification"],
    ["5.7", "build", "lint", "Repository lint verification"],
    ["5.7", "build", "production-build", "Production build verification"],
    ["5.7", "build", "runtime-smoke", "Browser runtime smoke verification"],
    [
      "5.7",
      "acceptance",
      "phase4-technical-gate",
      "Phase 4 exact CAD feasibility gate",
    ],
    [
      "5.7",
      "acceptance",
      "phase3-deferred",
      "Preservation of all five deferred Phase 3 steps",
    ],
    [
      "5.7",
      "acceptance",
      "original-prd-scope",
      "Original PRD Basic Tools scope reconciliation",
    ],
  ].map((entry) => Object.freeze(entry)),
);

export function createPendingAcceptanceCriteria() {
  return deepFreeze(
    PENDING_CRITERIA.map(([phase, category, id, title]) =>
      createUnverifiedCriterion({
        id: `pending.${phase}.${id}`,
        phase,
        category,
        title,
        evidenceType: ACCEPTANCE_EVIDENCE_TYPE.NONE,
        message:
          "Repository source inspection and technical verification remain pending.",
      }),
    ),
  );
}

/* -------------------------------------------------------------------------- */
/* 22. Workspace integration blocker                                          */
/* -------------------------------------------------------------------------- */

export function inspectWorkspaceIntegrationReadiness() {
  return deepFreeze({
    step: "5.7.4",
    filePath: "web/src/features/cad/pages/WorkspacePage.jsx",
    status: ACCEPTANCE_STATUS.BLOCKED,
    ready: false,
    existingSourceInspected: false,
    sourceContractsVerified: false,
    phase4RegressionVerified: false,
    workspaceStoreIntegrationVerified: false,
    sketchStoreIntegrationVerified: false,
    sketchToolbarIntegrationVerified: false,
    sketchPropertiesIntegrationVerified: false,
    sketchPreviewIntegrationVerified: false,
    snapIndicatorIntegrationVerified: false,
    commandHistoryPanelIntegrationVerified: false,
    diagnosticsIntegrationVerified: false,
    workspaceTokensIntegrationVerified: false,
    sourceReplacementAuthorized: false,
    executionEnabled: false,
    technicalAcceptancePassed: false,
    requiredAction:
      "Inspect the existing CAD directory and WorkspacePage.jsx before integration.",
  });
}

export function createWorkspaceIntegrationCriterion() {
  return createBlockedCriterion({
    id: "integration.workspace-page",
    phase: "5.7",
    category: ACCEPTANCE_CATEGORY.WORKSPACE,
    title: "Step 5.7.4 WorkspacePage.jsx integration",
    message:
      "Blocked until the existing Phase 4 source and Phase 5 contracts are inspected.",
    details: inspectWorkspaceIntegrationReadiness(),
  });
}

/* -------------------------------------------------------------------------- */
/* 23. Source delivery progress                                               */
/* -------------------------------------------------------------------------- */

export function getBasicToolsSourceProgress() {
  const phases = BASIC_TOOLS_PHASE_ROADMAP.map((phase) => ({
    ...phase,
    remainingSteps: phase.plannedSteps - phase.deliveredSteps,
    sourceDeliveryPercentage: getPercentage(
      phase.deliveredSteps,
      phase.plannedSteps,
    ),
    repositoryImplementationVerified: false,
  }));

  const plannedSteps = phases.reduce(
    (total, phase) => total + phase.plannedSteps,
    0,
  );

  const deliveredSteps = phases.reduce(
    (total, phase) => total + phase.deliveredSteps,
    0,
  );

  const blockedSteps = phases.reduce(
    (total, phase) => total + phase.blockedSteps,
    0,
  );

  return deepFreeze({
    phase: "5",
    plannedSteps,
    deliveredSteps,
    remainingSteps: plannedSteps - deliveredSteps,
    blockedSteps,
    sourceDeliveryPercentage: getPercentage(deliveredSteps, plannedSteps),
    phases,
    repositoryImplementationVerified: false,
    technicalAcceptancePassed: false,
    originalPrdScopeVerified: false,
    progressType: "reported-source-delivery",
  });
}

/* -------------------------------------------------------------------------- */
/* 24. Acceptance summary                                                     */
/* -------------------------------------------------------------------------- */

export function summarizeAcceptanceCriteria(criteria) {
  const validation = validateAcceptanceCriteria(criteria);

  if (!validation.valid) {
    return deepFreeze({
      valid: false,
      complete: false,
      total: 0,
      passed: 0,
      failed: 0,
      blocked: 0,
      unverified: 0,
      skipped: 0,
      warning: 0,
      required: 0,
      requiredPassed: 0,
      requiredOutstanding: 0,
      criterionPassPercentage: 0,
      technicalAcceptancePassed: false,
      issues: validation.issues,
    });
  }

  const counts = {
    passed: 0,
    failed: 0,
    blocked: 0,
    unverified: 0,
    skipped: 0,
    warning: 0,
  };

  let required = 0;
  let requiredPassed = 0;

  for (const criterion of criteria) {
    counts[criterion.status] += 1;

    if (criterion.required) {
      required += 1;

      if (criterion.status === ACCEPTANCE_STATUS.PASSED) {
        requiredPassed += 1;
      }
    }
  }

  return deepFreeze({
    valid: true,
    complete: true,
    total: criteria.length,
    ...counts,
    required,
    requiredPassed,
    requiredOutstanding: required - requiredPassed,
    criterionPassPercentage: getPercentage(counts.passed, criteria.length),
    requiredCriterionPassPercentage: getPercentage(requiredPassed, required),
    technicalAcceptancePassed: false,
    runtimeVerified: false,
  });
}

/* -------------------------------------------------------------------------- */
/* 25. Phase-wise acceptance summaries                                        */
/* -------------------------------------------------------------------------- */

export function summarizeAcceptanceByPhase(criteria) {
  const validation = validateAcceptanceCriteria(criteria);

  if (!validation.valid) {
    return Object.freeze([]);
  }

  return deepFreeze(
    BASIC_TOOLS_PHASE_ROADMAP.map((phase) => {
      const phaseCriteria = criteria.filter(
        (criterion) => criterion.phase === phase.id,
      );

      return {
        phase: phase.id,
        name: phase.name,
        sourceDeliveryPercentage: getPercentage(
          phase.deliveredSteps,
          phase.plannedSteps,
        ),
        acceptance: summarizeAcceptanceCriteria(phaseCriteria),
        technicalAcceptancePassed: false,
      };
    }),
  );
}

/* -------------------------------------------------------------------------- */
/* 26. Acceptance selectors                                                   */
/* -------------------------------------------------------------------------- */

export function getAcceptanceCriteriaByStatus(report, status) {
  if (!STATUS_VALUES.includes(status) || !Array.isArray(report?.criteria)) {
    return Object.freeze([]);
  }

  const validation = validateAcceptanceCriteria(report.criteria);

  if (!validation.valid) {
    return Object.freeze([]);
  }

  return deepFreeze(
    cloneSerializable(
      report.criteria.filter((criterion) => criterion.status === status),
    ),
  );
}

export function getAcceptanceCriteriaByPhase(report, phase) {
  if (
    !BASIC_TOOLS_PHASE_ROADMAP.some((item) => item.id === phase) ||
    !Array.isArray(report?.criteria)
  ) {
    return Object.freeze([]);
  }

  if (!validateAcceptanceCriteria(report.criteria).valid) {
    return Object.freeze([]);
  }

  return deepFreeze(
    cloneSerializable(
      report.criteria.filter((criterion) => criterion.phase === phase),
    ),
  );
}

export function getAcceptanceCriterionById(report, id) {
  if (
    !isIdentifier(id) ||
    !Array.isArray(report?.criteria) ||
    !validateAcceptanceCriteria(report.criteria).valid
  ) {
    return null;
  }

  const criterion = report.criteria.find((item) => item.id === id);

  return criterion ? deepFreeze(cloneSerializable(criterion)) : null;
}

export function getFailedAcceptanceCriteria(report) {
  return getAcceptanceCriteriaByStatus(report, ACCEPTANCE_STATUS.FAILED);
}

export function getBlockedAcceptanceCriteria(report) {
  return getAcceptanceCriteriaByStatus(report, ACCEPTANCE_STATUS.BLOCKED);
}

export function getUnverifiedAcceptanceCriteria(report) {
  return getAcceptanceCriteriaByStatus(report, ACCEPTANCE_STATUS.UNVERIFIED);
}

/* -------------------------------------------------------------------------- */
/* 27. Isolated self-checks                                                    */
/* -------------------------------------------------------------------------- */

export function runBasicToolsAcceptanceSelfChecks() {
  const checks = [];

  function check(id, label, verify) {
    if (checks.length >= BASIC_TOOLS_ACCEPTANCE_LIMITS.maximumSelfChecks) {
      return;
    }

    try {
      const passed = verify() === true;

      checks.push({
        id,
        label,
        passed,
        status: passed ? ACCEPTANCE_STATUS.PASSED : ACCEPTANCE_STATUS.FAILED,
      });
    } catch (error) {
      checks.push({
        id,
        label,
        passed: false,
        status: ACCEPTANCE_STATUS.FAILED,
        error: normalizeError(error),
      });
    }
  }

  const fixture = createAcceptanceCriterion({
    id: "self-check.fixture",
    phase: "5.1",
    category: ACCEPTANCE_CATEGORY.CONTRACTS,
    title: "Self-check fixture",
    status: ACCEPTANCE_STATUS.UNVERIFIED,
    message: "Isolated fixture.",
  });

  check(
    "self.01",
    "Valid criterion construction",
    () => validateAcceptanceCriteria([fixture]).valid,
  );

  check("self.02", "Immutable criterion", () => Object.isFrozen(fixture));

  check(
    "self.03",
    "Duplicate criteria rejected",
    () => !validateAcceptanceCriteria([fixture, fixture]).valid,
  );

  check(
    "self.04",
    "Empty criteria rejected",
    () => !validateAcceptanceCriteria([]).valid,
  );

  check(
    "self.05",
    "Invalid criteria rejected",
    () => !validateAcceptanceCriteria(null).valid,
  );

  check(
    "self.06",
    "Unknown status rejected",
    () =>
      !validateAcceptanceCriteria([{ ...fixture, status: "unknown" }]).valid,
  );

  check(
    "self.07",
    "Execution flag cannot be enabled",
    () =>
      !validateAcceptanceCriteria([{ ...fixture, executionEnabled: true }])
        .valid,
  );

  check(
    "self.08",
    "Technical acceptance cannot be injected",
    () =>
      !validateAcceptanceCriteria([
        { ...fixture, technicalAcceptancePassed: true },
      ]).valid,
  );

  check(
    "self.09",
    "Runtime verification cannot be injected",
    () =>
      !validateAcceptanceCriteria([{ ...fixture, runtimeVerified: true }])
        .valid,
  );

  check("self.10", "Passed status requires evidence", () => {
    try {
      createAcceptanceCriterion({
        ...fixture,
        status: ACCEPTANCE_STATUS.PASSED,
      });

      return false;
    } catch {
      return true;
    }
  });

  check(
    "self.11",
    "Matching identifier sets accepted",
    () =>
      compareAcceptanceIdentifierCollections(
        { A: "command.a" },
        { A: "command.a" },
      ).valid,
  );

  check(
    "self.12",
    "Different identifier sets rejected",
    () =>
      !compareAcceptanceIdentifierCollections(
        { A: "command.a" },
        { B: "command.b" },
      ).valid,
  );

  check(
    "self.13",
    "Duplicate identifiers rejected",
    () =>
      !inspectAcceptanceIdentifiers({
        A: "command.a",
        B: "command.a",
      }).valid,
  );

  check(
    "self.14",
    "Invalid identifier rejected",
    () =>
      !inspectAcceptanceIdentifiers({
        A: "invalid identifier",
      }).valid,
  );

  check(
    "self.15",
    "Source progress total",
    () => getBasicToolsSourceProgress().plannedSteps === 45,
  );

  check(
    "self.16",
    "Source delivery baseline",
    () => getBasicToolsSourceProgress().deliveredSteps === 44,
  );

  check(
    "self.17",
    "Remaining workspace step",
    () => getBasicToolsSourceProgress().remainingSteps === 1,
  );

  check(
    "self.18",
    "Source delivery percentage",
    () => getBasicToolsSourceProgress().sourceDeliveryPercentage === 97.78,
  );

  check(
    "self.19",
    "Workspace remains blocked",
    () =>
      inspectWorkspaceIntegrationReadiness().status ===
      ACCEPTANCE_STATUS.BLOCKED,
  );

  check(
    "self.20",
    "Workspace source replacement disabled",
    () =>
      inspectWorkspaceIntegrationReadiness().sourceReplacementAuthorized ===
      false,
  );

  check("self.21", "All local restrictions disabled", () =>
    Object.values(BASIC_TOOLS_ACCEPTANCE_RESTRICTIONS).every(
      (enabled) => enabled === false,
    ),
  );

  check(
    "self.22",
    "Deferred Phase 3 count preserved",
    () => PREVIOUS_PHASE_ACCEPTANCE.phase3DeferredStepCount === 5,
  );

  check(
    "self.23",
    "Phase 4 technical gate remains pending",
    () => PREVIOUS_PHASE_ACCEPTANCE.phase4TechnicalAcceptancePassed === false,
  );

  check(
    "self.24",
    "Unverified summary count",
    () => summarizeAcceptanceCriteria([fixture]).unverified === 1,
  );

  check(
    "self.25",
    "Summary cannot grant technical acceptance",
    () =>
      summarizeAcceptanceCriteria([fixture]).technicalAcceptancePassed ===
      false,
  );

  check(
    "self.26",
    "Unknown dependency handled safely",
    () => inspectAcceptanceModule("unknown-module").available === false,
  );

  check(
    "self.27",
    "Unknown diagnostic provider handled safely",
    () =>
      inspectDiagnosticProvider("unknown-provider").status ===
      ACCEPTANCE_STATUS.UNVERIFIED,
  );

  check(
    "self.28",
    "Blocked integration criterion",
    () =>
      createWorkspaceIntegrationCriterion().status ===
      ACCEPTANCE_STATUS.BLOCKED,
  );

  check(
    "self.29",
    "Pending criterion identifiers are unique",
    () =>
      getDuplicates(createPendingAcceptanceCriteria().map((item) => item.id))
        .length === 0,
  );

  check(
    "self.30",
    "Execution remains disabled",
    () => isBasicToolsAcceptanceExecutionEnabled() === false,
  );

  check(
    "self.31",
    "Technical acceptance remains disabled",
    () => isBasicToolsTechnicallyAccepted() === false,
  );

  check(
    "self.32",
    "Deterministic source progress",
    () =>
      JSON.stringify(getBasicToolsSourceProgress()) ===
      JSON.stringify(getBasicToolsSourceProgress()),
  );

  const passed = checks.filter((item) => item.passed).length;

  return deepFreeze({
    version: BASIC_TOOLS_ACCEPTANCE_VERSION,
    phase: BASIC_TOOLS_ACCEPTANCE_PHASE,
    passed: checks.length > 0 && passed === checks.length,
    checks,
    summary: {
      total: checks.length,
      passed,
      failed: checks.length - passed,
      percentage: getPercentage(passed, checks.length),
    },
    isolatedChecksOnly: true,
    runtimeIntegrationVerified: false,
    technicalAcceptancePassed: false,
    executionEnabled: false,
    workspaceMutated: false,
  });
}

/* -------------------------------------------------------------------------- */
/* 28. Acceptance readiness                                                   */
/* -------------------------------------------------------------------------- */

export function inspectBasicToolsAcceptanceReadiness(report) {
  const summary = report?.summary;

  const validSummary =
    isPlainObject(summary) &&
    summary.valid === true &&
    Array.isArray(report?.criteria) &&
    validateAcceptanceCriteria(report.criteria).valid;

  const failures = validSummary
    ? report.criteria.filter(
        (criterion) => criterion.status === ACCEPTANCE_STATUS.FAILED,
      ).length
    : null;

  const criticalFailures = validSummary
    ? report.criteria.filter(
        (criterion) =>
          criterion.status === ACCEPTANCE_STATUS.FAILED &&
          criterion.severity === ACCEPTANCE_SEVERITY.CRITICAL,
      ).length
    : null;

  return deepFreeze({
    ready: false,
    status: ACCEPTANCE_STATUS.BLOCKED,
    reportAvailable: validSummary,
    failedCriteria: failures,
    criticalFailures,
    workspaceIntegrationBlocked: true,
    phase4TechnicalAcceptancePending: true,
    phase5TechnicalAcceptancePending: true,
    originalPrdScopeReconciliationPending: true,
    runtimeVerificationPending: true,
    buildVerificationPending: true,
    contractReconciliationPending: true,
    deferredPhase3StepCount: 5,
    nextPhaseAuthorized: false,
    technicalAcceptancePassed: false,
    executionEnabled: false,
    blockers: [
      "Step 5.7.4 workspace integration is incomplete.",
      "Phase 4 technical acceptance remains pending.",
      "Command contract compatibility requires verification.",
      "Production build and browser runtime remain unverified.",
      "Original PRD scope requires reconciliation.",
    ],
  });
}

/* -------------------------------------------------------------------------- */
/* 29. Safe fallback report                                                   */
/* -------------------------------------------------------------------------- */

function createAcceptanceFallbackReport(reason) {
  const criterion = createFailedCriterion({
    id: "acceptance.report-generation",
    phase: "5.7",
    category: ACCEPTANCE_CATEGORY.ACCEPTANCE,
    title: "Acceptance report generation",
    severity: ACCEPTANCE_SEVERITY.CRITICAL,
    message: normalizeMessage(reason),
  });

  const criteria = [criterion, createWorkspaceIntegrationCriterion()];

  const summary = summarizeAcceptanceCriteria(criteria);

  return deepFreeze({
    version: BASIC_TOOLS_ACCEPTANCE_VERSION,
    phase: BASIC_TOOLS_ACCEPTANCE_PHASE,
    mode: BASIC_TOOLS_ACCEPTANCE_MODE,
    valid: false,
    complete: false,
    status: ACCEPTANCE_STATUS.BLOCKED,
    criteria,
    summary,
    sourceProgress: getBasicToolsSourceProgress(),
    workspaceIntegration: inspectWorkspaceIntegrationReadiness(),
    restrictions: BASIC_TOOLS_ACCEPTANCE_RESTRICTIONS,
    readiness: inspectBasicToolsAcceptanceReadiness({
      criteria,
      summary,
    }),
    technicalAcceptancePassed: false,
    runtimeVerified: false,
    executionEnabled: false,
    workspaceMutated: false,
    persistenceEnabled: false,
  });
}

/* -------------------------------------------------------------------------- */
/* 30. Central acceptance report                                              */
/* -------------------------------------------------------------------------- */

export function createBasicToolsAcceptanceReport({
  includeSelfChecks = true,
  includeDiagnosticProviders = true,
} = {}) {
  if (
    typeof includeSelfChecks !== "boolean" ||
    typeof includeDiagnosticProviders !== "boolean"
  ) {
    return createAcceptanceFallbackReport("Invalid acceptance report options.");
  }

  try {
    const collector = createAcceptanceCollector();

    collector.addMany(verifyAcceptanceDependencies());

    collector.addMany(verifyBasicToolsConfiguration());

    collector.addMany(verifyRestrictedCapabilities());

    collector.add(verifyCommandIdentifierCompatibility());

    collector.add(verifyCommandLifecycleCompatibility());

    collector.addMany(verifyAcceptanceSerialization());

    collector.addMany(verifyAcceptanceResourceBudgets());

    collector.addMany(verifyAcceptanceTransformContracts());

    collector.addMany(verifyAcceptanceSketchContracts());

    if (includeDiagnosticProviders) {
      collector.addMany(verifyDiagnosticProviders());
    } else {
      collector.add(
        createAcceptanceCriterion({
          id: "diagnostics.providers-skipped",
          phase: "5.7",
          category: ACCEPTANCE_CATEGORY.DIAGNOSTICS,
          title: "Diagnostic provider verification",
          status: ACCEPTANCE_STATUS.SKIPPED,
          message: "Diagnostic provider inspection was not requested.",
        }),
      );
    }

    collector.addMany(createPendingAcceptanceCriteria());

    collector.add(createWorkspaceIntegrationCriterion());

    let selfChecks = null;

    if (includeSelfChecks) {
      selfChecks = runBasicToolsAcceptanceSelfChecks();

      const input = {
        id: "acceptance.isolated-self-checks",
        phase: "5.7",
        category: ACCEPTANCE_CATEGORY.ACCEPTANCE,
        title: "Acceptance service isolated self-checks",
        evidenceType: ACCEPTANCE_EVIDENCE_TYPE.ISOLATED_CHECK,
        details: selfChecks.summary,
      };

      collector.add(
        selfChecks.passed
          ? createPassedCriterion({
              ...input,
              message: "Isolated acceptance service checks passed.",
            })
          : createFailedCriterion({
              ...input,
              message: "One or more isolated self-checks failed.",
            }),
      );
    } else {
      collector.add(
        createAcceptanceCriterion({
          id: "acceptance.isolated-self-checks",
          phase: "5.7",
          category: ACCEPTANCE_CATEGORY.ACCEPTANCE,
          title: "Acceptance service isolated self-checks",
          status: ACCEPTANCE_STATUS.SKIPPED,
          message: "Isolated self-checks were not requested.",
        }),
      );
    }

    const collection = collector.snapshot();

    if (!collection.complete) {
      return createAcceptanceFallbackReport(
        "Acceptance criteria were truncated or duplicated.",
      );
    }

    const criteria = collection.criteria;

    const validation = validateAcceptanceCriteria(criteria);

    if (!validation.valid) {
      return createAcceptanceFallbackReport(
        "Generated acceptance criteria failed validation.",
      );
    }

    const summary = summarizeAcceptanceCriteria(criteria);

    const report = {
      version: BASIC_TOOLS_ACCEPTANCE_VERSION,
      phase: BASIC_TOOLS_ACCEPTANCE_PHASE,
      mode: BASIC_TOOLS_ACCEPTANCE_MODE,
      metadata: BASIC_TOOLS_ACCEPTANCE_METADATA,
      valid: true,
      complete: true,
      status: ACCEPTANCE_STATUS.BLOCKED,
      coordinates: BASIC_TOOLS_ACCEPTANCE_COORDINATES,
      limits: BASIC_TOOLS_ACCEPTANCE_LIMITS,
      restrictions: BASIC_TOOLS_ACCEPTANCE_RESTRICTIONS,
      sourceProgress: getBasicToolsSourceProgress(),
      previousPhases: PREVIOUS_PHASE_ACCEPTANCE,
      deferredSteps: BASIC_TOOLS_DEFERRED_STEPS,
      criteria,
      summary,
      phaseSummaries: summarizeAcceptanceByPhase(criteria),
      workspaceIntegration: inspectWorkspaceIntegrationReadiness(),
      selfChecks,
      readiness: inspectBasicToolsAcceptanceReadiness({
        criteria,
        summary,
      }),
      technicalAcceptancePassed: false,
      runtimeVerified: false,
      executionEnabled: false,
      workspaceMutated: false,
      geometryGenerated: false,
      persistenceEnabled: false,
    };

    if (
      getByteLength(report) > BASIC_TOOLS_ACCEPTANCE_LIMITS.maximumReportBytes
    ) {
      return createAcceptanceFallbackReport(
        "Acceptance report byte budget exceeded.",
      );
    }

    const serialization = utils.validateBasicSerializablePayload(report);

    if (serialization?.valid !== true || serialization.complete === false) {
      return createAcceptanceFallbackReport(
        "Acceptance report serialization validation failed.",
      );
    }

    return deepFreeze(report);
  } catch (error) {
    return createAcceptanceFallbackReport(normalizeError(error));
  }
}

/* -------------------------------------------------------------------------- */
/* 31. Report validation                                                      */
/* -------------------------------------------------------------------------- */

export function validateBasicToolsAcceptanceReport(report) {
  const issues = [];

  if (!isPlainObject(report)) {
    return deepFreeze({
      valid: false,
      issues: ["Invalid acceptance report."],
      technicalAcceptancePassed: false,
    });
  }

  try {
    const serialization = utils.validateBasicSerializablePayload(report);

    if (serialization?.valid !== true || serialization.complete === false) {
      issues.push("Report is not serializable.");

      return deepFreeze({
        valid: false,
        issues,
        technicalAcceptancePassed: false,
      });
    }

    if (
      getByteLength(report) > BASIC_TOOLS_ACCEPTANCE_LIMITS.maximumReportBytes
    ) {
      issues.push("Report byte budget exceeded.");
    }

    if (report.version !== BASIC_TOOLS_ACCEPTANCE_VERSION) {
      issues.push("Unsupported acceptance report version.");
    }

    if (report.phase !== BASIC_TOOLS_ACCEPTANCE_PHASE) {
      issues.push("Unexpected acceptance report phase.");
    }

    if (report.mode !== BASIC_TOOLS_ACCEPTANCE_MODE) {
      issues.push("Unexpected acceptance report mode.");
    }

    if (
      report.technicalAcceptancePassed !== false ||
      report.runtimeVerified !== false ||
      report.executionEnabled !== false ||
      report.workspaceMutated !== false ||
      report.persistenceEnabled !== false
    ) {
      issues.push("Restricted report flags are invalid.");
    }

    if (report.status !== ACCEPTANCE_STATUS.BLOCKED) {
      issues.push("Acceptance report must remain blocked.");
    }

    const criteriaValidation = validateAcceptanceCriteria(report.criteria);

    if (!criteriaValidation.valid) {
      issues.push(...criteriaValidation.issues);
    } else {
      const expected = summarizeAcceptanceCriteria(report.criteria);

      for (const [key, value] of Object.entries(expected)) {
        if (typeof value !== "object" && report.summary?.[key] !== value) {
          issues.push(`Acceptance summary mismatch: ${key}`);
        }
      }

      const workspaceCriterion = report.criteria.find(
        (criterion) => criterion.id === "integration.workspace-page",
      );

      if (workspaceCriterion?.status !== ACCEPTANCE_STATUS.BLOCKED) {
        issues.push("Workspace integration blocker is missing.");
      }
    }

    if (report.workspaceIntegration?.status !== ACCEPTANCE_STATUS.BLOCKED) {
      issues.push("Workspace integration must remain blocked.");
    }

    for (const key of Object.keys(BASIC_TOOLS_ACCEPTANCE_RESTRICTIONS)) {
      if (report.restrictions?.[key] !== false) {
        issues.push(`Invalid restricted capability: ${key}`);
      }
    }

    if (
      report.sourceProgress?.plannedSteps !== 45 ||
      report.sourceProgress?.deliveredSteps !== 44 ||
      report.sourceProgress?.remainingSteps !== 1 ||
      report.sourceProgress?.blockedSteps !== 1
    ) {
      issues.push("Source progress baseline mismatch.");
    }
  } catch (error) {
    issues.push(normalizeError(error));
  }

  return deepFreeze({
    valid: issues.length === 0,
    issueCount: issues.length,
    issues,
    technicalAcceptancePassed: false,
    executionEnabled: false,
    runtimeVerified: false,
  });
}

/* -------------------------------------------------------------------------- */
/* 32. Report serialization                                                   */
/* -------------------------------------------------------------------------- */

export function serializeBasicToolsAcceptanceReport(
  report,
  { pretty = true } = {},
) {
  if (typeof pretty !== "boolean") {
    throw new TypeError("Pretty must be a boolean.");
  }

  const validation = validateBasicToolsAcceptanceReport(report);

  if (!validation.valid) {
    throw new TypeError(
      `Invalid acceptance report: ${validation.issues.join("; ")}`,
    );
  }

  const serialized = JSON.stringify(report, null, pretty ? 2 : 0);

  if (
    new TextEncoder().encode(serialized).length >
    BASIC_TOOLS_ACCEPTANCE_LIMITS.maximumReportBytes
  ) {
    throw new RangeError("Serialized acceptance report byte budget exceeded.");
  }

  return serialized;
}

export function printBasicToolsAcceptanceReport(
  report = createBasicToolsAcceptanceReport(),
) {
  return serializeBasicToolsAcceptanceReport(report);
}

/* -------------------------------------------------------------------------- */
/* 33. Execution and acceptance guards                                        */
/* -------------------------------------------------------------------------- */

export function isBasicToolsAcceptanceExecutionEnabled() {
  return false;
}

export function isBasicToolsTechnicallyAccepted() {
  return false;
}

export function isBasicToolsWorkspaceIntegrationReady() {
  return false;
}

export function isBasicToolsNextPhaseAuthorized() {
  return false;
}

export function getBasicToolsAcceptanceStatus() {
  return deepFreeze({
    phase: "5",
    step: BASIC_TOOLS_ACCEPTANCE_PHASE,
    status: ACCEPTANCE_STATUS.BLOCKED,
    sourceProgress: getBasicToolsSourceProgress(),
    workspaceIntegrationBlocked: true,
    phase4TechnicalAcceptancePassed: false,
    phase5TechnicalAcceptancePassed: false,
    nextPhaseAuthorized: false,
    executionEnabled: false,
    persistenceEnabled: false,
  });
}

/* -------------------------------------------------------------------------- */
/* 34. Default acceptance service                                             */
/* -------------------------------------------------------------------------- */

const basicToolsAcceptanceService = Object.freeze({
  version: BASIC_TOOLS_ACCEPTANCE_VERSION,
  phase: BASIC_TOOLS_ACCEPTANCE_PHASE,
  mode: BASIC_TOOLS_ACCEPTANCE_MODE,

  createCriterion: createAcceptanceCriterion,
  validateCriteria: validateAcceptanceCriteria,

  inspectModule: inspectAcceptanceModule,
  inspectDependencies: inspectAcceptanceDependencies,
  verifyDependencies: verifyAcceptanceDependencies,

  verifyConfiguration: verifyBasicToolsConfiguration,
  verifyRestrictions: verifyRestrictedCapabilities,

  inspectIdentifiers: inspectAcceptanceIdentifiers,
  compareIdentifiers: compareAcceptanceIdentifierCollections,
  verifyCommandIdentifiers: verifyCommandIdentifierCompatibility,
  verifyCommandLifecycle: verifyCommandLifecycleCompatibility,

  verifySerialization: verifyAcceptanceSerialization,
  verifyResourceBudgets: verifyAcceptanceResourceBudgets,
  verifyTransformContracts: verifyAcceptanceTransformContracts,
  verifySketchContracts: verifyAcceptanceSketchContracts,

  inspectDiagnosticProvider,
  verifyDiagnosticProviders,

  createPendingCriteria: createPendingAcceptanceCriteria,

  inspectWorkspaceIntegration: inspectWorkspaceIntegrationReadiness,

  getSourceProgress: getBasicToolsSourceProgress,

  summarizeCriteria: summarizeAcceptanceCriteria,
  summarizeByPhase: summarizeAcceptanceByPhase,

  getCriteriaByStatus: getAcceptanceCriteriaByStatus,
  getCriteriaByPhase: getAcceptanceCriteriaByPhase,
  getCriterionById: getAcceptanceCriterionById,

  getFailedCriteria: getFailedAcceptanceCriteria,
  getBlockedCriteria: getBlockedAcceptanceCriteria,
  getUnverifiedCriteria: getUnverifiedAcceptanceCriteria,

  runSelfChecks: runBasicToolsAcceptanceSelfChecks,

  inspectReadiness: inspectBasicToolsAcceptanceReadiness,

  createReport: createBasicToolsAcceptanceReport,
  validateReport: validateBasicToolsAcceptanceReport,
  serializeReport: serializeBasicToolsAcceptanceReport,
  printReport: printBasicToolsAcceptanceReport,

  isExecutionEnabled: isBasicToolsAcceptanceExecutionEnabled,
  isTechnicallyAccepted: isBasicToolsTechnicallyAccepted,
  isWorkspaceIntegrationReady: isBasicToolsWorkspaceIntegrationReady,
  isNextPhaseAuthorized: isBasicToolsNextPhaseAuthorized,

  getStatus: getBasicToolsAcceptanceStatus,
});

export default basicToolsAcceptanceService;

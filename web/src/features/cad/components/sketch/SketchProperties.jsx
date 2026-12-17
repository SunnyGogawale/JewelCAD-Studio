import { memo, useCallback, useId, useMemo, useState } from "react";

import {
  Alert,
  Box,
  Button,
  Chip,
  Divider,
  FormControl,
  FormControlLabel,
  InputAdornment,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  Switch,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";

import { useTheme } from "@mui/material/styles";

import { useStore } from "zustand";

import {
  BASIC_TOOLS_COORDINATES,
  BASIC_TOOLS_FEATURES,
  BASIC_TOOLS_NUMERIC_CONFIG,
  BASIC_TOOLS_INTERACTION_CONFIG,
  BASIC_TOOLS_RESTRICTED_CAPABILITIES,
} from "../../config/basicToolsConfig.js";

import {
  TOOL_ID,
  CONSTRUCTION_PLANE,
} from "../../constants/basicToolsConstants.js";

import {
  isPlainObject,
  validateSerializablePayload,
  parseNumericInput,
} from "../../utils/basicToolsUtils.js";

import {
  SKETCH_ENTITY_TYPE,
  SKETCH_ARC_DIRECTION,
  SKETCH_SPLINE_BASIS,
  SKETCH_SPLINE_REPRESENTATION,
  SKETCH_TYPE_LIMITS,
  SKETCH_EXECUTION_ENABLED,
  isSketchIdentifier,
  validateSketchEntity,
  validateSketchPrimitiveParameters,
} from "../../sketch/sketchTypes.js";

import {
  SKETCH_TOOLBAR_TOOLS,
  SKETCH_TOOLBAR_PLANES,
  SKETCH_TOOLBAR_DRAFT_STATUS,
  createSketchToolbarThemeTokens,
  isSketchToolbarTool,
  isSketchToolbarPlane,
} from "./SketchToolbar.jsx";

/* =========================================================
 * 01. COMPONENT METADATA
 * ========================================================= */

export const SKETCH_PROPERTIES_VERSION = "1.0.0";

export const SKETCH_PROPERTIES_PHASE = "5.3.5";

export const SKETCH_PROPERTIES_CONTRACT_VERSION = 1;

export const SKETCH_PROPERTIES_EXECUTION_ENABLED = false;

export const SKETCH_PROPERTIES_METADATA = Object.freeze({
  name: "JewelCAD Studio Sketch Properties",

  version: SKETCH_PROPERTIES_VERSION,

  phase: 5,

  step: SKETCH_PROPERTIES_PHASE,

  contractVersion: SKETCH_PROPERTIES_CONTRACT_VERSION,

  geometryMode: "preview",

  coordinateSystem: "right-handed",

  upAxis: "Y",

  lengthUnit: "mm",

  angleUnit: "rad",

  parameterEditingEnabledByDefault: false,

  interactiveExecutionEnabled: false,

  commandExecutionEnabled: false,

  geometryGenerationEnabled: false,

  exactGeometryEnabled: false,

  constraintSolvingEnabled: false,

  workspaceMutationEnabled: false,

  persistenceEnabled: false,

  backendIntegrationEnabled: false,

  phase4TechnicalAcceptance: "pending",

  phase51TechnicalAcceptance: "pending",

  phase52TechnicalAcceptance: "pending",

  deferredPhase3Steps: 5,

  runtimeVerified: false,
});

/* =========================================================
 * 02. COMPONENT CONSTANTS
 * ========================================================= */

export const SKETCH_PROPERTIES_ACTION = Object.freeze({
  UPDATE_DRAFT_PARAMETERS: "sketch-properties.update-draft-parameters",

  UPDATE_DRAFT_CONSTRUCTION: "sketch-properties.update-draft-construction",
});

export const SKETCH_PROPERTIES_STATUS = Object.freeze({
  EMPTY: "empty",

  READY: "ready",

  READ_ONLY: "read-only",

  INVALID: "invalid",

  BLOCKED: "blocked",

  UNVERIFIED: "unverified",
});

export const SKETCH_PROPERTIES_FIELD_TYPE = Object.freeze({
  NUMBER: "number",

  BOOLEAN: "boolean",

  ENUM: "enum",

  POINT: "point",

  POINT_LIST: "point-list",
});

export const SKETCH_PROPERTIES_TARGET = Object.freeze({
  NONE: "none",

  ENTITY: "entity",

  DRAFT: "draft",
});

export const SKETCH_PROPERTIES_LIMITS = Object.freeze({
  maximumInputLength:
    BASIC_TOOLS_INTERACTION_CONFIG.numericInput.maximumInputLength,

  maximumCoordinateMagnitude: SKETCH_TYPE_LIMITS.maximumCoordinateMagnitude,

  maximumPoints: SKETCH_TYPE_LIMITS.maximumPointsPerEntity,

  maximumSelectedEntities:
    BASIC_TOOLS_INTERACTION_CONFIG.selection.maximumSelectionSize,

  maximumRequestBytes: 262144,

  maximumSnapshotBytes: 524288,

  maximumFeedbackLength: 512,

  maximumVisiblePointsPerPage: 12,

  minimumRadius: BASIC_TOOLS_NUMERIC_CONFIG.minimumRadius,

  maximumRadius: BASIC_TOOLS_NUMERIC_CONFIG.maximumRadius,

  minimumAngle: BASIC_TOOLS_NUMERIC_CONFIG.minimumAngle,

  maximumAngle: BASIC_TOOLS_NUMERIC_CONFIG.maximumAngle,

  lengthPrecision: BASIC_TOOLS_NUMERIC_CONFIG.displayLengthPrecision,

  anglePrecision: BASIC_TOOLS_NUMERIC_CONFIG.displayAnglePrecision,
});

export const SKETCH_PROPERTIES_RESTRICTED_CAPABILITIES = Object.freeze([
  ...new Set([
    ...BASIC_TOOLS_RESTRICTED_CAPABILITIES,

    "sketchPrimitiveExecution",

    "sketchInteraction",

    "commandExecution",

    "previewGeometryExecution",

    "constraintSolving",

    "workspaceIntegration",
  ]),
]);

const ENTITY_TYPES = Object.freeze(Object.values(SKETCH_ENTITY_TYPE));

const DRAFT_STATUSES = Object.freeze(
  Object.values(SKETCH_TOOLBAR_DRAFT_STATUS),
);

const ACTION_TYPES = Object.freeze(Object.values(SKETCH_PROPERTIES_ACTION));

/* =========================================================
 * 03. GENERAL UTILITIES
 * ========================================================= */

function hasOwn(value, key) {
  return Object.prototype.hasOwnProperty.call(value, key);
}

function isFiniteNumber(value) {
  return typeof value === "number" && Number.isFinite(value);
}

function isRevision(value) {
  return Number.isSafeInteger(value) && value >= 0;
}

function isNullableIdentifier(value) {
  return value === null || isSketchIdentifier(value);
}

function isKnownPrimitive(value) {
  return ENTITY_TYPES.includes(value);
}

function createIssue(code, path, message) {
  return Object.freeze({
    code,
    path,
    message,
  });
}

function createValidationReport(issues = []) {
  return Object.freeze({
    valid: issues.length === 0,

    issueCount: issues.length,

    issues: Object.freeze([...issues]),

    executionEnabled: false,

    geometryGenerated: false,
  });
}

function createResult({
  accepted = false,
  code,
  message,
  request = null,
  issues = [],
}) {
  return Object.freeze({
    accepted,

    code,

    message,

    request,

    issues: Object.freeze([...issues]),

    commandExecuted: false,

    geometryGenerated: false,

    workspaceMutated: false,
  });
}

function cloneSerializable(value) {
  return JSON.parse(JSON.stringify(value));
}

function freezeSerializable(value) {
  if (value !== null && typeof value === "object") {
    for (const child of Object.values(value)) {
      freezeSerializable(child);
    }

    Object.freeze(value);
  }

  return value;
}

function cloneAndFreeze(value) {
  return freezeSerializable(cloneSerializable(value));
}

function validateBoundedSerializable(value, maximumBytes) {
  const report = validateSerializablePayload(value);

  return (
    report.valid === true &&
    Number.isSafeInteger(report.byteLength) &&
    report.byteLength <= maximumBytes
  );
}

function formatNumber(
  value,
  precision = SKETCH_PROPERTIES_LIMITS.lengthPrecision,
) {
  if (!isFiniteNumber(value)) {
    return "—";
  }

  return value.toFixed(precision);
}

function formatBoolean(value) {
  return value === true ? "Yes" : "No";
}

function formatIdentifier(value) {
  return typeof value === "string" ? value : "—";
}

function formatLabel(value) {
  if (typeof value !== "string") {
    return "—";
  }

  return value
    .replaceAll("-", " ")
    .replace(/\b\w/g, (character) => character.toUpperCase());
}

function getPointDistance(first, second) {
  return Math.hypot(second[0] - first[0], second[1] - first[1]);
}

/* =========================================================
 * 04. FIELD DEFINITIONS
 * ========================================================= */

function createNumberField({
  key,
  label,
  unit = "",
  minimum,
  maximum,
  integer = false,
}) {
  return Object.freeze({
    key,

    label,

    type: SKETCH_PROPERTIES_FIELD_TYPE.NUMBER,

    unit,

    minimum,

    maximum,

    integer,
  });
}

function createPointField(key, label) {
  return Object.freeze({
    key,

    label,

    type: SKETCH_PROPERTIES_FIELD_TYPE.POINT,

    unit: "mm",
  });
}

function createPointListField(key, label) {
  return Object.freeze({
    key,

    label,

    type: SKETCH_PROPERTIES_FIELD_TYPE.POINT_LIST,

    unit: "mm",
  });
}

function createBooleanField(key, label) {
  return Object.freeze({
    key,

    label,

    type: SKETCH_PROPERTIES_FIELD_TYPE.BOOLEAN,
  });
}

function createEnumField(key, label, values) {
  return Object.freeze({
    key,

    label,

    type: SKETCH_PROPERTIES_FIELD_TYPE.ENUM,

    values: Object.freeze([...values]),
  });
}

const radiusField = (key = "radius", label = "Radius") =>
  createNumberField({
    key,

    label,

    unit: "mm",

    minimum: SKETCH_PROPERTIES_LIMITS.minimumRadius,

    maximum: SKETCH_PROPERTIES_LIMITS.maximumRadius,
  });

const angleField = (key, label) =>
  createNumberField({
    key,

    label,

    unit: "rad",

    minimum: SKETCH_PROPERTIES_LIMITS.minimumAngle,

    maximum: SKETCH_PROPERTIES_LIMITS.maximumAngle,
  });

export const SKETCH_PROPERTIES_FIELD_DEFINITIONS = Object.freeze({
  [SKETCH_ENTITY_TYPE.LINE]: Object.freeze([
    createPointField("start", "Start point"),

    createPointField("end", "End point"),
  ]),

  [SKETCH_ENTITY_TYPE.POLYLINE]: Object.freeze([
    createPointListField("points", "Polyline points"),

    createBooleanField("closed", "Closed profile"),
  ]),

  [SKETCH_ENTITY_TYPE.CIRCLE]: Object.freeze([
    createPointField("center", "Center point"),

    radiusField(),
  ]),

  [SKETCH_ENTITY_TYPE.ARC]: Object.freeze([
    createPointField("center", "Center point"),

    radiusField(),

    angleField("startAngle", "Start angle"),

    createNumberField({
      key: "sweepAngle",

      label: "Sweep angle",

      unit: "rad",

      minimum: SKETCH_TYPE_LIMITS.angularTolerance,

      maximum: Math.PI * 2 - SKETCH_TYPE_LIMITS.angularTolerance,
    }),

    createEnumField(
      "direction",
      "Direction",
      Object.values(SKETCH_ARC_DIRECTION),
    ),
  ]),

  [SKETCH_ENTITY_TYPE.ELLIPSE]: Object.freeze([
    createPointField("center", "Center point"),

    radiusField("majorRadius", "Major radius"),

    radiusField("minorRadius", "Minor radius"),

    angleField("rotation", "Rotation"),
  ]),

  [SKETCH_ENTITY_TYPE.SPLINE]: Object.freeze([
    createPointListField("points", "Spline points"),

    createEnumField(
      "representation",
      "Representation",
      Object.values(SKETCH_SPLINE_REPRESENTATION),
    ),

    createEnumField(
      "basis",
      "Spline basis",
      Object.values(SKETCH_SPLINE_BASIS),
    ),

    createNumberField({
      key: "degree",

      label: "Degree",

      minimum: 1,

      maximum: 5,

      integer: true,
    }),

    createBooleanField("closed", "Closed profile"),

    createNumberField({
      key: "tension",

      label: "Tension",

      minimum: 0,

      maximum: 1,
    }),
  ]),
});

export function getSketchPropertiesFields(type) {
  return SKETCH_PROPERTIES_FIELD_DEFINITIONS[type] || Object.freeze([]);
}

/* =========================================================
 * 05. DEFAULT READ-ONLY SNAPSHOT
 * ========================================================= */

export const DEFAULT_SKETCH_PROPERTIES_SNAPSHOT = Object.freeze({
  contractVersion: SKETCH_PROPERTIES_CONTRACT_VERSION,

  sketchId: null,

  revision: 0,

  activeTool: TOOL_ID.SELECT,

  constructionPlane: BASIC_TOOLS_COORDINATES.defaultPlane,

  selectedCount: 0,

  selectedEntity: null,

  draft: null,

  busy: false,

  locked: false,

  parameterEditingEnabled: false,

  interactionExecutionEnabled: false,

  commandExecutionEnabled: false,

  geometryGenerationEnabled: false,
});

const FALLBACK_PROPERTIES_STORE = Object.freeze({
  getState: () => DEFAULT_SKETCH_PROPERTIES_SNAPSHOT,

  getInitialState: () => DEFAULT_SKETCH_PROPERTIES_SNAPSHOT,

  subscribe: () => () => {},
});

/* =========================================================
 * 06. DRAFT SNAPSHOT VALIDATION
 * ========================================================= */

/*
 * Draft adapter contract:
 *
 * {
 *   id: string,
 *   sketchId: string,
 *   revision: number,
 *   type: SketchEntityType,
 *   status: "draft" | "invalid" | "ready",
 *   parameters: object,
 *   construction: boolean,
 *   locked: boolean
 * }
 *
 * Draft parameters may be incomplete.
 *
 * Canonical primitive validation is required before
 * an update request can be accepted.
 */

export function validateSketchPropertiesDraft(draft) {
  const issues = [];

  if (!isPlainObject(draft)) {
    return createValidationReport([
      createIssue("INVALID_DRAFT", "draft", "Draft must be a plain object."),
    ]);
  }

  if (
    !validateBoundedSerializable(
      draft,
      SKETCH_PROPERTIES_LIMITS.maximumRequestBytes,
    )
  ) {
    return createValidationReport([
      createIssue(
        "INVALID_DRAFT_PAYLOAD",
        "draft",
        "Draft contains unsupported or oversized data.",
      ),
    ]);
  }

  const allowedKeys = [
    "id",
    "sketchId",
    "revision",
    "type",
    "status",
    "parameters",
    "construction",
    "locked",
  ];

  for (const key of Object.keys(draft)) {
    if (!allowedKeys.includes(key)) {
      issues.push(
        createIssue(
          "UNKNOWN_DRAFT_PROPERTY",
          `draft.${key}`,
          "Unsupported draft property.",
        ),
      );
    }
  }

  if (!isSketchIdentifier(draft.id)) {
    issues.push(
      createIssue("INVALID_DRAFT_ID", "draft.id", "Invalid draft identifier."),
    );
  }

  if (!isSketchIdentifier(draft.sketchId)) {
    issues.push(
      createIssue(
        "INVALID_SKETCH_ID",
        "draft.sketchId",
        "Invalid sketch identifier.",
      ),
    );
  }

  if (!isRevision(draft.revision)) {
    issues.push(
      createIssue(
        "INVALID_REVISION",
        "draft.revision",
        "Invalid draft revision.",
      ),
    );
  }

  if (!isKnownPrimitive(draft.type)) {
    issues.push(
      createIssue(
        "INVALID_PRIMITIVE",
        "draft.type",
        "Unsupported primitive type.",
      ),
    );
  }

  if (
    !DRAFT_STATUSES.includes(draft.status) ||
    draft.status === SKETCH_TOOLBAR_DRAFT_STATUS.NONE
  ) {
    issues.push(
      createIssue(
        "INVALID_DRAFT_STATUS",
        "draft.status",
        "Unsupported active draft status.",
      ),
    );
  }

  if (!isPlainObject(draft.parameters)) {
    issues.push(
      createIssue(
        "INVALID_PARAMETERS",
        "draft.parameters",
        "Draft parameters must be a plain object.",
      ),
    );
  }

  if (
    typeof draft.construction !== "boolean" ||
    typeof draft.locked !== "boolean"
  ) {
    issues.push(
      createIssue(
        "INVALID_DRAFT_FLAGS",
        "draft",
        "Construction and locked flags must be boolean.",
      ),
    );
  }

  if (isKnownPrimitive(draft.type) && isPlainObject(draft.parameters)) {
    const allowedParameters = getSketchPropertiesFields(draft.type).map(
      (field) => field.key,
    );

    for (const key of Object.keys(draft.parameters)) {
      if (!allowedParameters.includes(key)) {
        issues.push(
          createIssue(
            "UNKNOWN_PARAMETER",
            `draft.parameters.${key}`,
            "Unsupported primitive parameter.",
          ),
        );
      }
    }

    if (
      Array.isArray(draft.parameters.points) &&
      draft.parameters.points.length > SKETCH_PROPERTIES_LIMITS.maximumPoints
    ) {
      issues.push(
        createIssue(
          "POINT_LIMIT_EXCEEDED",
          "draft.parameters.points",
          "Draft point limit exceeded.",
        ),
      );
    }

    if (
      draft.status === SKETCH_TOOLBAR_DRAFT_STATUS.READY &&
      !validateSketchPrimitiveParameters(draft.type, draft.parameters).valid
    ) {
      issues.push(
        createIssue(
          "INVALID_READY_DRAFT",
          "draft.parameters",
          "A ready draft must have valid parameters.",
        ),
      );
    }
  }

  return createValidationReport(issues);
}

/* =========================================================
 * 07. SNAPSHOT VALIDATION
 * ========================================================= */

export function validateSketchPropertiesSnapshot(snapshot) {
  const issues = [];

  if (!isPlainObject(snapshot)) {
    return createValidationReport([
      createIssue(
        "INVALID_SNAPSHOT",
        "snapshot",
        "Properties snapshot must be a plain object.",
      ),
    ]);
  }

  if (
    !validateBoundedSerializable(
      snapshot,
      SKETCH_PROPERTIES_LIMITS.maximumSnapshotBytes,
    )
  ) {
    return createValidationReport([
      createIssue(
        "INVALID_SNAPSHOT_PAYLOAD",
        "snapshot",
        "Snapshot contains unsupported or oversized data.",
      ),
    ]);
  }

  const allowedKeys = Object.keys(DEFAULT_SKETCH_PROPERTIES_SNAPSHOT);

  for (const key of Object.keys(snapshot)) {
    if (!allowedKeys.includes(key)) {
      issues.push(
        createIssue("UNKNOWN_PROPERTY", key, "Unsupported snapshot property."),
      );
    }
  }

  for (const key of allowedKeys) {
    if (!hasOwn(snapshot, key)) {
      issues.push(
        createIssue(
          "MISSING_PROPERTY",
          key,
          "Required snapshot property is missing.",
        ),
      );
    }
  }

  if (snapshot.contractVersion !== SKETCH_PROPERTIES_CONTRACT_VERSION) {
    issues.push(
      createIssue(
        "CONTRACT_VERSION_MISMATCH",
        "contractVersion",
        "Unsupported properties contract version.",
      ),
    );
  }

  if (!isNullableIdentifier(snapshot.sketchId)) {
    issues.push(
      createIssue(
        "INVALID_SKETCH_ID",
        "sketchId",
        "Invalid sketch identifier.",
      ),
    );
  }

  if (!isRevision(snapshot.revision)) {
    issues.push(
      createIssue("INVALID_REVISION", "revision", "Invalid sketch revision."),
    );
  }

  if (!isSketchToolbarTool(snapshot.activeTool)) {
    issues.push(
      createIssue("INVALID_TOOL", "activeTool", "Unsupported active tool."),
    );
  }

  if (!isSketchToolbarPlane(snapshot.constructionPlane)) {
    issues.push(
      createIssue(
        "INVALID_PLANE",
        "constructionPlane",
        "Unsupported construction plane.",
      ),
    );
  }

  if (
    !Number.isSafeInteger(snapshot.selectedCount) ||
    snapshot.selectedCount < 0 ||
    snapshot.selectedCount > SKETCH_PROPERTIES_LIMITS.maximumSelectedEntities
  ) {
    issues.push(
      createIssue(
        "INVALID_SELECTION_COUNT",
        "selectedCount",
        "Invalid selected entity count.",
      ),
    );
  }

  if (snapshot.selectedEntity !== null) {
    const report = validateSketchEntity(snapshot.selectedEntity);

    if (!report.valid) {
      issues.push(
        createIssue(
          "INVALID_SELECTED_ENTITY",
          "selectedEntity",
          "Selected entity violates the canonical sketch contract.",
        ),
      );
    } else if (snapshot.selectedEntity.sketchId !== snapshot.sketchId) {
      issues.push(
        createIssue(
          "ENTITY_CONTEXT_MISMATCH",
          "selectedEntity.sketchId",
          "Selected entity belongs to another sketch.",
        ),
      );
    }

    if (snapshot.selectedCount !== 1) {
      issues.push(
        createIssue(
          "SELECTION_MISMATCH",
          "selectedCount",
          "A selected entity requires exactly one selected item.",
        ),
      );
    }
  }

  if (snapshot.selectedCount === 1 && snapshot.selectedEntity === null) {
    issues.push(
      createIssue(
        "SELECTED_ENTITY_REQUIRED",
        "selectedEntity",
        "Single selection requires an entity descriptor.",
      ),
    );
  }

  if (snapshot.draft !== null) {
    const draftReport = validateSketchPropertiesDraft(snapshot.draft);

    issues.push(...draftReport.issues);

    if (draftReport.valid && snapshot.draft.sketchId !== snapshot.sketchId) {
      issues.push(
        createIssue(
          "DRAFT_CONTEXT_MISMATCH",
          "draft.sketchId",
          "Draft belongs to another sketch.",
        ),
      );
    }

    if (draftReport.valid && snapshot.draft.type !== snapshot.activeTool) {
      issues.push(
        createIssue(
          "DRAFT_TOOL_MISMATCH",
          "draft.type",
          "Draft primitive must match the active tool.",
        ),
      );
    }
  }

  if (
    snapshot.sketchId === null &&
    (snapshot.selectedCount !== 0 ||
      snapshot.selectedEntity !== null ||
      snapshot.draft !== null)
  ) {
    issues.push(
      createIssue(
        "SKETCH_CONTEXT_REQUIRED",
        "sketchId",
        "An active sketch context is required.",
      ),
    );
  }

  const booleanFields = [
    "busy",
    "locked",
    "parameterEditingEnabled",
    "interactionExecutionEnabled",
    "commandExecutionEnabled",
    "geometryGenerationEnabled",
  ];

  for (const field of booleanFields) {
    if (typeof snapshot[field] !== "boolean") {
      issues.push(
        createIssue("INVALID_BOOLEAN", field, "Expected a boolean value."),
      );
    }
  }

  const restrictedFields = [
    "interactionExecutionEnabled",
    "commandExecutionEnabled",
    "geometryGenerationEnabled",
  ];

  for (const field of restrictedFields) {
    if (snapshot[field] !== false) {
      issues.push(
        createIssue(
          "RESTRICTED_CAPABILITY",
          field,
          "Execution must remain disabled.",
        ),
      );
    }
  }

  return createValidationReport(issues);
}

/* =========================================================
 * 08. CONTROLLED ZUSTAND ADAPTER
 * ========================================================= */

/*
 * Adapter contract:
 *
 * {
 *   contractVersion: 1,
 *   verified: true,
 *   store: ZustandStoreApi,
 *   selectSnapshot: (state) => PropertiesSnapshot,
 *   dispatch: (request) => {
 *     accepted: boolean,
 *     message: string
 *   }
 * }
 *
 * The dispatcher must atomically verify:
 *
 * - sketch identifier
 * - expected sketch revision
 * - draft identifier
 * - expected draft revision
 * - primitive type
 * - draft and sketch locking
 * - editing permissions
 * - canonical parameter validation
 *
 * Only existing draft configuration may be updated.
 *
 * Entity creation, entity commitment, command execution,
 * geometry generation and workspace mutation are forbidden.
 */

export function validateSketchPropertiesAdapter(adapter) {
  const issues = [];

  if (!isPlainObject(adapter)) {
    return createValidationReport([
      createIssue(
        "ADAPTER_REQUIRED",
        "adapter",
        "A verified properties adapter is required.",
      ),
    ]);
  }

  if (adapter.contractVersion !== SKETCH_PROPERTIES_CONTRACT_VERSION) {
    issues.push(
      createIssue(
        "ADAPTER_VERSION_MISMATCH",
        "adapter.contractVersion",
        "Unsupported adapter version.",
      ),
    );
  }

  if (adapter.verified !== true) {
    issues.push(
      createIssue(
        "ADAPTER_UNVERIFIED",
        "adapter.verified",
        "Store adapter integration is unverified.",
      ),
    );
  }

  for (const method of ["getState", "getInitialState", "subscribe"]) {
    if (typeof adapter.store?.[method] !== "function") {
      issues.push(
        createIssue(
          "INVALID_STORE_API",
          `adapter.store.${method}`,
          "Required Zustand store method is missing.",
        ),
      );
    }
  }

  if (typeof adapter.selectSnapshot !== "function") {
    issues.push(
      createIssue(
        "INVALID_SELECTOR",
        "adapter.selectSnapshot",
        "Snapshot selector is required.",
      ),
    );
  }

  if (typeof adapter.dispatch !== "function") {
    issues.push(
      createIssue(
        "INVALID_DISPATCH",
        "adapter.dispatch",
        "Revision-protected dispatcher is required.",
      ),
    );
  }

  return createValidationReport(issues);
}

/* =========================================================
 * 09. STABLE ZUSTAND SELECTOR
 * ========================================================= */

export function createSketchPropertiesSelector(adapter = null) {
  let previousState = null;

  let previousFingerprint = null;

  let previousResult = Object.freeze({
    snapshot: DEFAULT_SKETCH_PROPERTIES_SNAPSHOT,

    valid: adapter === null,
  });

  function invalidResult() {
    previousFingerprint = null;

    if (previousResult.valid === false) {
      return previousResult;
    }

    previousResult = Object.freeze({
      snapshot: DEFAULT_SKETCH_PROPERTIES_SNAPSHOT,

      valid: false,
    });

    return previousResult;
  }

  return function selectPropertiesState(state) {
    if (!adapter) {
      return previousResult;
    }

    if (state === previousState) {
      return previousResult;
    }

    previousState = state;

    try {
      const candidate = adapter.selectSnapshot(state);

      const report = validateSketchPropertiesSnapshot(candidate);

      if (!report.valid) {
        return invalidResult();
      }

      const fingerprint = JSON.stringify(candidate);

      if (previousResult.valid && previousFingerprint === fingerprint) {
        return previousResult;
      }

      previousFingerprint = fingerprint;

      previousResult = Object.freeze({
        snapshot: cloneAndFreeze(candidate),

        valid: true,
      });

      return previousResult;
    } catch {
      return invalidResult();
    }
  };
}

/* =========================================================
 * 10. DERIVED PROPERTIES STATE
 * ========================================================= */

export function deriveSketchPropertiesState(
  snapshot = DEFAULT_SKETCH_PROPERTIES_SNAPSHOT,
  {
    adapterVerified = false,
    snapshotValid = true,
    disabled = false,
    allowParameterEditing = false,
  } = {},
) {
  const valid =
    snapshotValid && validateSketchPropertiesSnapshot(snapshot).valid;

  const current = valid ? snapshot : DEFAULT_SKETCH_PROPERTIES_SNAPSHOT;

  const target = current.draft
    ? SKETCH_PROPERTIES_TARGET.DRAFT
    : current.selectedEntity
      ? SKETCH_PROPERTIES_TARGET.ENTITY
      : SKETCH_PROPERTIES_TARGET.NONE;

  const descriptor = current.draft || current.selectedEntity || null;

  const restrictionsValid =
    SKETCH_EXECUTION_ENABLED === false &&
    SKETCH_PROPERTIES_EXECUTION_ENABLED === false &&
    SKETCH_PROPERTIES_RESTRICTED_CAPABILITIES.every(
      (capability) => BASIC_TOOLS_FEATURES[capability] === false,
    );

  const canEditDraft =
    valid &&
    restrictionsValid &&
    adapterVerified &&
    allowParameterEditing &&
    !disabled &&
    current.sketchId !== null &&
    current.parameterEditingEnabled === true &&
    current.draft !== null &&
    !current.busy &&
    !current.locked &&
    !current.draft.locked;

  let disabledReason = "";

  if (!valid) {
    disabledReason = "Invalid properties snapshot.";
  } else if (!restrictionsValid) {
    disabledReason = "Execution restriction mismatch.";
  } else if (disabled) {
    disabledReason = "Properties panel is disabled.";
  } else if (!allowParameterEditing) {
    disabledReason = "Parameter editing is disabled by default.";
  } else if (!adapterVerified) {
    disabledReason = "Store integration is unverified.";
  } else if (!current.sketchId) {
    disabledReason = "No active sketch.";
  } else if (!current.draft) {
    disabledReason = "Selected entities are read-only.";
  } else if (current.locked || current.draft.locked) {
    disabledReason = "Sketch or draft is locked.";
  } else if (current.busy) {
    disabledReason = "Sketch state is busy.";
  } else if (!current.parameterEditingEnabled) {
    disabledReason = "Draft parameter editing is unavailable.";
  }

  return Object.freeze({
    valid,

    status: !valid
      ? SKETCH_PROPERTIES_STATUS.INVALID
      : target === SKETCH_PROPERTIES_TARGET.NONE
        ? SKETCH_PROPERTIES_STATUS.EMPTY
        : canEditDraft
          ? SKETCH_PROPERTIES_STATUS.READY
          : SKETCH_PROPERTIES_STATUS.READ_ONLY,

    target,

    descriptor,

    type: descriptor?.type || null,

    parameters: descriptor?.parameters || null,

    construction: descriptor?.construction === true,

    fields: descriptor
      ? getSketchPropertiesFields(descriptor.type)
      : Object.freeze([]),

    hasDraft: current.draft !== null,

    hasSelection: current.selectedCount > 0,

    multipleSelection: current.selectedCount > 1,

    canEditDraft,

    canEditEntity: false,

    canCommitEntity: false,

    canExecuteCommand: false,

    canGenerateGeometry: false,

    disabledReason,
  });
}

/* =========================================================
 * 11. NUMERIC FIELD VALIDATION
 * ========================================================= */

export function validateSketchPropertiesNumber(rawValue, field) {
  if (!field || field.type !== SKETCH_PROPERTIES_FIELD_TYPE.NUMBER) {
    return Object.freeze({
      valid: false,

      value: null,

      message: "Invalid numeric field.",
    });
  }

  const text = String(rawValue ?? "");

  if (
    text.length === 0 ||
    text.length > SKETCH_PROPERTIES_LIMITS.maximumInputLength
  ) {
    return Object.freeze({
      valid: false,

      value: null,

      message: "Enter a valid numeric value.",
    });
  }

  const report = parseNumericInput(text, {
    minimum: field.minimum,

    maximum: field.maximum,

    integer: field.integer === true,
  });

  if (!report.valid || !isFiniteNumber(report.value)) {
    return Object.freeze({
      valid: false,

      value: null,

      message:
        report.issues?.[0]?.message || "Value is outside the supported range.",
    });
  }

  return Object.freeze({
    valid: true,

    value: report.value,

    message: "",
  });
}

export function validateSketchPropertiesParameters(type, parameters) {
  if (!isKnownPrimitive(type)) {
    return createValidationReport([
      createIssue("INVALID_PRIMITIVE", "type", "Unsupported primitive type."),
    ]);
  }

  if (
    !validateBoundedSerializable(
      parameters,
      SKETCH_PROPERTIES_LIMITS.maximumRequestBytes,
    )
  ) {
    return createValidationReport([
      createIssue(
        "INVALID_PARAMETER_PAYLOAD",
        "parameters",
        "Parameters contain unsupported or oversized data.",
      ),
    ]);
  }

  const report = validateSketchPrimitiveParameters(type, parameters);

  return createValidationReport(
    (report.issues || []).map((issue) =>
      createIssue(
        issue.code || "INVALID_PARAMETER",

        issue.path || "parameters",

        issue.message || "Invalid primitive parameter.",
      ),
    ),
  );
}

/* =========================================================
 * 12. EDITOR VALUE CONVERSION
 * ========================================================= */

export function createSketchPropertiesEditorValues(type, parameters = {}) {
  const values = {};

  if (!isKnownPrimitive(type) || !isPlainObject(parameters)) {
    return Object.freeze(values);
  }

  for (const field of getSketchPropertiesFields(type)) {
    const value = parameters[field.key];

    switch (field.type) {
      case SKETCH_PROPERTIES_FIELD_TYPE.NUMBER:
        values[field.key] = isFiniteNumber(value) ? String(value) : "";

        break;

      case SKETCH_PROPERTIES_FIELD_TYPE.BOOLEAN:
        values[field.key] = typeof value === "boolean" ? value : null;

        break;

      case SKETCH_PROPERTIES_FIELD_TYPE.ENUM:
        values[field.key] = field.values.includes(value) ? value : "";

        break;

      case SKETCH_PROPERTIES_FIELD_TYPE.POINT:
        values[field.key] = [
          isFiniteNumber(value?.[0]) ? String(value[0]) : "",

          isFiniteNumber(value?.[1]) ? String(value[1]) : "",
        ];

        break;

      case SKETCH_PROPERTIES_FIELD_TYPE.POINT_LIST:
        values[field.key] = Array.isArray(value)
          ? value.map((point) => [
              isFiniteNumber(point?.[0]) ? String(point[0]) : "",

              isFiniteNumber(point?.[1]) ? String(point[1]) : "",
            ])
          : [];

        break;

      default:
        break;
    }
  }

  return freezeSerializable(values);
}

const COORDINATE_FIELD = createNumberField({
  key: "coordinate",

  label: "Coordinate",

  unit: "mm",

  minimum: -SKETCH_PROPERTIES_LIMITS.maximumCoordinateMagnitude,

  maximum: SKETCH_PROPERTIES_LIMITS.maximumCoordinateMagnitude,
});

export function parseSketchPropertiesEditorValues(type, values) {
  const issues = [];

  const parameters = {};

  if (!isKnownPrimitive(type) || !isPlainObject(values)) {
    return Object.freeze({
      ...createValidationReport([
        createIssue(
          "INVALID_EDITOR_VALUES",
          "values",
          "Invalid primitive editor values.",
        ),
      ]),

      parameters: null,
    });
  }

  function parsePoint(point, path) {
    if (!Array.isArray(point) || point.length !== 2) {
      issues.push(
        createIssue(
          "INVALID_POINT",
          path,
          "A point requires U and V coordinates.",
        ),
      );

      return null;
    }

    const coordinates = [];

    for (let index = 0; index < 2; index += 1) {
      const result = validateSketchPropertiesNumber(
        point[index],
        COORDINATE_FIELD,
      );

      if (!result.valid) {
        issues.push(
          createIssue("INVALID_COORDINATE", `${path}.${index}`, result.message),
        );
      }

      coordinates.push(result.value);
    }

    return coordinates;
  }

  for (const field of getSketchPropertiesFields(type)) {
    const value = values[field.key];

    switch (field.type) {
      case SKETCH_PROPERTIES_FIELD_TYPE.NUMBER: {
        /*
         * Spline tension is optional in the canonical
         * sketch parameter contract.
         */

        if (
          type === SKETCH_ENTITY_TYPE.SPLINE &&
          field.key === "tension" &&
          value === ""
        ) {
          break;
        }

        const result = validateSketchPropertiesNumber(value, field);

        if (!result.valid) {
          issues.push(createIssue("INVALID_NUMBER", field.key, result.message));
        } else {
          parameters[field.key] = result.value;
        }

        break;
      }

      case SKETCH_PROPERTIES_FIELD_TYPE.BOOLEAN:
        if (typeof value !== "boolean") {
          issues.push(
            createIssue(
              "INVALID_BOOLEAN",
              field.key,
              "Choose a boolean value.",
            ),
          );
        } else {
          parameters[field.key] = value;
        }

        break;

      case SKETCH_PROPERTIES_FIELD_TYPE.ENUM:
        if (!field.values.includes(value)) {
          issues.push(
            createIssue(
              "INVALID_OPTION",
              field.key,
              "Choose a supported option.",
            ),
          );
        } else {
          parameters[field.key] = value;
        }

        break;

      case SKETCH_PROPERTIES_FIELD_TYPE.POINT:
        parameters[field.key] = parsePoint(value, field.key);

        break;

      case SKETCH_PROPERTIES_FIELD_TYPE.POINT_LIST:
        if (
          !Array.isArray(value) ||
          value.length > SKETCH_PROPERTIES_LIMITS.maximumPoints
        ) {
          issues.push(
            createIssue(
              "INVALID_POINT_LIST",
              field.key,
              "Point list exceeds supported limits.",
            ),
          );

          break;
        }

        parameters[field.key] = value.map((point, index) =>
          parsePoint(point, `${field.key}.${index}`),
        );

        break;

      default:
        break;
    }
  }

  if (issues.length === 0) {
    const report = validateSketchPropertiesParameters(type, parameters);

    issues.push(...report.issues);
  }

  return Object.freeze({
    ...createValidationReport(issues),

    parameters: issues.length === 0 ? cloneAndFreeze(parameters) : null,
  });
}

/* =========================================================
 * 13. READ-ONLY MATHEMATICAL MEASUREMENTS
 * ========================================================= */

/*
 * These functions calculate scalar mathematical
 * measurements from canonical primitive parameters.
 *
 * They do not generate geometry or execute a CAD kernel.
 *
 * No manufacturing or topology verification is implied.
 */

function createMeasurement(key, label, value, unit, accuracy = "analytic") {
  return Object.freeze({
    key,

    label,

    value,

    unit,

    accuracy,

    manufacturingVerified: false,
  });
}

function calculatePolylineLength(points, closed) {
  let length = 0;

  for (let index = 1; index < points.length; index += 1) {
    length += getPointDistance(points[index - 1], points[index]);
  }

  if (closed && points.length >= 3) {
    length += getPointDistance(points[points.length - 1], points[0]);
  }

  return length;
}

function calculateEllipseCircumference(majorRadius, minorRadius) {
  /*
   * Ramanujan's second approximation.
   */

  const h = ((majorRadius - minorRadius) / (majorRadius + minorRadius)) ** 2;

  return (
    Math.PI *
    (majorRadius + minorRadius) *
    (1 + (3 * h) / (10 + Math.sqrt(4 - 3 * h)))
  );
}

export function calculateSketchPropertiesMeasurements(type, parameters) {
  const report = validateSketchPropertiesParameters(type, parameters);

  if (!report.valid) {
    return Object.freeze([]);
  }

  const measurements = [];

  const add = (key, label, value, unit, accuracy) => {
    if (isFiniteNumber(value)) {
      measurements.push(createMeasurement(key, label, value, unit, accuracy));
    }
  };

  switch (type) {
    case SKETCH_ENTITY_TYPE.LINE: {
      const deltaU = parameters.end[0] - parameters.start[0];

      const deltaV = parameters.end[1] - parameters.start[1];

      add("length", "Length", Math.hypot(deltaU, deltaV), "mm");

      add("deltaU", "Delta U", deltaU, "mm");

      add("deltaV", "Delta V", deltaV, "mm");

      add("angle", "Local direction angle", Math.atan2(deltaV, deltaU), "rad");

      break;
    }

    case SKETCH_ENTITY_TYPE.POLYLINE:
      add("pointCount", "Point count", parameters.points.length, "");

      add(
        "segmentCount",
        "Segment count",
        parameters.closed
          ? parameters.points.length
          : parameters.points.length - 1,
        "",
      );

      add(
        "length",
        "Polyline length",
        calculatePolylineLength(parameters.points, parameters.closed),
        "mm",
      );

      /*
       * Area is intentionally omitted because
       * closed-profile topology and self-intersection
       * have not been verified.
       */

      break;

    case SKETCH_ENTITY_TYPE.CIRCLE:
      add("diameter", "Diameter", parameters.radius * 2, "mm");

      add(
        "circumference",
        "Circumference",
        2 * Math.PI * parameters.radius,
        "mm",
      );

      add("area", "Mathematical area", Math.PI * parameters.radius ** 2, "mm²");

      break;

    case SKETCH_ENTITY_TYPE.ARC:
      add(
        "arcLength",
        "Arc length",
        parameters.radius * parameters.sweepAngle,
        "mm",
      );

      add(
        "chordLength",
        "Chord length",
        2 * parameters.radius * Math.sin(parameters.sweepAngle / 2),
        "mm",
      );

      add(
        "sectorArea",
        "Mathematical sector area",
        0.5 * parameters.radius ** 2 * parameters.sweepAngle,
        "mm²",
      );

      add(
        "endAngle",
        "End angle (unnormalized)",
        parameters.startAngle +
          (parameters.direction === SKETCH_ARC_DIRECTION.CLOCKWISE ? -1 : 1) *
            parameters.sweepAngle,
        "rad",
      );

      break;

    case SKETCH_ENTITY_TYPE.ELLIPSE: {
      const major = parameters.majorRadius;

      const minor = parameters.minorRadius;

      const focalDistance = Math.sqrt(Math.max(0, major ** 2 - minor ** 2));

      add("majorDiameter", "Major diameter", major * 2, "mm");

      add("minorDiameter", "Minor diameter", minor * 2, "mm");

      add("area", "Mathematical area", Math.PI * major * minor, "mm²");

      add(
        "circumference",
        "Approximate circumference",
        calculateEllipseCircumference(major, minor),
        "mm",
        "approximate",
      );

      add("eccentricity", "Eccentricity", focalDistance / major, "");

      add("focalDistance", "Center-to-focus distance", focalDistance, "mm");

      break;
    }

    case SKETCH_ENTITY_TYPE.SPLINE:
      add("pointCount", "Point count", parameters.points.length, "");

      add("degree", "Spline degree", parameters.degree, "");

      add(
        "pointChainLength",
        "Point-chain length",
        calculatePolylineLength(parameters.points, parameters.closed),
        "mm",
        "point-chain-only",
      );

      /*
       * Point-chain length is not spline curve length.
       *
       * Actual spline length requires a verified
       * spline evaluation and sampling contract.
       */

      break;

    default:
      break;
  }

  return Object.freeze(measurements);
}

/* =========================================================
 * 14. REVISION-PROTECTED UPDATE REQUESTS
 * ========================================================= */

export function createSketchPropertiesUpdateRequest({
  action,
  value,
  snapshot,
  adapterVerified = false,
  allowParameterEditing = false,
  disabled = false,
} = {}) {
  if (!ACTION_TYPES.includes(action)) {
    return createResult({
      code: "UNSUPPORTED_ACTION",

      message: "Unsupported properties action.",
    });
  }

  const report = validateSketchPropertiesSnapshot(snapshot);

  if (!report.valid) {
    return createResult({
      code: "INVALID_SNAPSHOT",

      message: "Cannot update invalid sketch state.",

      issues: report.issues,
    });
  }

  const derived = deriveSketchPropertiesState(snapshot, {
    adapterVerified,

    allowParameterEditing,

    disabled,
  });

  if (!derived.canEditDraft) {
    return createResult({
      code: "EDITING_BLOCKED",

      message: derived.disabledReason || "Draft editing is unavailable.",
    });
  }

  let canonicalValue;

  switch (action) {
    case SKETCH_PROPERTIES_ACTION.UPDATE_DRAFT_PARAMETERS: {
      const validation = validateSketchPropertiesParameters(
        snapshot.draft.type,
        value,
      );

      if (!validation.valid) {
        return createResult({
          code: "INVALID_PARAMETERS",

          message: "Primitive parameters are invalid.",

          issues: validation.issues,
        });
      }

      if (JSON.stringify(value) === JSON.stringify(snapshot.draft.parameters)) {
        return createResult({
          code: "UNCHANGED_PARAMETERS",

          message: "No parameter changes were detected.",
        });
      }

      canonicalValue = cloneAndFreeze(value);

      break;
    }

    case SKETCH_PROPERTIES_ACTION.UPDATE_DRAFT_CONSTRUCTION:
      if (typeof value !== "boolean") {
        return createResult({
          code: "INVALID_CONSTRUCTION_FLAG",

          message: "Construction flag must be boolean.",
        });
      }

      if (value === snapshot.draft.construction) {
        return createResult({
          code: "UNCHANGED_CONSTRUCTION_FLAG",

          message: "Construction mode is unchanged.",
        });
      }

      canonicalValue = value;

      break;

    default:
      return createResult({
        code: "UNSUPPORTED_ACTION",

        message: "Unsupported update action.",
      });
  }

  const request = freezeSerializable({
    contractVersion: SKETCH_PROPERTIES_CONTRACT_VERSION,

    source: "sketch-properties",

    action,

    value: canonicalValue,

    sketchId: snapshot.sketchId,

    expectedRevision: snapshot.revision,

    draftId: snapshot.draft.id,

    expectedDraftRevision: snapshot.draft.revision,

    primitiveType: snapshot.draft.type,

    constructionPlane: snapshot.constructionPlane,

    mode: "draft-configuration-only",

    lengthUnit: "mm",

    angleUnit: "rad",

    interactionExecutionEnabled: false,

    commandExecutionEnabled: false,

    geometryGenerationEnabled: false,

    entityCommitEnabled: false,

    workspaceMutationEnabled: false,

    persistenceEnabled: false,
  });

  if (
    !validateBoundedSerializable(
      request,
      SKETCH_PROPERTIES_LIMITS.maximumRequestBytes,
    )
  ) {
    return createResult({
      code: "REQUEST_LIMIT_EXCEEDED",

      message: "Update request exceeds supported resource limits.",
    });
  }

  return createResult({
    accepted: true,

    code: "REQUEST_CREATED",

    message: "Draft configuration request created.",

    request,
  });
}

/* =========================================================
 * 15. REQUEST REVALIDATION
 * ========================================================= */

function areSerializableValuesEqual(first, second) {
  if (Object.is(first, second)) {
    return true;
  }

  if (
    first === null ||
    second === null ||
    typeof first !== typeof second ||
    typeof first !== "object"
  ) {
    return false;
  }

  if (Array.isArray(first) !== Array.isArray(second)) {
    return false;
  }

  const firstKeys = Object.keys(first);

  const secondKeys = Object.keys(second);

  return (
    firstKeys.length === secondKeys.length &&
    firstKeys.every(
      (key) =>
        hasOwn(second, key) &&
        areSerializableValuesEqual(first[key], second[key]),
    )
  );
}

export function validateSketchPropertiesUpdateRequest(
  request,
  snapshot,
  {
    adapterVerified = false,
    allowParameterEditing = false,
    disabled = false,
  } = {},
) {
  if (
    !isPlainObject(request) ||
    !validateBoundedSerializable(
      request,
      SKETCH_PROPERTIES_LIMITS.maximumRequestBytes,
    )
  ) {
    return createResult({
      code: "INVALID_REQUEST",

      message: "Invalid or oversized update request.",
    });
  }

  if (!validateSketchPropertiesSnapshot(snapshot).valid) {
    return createResult({
      code: "INVALID_CURRENT_STATE",

      message: "Current sketch state is invalid.",
    });
  }

  if (
    snapshot.draft === null ||
    request.sketchId !== snapshot.sketchId ||
    request.expectedRevision !== snapshot.revision ||
    request.draftId !== snapshot.draft.id ||
    request.expectedDraftRevision !== snapshot.draft.revision ||
    request.primitiveType !== snapshot.draft.type ||
    request.constructionPlane !== snapshot.constructionPlane
  ) {
    return createResult({
      code: "STALE_REQUEST",

      message: "Sketch or draft state changed. Review the latest values.",
    });
  }

  const recreated = createSketchPropertiesUpdateRequest({
    action: request.action,

    value: request.value,

    snapshot,

    adapterVerified,

    allowParameterEditing,

    disabled,
  });

  if (!recreated.accepted) {
    return recreated;
  }

  if (!areSerializableValuesEqual(request, recreated.request)) {
    return createResult({
      code: "REQUEST_CONTRACT_MISMATCH",

      message: "Request contains unsupported or modified fields.",
    });
  }

  return createResult({
    accepted: true,

    code: "REQUEST_VALIDATED",

    message: "Draft update request passed validation.",

    request: recreated.request,
  });
}

/* =========================================================
 * 16. CONTROLLED REQUEST DISPATCH
 * ========================================================= */

export function dispatchSketchPropertiesUpdate({
  adapter,
  request,
  allowParameterEditing = false,
  disabled = false,
} = {}) {
  const adapterReport = validateSketchPropertiesAdapter(adapter);

  if (!adapterReport.valid) {
    return createResult({
      code: "ADAPTER_UNVERIFIED",

      message: "Properties store adapter is unverified.",

      issues: adapterReport.issues,
    });
  }

  try {
    const currentSnapshot = adapter.selectSnapshot(adapter.store.getState());

    const validation = validateSketchPropertiesUpdateRequest(
      request,
      currentSnapshot,
      {
        adapterVerified: true,

        allowParameterEditing,

        disabled,
      },
    );

    if (!validation.accepted) {
      return validation;
    }

    /*
     * The adapter must repeat revision validation
     * atomically inside its state update.
     *
     * This component never calls store.setState().
     */

    const response = adapter.dispatch(validation.request);

    if (!isPlainObject(response) || typeof response.accepted !== "boolean") {
      return createResult({
        code: "INVALID_ADAPTER_RESPONSE",

        message: "Unsupported store adapter response.",
      });
    }

    return createResult({
      accepted: response.accepted,

      code: response.accepted
        ? "DRAFT_UPDATE_ACCEPTED"
        : "DRAFT_UPDATE_REJECTED",

      message:
        typeof response.message === "string"
          ? response.message.slice(
              0,
              SKETCH_PROPERTIES_LIMITS.maximumFeedbackLength,
            )
          : response.accepted
            ? "Draft configuration updated."
            : "Draft configuration update rejected.",

      request: validation.request,
    });
  } catch {
    return createResult({
      code: "ADAPTER_ERROR",

      message: "Unable to process the draft update.",
    });
  }
}

/* =========================================================
 * 17. THEME-AWARE PANEL UTILITIES
 * ========================================================= */

export function createSketchPropertiesThemeTokens(theme) {
  const toolbarTokens = createSketchToolbarThemeTokens(theme);

  return Object.freeze({
    ...toolbarTokens,

    error: theme.palette.error.main,

    warning: theme.palette.warning.main,

    success: theme.palette.success.main,

    fieldBackground: theme.palette.background.default,

    fieldRadius: theme.shape.borderRadius,

    sectionSpacing: theme.spacing(2),
  });
}

/* =========================================================
 * 18. VALIDATION MESSAGE LOOKUP
 * ========================================================= */

function normalizeIssuePath(path) {
  if (typeof path !== "string") {
    return "";
  }

  return path.replace(/^parameters\./, "").replace(/\[(\d+)\]/g, ".$1");
}

export function getSketchPropertiesFieldError(issues, fieldPath) {
  if (!Array.isArray(issues)) {
    return "";
  }

  const match = issues.find((issue) => {
    const path = normalizeIssuePath(issue.path);

    return path === fieldPath;
  });

  return match?.message || "";
}

/* =========================================================
 * 19. PROPERTY SECTION COMPONENT
 * ========================================================= */

const PropertiesSection = memo(function PropertiesSection({
  title,
  description,
  children,
}) {
  return (
    <Stack
      spacing={1.25}
      sx={{
        minWidth: 0,
      }}
    >
      <Box>
        <Typography variant="subtitle2" fontWeight={700}>
          {title}
        </Typography>

        {description && (
          <Typography variant="caption" color="text.secondary">
            {description}
          </Typography>
        )}
      </Box>

      {children}
    </Stack>
  );
});

/* =========================================================
 * 20. READ-ONLY INFORMATION ROW
 * ========================================================= */

const PropertyInformationRow = memo(function PropertyInformationRow({
  label,
  value,
  unit,
}) {
  return (
    <Box
      sx={{
        display: "grid",

        gridTemplateColumns: "minmax(0, 1fr) minmax(0, 1fr)",

        alignItems: "start",

        gap: 1,

        minWidth: 0,
      }}
    >
      <Typography
        variant="body2"
        color="text.secondary"
        sx={{
          overflowWrap: "anywhere",
        }}
      >
        {label}
      </Typography>

      <Typography
        variant="body2"
        fontWeight={500}
        textAlign="right"
        sx={{
          overflowWrap: "anywhere",

          fontVariantNumeric: "tabular-nums",
        }}
      >
        {value}

        {unit ? ` ${unit}` : ""}
      </Typography>
    </Box>
  );
});

/* =========================================================
 * 21. NUMERIC INPUT COMPONENT
 * ========================================================= */

const SketchNumericField = memo(function SketchNumericField({
  field,
  value,
  disabled,
  error,
  onChange,
}) {
  const handleChange = useCallback(
    (event) => {
      const nextValue = event.target.value;

      if (nextValue.length <= SKETCH_PROPERTIES_LIMITS.maximumInputLength) {
        onChange(field.key, nextValue);
      }
    },
    [field.key, onChange],
  );

  return (
    <TextField
      fullWidth
      size="small"
      type="text"
      label={field.label}
      value={value ?? ""}
      disabled={disabled}
      error={Boolean(error)}
      helperText={error || undefined}
      onChange={handleChange}
      autoComplete="off"
      inputProps={{
        inputMode: field.integer ? "numeric" : "decimal",

        maxLength: SKETCH_PROPERTIES_LIMITS.maximumInputLength,

        spellCheck: false,
      }}
      InputProps={{
        endAdornment: field.unit ? (
          <InputAdornment position="end">{field.unit}</InputAdornment>
        ) : undefined,
      }}
      sx={{
        minWidth: 0,

        "& input": {
          fontVariantNumeric: "tabular-nums",
        },

        "& .MuiFormHelperText-root": {
          overflowWrap: "anywhere",
        },
      }}
    />
  );
});

/* =========================================================
 * 22. ENUM INPUT COMPONENT
 * ========================================================= */

const SketchEnumField = memo(function SketchEnumField({
  field,
  value,
  disabled,
  error,
  onChange,
}) {
  const labelId = useId();

  const handleChange = useCallback(
    (event) => {
      onChange(field.key, event.target.value);
    },
    [field.key, onChange],
  );

  return (
    <Stack spacing={0.5}>
      <FormControl
        fullWidth
        size="small"
        disabled={disabled}
        error={Boolean(error)}
      >
        <InputLabel id={labelId}>{field.label}</InputLabel>

        <Select
          labelId={labelId}
          label={field.label}
          value={value || ""}
          onChange={handleChange}
        >
          {field.values.map((option) => (
            <MenuItem key={option} value={option}>
              {formatLabel(option)}
            </MenuItem>
          ))}
        </Select>
      </FormControl>

      {error && (
        <Typography variant="caption" color="error" role="alert">
          {error}
        </Typography>
      )}
    </Stack>
  );
});

/* =========================================================
 * 23. BOOLEAN INPUT COMPONENT
 * ========================================================= */

const SketchBooleanField = memo(function SketchBooleanField({
  field,
  value,
  disabled,
  error,
  onChange,
}) {
  const handleChange = useCallback(
    (_event, checked) => {
      onChange(field.key, checked);
    },
    [field.key, onChange],
  );

  return (
    <Stack spacing={0.25}>
      <FormControlLabel
        disabled={disabled}
        sx={{
          m: 0,

          justifyContent: "space-between",

          width: "100%",
        }}
        labelPlacement="start"
        label={
          <Typography variant="body2">
            {field.label}

            {value === null ? " (unset)" : ""}
          </Typography>
        }
        control={
          <Switch
            size="small"
            checked={value === true}
            onChange={handleChange}
            inputProps={{
              "aria-label": field.label,
            }}
          />
        }
      />

      {error && (
        <Typography variant="caption" color="error" role="alert">
          {error}
        </Typography>
      )}
    </Stack>
  );
});

/* =========================================================
 * 24. POINT COORDINATE INPUT COMPONENT
 * ========================================================= */

const SketchPointField = memo(function SketchPointField({
  field,
  value,
  disabled,
  issues,
  onChange,
}) {
  const uField = useMemo(
    () => ({
      ...COORDINATE_FIELD,

      key: `${field.key}.0`,

      label: `${field.label} U`,
    }),
    [field.key, field.label],
  );

  const vField = useMemo(
    () => ({
      ...COORDINATE_FIELD,

      key: `${field.key}.1`,

      label: `${field.label} V`,
    }),
    [field.key, field.label],
  );

  const handleCoordinateChange = useCallback(
    (path, nextValue) => {
      const index = path === uField.key ? 0 : 1;

      const nextPoint = [value?.[0] ?? "", value?.[1] ?? ""];

      nextPoint[index] = nextValue;

      onChange(field.key, nextPoint);
    },
    [field.key, onChange, uField.key, value],
  );

  return (
    <Stack spacing={0.75}>
      <Typography variant="caption" color="text.secondary" fontWeight={600}>
        {field.label}
      </Typography>

      <Box
        sx={{
          display: "grid",

          gridTemplateColumns: {
            xs: "minmax(0, 1fr)",

            sm: "repeat(2, minmax(0, 1fr))",
          },

          gap: 1,
        }}
      >
        <SketchNumericField
          field={uField}
          value={value?.[0]}
          disabled={disabled}
          error={getSketchPropertiesFieldError(issues, uField.key)}
          onChange={handleCoordinateChange}
        />

        <SketchNumericField
          field={vField}
          value={value?.[1]}
          disabled={disabled}
          error={getSketchPropertiesFieldError(issues, vField.key)}
          onChange={handleCoordinateChange}
        />
      </Box>
    </Stack>
  );
});

/* =========================================================
 * 25. PAGINATED POINT REGISTRY
 * ========================================================= */

/*
 * Point lists are paginated instead of rendered
 * inside a fixed-height scrolling container.
 *
 * This prevents excessive input rendering and
 * keeps all points accessible without scrollbars.
 *
 * Adding and removing points is not implemented
 * by this properties panel.
 */

const SketchPointListField = memo(function SketchPointListField({
  field,
  value,
  disabled,
  issues,
  onChange,
}) {
  const [page, setPage] = useState(0);

  const points = Array.isArray(value) ? value : [];

  const pageSize = SKETCH_PROPERTIES_LIMITS.maximumVisiblePointsPerPage;

  const pageCount = Math.max(1, Math.ceil(points.length / pageSize));

  const currentPage = Math.min(page, pageCount - 1);

  const startIndex = currentPage * pageSize;

  const visiblePoints = useMemo(
    () => points.slice(startIndex, startIndex + pageSize),
    [points, startIndex, pageSize],
  );

  const handlePrevious = useCallback(() => {
    setPage(Math.max(0, currentPage - 1));
  }, [currentPage]);

  const handleNext = useCallback(() => {
    setPage(Math.min(pageCount - 1, currentPage + 1));
  }, [currentPage, pageCount]);

  const handlePointChange = useCallback(
    (path, point) => {
      const index = Number(path.split(".").at(-1));

      if (!Number.isSafeInteger(index) || index < 0 || index >= points.length) {
        return;
      }

      const nextPoints = points.map((existing, pointIndex) =>
        pointIndex === index ? point : existing,
      );

      onChange(field.key, nextPoints);
    },
    [field.key, onChange, points],
  );

  return (
    <Stack spacing={1.25}>
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        useFlexGap
        flexWrap="wrap"
        gap={0.5}
      >
        <Typography variant="body2" fontWeight={600}>
          {field.label}
        </Typography>

        <Chip
          size="small"
          variant="outlined"
          label={`${points.length} points`}
        />
      </Stack>

      {points.length === 0 && (
        <Typography variant="caption" color="text.secondary">
          No draft points are available.
        </Typography>
      )}

      {visiblePoints.map((point, localIndex) => {
        const index = startIndex + localIndex;

        return (
          <SketchPointField
            key={`${field.key}.${index}`}
            field={{
              key: `${field.key}.${index}`,

              label: `Point ${index + 1}`,
            }}
            value={point}
            disabled={disabled}
            issues={issues}
            onChange={handlePointChange}
          />
        );
      })}

      {pageCount > 1 && (
        <Stack
          direction="row"
          alignItems="center"
          justifyContent="space-between"
          useFlexGap
          flexWrap="wrap"
          gap={0.5}
        >
          <Button
            type="button"
            size="small"
            disabled={currentPage === 0}
            onClick={handlePrevious}
            aria-label="Previous point page"
          >
            Previous
          </Button>

          <Typography variant="caption" aria-live="polite">
            {currentPage + 1} / {pageCount}
          </Typography>

          <Button
            type="button"
            size="small"
            disabled={currentPage >= pageCount - 1}
            onClick={handleNext}
            aria-label="Next point page"
          >
            Next
          </Button>
        </Stack>
      )}
    </Stack>
  );
});

/* =========================================================
 * 26. GENERIC FIELD RENDERER
 * ========================================================= */

const SketchPropertyField = memo(function SketchPropertyField({
  field,
  value,
  disabled,
  issues,
  onChange,
}) {
  const error = getSketchPropertiesFieldError(issues, field.key);

  switch (field.type) {
    case SKETCH_PROPERTIES_FIELD_TYPE.NUMBER:
      return (
        <SketchNumericField
          field={field}
          value={value}
          disabled={disabled}
          error={error}
          onChange={onChange}
        />
      );

    case SKETCH_PROPERTIES_FIELD_TYPE.ENUM:
      return (
        <SketchEnumField
          field={field}
          value={value}
          disabled={disabled}
          error={error}
          onChange={onChange}
        />
      );

    case SKETCH_PROPERTIES_FIELD_TYPE.BOOLEAN:
      return (
        <SketchBooleanField
          field={field}
          value={value}
          disabled={disabled}
          error={error}
          onChange={onChange}
        />
      );

    case SKETCH_PROPERTIES_FIELD_TYPE.POINT:
      return (
        <SketchPointField
          field={field}
          value={value}
          disabled={disabled}
          issues={issues}
          onChange={onChange}
        />
      );

    case SKETCH_PROPERTIES_FIELD_TYPE.POINT_LIST:
      return (
        <SketchPointListField
          field={field}
          value={value}
          disabled={disabled}
          issues={issues}
          onChange={onChange}
        />
      );

    default:
      return null;
  }
});

/* =========================================================
 * 27. MEASUREMENT PANEL
 * ========================================================= */

const SketchMeasurementsPanel = memo(function SketchMeasurementsPanel({
  type,
  parameters,
}) {
  const measurements = useMemo(
    () => calculateSketchPropertiesMeasurements(type, parameters),
    [type, parameters],
  );

  if (measurements.length === 0) {
    return (
      <Typography variant="caption" color="text.secondary">
        Measurements require valid primitive parameters.
      </Typography>
    );
  }

  return (
    <Stack spacing={1}>
      {measurements.map((measurement) => (
        <PropertyInformationRow
          key={measurement.key}
          label={measurement.label}
          value={formatNumber(
            measurement.value,

            measurement.unit === "rad"
              ? SKETCH_PROPERTIES_LIMITS.anglePrecision
              : ["pointCount", "segmentCount", "degree"].includes(
                    measurement.key,
                  )
                ? 0
                : SKETCH_PROPERTIES_LIMITS.lengthPrecision,
          )}
          unit={measurement.unit}
        />
      ))}

      {type === SKETCH_ENTITY_TYPE.ELLIPSE && (
        <Typography variant="caption" color="text.secondary">
          Ellipse circumference uses a mathematical approximation.
        </Typography>
      )}

      {type === SKETCH_ENTITY_TYPE.SPLINE && (
        <Typography variant="caption" color="text.secondary">
          Point-chain length is not the evaluated spline curve length.
        </Typography>
      )}

      <Typography variant="caption" color="text.secondary">
        Mathematical measurements only. Exact CAD and manufacturing validation
        remain unavailable.
      </Typography>
    </Stack>
  );
});

/* =========================================================
 * 28. LOCAL PARAMETER EDITOR
 * ========================================================= */

/*
 * Local editor values are strings and serializable
 * primitives.
 *
 * Local edits never mutate Zustand directly.
 *
 * The parent uses a revision-specific React key,
 * preventing stale editor values from being reused
 * after sketch or draft changes.
 */

const SketchParameterEditor = memo(function SketchParameterEditor({
  type,
  parameters,
  editable,
  onApply,
}) {
  const initialValues = useMemo(
    () => createSketchPropertiesEditorValues(type, parameters),
    [type, parameters],
  );

  const [values, setValues] = useState(initialValues);

  const fields = useMemo(() => getSketchPropertiesFields(type), [type]);

  const validation = useMemo(
    () => parseSketchPropertiesEditorValues(type, values),
    [type, values],
  );

  const dirty = useMemo(
    () => !areSerializableValuesEqual(initialValues, values),
    [initialValues, values],
  );

  const hasEffectiveChanges =
    validation.valid &&
    !areSerializableValuesEqual(parameters, validation.parameters);

  const handleFieldChange = useCallback(
    (key, value) => {
      if (!editable) {
        return;
      }

      if (!fields.some((field) => field.key === key)) {
        return;
      }

      setValues((previous) => ({
        ...previous,

        [key]: value,
      }));
    },
    [editable, fields],
  );

  const handleReset = useCallback(() => {
    setValues(initialValues);
  }, [initialValues]);

  const handleApply = useCallback(() => {
    if (!editable || !dirty || !hasEffectiveChanges || !validation.valid) {
      return;
    }

    onApply(validation.parameters);
  }, [editable, dirty, hasEffectiveChanges, validation, onApply]);

  return (
    <Stack spacing={1.5}>
      {fields.map((field) => (
        <SketchPropertyField
          key={field.key}
          field={field}
          value={values[field.key]}
          disabled={!editable}
          issues={validation.issues}
          onChange={handleFieldChange}
        />
      ))}

      {!validation.valid && (
        <Alert
          severity="warning"
          sx={{
            py: 0.25,
          }}
        >
          <Typography variant="caption">
            {validation.issues[0]?.message ||
              "Primitive parameters are incomplete."}
          </Typography>

          {validation.issueCount > 1 && (
            <Typography variant="caption" display="block">
              {validation.issueCount}
              {" validation issues detected."}
            </Typography>
          )}
        </Alert>
      )}

      <Divider />

      <PropertiesSection
        title="Measurements"
        description={
          dirty
            ? "Calculated from current local input."
            : "Calculated from stored parameters."
        }
      >
        <SketchMeasurementsPanel
          type={type}
          parameters={validation.valid ? validation.parameters : null}
        />
      </PropertiesSection>

      <Stack
        direction={{
          xs: "column",
          sm: "row",
        }}
        useFlexGap
        flexWrap="wrap"
        gap={1}
      >
        <Button
          type="button"
          variant="outlined"
          size="small"
          disabled={!dirty}
          onClick={handleReset}
          sx={{
            flex: 1,

            textTransform: "none",
          }}
        >
          Reset input
        </Button>

        <Tooltip
          title={
            editable
              ? "Update existing draft parameters only"
              : "Parameter editing is disabled"
          }
          arrow
        >
          <Box
            component="span"
            sx={{
              display: "flex",

              flex: 1,
            }}
          >
            <Button
              type="button"
              variant="contained"
              size="small"
              fullWidth
              disabled={
                !editable || !dirty || !hasEffectiveChanges || !validation.valid
              }
              onClick={handleApply}
              sx={{
                textTransform: "none",
              }}
            >
              Apply parameters
            </Button>
          </Box>
        </Tooltip>
      </Stack>

      <Typography variant="caption" color="text.secondary">
        Applying parameters does not commit an entity or execute a CAD command.
      </Typography>
    </Stack>
  );
});

/* =========================================================
 * 29. EMPTY PROPERTIES STATE
 * ========================================================= */

const EmptySketchProperties = memo(function EmptySketchProperties({
  multipleSelection,
  selectedCount,
}) {
  return (
    <Box
      sx={{
        py: 4,

        px: 2,

        textAlign: "center",

        border: 1,

        borderColor: "divider",

        borderStyle: "dashed",

        borderRadius: 2,
      }}
    >
      <Typography variant="subtitle2" fontWeight={600}>
        {multipleSelection
          ? `${selectedCount} entities selected`
          : "No sketch entity selected"}
      </Typography>

      <Typography
        variant="body2"
        color="text.secondary"
        sx={{
          mt: 0.75,
        }}
      >
        {multipleSelection
          ? "Select a single entity to inspect its primitive parameters."
          : "Select an existing entity or inspect an available draft."}
      </Typography>
    </Box>
  );
});

/* =========================================================
 * 30. MAIN SKETCH PROPERTIES COMPONENT
 * ========================================================= */

export const SketchProperties = memo(function SketchProperties({
  adapter = null,

  disabled = false,

  allowParameterEditing = false,

  compact = false,

  showHeader = true,

  showDiagnostics = false,

  onActionResult = null,

  sx,
}) {
  const theme = useTheme();

  const [feedback, setFeedback] = useState(null);

  /* -----------------------------------------------------
   * Theme integration
   * ----------------------------------------------------- */

  const tokens = useMemo(
    () => createSketchPropertiesThemeTokens(theme),
    [theme],
  );

  /* -----------------------------------------------------
   * Adapter validation
   * ----------------------------------------------------- */

  const adapterValidation = useMemo(
    () => validateSketchPropertiesAdapter(adapter),
    [adapter],
  );

  const verifiedAdapter = adapterValidation.valid ? adapter : null;

  /* -----------------------------------------------------
   * Optimized Zustand subscription
   * ----------------------------------------------------- */

  const selector = useMemo(
    () => createSketchPropertiesSelector(verifiedAdapter),
    [verifiedAdapter],
  );

  const store = verifiedAdapter?.store || FALLBACK_PROPERTIES_STORE;

  const selectedState = useStore(store, selector);

  const snapshot = selectedState.snapshot;

  /* -----------------------------------------------------
   * Derived properties
   * ----------------------------------------------------- */

  const derived = useMemo(
    () =>
      deriveSketchPropertiesState(snapshot, {
        adapterVerified: Boolean(verifiedAdapter),

        snapshotValid: selectedState.valid,

        disabled,

        allowParameterEditing,
      }),
    [
      snapshot,
      verifiedAdapter,
      selectedState.valid,
      disabled,
      allowParameterEditing,
    ],
  );

  const activeTool = useMemo(
    () => SKETCH_TOOLBAR_TOOLS.find((tool) => tool.id === snapshot.activeTool),
    [snapshot.activeTool],
  );

  const plane = useMemo(
    () =>
      SKETCH_TOOLBAR_PLANES.find(
        (item) => item.id === snapshot.constructionPlane,
      ),
    [snapshot.constructionPlane],
  );

  /* -----------------------------------------------------
   * Revision-specific editor identity
   * ----------------------------------------------------- */

  const editorKey = useMemo(
    () =>
      JSON.stringify([
        snapshot.sketchId,

        snapshot.revision,

        derived.target,

        derived.descriptor?.id || null,

        derived.descriptor?.revision || 0,

        derived.type,
      ]),
    [
      snapshot.sketchId,
      snapshot.revision,
      derived.target,
      derived.descriptor,
      derived.type,
    ],
  );

  /* -----------------------------------------------------
   * Action feedback
   * ----------------------------------------------------- */

  const publishResult = useCallback(
    (result) => {
      setFeedback({
        editorKey,

        accepted: result.accepted,

        code: result.code,

        message: result.message,
      });

      if (typeof onActionResult === "function") {
        onActionResult(result);
      }
    },
    [editorKey, onActionResult],
  );

  /* -----------------------------------------------------
   * Controlled state request
   * ----------------------------------------------------- */

  const requestUpdate = useCallback(
    (action, value) => {
      const result = createSketchPropertiesUpdateRequest({
        action,

        value,

        snapshot,

        adapterVerified: Boolean(verifiedAdapter),

        allowParameterEditing,

        disabled,
      });

      if (!result.accepted) {
        publishResult(result);
        return;
      }

      const dispatched = dispatchSketchPropertiesUpdate({
        adapter: verifiedAdapter,

        request: result.request,

        allowParameterEditing,

        disabled,
      });

      publishResult(dispatched);
    },
    [snapshot, verifiedAdapter, allowParameterEditing, disabled, publishResult],
  );

  /* -----------------------------------------------------
   * Stable callbacks
   * ----------------------------------------------------- */

  const handleApplyParameters = useCallback(
    (parameters) => {
      requestUpdate(
        SKETCH_PROPERTIES_ACTION.UPDATE_DRAFT_PARAMETERS,

        parameters,
      );
    },
    [requestUpdate],
  );

  const handleConstructionChange = useCallback(
    (_event, checked) => {
      requestUpdate(
        SKETCH_PROPERTIES_ACTION.UPDATE_DRAFT_CONSTRUCTION,

        checked,
      );
    },
    [requestUpdate],
  );

  const handleDismissFeedback = useCallback(() => {
    setFeedback(null);
  }, []);

  /* -----------------------------------------------------
   * Optional diagnostics
   * ----------------------------------------------------- */

  const diagnostics = useMemo(
    () =>
      showDiagnostics
        ? runSketchPropertiesDiagnostics({
            adapter,

            snapshot,
          })
        : null,
    [showDiagnostics, adapter, snapshot],
  );

  const visibleFeedback = feedback?.editorKey === editorKey ? feedback : null;

  /* -----------------------------------------------------
   * Render
   * ----------------------------------------------------- */

  return (
    <Paper
      component="section"
      aria-label="Sketch properties"
      variant="outlined"
      elevation={0}
      sx={[
        {
          width: "100%",

          maxWidth: "100%",

          minWidth: 0,

          boxSizing: "border-box",

          p: compact
            ? 1
            : {
                xs: 1.25,

                sm: 2,
              },

          borderRadius: 2,

          borderColor: tokens.border,

          backgroundColor: tokens.background,

          /*
           * No fixed-height scroll container.
           * Point lists use pagination.
           */

          overflow: "visible",
        },

        ...(Array.isArray(sx) ? sx : sx ? [sx] : []),
      ]}
    >
      <Stack
        spacing={compact ? 1.5 : 2}
        sx={{
          minWidth: 0,
        }}
      >
        {/* Panel header */}

        {showHeader && (
          <>
            <Stack
              direction="row"
              alignItems="flex-start"
              justifyContent="space-between"
              useFlexGap
              flexWrap="wrap"
              gap={1}
            >
              <Box
                sx={{
                  minWidth: 0,
                }}
              >
                <Typography variant="subtitle1" fontWeight={700}>
                  Sketch Properties
                </Typography>

                <Typography variant="caption" color="text.secondary">
                  Parameters and measurements
                </Typography>
              </Box>

              <Chip
                size="small"
                variant="outlined"
                label={
                  derived.canEditDraft ? "Draft configuration" : "Read-only"
                }
                sx={{
                  maxWidth: "100%",
                }}
              />
            </Stack>

            <Divider />
          </>
        )}

        {/* Workspace context */}

        <PropertiesSection title="Sketch context">
          <PropertyInformationRow
            label="Active sketch"
            value={formatIdentifier(snapshot.sketchId)}
          />

          <PropertyInformationRow
            label="Active tool"
            value={activeTool?.label || "Unavailable"}
          />

          <PropertyInformationRow
            label="Construction plane"
            value={plane?.label || snapshot.constructionPlane}
          />

          <PropertyInformationRow
            label="Selected entities"
            value={snapshot.selectedCount}
          />

          <PropertyInformationRow
            label="Sketch revision"
            value={snapshot.revision}
          />
        </PropertiesSection>

        <Divider />

        {/* Entity or draft context */}

        {derived.descriptor ? (
          <>
            <PropertiesSection
              title={derived.hasDraft ? "Active draft" : "Selected entity"}
            >
              <PropertyInformationRow
                label="Identifier"
                value={derived.descriptor.id}
              />

              <PropertyInformationRow
                label="Primitive"
                value={formatLabel(derived.type)}
              />

              <PropertyInformationRow
                label="Status"
                value={formatLabel(derived.descriptor.status)}
              />

              <PropertyInformationRow
                label="Revision"
                value={derived.descriptor.revision}
              />

              <PropertyInformationRow
                label="Locked"
                value={formatBoolean(derived.descriptor.locked)}
              />

              {derived.target === SKETCH_PROPERTIES_TARGET.ENTITY && (
                <>
                  <PropertyInformationRow
                    label="Name"
                    value={derived.descriptor.metadata?.name || "Untitled"}
                  />

                  <PropertyInformationRow
                    label="Visible"
                    value={formatBoolean(derived.descriptor.visible)}
                  />

                  <PropertyInformationRow
                    label="Plane identifier"
                    value={derived.descriptor.planeId}
                  />
                </>
              )}

              <FormControlLabel
                disabled={!derived.canEditDraft}
                labelPlacement="start"
                label={
                  <Typography variant="body2">Construction geometry</Typography>
                }
                sx={{
                  m: 0,

                  width: "100%",

                  justifyContent: "space-between",
                }}
                control={
                  <Switch
                    size="small"
                    checked={derived.construction}
                    onChange={handleConstructionChange}
                    inputProps={{
                      "aria-label": "Draft construction geometry",
                    }}
                  />
                }
              />
            </PropertiesSection>

            <Divider />

            {/* Primitive parameters */}

            <PropertiesSection
              title="Primitive parameters"
              description="Local construction-plane coordinates"
            >
              <SketchParameterEditor
                key={editorKey}
                type={derived.type}
                parameters={derived.parameters}
                editable={derived.canEditDraft}
                onApply={handleApplyParameters}
              />
            </PropertiesSection>
          </>
        ) : (
          <EmptySketchProperties
            multipleSelection={derived.multipleSelection}
            selectedCount={snapshot.selectedCount}
          />
        )}

        {/* Action feedback */}

        {visibleFeedback && (
          <Alert
            severity={visibleFeedback.accepted ? "info" : "warning"}
            onClose={handleDismissFeedback}
            sx={{
              py: 0.25,

              "& .MuiAlert-message": {
                minWidth: 0,

                overflowWrap: "anywhere",
              },
            }}
          >
            {visibleFeedback.message}
          </Alert>
        )}

        <Divider />

        {/* Execution restrictions */}

        <Stack spacing={0.5}>
          <Typography variant="caption" fontWeight={600} color="text.secondary">
            Preview-only configuration
          </Typography>

          <Typography variant="caption" color="text.secondary">
            Right-handed · Y-up · mm · rad
          </Typography>

          <Typography
            variant="caption"
            color="text.secondary"
            sx={{
              overflowWrap: "anywhere",
            }}
          >
            {derived.canEditDraft
              ? "Draft configuration only. CAD execution remains disabled."
              : derived.disabledReason || "Parameter editing is unavailable."}
          </Typography>
        </Stack>

        {/* Compatibility diagnostics */}

        {diagnostics && (
          <Alert
            severity={diagnostics.summary.failed > 0 ? "warning" : "info"}
            sx={{
              py: 0.25,
            }}
          >
            <Typography variant="caption" component="div">
              Diagnostics: {diagnostics.summary.passed}
              {" passed · "}
              {diagnostics.summary.failed}
              {" failed · "}
              {diagnostics.summary.unverified}
              {" unverified"}
            </Typography>
          </Alert>
        )}
      </Stack>
    </Paper>
  );
});

/* =========================================================
 * 31. DIAGNOSTIC REPORT UTILITIES
 * ========================================================= */

function createDiagnosticCheck(id, status, message) {
  return Object.freeze({
    id,

    status,

    passed: status === "passed",

    message,
  });
}

function createDiagnosticReport(diagnosticType, checks) {
  const summary = Object.freeze({
    total: checks.length,

    passed: checks.filter((check) => check.status === "passed").length,

    failed: checks.filter((check) => check.status === "failed").length,

    unverified: checks.filter((check) => check.status === "unverified").length,
  });

  return Object.freeze({
    version: SKETCH_PROPERTIES_VERSION,

    phase: SKETCH_PROPERTIES_PHASE,

    diagnosticType,

    status:
      summary.failed > 0
        ? "failed"
        : summary.unverified > 0
          ? "unverified"
          : "passed",

    passed: summary.failed === 0 && summary.unverified === 0,

    summary,

    checks: Object.freeze([...checks]),

    executionEnabled: false,

    integrationVerified: false,

    runtimeVerified: false,

    phase4TechnicalAcceptance: "pending",

    phase51TechnicalAcceptance: "pending",

    phase52TechnicalAcceptance: "pending",

    deferredPhase3Steps: 5,
  });
}

/* =========================================================
 * 32. DEPENDENCY COMPATIBILITY DIAGNOSTICS
 * ========================================================= */

export function inspectSketchPropertiesDependencies() {
  const checks = [];

  checks.push(
    createDiagnosticCheck(
      "coordinate-contract",

      BASIC_TOOLS_COORDINATES.handedness === "right" &&
        BASIC_TOOLS_COORDINATES.upAxis === "Y" &&
        BASIC_TOOLS_COORDINATES.lengthUnit === "mm" &&
        BASIC_TOOLS_COORDINATES.angleUnit === "rad"
        ? "passed"
        : "failed",

      "Right-handed Y-up coordinate contract.",
    ),
  );

  checks.push(
    createDiagnosticCheck(
      "primitive-field-definitions",

      ENTITY_TYPES.length === 6 &&
        ENTITY_TYPES.every((type) => getSketchPropertiesFields(type).length > 0)
        ? "passed"
        : "failed",

      "All six primitive field definitions.",
    ),
  );

  checks.push(
    createDiagnosticCheck(
      "canonical-entity-validator",

      typeof validateSketchEntity === "function" ? "passed" : "failed",

      "Canonical sketch entity validation.",
    ),
  );

  checks.push(
    createDiagnosticCheck(
      "canonical-parameter-validator",

      typeof validateSketchPrimitiveParameters === "function"
        ? "passed"
        : "failed",

      "Canonical primitive parameter validation.",
    ),
  );

  checks.push(
    createDiagnosticCheck(
      "numeric-input-validator",

      typeof parseNumericInput === "function" ? "passed" : "failed",

      "Shared numeric input validation.",
    ),
  );

  checks.push(
    createDiagnosticCheck(
      "toolbar-contract",

      SKETCH_TOOLBAR_TOOLS.length === 7 &&
        SKETCH_TOOLBAR_PLANES.length === 3 &&
        typeof createSketchToolbarThemeTokens === "function"
        ? "passed"
        : "failed",

      "SketchToolbar shared UI contracts.",
    ),
  );

  const unverifiedDependencies = [
    "sketchUtils.js",

    "sketchStore.js",

    "useSketch.js",

    "useSketchInteraction.js",

    "workspaceTokens.js",
  ];

  for (const dependency of unverifiedDependencies) {
    checks.push(
      createDiagnosticCheck(
        dependency,

        "unverified",

        "Actual source contract requires integration inspection.",
      ),
    );
  }

  checks.push(
    createDiagnosticCheck(
      "centralized-theme-provider",

      "unverified",

      "Material UI ThemeProvider integration requires browser verification.",
    ),
  );

  return Object.freeze(checks);
}

/* =========================================================
 * 33. EXECUTION RESTRICTION DIAGNOSTICS
 * ========================================================= */

export function inspectSketchPropertiesRestrictions() {
  const checks = [];

  checks.push(
    createDiagnosticCheck(
      "properties-execution-disabled",

      SKETCH_PROPERTIES_EXECUTION_ENABLED === false ? "passed" : "failed",

      "Properties execution is disabled.",
    ),
  );

  checks.push(
    createDiagnosticCheck(
      "sketch-execution-disabled",

      SKETCH_EXECUTION_ENABLED === false ? "passed" : "failed",

      "Sketch execution remains disabled.",
    ),
  );

  for (const capability of SKETCH_PROPERTIES_RESTRICTED_CAPABILITIES) {
    const exists = hasOwn(BASIC_TOOLS_FEATURES, capability);

    checks.push(
      createDiagnosticCheck(
        `restriction-${capability}`,

        !exists
          ? "unverified"
          : BASIC_TOOLS_FEATURES[capability] === false
            ? "passed"
            : "failed",

        `${capability} must remain disabled.`,
      ),
    );
  }

  const derived = deriveSketchPropertiesState();

  checks.push(
    createDiagnosticCheck(
      "default-editing-disabled",

      derived.canEditDraft === false ? "passed" : "failed",

      "Draft parameter editing is disabled by default.",
    ),
  );

  checks.push(
    createDiagnosticCheck(
      "entity-editing-disabled",

      derived.canEditEntity === false ? "passed" : "failed",

      "Committed entity editing is unavailable.",
    ),
  );

  checks.push(
    createDiagnosticCheck(
      "entity-commit-disabled",

      derived.canCommitEntity === false ? "passed" : "failed",

      "Entity commitment is unavailable.",
    ),
  );

  checks.push(
    createDiagnosticCheck(
      "adapter-side-effects",

      "unverified",

      "External dispatcher must be inspected for atomic revision protection and prohibited side effects.",
    ),
  );

  return Object.freeze(checks);
}

/* =========================================================
 * 34. INTEGRATION DIAGNOSTICS
 * ========================================================= */

export function runSketchPropertiesDiagnostics({
  adapter = null,

  snapshot = DEFAULT_SKETCH_PROPERTIES_SNAPSHOT,
} = {}) {
  const checks = [
    ...inspectSketchPropertiesDependencies(),

    ...inspectSketchPropertiesRestrictions(),
  ];

  const snapshotReport = validateSketchPropertiesSnapshot(snapshot);

  checks.push(
    createDiagnosticCheck(
      "snapshot-validation",

      snapshotReport.valid ? "passed" : "failed",

      snapshotReport.valid
        ? "Properties snapshot is valid."
        : "Properties snapshot is invalid.",
    ),
  );

  const adapterReport = validateSketchPropertiesAdapter(adapter);

  checks.push(
    createDiagnosticCheck(
      "adapter-contract",

      adapter === null
        ? "unverified"
        : adapterReport.valid
          ? "passed"
          : "failed",

      adapter === null
        ? "No verified adapter has been connected."
        : adapterReport.valid
          ? "Adapter structural contract is valid."
          : "Adapter structural contract is invalid.",
    ),
  );

  checks.push(
    createDiagnosticCheck(
      "responsive-layout",

      "unverified",

      "Responsive rendering and overflow require browser testing.",
    ),
  );

  checks.push(
    createDiagnosticCheck(
      "react-render-performance",

      "unverified",

      "Subscription and render performance require profiling.",
    ),
  );

  return createDiagnosticReport(
    "integration",

    checks,
  );
}

/* =========================================================
 * 35. ISOLATED PURE-FUNCTION SELF-CHECKS
 * ========================================================= */

export function runSketchPropertiesSelfChecks() {
  const checks = [];

  function check(id, assertion) {
    try {
      const passed = assertion() === true;

      checks.push(
        createDiagnosticCheck(
          id,

          passed ? "passed" : "failed",

          passed ? "Assertion passed." : "Assertion failed.",
        ),
      );
    } catch {
      checks.push(
        createDiagnosticCheck(
          id,

          "failed",

          "Assertion threw an exception.",
        ),
      );
    }
  }

  const fixture = cloneAndFreeze({
    ...DEFAULT_SKETCH_PROPERTIES_SNAPSHOT,

    sketchId: "properties-fixture",

    revision: 10,

    activeTool: SKETCH_ENTITY_TYPE.CIRCLE,

    parameterEditingEnabled: true,

    draft: {
      id: "draft-properties-fixture",

      sketchId: "properties-fixture",

      revision: 3,

      type: SKETCH_ENTITY_TYPE.CIRCLE,

      status: SKETCH_TOOLBAR_DRAFT_STATUS.READY,

      parameters: {
        center: [0, 0],

        radius: 5,
      },

      construction: false,

      locked: false,
    },
  });

  const editingOptions = {
    adapterVerified: true,

    allowParameterEditing: true,
  };

  const updatedCircle = {
    center: [0, 0],

    radius: 10,
  };

  function createRequest(
    value = updatedCircle,
    snapshot = fixture,
    options = editingOptions,
  ) {
    return createSketchPropertiesUpdateRequest({
      action: SKETCH_PROPERTIES_ACTION.UPDATE_DRAFT_PARAMETERS,

      value,

      snapshot,

      ...options,
    });
  }

  check(
    "default-snapshot-valid",

    () =>
      validateSketchPropertiesSnapshot(DEFAULT_SKETCH_PROPERTIES_SNAPSHOT)
        .valid,
  );

  check(
    "fixture-snapshot-valid",

    () => validateSketchPropertiesSnapshot(fixture).valid,
  );

  check(
    "six-primitive-definitions",

    () => Object.keys(SKETCH_PROPERTIES_FIELD_DEFINITIONS).length === 6,
  );

  check(
    "unknown-primitive-rejected",

    () => getSketchPropertiesFields("unsupported").length === 0,
  );

  check(
    "negative-revision-rejected",

    () =>
      !validateSketchPropertiesSnapshot({
        ...fixture,

        revision: -1,
      }).valid,
  );

  check(
    "unknown-snapshot-field-rejected",

    () =>
      !validateSketchPropertiesSnapshot({
        ...fixture,

        unexpected: true,
      }).valid,
  );

  check(
    "command-execution-rejected",

    () =>
      !validateSketchPropertiesSnapshot({
        ...fixture,

        commandExecutionEnabled: true,
      }).valid,
  );

  check(
    "draft-context-mismatch-rejected",

    () =>
      !validateSketchPropertiesSnapshot({
        ...fixture,

        draft: {
          ...fixture.draft,

          sketchId: "another-sketch",
        },
      }).valid,
  );

  check(
    "draft-tool-mismatch-rejected",

    () =>
      !validateSketchPropertiesSnapshot({
        ...fixture,

        activeTool: SKETCH_ENTITY_TYPE.LINE,
      }).valid,
  );

  check(
    "invalid-ready-draft-rejected",

    () =>
      !validateSketchPropertiesDraft({
        ...fixture.draft,

        parameters: {
          center: [0, 0],

          radius: -1,
        },
      }).valid,
  );

  check(
    "default-editing-disabled",

    () => !deriveSketchPropertiesState(fixture).canEditDraft,
  );

  check(
    "explicit-editing-permission-required",

    () =>
      !deriveSketchPropertiesState(
        fixture,

        {
          adapterVerified: true,

          allowParameterEditing: false,
        },
      ).canEditDraft,
  );

  check(
    "verified-draft-editing-allowed",

    () =>
      deriveSketchPropertiesState(
        fixture,

        editingOptions,
      ).canEditDraft,
  );

  check(
    "locked-sketch-editing-blocked",

    () =>
      !deriveSketchPropertiesState(
        {
          ...fixture,

          locked: true,
        },

        editingOptions,
      ).canEditDraft,
  );

  check(
    "locked-draft-editing-blocked",

    () =>
      !deriveSketchPropertiesState(
        {
          ...fixture,

          draft: {
            ...fixture.draft,

            locked: true,
          },
        },

        editingOptions,
      ).canEditDraft,
  );

  check(
    "busy-state-editing-blocked",

    () =>
      !deriveSketchPropertiesState(
        {
          ...fixture,

          busy: true,
        },

        editingOptions,
      ).canEditDraft,
  );

  check(
    "valid-radius-input",

    () =>
      validateSketchPropertiesNumber(
        "12.5",

        radiusField(),
      ).value === 12.5,
  );

  check(
    "negative-radius-rejected",

    () =>
      !validateSketchPropertiesNumber(
        "-5",

        radiusField(),
      ).valid,
  );

  check(
    "non-finite-input-rejected",

    () =>
      !validateSketchPropertiesNumber(
        "Infinity",

        radiusField(),
      ).valid,
  );

  check(
    "scientific-notation-rejected",

    () =>
      !validateSketchPropertiesNumber(
        "1e3",

        radiusField(),
      ).valid,
  );

  check(
    "fractional-degree-rejected",

    () =>
      !validateSketchPropertiesNumber(
        "2.5",

        createNumberField({
          key: "degree",

          label: "Degree",

          minimum: 1,

          maximum: 5,

          integer: true,
        }),
      ).valid,
  );

  check(
    "circle-parameter-roundtrip",

    () => {
      const values = createSketchPropertiesEditorValues(
        SKETCH_ENTITY_TYPE.CIRCLE,

        fixture.draft.parameters,
      );

      const parsed = parseSketchPropertiesEditorValues(
        SKETCH_ENTITY_TYPE.CIRCLE,

        values,
      );

      return parsed.valid && parsed.parameters.radius === 5;
    },
  );

  check(
    "invalid-coordinate-rejected",

    () =>
      !parseSketchPropertiesEditorValues(
        SKETCH_ENTITY_TYPE.CIRCLE,

        {
          center: ["invalid", "0"],

          radius: "5",
        },
      ).valid,
  );

  check(
    "ellipse-radius-order-validated",

    () =>
      !validateSketchPropertiesParameters(
        SKETCH_ENTITY_TYPE.ELLIPSE,

        {
          center: [0, 0],

          majorRadius: 2,

          minorRadius: 5,

          rotation: 0,
        },
      ).valid,
  );

  check(
    "line-length-measurement",

    () => {
      const measurements = calculateSketchPropertiesMeasurements(
        SKETCH_ENTITY_TYPE.LINE,

        {
          start: [0, 0],

          end: [3, 4],
        },
      );

      return measurements.find((item) => item.key === "length")?.value === 5;
    },
  );

  check(
    "circle-diameter-measurement",

    () => {
      const measurements = calculateSketchPropertiesMeasurements(
        SKETCH_ENTITY_TYPE.CIRCLE,

        {
          center: [0, 0],

          radius: 5,
        },
      );

      return measurements.find((item) => item.key === "diameter")?.value === 10;
    },
  );

  check(
    "circle-area-measurement",

    () => {
      const measurements = calculateSketchPropertiesMeasurements(
        SKETCH_ENTITY_TYPE.CIRCLE,

        {
          center: [0, 0],

          radius: 5,
        },
      );

      const area = measurements.find((item) => item.key === "area")?.value;

      return Math.abs(area - Math.PI * 25) < 1e-9;
    },
  );

  check(
    "closed-polyline-length",

    () => {
      const measurements = calculateSketchPropertiesMeasurements(
        SKETCH_ENTITY_TYPE.POLYLINE,

        {
          points: [
            [0, 0],

            [3, 0],

            [3, 4],
          ],

          closed: true,
        },
      );

      return measurements.find((item) => item.key === "length")?.value === 12;
    },
  );

  check(
    "arc-length-measurement",

    () => {
      const measurements = calculateSketchPropertiesMeasurements(
        SKETCH_ENTITY_TYPE.ARC,

        {
          center: [0, 0],

          radius: 5,

          startAngle: 0,

          sweepAngle: Math.PI / 2,

          direction: SKETCH_ARC_DIRECTION.COUNTERCLOCKWISE,
        },
      );

      const length = measurements.find(
        (item) => item.key === "arcLength",
      )?.value;

      return Math.abs(length - (5 * Math.PI) / 2) < 1e-9;
    },
  );

  check(
    "ellipse-circumference-approximation-labelled",

    () => {
      const measurements = calculateSketchPropertiesMeasurements(
        SKETCH_ENTITY_TYPE.ELLIPSE,

        {
          center: [0, 0],

          majorRadius: 8,

          minorRadius: 4,

          rotation: 0,
        },
      );

      return (
        measurements.find((item) => item.key === "circumference")?.accuracy ===
        "approximate"
      );
    },
  );

  check(
    "spline-point-chain-not-curve-length",

    () => {
      const measurements = calculateSketchPropertiesMeasurements(
        SKETCH_ENTITY_TYPE.SPLINE,

        {
          points: [
            [0, 0],

            [5, 5],

            [10, 0],

            [15, 5],
          ],

          representation: SKETCH_SPLINE_REPRESENTATION.CONTROL_POINTS,

          basis: SKETCH_SPLINE_BASIS.UNSPECIFIED,

          degree: 3,

          closed: false,

          tension: 0.5,
        },
      );

      return (
        measurements.some((item) => item.accuracy === "point-chain-only") &&
        !measurements.some((item) => item.key === "curveLength")
      );
    },
  );

  check(
    "invalid-measurement-parameters",

    () =>
      calculateSketchPropertiesMeasurements(
        SKETCH_ENTITY_TYPE.CIRCLE,

        {
          center: [0, 0],

          radius: -5,
        },
      ).length === 0,
  );

  check(
    "update-request-created",

    () => createRequest().accepted,
  );

  check(
    "invalid-parameter-update-rejected",

    () =>
      !createRequest({
        center: [0, 0],

        radius: -10,
      }).accepted,
  );

  check(
    "unchanged-update-rejected",

    () => !createRequest(fixture.draft.parameters).accepted,
  );

  check(
    "unverified-adapter-request-blocked",

    () =>
      !createRequest(
        updatedCircle,

        fixture,

        {
          adapterVerified: false,

          allowParameterEditing: true,
        },
      ).accepted,
  );

  check(
    "stale-sketch-revision-rejected",

    () => {
      const result = createRequest();

      if (!result.accepted) {
        return false;
      }

      const validation = validateSketchPropertiesUpdateRequest(
        result.request,

        {
          ...fixture,

          revision: fixture.revision + 1,
        },

        editingOptions,
      );

      return !validation.accepted && validation.code === "STALE_REQUEST";
    },
  );

  check(
    "stale-draft-revision-rejected",

    () => {
      const result = createRequest();

      if (!result.accepted) {
        return false;
      }

      return !validateSketchPropertiesUpdateRequest(
        result.request,

        {
          ...fixture,

          draft: {
            ...fixture.draft,

            revision: fixture.draft.revision + 1,
          },
        },

        editingOptions,
      ).accepted;
    },
  );

  check(
    "request-tampering-rejected",

    () => {
      const result = createRequest();

      if (!result.accepted) {
        return false;
      }

      return !validateSketchPropertiesUpdateRequest(
        {
          ...result.request,

          entityCommitEnabled: true,
        },

        fixture,

        editingOptions,
      ).accepted;
    },
  );

  check(
    "unknown-request-field-rejected",

    () => {
      const result = createRequest();

      if (!result.accepted) {
        return false;
      }

      return !validateSketchPropertiesUpdateRequest(
        {
          ...result.request,

          unexpected: true,
        },

        fixture,

        editingOptions,
      ).accepted;
    },
  );

  check(
    "request-deep-immutability",

    () => {
      const result = createRequest();

      return (
        result.accepted &&
        Object.isFrozen(result.request) &&
        Object.isFrozen(result.request.value) &&
        Object.isFrozen(result.request.value.center)
      );
    },
  );

  check(
    "construction-update-request",

    () =>
      createSketchPropertiesUpdateRequest({
        action: SKETCH_PROPERTIES_ACTION.UPDATE_DRAFT_CONSTRUCTION,

        value: true,

        snapshot: fixture,

        ...editingOptions,
      }).accepted,
  );

  check(
    "entity-commit-action-rejected",

    () =>
      !createSketchPropertiesUpdateRequest({
        action: "sketch-properties.commit-entity",

        value: updatedCircle,

        snapshot: fixture,

        ...editingOptions,
      }).accepted,
  );

  check(
    "fallback-selector-reference-stable",

    () => {
      const selector = createSketchPropertiesSelector();

      return selector({}) === selector({});
    },
  );

  check(
    "unchanged-snapshot-reference-stable",

    () => {
      const selector = createSketchPropertiesSelector({
        selectSnapshot: (state) => state,
      });

      return selector(fixture) === selector(cloneSerializable(fixture));
    },
  );

  check(
    "changed-revision-updates-selector",

    () => {
      const selector = createSketchPropertiesSelector({
        selectSnapshot: (state) => state,
      });

      return (
        selector(fixture) !==
        selector({
          ...fixture,

          revision: fixture.revision + 1,
        })
      );
    },
  );

  check(
    "invalid-selector-fails-closed",

    () => {
      const selector = createSketchPropertiesSelector({
        selectSnapshot: () => null,
      });

      return selector({}).valid === false;
    },
  );

  check(
    "unverified-dispatch-blocked",

    () =>
      !dispatchSketchPropertiesUpdate({
        adapter: null,

        request: null,
      }).accepted,
  );

  check(
    "field-error-path-normalization",

    () =>
      getSketchPropertiesFieldError(
        [
          {
            path: "parameters.points[0][1]",

            message: "Invalid coordinate.",
          },
        ],

        "points.0.1",
      ) === "Invalid coordinate.",
  );

  check(
    "default-plane-preserved",

    () =>
      DEFAULT_SKETCH_PROPERTIES_SNAPSHOT.constructionPlane ===
      CONSTRUCTION_PLANE.XZ,
  );

  check(
    "execution-restrictions-preserved",

    () => {
      const derived = deriveSketchPropertiesState();

      return (
        !derived.canExecuteCommand &&
        !derived.canGenerateGeometry &&
        !derived.canCommitEntity &&
        !derived.canEditEntity
      );
    },
  );

  check(
    "technical-acceptance-preserved",

    () =>
      SKETCH_PROPERTIES_METADATA.phase4TechnicalAcceptance === "pending" &&
      SKETCH_PROPERTIES_METADATA.phase51TechnicalAcceptance === "pending" &&
      SKETCH_PROPERTIES_METADATA.phase52TechnicalAcceptance === "pending" &&
      SKETCH_PROPERTIES_METADATA.deferredPhase3Steps === 5,
  );

  return createDiagnosticReport(
    "pure-function-self-checks",

    checks,
  );
}

/* =========================================================
 * 36. DIAGNOSTIC REPORT HELPERS
 * ========================================================= */

export function filterSketchPropertiesDiagnosticChecks(report, status) {
  if (!report || !Array.isArray(report.checks)) {
    return Object.freeze([]);
  }

  return Object.freeze(
    report.checks.filter((check) => check.status === status),
  );
}

export function serializeSketchPropertiesDiagnostics(report) {
  const validation = validateSerializablePayload(report);

  if (!validation.valid) {
    return null;
  }

  return JSON.stringify(
    report,

    null,

    2,
  );
}

export function printSketchPropertiesDiagnostics(
  report = runSketchPropertiesDiagnostics(),
) {
  console.groupCollapsed(`[JewelCAD] Sketch Properties ${report.phase}`);

  console.table(report.checks);

  console.info(
    "Summary:",

    report.summary,
  );

  console.info(
    "Execution enabled:",

    report.executionEnabled,
  );

  console.info(
    "Integration verified:",

    report.integrationVerified,
  );

  console.groupEnd();

  return report;
}

/* =========================================================
 * 37. DEFAULT EXPORT
 * ========================================================= */

export default SketchProperties;

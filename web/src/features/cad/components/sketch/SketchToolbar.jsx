import React, { memo, useCallback, useMemo, useState } from "react";

import {
  Alert,
  Box,
  Button,
  Chip,
  Divider,
  FormControl,
  FormControlLabel,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  SvgIcon,
  Switch,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  Typography,
} from "@mui/material";

import { alpha, useTheme } from "@mui/material/styles";

import { useStore } from "zustand";

import {
  BASIC_TOOLS_COORDINATES,
  BASIC_TOOLS_FEATURES,
  BASIC_TOOLS_INTERACTION_CONFIG,
  BASIC_TOOLS_RESTRICTED_CAPABILITIES,
} from "../../config/basicToolsConfig.js";

import {
  TOOL_ID,
  CONSTRUCTION_PLANE,
  SELECTION_MODE,
} from "../../constants/basicToolsConstants.js";

import {
  isPlainObject,
  validateSerializablePayload,
} from "../../utils/basicToolsUtils.js";

import {
  SKETCH_ENTITY_TYPE,
  SKETCH_CONSTRUCTION_PLANES,
  SKETCH_EXECUTION_ENABLED,
  isSketchIdentifier,
} from "../../sketch/sketchTypes.js";

import * as sketchUtilsModule from "../../sketch/sketchUtils.js";
import * as sketchStoreModule from "../../store/sketchStore.js";
import * as sketchHookModule from "../../hooks/useSketch.js";
import * as sketchInteractionModule from "../../hooks/useSketchInteraction.js";

/* =========================================================
 * 01. COMPONENT METADATA
 * ========================================================= */

export const SKETCH_TOOLBAR_VERSION = "1.0.0";

export const SKETCH_TOOLBAR_PHASE = "5.3.4";

export const SKETCH_TOOLBAR_CONTRACT_VERSION = 1;

export const SKETCH_TOOLBAR_EXECUTION_ENABLED = false;

export const SKETCH_TOOLBAR_METADATA = Object.freeze({
  name: "JewelCAD Studio Sketch Toolbar",
  version: SKETCH_TOOLBAR_VERSION,
  phase: 5,
  step: SKETCH_TOOLBAR_PHASE,
  contractVersion: SKETCH_TOOLBAR_CONTRACT_VERSION,

  geometryMode: "preview",

  coordinateSystem: "right-handed",
  upAxis: "Y",
  lengthUnit: "mm",
  angleUnit: "rad",

  executionEnabled: false,
  interactiveExecutionEnabled: false,
  commandExecutionEnabled: false,
  geometryGenerationEnabled: false,
  workspaceMutationEnabled: false,
  persistenceEnabled: false,

  phase4TechnicalAcceptance: "pending",
  phase51TechnicalAcceptance: "pending",
  phase52TechnicalAcceptance: "pending",

  deferredPhase3Steps: 5,
  runtimeVerified: false,
});

/* =========================================================
 * 02. TOOLBAR CONSTANTS
 * ========================================================= */

export const SKETCH_TOOLBAR_ACTION = Object.freeze({
  SET_TOOL: "sketch-toolbar.set-tool",
  SET_PLANE: "sketch-toolbar.set-plane",
  SET_CONSTRUCTION: "sketch-toolbar.set-construction",
  SET_SELECTION_MODE: "sketch-toolbar.set-selection-mode",
  CANCEL_DRAFT: "sketch-toolbar.cancel-draft",
});

export const SKETCH_TOOLBAR_DRAFT_STATUS = Object.freeze({
  NONE: "none",
  DRAFT: "draft",
  INVALID: "invalid",
  READY: "ready",
});

export const SKETCH_TOOLBAR_STATUS = Object.freeze({
  READY: "ready",
  READ_ONLY: "read-only",
  INVALID: "invalid",
  BLOCKED: "blocked",
  UNVERIFIED: "unverified",
});

export const SKETCH_TOOLBAR_GROUP = Object.freeze({
  SELECTION: "selection",
  LINEAR: "linear",
  CURVED: "curved",
});

export const SKETCH_TOOLBAR_LIMITS = Object.freeze({
  maximumIdentifierLength: 128,
  maximumMessageLength: 512,
  maximumSelectedEntities:
    BASIC_TOOLS_INTERACTION_CONFIG.selection.maximumSelectionSize,
  maximumRequestBytes: 8192,
});

export const SKETCH_TOOLBAR_RESTRICTED_CAPABILITIES = Object.freeze([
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

/* =========================================================
 * 03. TOOL DEFINITIONS
 * ========================================================= */

export const SKETCH_TOOLBAR_TOOLS = Object.freeze([
  Object.freeze({
    id: TOOL_ID.SELECT,
    label: "Select",
    description: "Select sketch entities",
    group: SKETCH_TOOLBAR_GROUP.SELECTION,
    icon: "select",
  }),

  Object.freeze({
    id: SKETCH_ENTITY_TYPE.LINE,
    label: "Line",
    description: "Configure the line sketch tool",
    group: SKETCH_TOOLBAR_GROUP.LINEAR,
    icon: "line",
  }),

  Object.freeze({
    id: SKETCH_ENTITY_TYPE.POLYLINE,
    label: "Polyline",
    description: "Configure the polyline sketch tool",
    group: SKETCH_TOOLBAR_GROUP.LINEAR,
    icon: "polyline",
  }),

  Object.freeze({
    id: SKETCH_ENTITY_TYPE.CIRCLE,
    label: "Circle",
    description: "Configure the circle sketch tool",
    group: SKETCH_TOOLBAR_GROUP.CURVED,
    icon: "circle",
  }),

  Object.freeze({
    id: SKETCH_ENTITY_TYPE.ARC,
    label: "Arc",
    description: "Configure the arc sketch tool",
    group: SKETCH_TOOLBAR_GROUP.CURVED,
    icon: "arc",
  }),

  Object.freeze({
    id: SKETCH_ENTITY_TYPE.ELLIPSE,
    label: "Ellipse",
    description: "Configure the ellipse sketch tool",
    group: SKETCH_TOOLBAR_GROUP.CURVED,
    icon: "ellipse",
  }),

  Object.freeze({
    id: SKETCH_ENTITY_TYPE.SPLINE,
    label: "Spline",
    description: "Configure the spline sketch tool",
    group: SKETCH_TOOLBAR_GROUP.CURVED,
    icon: "spline",
  }),
]);

const TOOL_IDS = Object.freeze(SKETCH_TOOLBAR_TOOLS.map((tool) => tool.id));

const ACTION_IDS = Object.freeze(Object.values(SKETCH_TOOLBAR_ACTION));

const DRAFT_STATUSES = Object.freeze(
  Object.values(SKETCH_TOOLBAR_DRAFT_STATUS),
);

const SELECTION_MODES = Object.freeze([
  SELECTION_MODE.SINGLE,
  SELECTION_MODE.MULTIPLE,
]);

export const SKETCH_TOOLBAR_PLANES = Object.freeze([
  Object.freeze({
    id: CONSTRUCTION_PLANE.XY,
    label: "XY Plane",
    description: "Normal along positive Z",
  }),

  Object.freeze({
    id: CONSTRUCTION_PLANE.XZ,
    label: "XZ Plane",
    description: "Normal along positive Y",
  }),

  Object.freeze({
    id: CONSTRUCTION_PLANE.YZ,
    label: "YZ Plane",
    description: "Normal along positive X",
  }),
]);

/* =========================================================
 * 04. DEFAULT READ-ONLY SNAPSHOT
 * ========================================================= */

export const DEFAULT_SKETCH_TOOLBAR_SNAPSHOT = Object.freeze({
  contractVersion: SKETCH_TOOLBAR_CONTRACT_VERSION,

  sketchId: null,
  revision: 0,

  activeTool: TOOL_ID.SELECT,
  constructionPlane: BASIC_TOOLS_COORDINATES.defaultPlane,

  constructionGeometry: false,

  selectionMode: SELECTION_MODE.SINGLE,
  selectedCount: 0,

  draftId: null,
  draftStatus: SKETCH_TOOLBAR_DRAFT_STATUS.NONE,

  busy: false,
  locked: false,

  stateManagementEnabled: false,
  interactionExecutionEnabled: false,
  commandExecutionEnabled: false,
  geometryGenerationEnabled: false,
});

const NOOP_UNSUBSCRIBE = () => {};

const FALLBACK_TOOLBAR_STORE = Object.freeze({
  getState: () => DEFAULT_SKETCH_TOOLBAR_SNAPSHOT,

  getInitialState: () => DEFAULT_SKETCH_TOOLBAR_SNAPSHOT,

  subscribe: () => NOOP_UNSUBSCRIBE,
});

/* =========================================================
 * 05. PURE VALIDATION UTILITIES
 * ========================================================= */

function hasOwn(value, key) {
  return Object.prototype.hasOwnProperty.call(value, key);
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

    status:
      issues.length === 0
        ? SKETCH_TOOLBAR_STATUS.READY
        : SKETCH_TOOLBAR_STATUS.INVALID,

    issueCount: issues.length,
    issues: Object.freeze([...issues]),

    executionEnabled: false,
    geometryGenerated: false,
  });
}

function createActionResult(accepted, code, message, request = null) {
  return Object.freeze({
    accepted,
    code,
    message,
    request,

    commandExecuted: false,
    geometryGenerated: false,
    workspaceMutated: false,
  });
}

export function isSketchToolbarTool(value) {
  return TOOL_IDS.includes(value);
}

export function isSketchToolbarPlane(value) {
  return SKETCH_CONSTRUCTION_PLANES.includes(value);
}

export function isSketchToolbarSelectionMode(value) {
  return SELECTION_MODES.includes(value);
}

export function isSketchToolbarDraftStatus(value) {
  return DRAFT_STATUSES.includes(value);
}

export function isSketchToolbarAction(value) {
  return ACTION_IDS.includes(value);
}

function isValidRevision(value) {
  return Number.isSafeInteger(value) && value >= 0;
}

function isNullableIdentifier(value) {
  return (
    value === null ||
    (typeof value === "string" &&
      value.length <= SKETCH_TOOLBAR_LIMITS.maximumIdentifierLength &&
      isSketchIdentifier(value))
  );
}

function isBoolean(value) {
  return typeof value === "boolean";
}

function isSafeSelectedCount(value) {
  return (
    Number.isSafeInteger(value) &&
    value >= 0 &&
    value <= SKETCH_TOOLBAR_LIMITS.maximumSelectedEntities
  );
}

/* =========================================================
 * 06. SNAPSHOT VALIDATION
 * ========================================================= */

export function validateSketchToolbarSnapshot(snapshot) {
  const issues = [];

  if (!isPlainObject(snapshot)) {
    return createValidationReport([
      createIssue(
        "INVALID_SNAPSHOT",
        "snapshot",
        "Toolbar snapshot must be a plain object.",
      ),
    ]);
  }

  const serializable = validateSerializablePayload(snapshot);

  if (!serializable.valid) {
    return createValidationReport([
      createIssue(
        "NON_SERIALIZABLE_SNAPSHOT",
        "snapshot",
        "Toolbar snapshot must contain serializable data.",
      ),
    ]);
  }

  const allowedKeys = Object.keys(DEFAULT_SKETCH_TOOLBAR_SNAPSHOT);

  for (const key of Object.keys(snapshot)) {
    if (!allowedKeys.includes(key)) {
      issues.push(
        createIssue(
          "UNKNOWN_PROPERTY",
          key,
          "Unsupported toolbar snapshot property.",
        ),
      );
    }
  }

  for (const key of allowedKeys) {
    if (!hasOwn(snapshot, key)) {
      issues.push(
        createIssue(
          "MISSING_PROPERTY",
          key,
          "Required toolbar snapshot property is missing.",
        ),
      );
    }
  }

  if (snapshot.contractVersion !== SKETCH_TOOLBAR_CONTRACT_VERSION) {
    issues.push(
      createIssue(
        "CONTRACT_VERSION_MISMATCH",
        "contractVersion",
        "Unsupported toolbar contract version.",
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

  if (!isValidRevision(snapshot.revision)) {
    issues.push(
      createIssue(
        "INVALID_REVISION",
        "revision",
        "Revision must be a non-negative safe integer.",
      ),
    );
  }

  if (!isSketchToolbarTool(snapshot.activeTool)) {
    issues.push(
      createIssue("INVALID_TOOL", "activeTool", "Unsupported sketch tool."),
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

  if (!isSketchToolbarSelectionMode(snapshot.selectionMode)) {
    issues.push(
      createIssue(
        "INVALID_SELECTION_MODE",
        "selectionMode",
        "Unsupported selection mode.",
      ),
    );
  }

  if (!isSafeSelectedCount(snapshot.selectedCount)) {
    issues.push(
      createIssue(
        "INVALID_SELECTION_COUNT",
        "selectedCount",
        "Selection count exceeds supported limits.",
      ),
    );
  }

  if (
    snapshot.selectionMode === SELECTION_MODE.SINGLE &&
    snapshot.selectedCount > 1
  ) {
    issues.push(
      createIssue(
        "SELECTION_MODE_MISMATCH",
        "selectedCount",
        "Single selection cannot contain multiple entities.",
      ),
    );
  }

  if (!isNullableIdentifier(snapshot.draftId)) {
    issues.push(
      createIssue("INVALID_DRAFT_ID", "draftId", "Invalid draft identifier."),
    );
  }

  if (!isSketchToolbarDraftStatus(snapshot.draftStatus)) {
    issues.push(
      createIssue(
        "INVALID_DRAFT_STATUS",
        "draftStatus",
        "Unsupported draft status.",
      ),
    );
  }

  if (
    snapshot.draftStatus === SKETCH_TOOLBAR_DRAFT_STATUS.NONE &&
    snapshot.draftId !== null
  ) {
    issues.push(
      createIssue(
        "DRAFT_STATUS_MISMATCH",
        "draftId",
        "Inactive drafts must not have an identifier.",
      ),
    );
  }

  if (
    snapshot.draftStatus !== SKETCH_TOOLBAR_DRAFT_STATUS.NONE &&
    snapshot.draftId === null
  ) {
    issues.push(
      createIssue(
        "DRAFT_IDENTIFIER_REQUIRED",
        "draftId",
        "An active draft requires an identifier.",
      ),
    );
  }

  if (
    snapshot.sketchId === null &&
    (snapshot.draftId !== null || snapshot.selectedCount !== 0)
  ) {
    issues.push(
      createIssue(
        "SKETCH_CONTEXT_REQUIRED",
        "sketchId",
        "Drafts and selections require a sketch context.",
      ),
    );
  }

  const booleanFields = [
    "constructionGeometry",
    "busy",
    "locked",
    "stateManagementEnabled",
    "interactionExecutionEnabled",
    "commandExecutionEnabled",
    "geometryGenerationEnabled",
  ];

  for (const field of booleanFields) {
    if (!isBoolean(snapshot[field])) {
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
 * 07. CONTROLLED STORE ADAPTER
 * ========================================================= */

/*
 * Adapter contract:
 *
 * {
 *   contractVersion: 1,
 *   verified: true,
 *   store: ZustandStoreApi,
 *   selectSnapshot: (state) => ToolbarSnapshot,
 *   dispatch: (request) => {
 *     accepted: boolean,
 *     code: string,
 *     message: string
 *   }
 * }
 *
 * dispatch must be synchronous and atomically validate:
 *
 * - expectedRevision
 * - sketchId
 * - draftId, when applicable
 * - busy and locked state
 * - action-specific permissions
 * - execution restrictions
 *
 * Only toolbar configuration changes and cancellation
 * of an existing draft are permitted.
 *
 * The adapter must never activate interactive execution,
 * create drafts, commit entities, execute CAD commands,
 * generate geometry or mutate workspaceStore.
 *
 * No adapter is automatically installed.
 */

export function validateSketchToolbarAdapter(adapter) {
  const issues = [];

  if (!isPlainObject(adapter)) {
    return createValidationReport([
      createIssue(
        "ADAPTER_REQUIRED",
        "adapter",
        "A verified toolbar adapter is required.",
      ),
    ]);
  }

  if (adapter.contractVersion !== SKETCH_TOOLBAR_CONTRACT_VERSION) {
    issues.push(
      createIssue(
        "ADAPTER_VERSION_MISMATCH",
        "adapter.contractVersion",
        "Unsupported adapter contract version.",
      ),
    );
  }

  if (adapter.verified !== true) {
    issues.push(
      createIssue(
        "ADAPTER_UNVERIFIED",
        "adapter.verified",
        "Adapter integration has not been verified.",
      ),
    );
  }

  const requiredStoreMethods = ["getState", "getInitialState", "subscribe"];

  for (const method of requiredStoreMethods) {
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
        "INVALID_SNAPSHOT_SELECTOR",
        "adapter.selectSnapshot",
        "A toolbar snapshot selector is required.",
      ),
    );
  }

  if (typeof adapter.dispatch !== "function") {
    issues.push(
      createIssue(
        "INVALID_DISPATCH",
        "adapter.dispatch",
        "A revision-protected dispatcher is required.",
      ),
    );
  }

  return createValidationReport(issues);
}

/* =========================================================
 * 08. OPTIMIZED SNAPSHOT SELECTOR
 * ========================================================= */

function areSnapshotsEqual(previous, next) {
  if (previous === next) {
    return true;
  }

  if (!previous || !next) {
    return false;
  }

  const keys = Object.keys(DEFAULT_SKETCH_TOOLBAR_SNAPSHOT);

  return keys.every((key) => Object.is(previous[key], next[key]));
}

export function createSketchToolbarSelector(adapter = null) {
  let previousSnapshot = DEFAULT_SKETCH_TOOLBAR_SNAPSHOT;

  let previousResult = Object.freeze({
    snapshot: previousSnapshot,
    valid: adapter === null,
  });

  return function selectToolbarState(state) {
    if (!adapter) {
      return previousResult;
    }

    try {
      const candidate = adapter.selectSnapshot(state);

      const validation = validateSketchToolbarSnapshot(candidate);

      if (!validation.valid) {
        if (previousResult.valid === false) {
          return previousResult;
        }

        previousSnapshot = DEFAULT_SKETCH_TOOLBAR_SNAPSHOT;

        previousResult = Object.freeze({
          snapshot: previousSnapshot,
          valid: false,
        });

        return previousResult;
      }

      if (
        previousResult.valid &&
        areSnapshotsEqual(previousSnapshot, candidate)
      ) {
        return previousResult;
      }

      previousSnapshot = Object.freeze({
        ...candidate,
      });

      previousResult = Object.freeze({
        snapshot: previousSnapshot,
        valid: true,
      });

      return previousResult;
    } catch {
      if (previousResult.valid === false) {
        return previousResult;
      }

      previousSnapshot = DEFAULT_SKETCH_TOOLBAR_SNAPSHOT;

      previousResult = Object.freeze({
        snapshot: previousSnapshot,
        valid: false,
      });

      return previousResult;
    }
  };
}

/* =========================================================
 * 09. DERIVED TOOLBAR STATE
 * ========================================================= */

export function deriveSketchToolbarState(
  snapshot = DEFAULT_SKETCH_TOOLBAR_SNAPSHOT,
  { adapterVerified = false, snapshotValid = true, disabled = false } = {},
) {
  const valid = snapshotValid && validateSketchToolbarSnapshot(snapshot).valid;

  const current = valid ? snapshot : DEFAULT_SKETCH_TOOLBAR_SNAPSHOT;

  const hasSketch = current.sketchId !== null;

  const hasDraft =
    current.draftId !== null &&
    current.draftStatus !== SKETCH_TOOLBAR_DRAFT_STATUS.NONE;

  const canManageState =
    valid &&
    adapterVerified &&
    hasSketch &&
    !disabled &&
    !current.busy &&
    !current.locked &&
    current.stateManagementEnabled === true &&
    current.interactionExecutionEnabled === false &&
    current.commandExecutionEnabled === false &&
    current.geometryGenerationEnabled === false &&
    SKETCH_TOOLBAR_EXECUTION_ENABLED === false;

  let disabledReason = "";

  if (!valid) {
    disabledReason = "Invalid sketch toolbar state.";
  } else if (disabled) {
    disabledReason = "Sketch toolbar is disabled.";
  } else if (!adapterVerified) {
    disabledReason = "Sketch store integration is unverified.";
  } else if (!hasSketch) {
    disabledReason = "No active sketch context.";
  } else if (current.busy) {
    disabledReason = "Sketch state is busy.";
  } else if (current.locked) {
    disabledReason = "Sketch state is locked.";
  } else if (!current.stateManagementEnabled) {
    disabledReason = "Sketch state management is disabled.";
  }

  const draftLabels = {
    [SKETCH_TOOLBAR_DRAFT_STATUS.NONE]: "No active draft",

    [SKETCH_TOOLBAR_DRAFT_STATUS.DRAFT]: "Draft in progress",

    [SKETCH_TOOLBAR_DRAFT_STATUS.INVALID]: "Invalid draft",

    [SKETCH_TOOLBAR_DRAFT_STATUS.READY]: "Draft ready",
  };

  return Object.freeze({
    valid,

    status: !valid
      ? SKETCH_TOOLBAR_STATUS.INVALID
      : canManageState
        ? SKETCH_TOOLBAR_STATUS.READY
        : SKETCH_TOOLBAR_STATUS.READ_ONLY,

    hasSketch,
    hasDraft,

    canManageState,

    canChangeTool: canManageState && !hasDraft,

    canChangePlane: canManageState && !hasDraft && current.selectedCount === 0,

    canChangeConstruction: canManageState && !hasDraft,

    canChangeSelectionMode: canManageState && !hasDraft,

    canCancelDraft: canManageState && hasDraft,

    canConfirmDraft: false,

    canExecuteInteraction: false,
    canExecuteCommand: false,
    canGenerateGeometry: false,

    draftLabel: draftLabels[current.draftStatus],

    disabledReason,
  });
}

/* =========================================================
 * 10. ACTION VALUE VALIDATION
 * ========================================================= */

function validateActionValue(action, value) {
  switch (action) {
    case SKETCH_TOOLBAR_ACTION.SET_TOOL:
      return isSketchToolbarTool(value);

    case SKETCH_TOOLBAR_ACTION.SET_PLANE:
      return isSketchToolbarPlane(value);

    case SKETCH_TOOLBAR_ACTION.SET_CONSTRUCTION:
      return isBoolean(value);

    case SKETCH_TOOLBAR_ACTION.SET_SELECTION_MODE:
      return isSketchToolbarSelectionMode(value);

    case SKETCH_TOOLBAR_ACTION.CANCEL_DRAFT:
      return typeof value === "string" && isSketchIdentifier(value);

    default:
      return false;
  }
}

function isActionPermitted(action, value, snapshot, derived) {
  switch (action) {
    case SKETCH_TOOLBAR_ACTION.SET_TOOL:
      return derived.canChangeTool && value !== snapshot.activeTool;

    case SKETCH_TOOLBAR_ACTION.SET_PLANE:
      return derived.canChangePlane && value !== snapshot.constructionPlane;

    case SKETCH_TOOLBAR_ACTION.SET_CONSTRUCTION:
      return (
        derived.canChangeConstruction && value !== snapshot.constructionGeometry
      );

    case SKETCH_TOOLBAR_ACTION.SET_SELECTION_MODE:
      return (
        derived.canChangeSelectionMode &&
        value !== snapshot.selectionMode &&
        !(value === SELECTION_MODE.SINGLE && snapshot.selectedCount > 1)
      );

    case SKETCH_TOOLBAR_ACTION.CANCEL_DRAFT:
      return derived.canCancelDraft && value === snapshot.draftId;

    default:
      return false;
  }
}

/* =========================================================
 * 11. REVISION-PROTECTED ACTION REQUESTS
 * ========================================================= */

export function createSketchToolbarActionRequest({
  action,
  value,
  snapshot,
  adapterVerified = false,
  disabled = false,
} = {}) {
  if (!isSketchToolbarAction(action)) {
    return createActionResult(
      false,
      "UNSUPPORTED_ACTION",
      "Unsupported sketch toolbar action.",
    );
  }

  if (!validateActionValue(action, value)) {
    return createActionResult(
      false,
      "INVALID_ACTION_VALUE",
      "Invalid sketch toolbar action value.",
    );
  }

  const validation = validateSketchToolbarSnapshot(snapshot);

  if (!validation.valid) {
    return createActionResult(
      false,
      "INVALID_SNAPSHOT",
      "Cannot create a request from invalid state.",
    );
  }

  const derived = deriveSketchToolbarState(snapshot, {
    adapterVerified,
    disabled,
  });

  if (!isActionPermitted(action, value, snapshot, derived)) {
    return createActionResult(
      false,
      "ACTION_BLOCKED",
      derived.disabledReason ||
        "The action is unavailable in the current state.",
    );
  }

  const request = Object.freeze({
    contractVersion: SKETCH_TOOLBAR_CONTRACT_VERSION,

    source: "sketch-toolbar",

    action,
    value,

    sketchId: snapshot.sketchId,
    expectedRevision: snapshot.revision,
    expectedDraftId: snapshot.draftId,

    mode: "state-management-only",

    interactionExecutionEnabled: false,
    commandExecutionEnabled: false,
    geometryGenerationEnabled: false,
    workspaceMutationEnabled: false,
    persistenceEnabled: false,
  });

  const serializable = validateSerializablePayload(request);

  if (
    !serializable.valid ||
    !Number.isSafeInteger(serializable.byteLength) ||
    serializable.byteLength > SKETCH_TOOLBAR_LIMITS.maximumRequestBytes
  ) {
    return createActionResult(
      false,
      "INVALID_REQUEST_PAYLOAD",
      "Request exceeds serialization requirements.",
    );
  }

  return createActionResult(
    true,
    "REQUEST_CREATED",
    "Toolbar action request created.",
    request,
  );
}

export function validateSketchToolbarActionRequest(
  request,
  currentSnapshot,
  { adapterVerified = false, disabled = false } = {},
) {
  if (!isPlainObject(request)) {
    return createActionResult(
      false,
      "INVALID_REQUEST",
      "Toolbar request must be a plain object.",
    );
  }

  const validation = validateSketchToolbarSnapshot(currentSnapshot);

  if (!validation.valid) {
    return createActionResult(
      false,
      "INVALID_CURRENT_STATE",
      "Current sketch state is invalid.",
    );
  }

  const serializable = validateSerializablePayload(request);

  if (
    !serializable.valid ||
    !Number.isSafeInteger(serializable.byteLength) ||
    serializable.byteLength > SKETCH_TOOLBAR_LIMITS.maximumRequestBytes
  ) {
    return createActionResult(
      false,
      "INVALID_REQUEST_PAYLOAD",
      "Invalid or oversized toolbar request.",
    );
  }

  if (
    request.sketchId !== currentSnapshot.sketchId ||
    request.expectedRevision !== currentSnapshot.revision ||
    request.expectedDraftId !== currentSnapshot.draftId
  ) {
    return createActionResult(
      false,
      "STALE_REQUEST",
      "Sketch state changed. Retry the action.",
    );
  }

  const recreated = createSketchToolbarActionRequest({
    action: request.action,
    value: request.value,
    snapshot: currentSnapshot,
    adapterVerified,
    disabled,
  });

  if (!recreated.accepted) {
    return recreated;
  }

  const expected = recreated.request;

  const expectedKeys = Object.keys(expected);
  const actualKeys = Object.keys(request);

  if (
    expectedKeys.length !== actualKeys.length ||
    !expectedKeys.every(
      (key) => hasOwn(request, key) && Object.is(expected[key], request[key]),
    )
  ) {
    return createActionResult(
      false,
      "REQUEST_CONTRACT_MISMATCH",
      "Toolbar request contains unsupported data.",
    );
  }

  return createActionResult(
    true,
    "REQUEST_VALIDATED",
    "Toolbar request passed revision validation.",
    expected,
  );
}

/* =========================================================
 * 12. CONTROLLED DISPATCH
 * ========================================================= */

export function dispatchSketchToolbarAction({
  adapter,
  request,
  disabled = false,
} = {}) {
  const adapterValidation = validateSketchToolbarAdapter(adapter);

  if (!adapterValidation.valid) {
    return createActionResult(
      false,
      "ADAPTER_UNVERIFIED",
      "Toolbar adapter is unavailable or unverified.",
    );
  }

  try {
    const currentSnapshot = adapter.selectSnapshot(adapter.store.getState());

    const validation = validateSketchToolbarActionRequest(
      request,
      currentSnapshot,
      {
        adapterVerified: true,
        disabled,
      },
    );

    if (!validation.accepted) {
      return validation;
    }

    /*
     * The adapter must repeat revision validation
     * atomically inside its own state update.
     *
     * This component never calls store.setState().
     */

    const response = adapter.dispatch(validation.request);

    if (!isPlainObject(response) || typeof response.accepted !== "boolean") {
      return createActionResult(
        false,
        "INVALID_ADAPTER_RESPONSE",
        "The adapter returned an unsupported response.",
      );
    }

    const message =
      typeof response.message === "string"
        ? response.message.slice(0, SKETCH_TOOLBAR_LIMITS.maximumMessageLength)
        : response.accepted
          ? "Toolbar state request accepted."
          : "Toolbar state request rejected.";

    return createActionResult(
      response.accepted,
      response.accepted ? "STATE_REQUEST_ACCEPTED" : "STATE_REQUEST_REJECTED",
      message,
      validation.request,
    );
  } catch {
    return createActionResult(
      false,
      "ADAPTER_ERROR",
      "Unable to process the toolbar state request.",
    );
  }
}

/* =========================================================
 * 13. CENTRALIZED MATERIAL UI THEME TOKENS
 * ========================================================= */

export function createSketchToolbarThemeTokens(theme) {
  const darkMode = theme.palette.mode === "dark";

  return Object.freeze({
    darkMode,

    background: theme.palette.background.paper,

    surface: theme.palette.background.default,

    text: theme.palette.text.primary,

    secondaryText: theme.palette.text.secondary,

    border: theme.palette.divider,

    primary: theme.palette.primary.main,

    primaryContrast: theme.palette.primary.contrastText,

    selectedBackground: alpha(
      theme.palette.primary.main,
      darkMode ? 0.22 : 0.1,
    ),

    selectedHover: alpha(theme.palette.primary.main, darkMode ? 0.3 : 0.16),

    hoverBackground: theme.palette.action.hover,

    disabledBackground: theme.palette.action.disabledBackground,

    disabledText: theme.palette.action.disabled,

    focusRing: theme.palette.primary.main,

    borderRadius: theme.shape.borderRadius,

    spacing: theme.spacing(1),
  });
}

/* =========================================================
 * 14. COMPONENT ICONS
 * ========================================================= */

/*
 * Inline SVG icons avoid introducing a dependency
 * on an additional icon package.
 */

const SketchToolbarIcon = memo(function SketchToolbarIcon({
  name,
  fontSize = "small",
  ...props
}) {
  let content;

  switch (name) {
    case "select":
      content = <path d="M5 3l14 10-7 1-3 7L5 3z" />;
      break;

    case "line":
      content = (
        <>
          <path d="M5 19L19 5" />
          <circle cx="5" cy="19" r="1.5" />
          <circle cx="19" cy="5" r="1.5" />
        </>
      );
      break;

    case "polyline":
      content = (
        <>
          <path d="M3 18l6-12 6 10 6-8" />
          <circle cx="3" cy="18" r="1" />
          <circle cx="9" cy="6" r="1" />
          <circle cx="15" cy="16" r="1" />
          <circle cx="21" cy="8" r="1" />
        </>
      );
      break;

    case "circle":
      content = (
        <>
          <circle cx="12" cy="12" r="8" />
          <circle cx="12" cy="12" r="1" />
        </>
      );
      break;

    case "arc":
      content = (
        <>
          <path d="M4 17a8 8 0 0116 0" />
          <circle cx="4" cy="17" r="1.3" />
          <circle cx="20" cy="17" r="1.3" />
        </>
      );
      break;

    case "ellipse":
      content = (
        <>
          <ellipse cx="12" cy="12" rx="9" ry="5.5" />
          <circle cx="12" cy="12" r="1" />
        </>
      );
      break;

    case "spline":
      content = (
        <>
          <path d="M3 17C7 2 12 22 21 7" />
          <circle cx="3" cy="17" r="1.2" />
          <circle cx="21" cy="7" r="1.2" />
        </>
      );
      break;

    case "construction":
      content = (
        <>
          <rect
            x="4"
            y="4"
            width="16"
            height="16"
            rx="1"
            strokeDasharray="3 3"
          />
          <path d="M12 8v8M8 12h8" />
        </>
      );
      break;

    case "multiple":
      content = (
        <>
          <rect x="3" y="3" width="11" height="11" rx="1" />
          <rect x="10" y="10" width="11" height="11" rx="1" />
        </>
      );
      break;

    case "cancel":
      content = <path d="M6 6l12 12M18 6L6 18" />;
      break;

    case "confirm":
      content = <path d="M4 12l5 5L20 6" />;
      break;

    case "shield":
      content = (
        <>
          <path d="M12 3l8 3v6c0 5-8 9-8 9s-8-4-8-9V6l8-3z" />
          <path d="M8 12l3 3 5-6" />
        </>
      );
      break;

    case "sketch":
      content = (
        <>
          <circle cx="12" cy="5" r="2" />
          <path d="M11 7L5 21M13 7l6 14M8 15h8" />
        </>
      );
      break;

    default:
      content = <circle cx="12" cy="12" r="7" />;
  }

  return (
    <SvgIcon
      fontSize={fontSize}
      viewBox="0 0 24 24"
      aria-hidden="true"
      {...props}
    >
      <g
        fill="none"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {content}
      </g>
    </SvgIcon>
  );
});

/* =========================================================
 * 15. KEYBOARD NAVIGATION
 * ========================================================= */

function handleToolGroupKeyboard(event) {
  if (
    ![
      "ArrowLeft",
      "ArrowRight",
      "ArrowUp",
      "ArrowDown",
      "Home",
      "End",
    ].includes(event.key)
  ) {
    return;
  }

  const buttons = Array.from(
    event.currentTarget.querySelectorAll("button:not(:disabled)"),
  );

  if (buttons.length === 0) {
    return;
  }

  const currentIndex = buttons.indexOf(event.target);

  if (currentIndex < 0) {
    return;
  }

  let nextIndex = currentIndex;

  switch (event.key) {
    case "Home":
      nextIndex = 0;
      break;

    case "End":
      nextIndex = buttons.length - 1;
      break;

    case "ArrowLeft":
    case "ArrowUp":
      nextIndex = (currentIndex - 1 + buttons.length) % buttons.length;
      break;

    case "ArrowRight":
    case "ArrowDown":
      nextIndex = (currentIndex + 1) % buttons.length;
      break;

    default:
      return;
  }

  event.preventDefault();

  buttons[nextIndex]?.focus();
}

/* =========================================================
 * 16. MEMOIZED TOOL BUTTON
 * ========================================================= */

const SketchToolButton = memo(function SketchToolButton({
  tool,
  active,
  disabled,
  disabledReason,
  onSelect,
  tokens,
}) {
  const handleClick = useCallback(() => {
    if (!disabled && !active) {
      onSelect(tool.id);
    }
  }, [active, disabled, onSelect, tool.id]);

  const tooltip = disabled
    ? disabledReason || "Tool configuration is unavailable."
    : tool.description;

  return (
    <Tooltip title={tooltip} placement="bottom" arrow>
      <Box
        component="span"
        sx={{
          display: "flex",
          flex: {
            xs: "1 1 64px",
            sm: "0 1 auto",
          },
          minWidth: 0,
        }}
      >
        <Button
          type="button"
          variant="outlined"
          disabled={disabled}
          aria-label={tool.label}
          aria-pressed={active}
          onClick={handleClick}
          sx={{
            width: "100%",
            minWidth: {
              xs: 58,
              sm: 68,
            },

            minHeight: 62,
            px: 1,
            py: 0.75,

            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            gap: 0.5,

            textTransform: "none",
            borderRadius: tokens.borderRadius / 8,

            color: active ? tokens.primary : tokens.secondaryText,

            backgroundColor: active ? tokens.selectedBackground : "transparent",

            borderColor: active ? tokens.primary : tokens.border,

            "&:hover": {
              backgroundColor: active
                ? tokens.selectedHover
                : tokens.hoverBackground,

              borderColor: tokens.primary,
            },

            "&.Mui-disabled": {
              color: active ? tokens.primary : tokens.disabledText,

              backgroundColor: active
                ? tokens.selectedBackground
                : "transparent",

              borderColor: active ? tokens.primary : tokens.border,
            },

            "&.Mui-focusVisible": {
              outline: `2px solid ${tokens.focusRing}`,
              outlineOffset: 2,
            },
          }}
        >
          <SketchToolbarIcon name={tool.icon} fontSize="medium" />

          <Typography
            component="span"
            variant="caption"
            fontWeight={active ? 700 : 500}
            sx={{
              lineHeight: 1.25,
              whiteSpace: "nowrap",
            }}
          >
            {tool.label}
          </Typography>
        </Button>
      </Box>
    </Tooltip>
  );
});

/* =========================================================
 * 17. MEMOIZED TOOL GROUP
 * ========================================================= */

const SketchToolGroup = memo(function SketchToolGroup({
  label,
  tools,
  activeTool,
  disabled,
  disabledReason,
  onSelect,
  tokens,
}) {
  return (
    <Stack
      spacing={0.75}
      sx={{
        minWidth: 0,
        flex: "0 1 auto",
      }}
    >
      <Typography variant="caption" color="text.secondary" fontWeight={600}>
        {label}
      </Typography>

      <Box
        role="group"
        aria-label={`${label} sketch tools`}
        onKeyDown={handleToolGroupKeyboard}
        sx={{
          display: "flex",
          flexWrap: "wrap",
          gap: 0.75,
          minWidth: 0,
        }}
      >
        {tools.map((tool) => (
          <SketchToolButton
            key={tool.id}
            tool={tool}
            active={activeTool === tool.id}
            disabled={disabled}
            disabledReason={disabledReason}
            onSelect={onSelect}
            tokens={tokens}
          />
        ))}
      </Box>
    </Stack>
  );
});

const GROUPED_TOOLS = Object.freeze({
  selection: Object.freeze(
    SKETCH_TOOLBAR_TOOLS.filter(
      (tool) => tool.group === SKETCH_TOOLBAR_GROUP.SELECTION,
    ),
  ),

  linear: Object.freeze(
    SKETCH_TOOLBAR_TOOLS.filter(
      (tool) => tool.group === SKETCH_TOOLBAR_GROUP.LINEAR,
    ),
  ),

  curved: Object.freeze(
    SKETCH_TOOLBAR_TOOLS.filter(
      (tool) => tool.group === SKETCH_TOOLBAR_GROUP.CURVED,
    ),
  ),
});

/* =========================================================
 * 18. DRAFT STATUS COMPONENT
 * ========================================================= */

const SketchDraftStatus = memo(function SketchDraftStatus({ status, label }) {
  const color =
    status === SKETCH_TOOLBAR_DRAFT_STATUS.INVALID
      ? "error"
      : status === SKETCH_TOOLBAR_DRAFT_STATUS.DRAFT
        ? "warning"
        : "default";

  return (
    <Chip
      size="small"
      variant="outlined"
      color={color}
      label={label}
      role="status"
      aria-live="polite"
      sx={{
        maxWidth: "100%",
        fontWeight: 500,
      }}
    />
  );
});

/* =========================================================
 * 19. MAIN SKETCH TOOLBAR COMPONENT
 * ========================================================= */

export const SketchToolbar = memo(function SketchToolbar({
  adapter = null,
  disabled = false,
  compact = false,
  showHeader = true,
  showStatus = true,
  showDiagnostics = false,
  onActionResult = null,
  sx,
}) {
  const theme = useTheme();

  const [feedback, setFeedback] = useState(null);

  const planeLabelId = React.useId();

  /* -----------------------------------------------------
   * Centralized theme
   * ----------------------------------------------------- */

  const tokens = useMemo(() => createSketchToolbarThemeTokens(theme), [theme]);

  /* -----------------------------------------------------
   * Adapter verification
   * ----------------------------------------------------- */

  const adapterValidation = useMemo(
    () => validateSketchToolbarAdapter(adapter),
    [adapter],
  );

  const verifiedAdapter = adapterValidation.valid ? adapter : null;

  /* -----------------------------------------------------
   * Optimized Zustand subscription
   * ----------------------------------------------------- */

  const selector = useMemo(
    () => createSketchToolbarSelector(verifiedAdapter),
    [verifiedAdapter],
  );

  const store = verifiedAdapter?.store || FALLBACK_TOOLBAR_STORE;

  const selectedState = useStore(store, selector);

  const snapshot = selectedState.snapshot;

  /* -----------------------------------------------------
   * Memoized derived state
   * ----------------------------------------------------- */

  const derived = useMemo(
    () =>
      deriveSketchToolbarState(snapshot, {
        adapterVerified: Boolean(verifiedAdapter),

        snapshotValid: selectedState.valid,

        disabled,
      }),
    [snapshot, selectedState.valid, verifiedAdapter, disabled],
  );

  /* -----------------------------------------------------
   * Action feedback
   * ----------------------------------------------------- */

  const publishResult = useCallback(
    (result) => {
      setFeedback(
        Object.freeze({
          accepted: result.accepted,
          code: result.code,
          message: result.message,
        }),
      );

      if (typeof onActionResult === "function") {
        onActionResult(result);
      }
    },
    [onActionResult],
  );

  /* -----------------------------------------------------
   * Revision-protected action handler
   * ----------------------------------------------------- */

  const requestAction = useCallback(
    (action, value) => {
      const result = createSketchToolbarActionRequest({
        action,
        value,
        snapshot,

        adapterVerified: Boolean(verifiedAdapter),

        disabled,
      });

      if (!result.accepted) {
        publishResult(result);
        return;
      }

      const dispatchResult = dispatchSketchToolbarAction({
        adapter: verifiedAdapter,
        request: result.request,
        disabled,
      });

      publishResult(dispatchResult);
    },
    [snapshot, verifiedAdapter, disabled, publishResult],
  );

  /* -----------------------------------------------------
   * Stable control callbacks
   * ----------------------------------------------------- */

  const handleToolSelect = useCallback(
    (toolId) => {
      requestAction(SKETCH_TOOLBAR_ACTION.SET_TOOL, toolId);
    },
    [requestAction],
  );

  const handlePlaneChange = useCallback(
    (event) => {
      requestAction(SKETCH_TOOLBAR_ACTION.SET_PLANE, event.target.value);
    },
    [requestAction],
  );

  const handleConstructionChange = useCallback(
    (_event, checked) => {
      requestAction(SKETCH_TOOLBAR_ACTION.SET_CONSTRUCTION, checked);
    },
    [requestAction],
  );

  const handleSelectionModeChange = useCallback(
    (_event, mode) => {
      if (mode === null) {
        return;
      }

      requestAction(SKETCH_TOOLBAR_ACTION.SET_SELECTION_MODE, mode);
    },
    [requestAction],
  );

  const handleCancelDraft = useCallback(() => {
    if (snapshot.draftId === null) {
      return;
    }

    requestAction(SKETCH_TOOLBAR_ACTION.CANCEL_DRAFT, snapshot.draftId);
  }, [requestAction, snapshot.draftId]);

  const handleDismissFeedback = useCallback(() => {
    setFeedback(null);
  }, []);

  /* -----------------------------------------------------
   * Optional compatibility diagnostics
   * ----------------------------------------------------- */

  const diagnostics = useMemo(
    () =>
      showDiagnostics
        ? runSketchToolbarDiagnostics({
            adapter,
            snapshot,
          })
        : null,
    [showDiagnostics, adapter, snapshot],
  );

  const controlDisabledReason =
    derived.disabledReason ||
    (derived.hasDraft
      ? "Cancel the active draft before changing tools."
      : "Control is unavailable.");

  const activeToolDefinition = SKETCH_TOOLBAR_TOOLS.find(
    (tool) => tool.id === snapshot.activeTool,
  );

  /* -----------------------------------------------------
   * Render
   * ----------------------------------------------------- */

  return (
    <Paper
      component="section"
      aria-label="Sketch toolbar"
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
                sm: 1.75,
              },

          backgroundColor: tokens.background,

          borderColor: tokens.border,

          borderRadius: 2,

          /*
           * Wrapping is preferred over hidden
           * horizontal scrolling.
           */

          overflow: "visible",
        },

        ...(Array.isArray(sx) ? sx : sx ? [sx] : []),
      ]}
    >
      <Stack
        spacing={compact ? 1 : 1.5}
        sx={{
          minWidth: 0,
        }}
      >
        {/* Toolbar header */}

        {showHeader && (
          <>
            <Stack
              direction="row"
              alignItems="center"
              justifyContent="space-between"
              useFlexGap
              flexWrap="wrap"
              gap={1}
            >
              <Stack
                direction="row"
                alignItems="center"
                spacing={1}
                sx={{
                  minWidth: 0,
                }}
              >
                <Box
                  sx={{
                    width: 36,
                    height: 36,

                    display: "grid",
                    placeItems: "center",

                    borderRadius: 1.5,

                    color: tokens.primary,

                    backgroundColor: tokens.selectedBackground,
                  }}
                >
                  <SketchToolbarIcon name="sketch" fontSize="medium" />
                </Box>

                <Box sx={{ minWidth: 0 }}>
                  <Typography variant="subtitle2" fontWeight={700}>
                    Sketch Tools
                  </Typography>

                  <Typography variant="caption" color="text.secondary">
                    Sketch configuration
                  </Typography>
                </Box>
              </Stack>

              <Chip
                size="small"
                variant="outlined"
                label="Preview only"
                icon={<SketchToolbarIcon name="shield" />}
              />
            </Stack>

            <Divider />
          </>
        )}

        {/* Grouped sketch tools */}

        <Box
          role="group"
          aria-label="Sketch tool controls"
          sx={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "flex-start",

            gap: {
              xs: 1.25,
              sm: 2,
            },

            minWidth: 0,
          }}
        >
          <SketchToolGroup
            label="Selection"
            tools={GROUPED_TOOLS.selection}
            activeTool={snapshot.activeTool}
            disabled={!derived.canChangeTool}
            disabledReason={controlDisabledReason}
            onSelect={handleToolSelect}
            tokens={tokens}
          />

          <SketchToolGroup
            label="Linear"
            tools={GROUPED_TOOLS.linear}
            activeTool={snapshot.activeTool}
            disabled={!derived.canChangeTool}
            disabledReason={controlDisabledReason}
            onSelect={handleToolSelect}
            tokens={tokens}
          />

          <SketchToolGroup
            label="Curves"
            tools={GROUPED_TOOLS.curved}
            activeTool={snapshot.activeTool}
            disabled={!derived.canChangeTool}
            disabledReason={controlDisabledReason}
            onSelect={handleToolSelect}
            tokens={tokens}
          />
        </Box>

        <Divider />

        {/* Construction plane and geometry */}

        <Stack
          direction={{
            xs: "column",
            sm: "row",
          }}
          alignItems={{
            xs: "stretch",
            sm: "center",
          }}
          useFlexGap
          flexWrap="wrap"
          gap={1.25}
        >
          <FormControl
            size="small"
            disabled={!derived.canChangePlane}
            sx={{
              minWidth: {
                xs: 0,
                sm: 170,
              },
              flex: {
                xs: "1 1 auto",
                sm: "0 1 auto",
              },
            }}
          >
            <InputLabel id={planeLabelId}>Construction plane</InputLabel>

            <Select
              labelId={planeLabelId}
              label="Construction plane"
              value={snapshot.constructionPlane}
              onChange={handlePlaneChange}
              MenuProps={{
                PaperProps: {
                  sx: {
                    maxHeight: 280,
                  },
                },
              }}
            >
              {SKETCH_TOOLBAR_PLANES.map((plane) => (
                <MenuItem key={plane.id} value={plane.id}>
                  <Box>
                    <Typography variant="body2">{plane.label}</Typography>

                    <Typography variant="caption" color="text.secondary">
                      {plane.description}
                    </Typography>
                  </Box>
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <Tooltip
            title={
              derived.canChangeConstruction
                ? "Configure construction geometry mode"
                : controlDisabledReason
            }
            arrow
          >
            <Box component="span">
              <FormControlLabel
                disabled={!derived.canChangeConstruction}
                sx={{
                  m: 0,
                  gap: 0.5,
                }}
                control={
                  <Switch
                    size="small"
                    checked={snapshot.constructionGeometry}
                    onChange={handleConstructionChange}
                    inputProps={{
                      "aria-label": "Construction geometry",
                    }}
                  />
                }
                label={
                  <Stack direction="row" alignItems="center" spacing={0.75}>
                    <SketchToolbarIcon name="construction" />

                    <Typography variant="body2">Construction</Typography>
                  </Stack>
                }
              />
            </Box>
          </Tooltip>
        </Stack>

        {/* Selection configuration */}

        <Stack
          direction={{
            xs: "column",
            sm: "row",
          }}
          alignItems={{
            xs: "stretch",
            sm: "center",
          }}
          useFlexGap
          flexWrap="wrap"
          gap={1}
        >
          <Typography variant="caption" color="text.secondary" fontWeight={600}>
            Selection mode
          </Typography>

          <ToggleButtonGroup
            exclusive
            size="small"
            value={snapshot.selectionMode}
            onChange={handleSelectionModeChange}
            disabled={!derived.canChangeSelectionMode}
            aria-label="Sketch selection mode"
            sx={{
              maxWidth: "100%",

              "& .MuiToggleButton-root": {
                px: 1.25,
                py: 0.75,

                gap: 0.75,
                textTransform: "none",

                "&.Mui-selected": {
                  color: tokens.primary,

                  backgroundColor: tokens.selectedBackground,
                },

                "&.Mui-focusVisible": {
                  outline: `2px solid ${tokens.focusRing}`,

                  outlineOffset: 2,
                },
              },
            }}
          >
            <ToggleButton
              value={SELECTION_MODE.SINGLE}
              aria-label="Single selection"
              disabled={
                !derived.canChangeSelectionMode || snapshot.selectedCount > 1
              }
            >
              <SketchToolbarIcon name="select" />
              Single
            </ToggleButton>

            <ToggleButton
              value={SELECTION_MODE.MULTIPLE}
              aria-label="Multiple selection"
            >
              <SketchToolbarIcon name="multiple" />
              Multiple
            </ToggleButton>
          </ToggleButtonGroup>

          <Typography
            variant="caption"
            color="text.secondary"
            aria-live="polite"
          >
            {snapshot.selectedCount} selected
          </Typography>
        </Stack>

        <Divider />

        {/* Draft management */}

        <Stack
          direction={{
            xs: "column",
            md: "row",
          }}
          alignItems={{
            xs: "stretch",
            md: "center",
          }}
          justifyContent="space-between"
          useFlexGap
          flexWrap="wrap"
          gap={1}
        >
          <Stack
            direction="row"
            alignItems="center"
            useFlexGap
            flexWrap="wrap"
            gap={0.75}
          >
            <SketchDraftStatus
              status={snapshot.draftStatus}
              label={derived.draftLabel}
            />

            <Typography variant="caption" color="text.secondary">
              Tool: {activeToolDefinition?.label || "Unavailable"}
            </Typography>
          </Stack>

          <Stack direction="row" useFlexGap flexWrap="wrap" gap={1}>
            <Tooltip
              title={
                derived.canCancelDraft
                  ? "Cancel the current draft"
                  : "No cancellable draft is available"
              }
              arrow
            >
              <Box
                component="span"
                sx={{
                  display: "inline-flex",
                }}
              >
                <Button
                  type="button"
                  size="small"
                  variant="outlined"
                  color="inherit"
                  disabled={!derived.canCancelDraft}
                  onClick={handleCancelDraft}
                  startIcon={<SketchToolbarIcon name="cancel" />}
                  aria-label="Cancel sketch draft"
                  sx={{
                    textTransform: "none",
                  }}
                >
                  Cancel
                </Button>
              </Box>
            </Tooltip>

            <Tooltip
              title="Draft confirmation and entity creation are disabled in this phase."
              arrow
            >
              <Box
                component="span"
                sx={{
                  display: "inline-flex",
                }}
              >
                <Button
                  type="button"
                  size="small"
                  variant="contained"
                  disabled
                  startIcon={<SketchToolbarIcon name="confirm" />}
                  aria-label="Confirm sketch draft, unavailable"
                  sx={{
                    textTransform: "none",
                  }}
                >
                  Confirm
                </Button>
              </Box>
            </Tooltip>
          </Stack>
        </Stack>

        {/* Action feedback */}

        {feedback && (
          <Alert
            severity={feedback.accepted ? "info" : "warning"}
            onClose={handleDismissFeedback}
            sx={{
              py: 0.25,

              "& .MuiAlert-message": {
                minWidth: 0,
                overflowWrap: "anywhere",
              },
            }}
          >
            {feedback.message}
          </Alert>
        )}

        {/* Preview restrictions */}

        {showStatus && (
          <>
            <Divider />

            <Stack direction="row" alignItems="flex-start" spacing={0.75}>
              <SketchToolbarIcon
                name="shield"
                sx={{
                  color: tokens.secondaryText,
                  mt: 0.125,
                }}
              />

              <Box
                sx={{
                  flex: 1,
                  minWidth: 0,
                }}
              >
                <Typography
                  variant="caption"
                  color="text.secondary"
                  display="block"
                >
                  CAD execution disabled
                  {" · "}
                  mm
                  {" · "}
                  rad
                  {" · "}
                  Y-up
                </Typography>

                {!derived.canManageState && (
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    display="block"
                    sx={{
                      overflowWrap: "anywhere",
                    }}
                  >
                    {derived.disabledReason || "Read-only configuration"}
                  </Typography>
                )}
              </Box>
            </Stack>
          </>
        )}

        {/* Optional diagnostic summary */}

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
 * 20. DEPENDENCY COMPATIBILITY DIAGNOSTICS
 * ========================================================= */

function createDiagnosticCheck(id, status, message) {
  return Object.freeze({
    id,
    status,
    passed: status === "passed",
    message,
  });
}

export function inspectSketchToolbarDependencies() {
  const checks = [];

  checks.push(
    createDiagnosticCheck(
      "basic-tools-config",
      BASIC_TOOLS_COORDINATES.upAxis === "Y" &&
        BASIC_TOOLS_COORDINATES.lengthUnit === "mm" &&
        BASIC_TOOLS_COORDINATES.angleUnit === "rad" &&
        BASIC_TOOLS_COORDINATES.handedness === "right"
        ? "passed"
        : "failed",

      "Basic tools coordinate configuration.",
    ),
  );

  checks.push(
    createDiagnosticCheck(
      "basic-tools-constants",
      TOOL_IDS.length === 7 &&
        new Set(TOOL_IDS).size === 7 &&
        TOOL_IDS.every((id) => typeof id === "string")
        ? "passed"
        : "failed",

      "Seven unique sketch tool identifiers.",
    ),
  );

  checks.push(
    createDiagnosticCheck(
      "basic-tools-utils",
      typeof validateSerializablePayload === "function" &&
        typeof isPlainObject === "function"
        ? "passed"
        : "failed",

      "Shared serializable validation utilities.",
    ),
  );

  checks.push(
    createDiagnosticCheck(
      "sketch-types",
      SKETCH_EXECUTION_ENABLED === false &&
        typeof isSketchIdentifier === "function"
        ? "passed"
        : "failed",

      "Sketch type and identifier contracts.",
    ),
  );

  const provisionalDependencies = [
    {
      id: "sketch-utils",
      module: sketchUtilsModule,
    },
    {
      id: "sketch-store",
      module: sketchStoreModule,
    },
    {
      id: "use-sketch",
      module: sketchHookModule,
    },
    {
      id: "use-sketch-interaction",
      module: sketchInteractionModule,
    },
  ];

  for (const dependency of provisionalDependencies) {
    const exports = Object.keys(dependency.module);

    checks.push(
      createDiagnosticCheck(
        dependency.id,
        exports.length > 0 ? "unverified" : "failed",

        exports.length > 0
          ? "Module exports are available; semantic integration requires verification."
          : "No dependency exports were detected.",
      ),
    );
  }

  checks.push(
    createDiagnosticCheck(
      "workspace-tokens",
      "unverified",
      "The workspaceTokens.js export contract requires source inspection.",
    ),
  );

  checks.push(
    createDiagnosticCheck(
      "centralized-theme",
      "unverified",
      "Component consumes Material UI theme tokens; application ThemeProvider integration requires runtime verification.",
    ),
  );

  return Object.freeze(checks);
}

/* =========================================================
 * 21. RESTRICTION DIAGNOSTICS
 * ========================================================= */

export function inspectSketchToolbarRestrictions() {
  const checks = [];

  checks.push(
    createDiagnosticCheck(
      "toolbar-execution-disabled",
      SKETCH_TOOLBAR_EXECUTION_ENABLED === false ? "passed" : "failed",

      "Toolbar execution is disabled.",
    ),
  );

  checks.push(
    createDiagnosticCheck(
      "sketch-execution-disabled",
      SKETCH_EXECUTION_ENABLED === false ? "passed" : "failed",

      "Sketch execution is disabled.",
    ),
  );

  for (const capability of SKETCH_TOOLBAR_RESTRICTED_CAPABILITIES) {
    const exists = hasOwn(BASIC_TOOLS_FEATURES, capability);

    checks.push(
      createDiagnosticCheck(
        `restriction-${capability}`,

        !exists
          ? "unverified"
          : BASIC_TOOLS_FEATURES[capability] === false
            ? "passed"
            : "failed",

        exists
          ? `${capability} must remain disabled.`
          : `${capability} is not declared in the inspected configuration.`,
      ),
    );
  }

  const derived = deriveSketchToolbarState();

  checks.push(
    createDiagnosticCheck(
      "confirmation-disabled",
      derived.canConfirmDraft === false ? "passed" : "failed",

      "Draft confirmation remains disabled.",
    ),
  );

  checks.push(
    createDiagnosticCheck(
      "default-read-only",
      derived.canManageState === false ? "passed" : "failed",

      "Default toolbar cannot dispatch state changes.",
    ),
  );

  checks.push(
    createDiagnosticCheck(
      "workspace-mutation",
      SKETCH_TOOLBAR_METADATA.workspaceMutationEnabled === false
        ? "passed"
        : "failed",

      "Local toolbar contract prohibits workspace mutation.",
    ),
  );

  checks.push(
    createDiagnosticCheck(
      "external-adapter-side-effects",
      "unverified",
      "External adapter side effects require source and integration verification.",
    ),
  );

  return Object.freeze(checks);
}

/* =========================================================
 * 22. DIAGNOSTIC REPORT FACTORY
 * ========================================================= */

function createDiagnosticReport(diagnosticType, checks) {
  const summary = Object.freeze({
    total: checks.length,

    passed: checks.filter((check) => check.status === "passed").length,

    failed: checks.filter((check) => check.status === "failed").length,

    unverified: checks.filter((check) => check.status === "unverified").length,
  });

  return Object.freeze({
    version: SKETCH_TOOLBAR_VERSION,
    phase: SKETCH_TOOLBAR_PHASE,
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
 * 23. INTEGRATION DIAGNOSTICS
 * ========================================================= */

export function runSketchToolbarDiagnostics({
  adapter = null,
  snapshot = DEFAULT_SKETCH_TOOLBAR_SNAPSHOT,
} = {}) {
  const checks = [
    ...inspectSketchToolbarDependencies(),
    ...inspectSketchToolbarRestrictions(),
  ];

  const snapshotValidation = validateSketchToolbarSnapshot(snapshot);

  checks.push(
    createDiagnosticCheck(
      "snapshot-validation",
      snapshotValidation.valid ? "passed" : "failed",

      snapshotValidation.valid
        ? "Toolbar snapshot is valid."
        : "Toolbar snapshot contains invalid data.",
    ),
  );

  const adapterValidation = validateSketchToolbarAdapter(adapter);

  checks.push(
    createDiagnosticCheck(
      "store-adapter-contract",

      adapter === null
        ? "unverified"
        : adapterValidation.valid
          ? "passed"
          : "failed",

      adapter === null
        ? "No controlled store adapter is installed."
        : adapterValidation.valid
          ? "Adapter structural contract is valid."
          : "Adapter contract validation failed.",
    ),
  );

  checks.push(
    createDiagnosticCheck(
      "responsive-layout",
      "unverified",
      "Browser viewport and keyboard navigation checks remain pending.",
    ),
  );

  return createDiagnosticReport("integration", checks);
}

/* =========================================================
 * 24. ISOLATED PURE-FUNCTION SELF-CHECKS
 * ========================================================= */

export function runSketchToolbarSelfChecks() {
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
        createDiagnosticCheck(id, "failed", "Assertion threw an exception."),
      );
    }
  }

  const fixture = Object.freeze({
    ...DEFAULT_SKETCH_TOOLBAR_SNAPSHOT,

    sketchId: "sketch-toolbar-fixture",
    revision: 10,

    stateManagementEnabled: true,
  });

  const draftFixture = Object.freeze({
    ...fixture,

    draftId: "draft-toolbar-fixture",

    draftStatus: SKETCH_TOOLBAR_DRAFT_STATUS.DRAFT,
  });

  const createRequest = (action, value, snapshot = fixture) =>
    createSketchToolbarActionRequest({
      action,
      value,
      snapshot,
      adapterVerified: true,
    });

  check(
    "default-snapshot-valid",
    () => validateSketchToolbarSnapshot(DEFAULT_SKETCH_TOOLBAR_SNAPSHOT).valid,
  );

  check(
    "seven-unique-tools",
    () => TOOL_IDS.length === 7 && new Set(TOOL_IDS).size === 7,
  );

  check(
    "three-construction-planes",
    () =>
      SKETCH_TOOLBAR_PLANES.length === 3 &&
      SKETCH_TOOLBAR_PLANES.every((plane) => isSketchToolbarPlane(plane.id)),
  );

  check(
    "unknown-tool-rejected",
    () => !isSketchToolbarTool("unsupported-tool"),
  );

  check("unknown-plane-rejected", () => !isSketchToolbarPlane("ABC"));

  check(
    "negative-revision-rejected",
    () =>
      !validateSketchToolbarSnapshot({
        ...fixture,
        revision: -1,
      }).valid,
  );

  check(
    "unsafe-revision-rejected",
    () =>
      !validateSketchToolbarSnapshot({
        ...fixture,
        revision: Number.MAX_SAFE_INTEGER + 1,
      }).valid,
  );

  check(
    "non-finite-revision-rejected",
    () =>
      !validateSketchToolbarSnapshot({
        ...fixture,
        revision: Infinity,
      }).valid,
  );

  check(
    "unknown-snapshot-property-rejected",
    () =>
      !validateSketchToolbarSnapshot({
        ...fixture,
        unknownProperty: true,
      }).valid,
  );

  check(
    "execution-flag-rejected",
    () =>
      !validateSketchToolbarSnapshot({
        ...fixture,
        commandExecutionEnabled: true,
      }).valid,
  );

  check(
    "interaction-flag-rejected",
    () =>
      !validateSketchToolbarSnapshot({
        ...fixture,
        interactionExecutionEnabled: true,
      }).valid,
  );

  check(
    "geometry-flag-rejected",
    () =>
      !validateSketchToolbarSnapshot({
        ...fixture,
        geometryGenerationEnabled: true,
      }).valid,
  );

  check(
    "single-selection-limit",
    () =>
      !validateSketchToolbarSnapshot({
        ...fixture,
        selectedCount: 2,
      }).valid,
  );

  check(
    "selection-resource-limit",
    () =>
      !validateSketchToolbarSnapshot({
        ...fixture,

        selectionMode: SELECTION_MODE.MULTIPLE,

        selectedCount: SKETCH_TOOLBAR_LIMITS.maximumSelectedEntities + 1,
      }).valid,
  );

  check(
    "missing-draft-identifier",
    () =>
      !validateSketchToolbarSnapshot({
        ...fixture,

        draftStatus: SKETCH_TOOLBAR_DRAFT_STATUS.DRAFT,
      }).valid,
  );

  check(
    "inactive-draft-identifier-rejected",
    () =>
      !validateSketchToolbarSnapshot({
        ...fixture,
        draftId: "unexpected-draft",
      }).valid,
  );

  check(
    "default-state-read-only",
    () => !deriveSketchToolbarState().canManageState,
  );

  check(
    "verified-fixture-state-management",
    () =>
      deriveSketchToolbarState(fixture, {
        adapterVerified: true,
      }).canManageState,
  );

  check(
    "unverified-adapter-blocked",
    () =>
      !deriveSketchToolbarState(fixture, {
        adapterVerified: false,
      }).canManageState,
  );

  check(
    "busy-state-blocked",
    () =>
      !deriveSketchToolbarState(
        {
          ...fixture,
          busy: true,
        },
        {
          adapterVerified: true,
        },
      ).canManageState,
  );

  check(
    "locked-state-blocked",
    () =>
      !deriveSketchToolbarState(
        {
          ...fixture,
          locked: true,
        },
        {
          adapterVerified: true,
        },
      ).canManageState,
  );

  check(
    "tool-request-created",
    () =>
      createRequest(SKETCH_TOOLBAR_ACTION.SET_TOOL, SKETCH_ENTITY_TYPE.LINE)
        .accepted,
  );

  check(
    "duplicate-tool-request-blocked",
    () =>
      !createRequest(SKETCH_TOOLBAR_ACTION.SET_TOOL, fixture.activeTool)
        .accepted,
  );

  check(
    "plane-request-created",
    () =>
      createRequest(SKETCH_TOOLBAR_ACTION.SET_PLANE, CONSTRUCTION_PLANE.XY)
        .accepted,
  );

  check(
    "plane-change-with-selection-blocked",
    () =>
      !createRequest(SKETCH_TOOLBAR_ACTION.SET_PLANE, CONSTRUCTION_PLANE.XY, {
        ...fixture,
        selectedCount: 1,
      }).accepted,
  );

  check(
    "construction-toggle-request",
    () => createRequest(SKETCH_TOOLBAR_ACTION.SET_CONSTRUCTION, true).accepted,
  );

  check(
    "invalid-construction-value-rejected",
    () =>
      !createRequest(SKETCH_TOOLBAR_ACTION.SET_CONSTRUCTION, "true").accepted,
  );

  check(
    "multiple-selection-request",
    () =>
      createRequest(
        SKETCH_TOOLBAR_ACTION.SET_SELECTION_MODE,
        SELECTION_MODE.MULTIPLE,
      ).accepted,
  );

  check(
    "unsafe-single-selection-blocked",
    () =>
      !createRequest(
        SKETCH_TOOLBAR_ACTION.SET_SELECTION_MODE,
        SELECTION_MODE.SINGLE,
        {
          ...fixture,

          selectionMode: SELECTION_MODE.MULTIPLE,

          selectedCount: 2,
        },
      ).accepted,
  );

  check(
    "draft-blocks-tool-change",
    () =>
      !createRequest(
        SKETCH_TOOLBAR_ACTION.SET_TOOL,
        SKETCH_ENTITY_TYPE.CIRCLE,
        draftFixture,
      ).accepted,
  );

  check(
    "draft-cancellation-request",
    () =>
      createRequest(
        SKETCH_TOOLBAR_ACTION.CANCEL_DRAFT,
        draftFixture.draftId,
        draftFixture,
      ).accepted,
  );

  check(
    "incorrect-draft-cancellation-blocked",
    () =>
      !createRequest(
        SKETCH_TOOLBAR_ACTION.CANCEL_DRAFT,
        "incorrect-draft-id",
        draftFixture,
      ).accepted,
  );

  check(
    "confirmation-action-rejected",
    () =>
      !createRequest("sketch-toolbar.confirm-draft", true, draftFixture)
        .accepted,
  );

  check(
    "confirmation-always-disabled",
    () =>
      deriveSketchToolbarState(draftFixture, {
        adapterVerified: true,
      }).canConfirmDraft === false,
  );

  check("request-revision-protection", () => {
    const result = createRequest(
      SKETCH_TOOLBAR_ACTION.SET_TOOL,
      SKETCH_ENTITY_TYPE.LINE,
    );

    if (!result.accepted) {
      return false;
    }

    const validation = validateSketchToolbarActionRequest(
      result.request,
      {
        ...fixture,
        revision: fixture.revision + 1,
      },
      {
        adapterVerified: true,
      },
    );

    return !validation.accepted && validation.code === "STALE_REQUEST";
  });

  check("request-sketch-protection", () => {
    const result = createRequest(
      SKETCH_TOOLBAR_ACTION.SET_TOOL,
      SKETCH_ENTITY_TYPE.LINE,
    );

    if (!result.accepted) {
      return false;
    }

    return !validateSketchToolbarActionRequest(
      result.request,
      {
        ...fixture,
        sketchId: "different-sketch",
      },
      {
        adapterVerified: true,
      },
    ).accepted;
  });

  check("request-draft-protection", () => {
    const result = createRequest(
      SKETCH_TOOLBAR_ACTION.CANCEL_DRAFT,
      draftFixture.draftId,
      draftFixture,
    );

    if (!result.accepted) {
      return false;
    }

    return !validateSketchToolbarActionRequest(
      result.request,
      {
        ...draftFixture,
        draftId: "different-draft",
      },
      {
        adapterVerified: true,
      },
    ).accepted;
  });

  check("request-tampering-rejected", () => {
    const result = createRequest(
      SKETCH_TOOLBAR_ACTION.SET_TOOL,
      SKETCH_ENTITY_TYPE.LINE,
    );

    if (!result.accepted) {
      return false;
    }

    return !validateSketchToolbarActionRequest(
      {
        ...result.request,
        commandExecutionEnabled: true,
      },
      fixture,
      {
        adapterVerified: true,
      },
    ).accepted;
  });

  check("request-unknown-property-rejected", () => {
    const result = createRequest(
      SKETCH_TOOLBAR_ACTION.SET_TOOL,
      SKETCH_ENTITY_TYPE.LINE,
    );

    if (!result.accepted) {
      return false;
    }

    return !validateSketchToolbarActionRequest(
      {
        ...result.request,
        unexpected: true,
      },
      fixture,
      {
        adapterVerified: true,
      },
    ).accepted;
  });

  check("request-serializable", () => {
    const result = createRequest(
      SKETCH_TOOLBAR_ACTION.SET_TOOL,
      SKETCH_ENTITY_TYPE.LINE,
    );

    return result.accepted && validateSerializablePayload(result.request).valid;
  });

  check("request-immutable", () => {
    const result = createRequest(
      SKETCH_TOOLBAR_ACTION.SET_TOOL,
      SKETCH_ENTITY_TYPE.LINE,
    );

    return result.accepted && Object.isFrozen(result.request);
  });

  check("fallback-selector-stable", () => {
    const selector = createSketchToolbarSelector();

    return selector({}) === selector({});
  });

  check("unchanged-snapshot-reference-stable", () => {
    const selector = createSketchToolbarSelector({
      selectSnapshot: (state) => ({
        ...state,
      }),
    });

    const first = selector(fixture);
    const second = selector({
      ...fixture,
    });

    return first === second;
  });

  check("changed-revision-updates-selector", () => {
    const selector = createSketchToolbarSelector({
      selectSnapshot: (state) => state,
    });

    const first = selector(fixture);

    const second = selector({
      ...fixture,
      revision: fixture.revision + 1,
    });

    return first !== second;
  });

  check("invalid-selector-state-read-only", () => {
    const selector = createSketchToolbarSelector({
      selectSnapshot: () => null,
    });

    const result = selector({});

    return (
      result.valid === false && result.snapshot.stateManagementEnabled === false
    );
  });

  check(
    "unverified-adapter-dispatch-blocked",
    () =>
      !dispatchSketchToolbarAction({
        adapter: null,
        request: null,
      }).accepted,
  );

  check(
    "coordinate-system-preserved",
    () =>
      SKETCH_TOOLBAR_METADATA.coordinateSystem === "right-handed" &&
      SKETCH_TOOLBAR_METADATA.upAxis === "Y" &&
      SKETCH_TOOLBAR_METADATA.lengthUnit === "mm" &&
      SKETCH_TOOLBAR_METADATA.angleUnit === "rad",
  );

  check(
    "deferred-phase3-steps-preserved",
    () => SKETCH_TOOLBAR_METADATA.deferredPhase3Steps === 5,
  );

  check(
    "technical-acceptance-pending",
    () =>
      SKETCH_TOOLBAR_METADATA.phase4TechnicalAcceptance === "pending" &&
      SKETCH_TOOLBAR_METADATA.phase51TechnicalAcceptance === "pending" &&
      SKETCH_TOOLBAR_METADATA.phase52TechnicalAcceptance === "pending",
  );

  return createDiagnosticReport("pure-function-self-checks", checks);
}

/* =========================================================
 * 25. DIAGNOSTIC REPORT HELPERS
 * ========================================================= */

export function filterSketchToolbarDiagnosticChecks(report, status) {
  if (!report || !Array.isArray(report.checks)) {
    return Object.freeze([]);
  }

  return Object.freeze(
    report.checks.filter((check) => check.status === status),
  );
}

export function serializeSketchToolbarDiagnostics(report) {
  const validation = validateSerializablePayload(report);

  if (!validation.valid) {
    return null;
  }

  return JSON.stringify(report, null, 2);
}

export function printSketchToolbarDiagnostics(
  report = runSketchToolbarDiagnostics(),
) {
  console.groupCollapsed(`[JewelCAD] Sketch Toolbar ${report.phase}`);

  console.table(report.checks);

  console.info("Summary:", report.summary);

  console.info("Execution enabled:", report.executionEnabled);

  console.info("Integration verified:", report.integrationVerified);

  console.groupEnd();

  return report;
}

/* =========================================================
 * 26. DEFAULT EXPORT
 * ========================================================= */

export default SketchToolbar;

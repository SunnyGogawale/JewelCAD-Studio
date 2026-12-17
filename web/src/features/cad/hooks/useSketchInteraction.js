import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import {
  BASIC_TOOLS_COORDINATES,
  BASIC_TOOLS_FEATURES,
  BASIC_TOOLS_INTERACTION_CONFIG,
  BASIC_TOOLS_PREVIEW_CONFIG,
  BASIC_TOOLS_SKETCH_CONFIG,
  BASIC_TOOLS_TOLERANCES,
} from "../config/basicToolsConfig.js";

import { BASIC_TOOL_ID as TOOL_ID } from "../constants/basicToolsConstants.js";

import {
  validateBasicSerializablePayload as validateSerializablePayload,
  validateBasicResourceBudget,
  parseBasicNumericInput,
  basicDegreesToRadians as degreesToRadians,
} from "../utils/basicToolsUtils.js";

import {
  SKETCH_ENTITY_TYPES,
  SKETCH_TYPE_LIMITS,
  isSketchIdentifier,
  validateSketchPoint,
  validateSketchWorldPoint,
  validateSketchConstructionPlane,
} from "../sketch/sketchTypes.js";

import * as sketchUtils from "../sketch/sketchUtils.js";

import useSketchStore from "../store/sketchStore.js";

import * as workspaceStoreModule from "../store/workspaceStore.js";

import {
  useSketchActions,
  useSketchRevision,
  useActiveSketchId,
  useActiveSketchTool,
  useSketchConstructionPlane,
  useSketchDraft,
  useSketchSelection,
  validateSketchRevisionGuard,
} from "./useSketch.js";

const INTERACTION_STATE = Object.freeze({
  DISABLED: "disabled",
  IDLE: "idle",
  HOVERING: "hovering",
  SELECTING: "selecting",
  DRAWING: "drawing",
  DRAGGING: "dragging",
  NUMERIC_INPUT: "numeric-input",
  CONFIRMING: "confirming",
  CANCELLING: "cancelling",
});

/* =========================================================
 * VERSION AND EXECUTION POLICY
 * ======================================================= */

export const SKETCH_INTERACTION_VERSION = "1.0.0";

export const SKETCH_INTERACTION_PHASE = "5.3.3";

export const SKETCH_INTERACTION_EXECUTION_ENABLED = false;

export const SKETCH_INTERACTION_METADATA = Object.freeze({
  name: "JewelCAD Studio Sketch Interaction",

  version: SKETCH_INTERACTION_VERSION,

  phase: SKETCH_INTERACTION_PHASE,

  mode: "descriptor-only",

  coordinateSystem: "right-handed",

  upAxis: "Y",

  lengthUnit: "mm",

  angleUnit: "rad",

  eventHandlingEnabledByDefault: false,

  interactiveExecutionEnabled: false,

  commandExecutionEnabled: false,

  automaticListenerRegistration: false,

  automaticWorkspaceMutation: false,

  geometryGenerationEnabled: false,

  persistenceEnabled: false,

  runtimeVerified: false,

  phase4TechnicalAcceptance: "pending",

  phase51TechnicalAcceptance: "pending",

  phase52TechnicalAcceptance: "pending",

  deferredPhase3Steps: 5,
});

/* =========================================================
 * INTERACTION CONSTANTS
 * ======================================================= */

export const SKETCH_POINTER_TYPE = Object.freeze({
  MOUSE: "mouse",

  TOUCH: "touch",

  PEN: "pen",

  UNKNOWN: "unknown",
});

export const SKETCH_POINTER_EVENT = Object.freeze({
  DOWN: "pointerdown",

  MOVE: "pointermove",

  UP: "pointerup",

  CANCEL: "pointercancel",
});

export const SKETCH_POINTER_BUTTON = Object.freeze({
  NONE: -1,

  PRIMARY: 0,

  MIDDLE: 1,

  SECONDARY: 2,

  BACK: 3,

  FORWARD: 4,
});

export const SKETCH_INTERACTION_INTENT = Object.freeze({
  NONE: "none",

  POINTER_DOWN: "pointer-down",

  POINTER_MOVE: "pointer-move",

  POINTER_UP: "pointer-up",

  POINTER_CANCEL: "pointer-cancel",

  CLICK: "click",

  DRAG_START: "drag-start",

  DRAG_MOVE: "drag-move",

  DRAG_END: "drag-end",

  HOVER: "hover",

  SELECT: "select",

  CLEAR_SELECTION: "clear-selection",

  DRAFT_POINT: "draft-point",

  NUMERIC_INPUT: "numeric-input",

  CONFIRM: "confirm",

  CANCEL: "cancel",

  DELETE_SELECTION: "delete-selection",
});

export const SKETCH_SELECTION_INTENT = Object.freeze({
  REPLACE: "replace",

  ADD: "add",

  REMOVE: "remove",

  TOGGLE: "toggle",

  CLEAR: "clear",
});

export const SKETCH_INTERACTION_ERROR = Object.freeze({
  INVALID_INPUT: "INVALID_INPUT",

  INVALID_POINTER: "INVALID_POINTER",

  INVALID_KEYBOARD: "INVALID_KEYBOARD",

  INVALID_COORDINATE: "INVALID_COORDINATE",

  INVALID_PLANE: "INVALID_PLANE",

  INVALID_STATE: "INVALID_STATE",

  INVALID_TRANSITION: "INVALID_TRANSITION",

  INVALID_IDENTIFIER: "INVALID_IDENTIFIER",

  INVALID_REVISION: "INVALID_REVISION",

  INVALID_NUMERIC_INPUT: "INVALID_NUMERIC_INPUT",

  INVALID_REQUEST: "INVALID_REQUEST",

  INVALID_SELECTION: "INVALID_SELECTION",

  DUPLICATE_POINT: "DUPLICATE_POINT",

  DEGENERATE_GEOMETRY: "DEGENERATE_GEOMETRY",

  RESOURCE_LIMIT_EXCEEDED: "RESOURCE_LIMIT_EXCEEDED",

  REVISION_CONFLICT: "REVISION_CONFLICT",

  NO_ACTIVE_SKETCH: "NO_ACTIVE_SKETCH",

  NO_ACTIVE_DRAFT: "NO_ACTIVE_DRAFT",

  POINTER_MISMATCH: "POINTER_MISMATCH",

  NON_PLANAR_POINT: "NON_PLANAR_POINT",

  EVENT_HANDLING_DISABLED: "EVENT_HANDLING_DISABLED",

  EXECUTION_DISABLED: "EXECUTION_DISABLED",

  CONTRACT_MISMATCH: "CONTRACT_MISMATCH",

  INTERNAL_ERROR: "INTERNAL_ERROR",
});

export const SKETCH_NUMERIC_INPUT_TYPE = Object.freeze({
  LENGTH: "length",

  RADIUS: "radius",

  ANGLE: "angle",

  COORDINATE: "coordinate",

  COUNT: "count",

  SCALAR: "scalar",
});

export const SKETCH_INTERACTION_LIMITS = Object.freeze({
  clickTolerancePx: BASIC_TOOLS_INTERACTION_CONFIG.pointer.clickTolerancePx,

  dragThresholdPx: BASIC_TOOLS_INTERACTION_CONFIG.pointer.dragThresholdPx,

  doubleClickIntervalMs:
    BASIC_TOOLS_INTERACTION_CONFIG.pointer.doubleClickIntervalMs,

  minimumPointerMovePx:
    BASIC_TOOLS_INTERACTION_CONFIG.pointer.minimumPointerMovePx,

  maximumInputLength:
    BASIC_TOOLS_INTERACTION_CONFIG.numericInput.maximumInputLength,

  maximumDraftPoints: BASIC_TOOLS_SKETCH_CONFIG.maximumPointsPerEntity,

  maximumCoordinateMagnitude: SKETCH_TYPE_LIMITS.maximumCoordinateMagnitude,

  maximumSelectedEntities:
    BASIC_TOOLS_INTERACTION_CONFIG.selection.maximumSelectionSize,

  minimumPointDistance: BASIC_TOOLS_SKETCH_CONFIG.minimumPointDistance,

  pointTolerance: BASIC_TOOLS_TOLERANCES.pointEquality,

  planarTolerance: BASIC_TOOLS_TOLERANCES.linear,

  maximumPointerId: Number.MAX_SAFE_INTEGER,

  maximumScreenCoordinate: 10000000,

  maximumRequestBytes: 65536,

  maximumKeyboardKeyLength: 64,

  maximumIdentifierLength: SKETCH_TYPE_LIMITS.maximumIdentifierLength ?? 128,
});

function validateResourceBudget(usage) {
  return validateBasicResourceBudget(usage, {
    pointsPerEntity: SKETCH_INTERACTION_LIMITS.maximumDraftPoints,
    selectedObjects: SKETCH_INTERACTION_LIMITS.maximumSelectedEntities,
    previewVertices: BASIC_TOOLS_PREVIEW_CONFIG.maximumPreviewVertices,
  });
}

function parseNumericInput(input, { integer = false } = {}) {
  if (
    typeof input === "string" &&
    !/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(input.trim())
  ) {
    return { valid: false, value: null };
  }

  const parsed = parseBasicNumericInput(input);

  return {
    valid: parsed.valid && (!integer || Number.isSafeInteger(parsed.value)),
    value: parsed.value,
  };
}

export const SKETCH_INTERACTION_RESTRICTED_CAPABILITIES = Object.freeze([
  "sketchPrimitiveExecution",

  "sketchInteraction",

  "commandExecution",

  "previewGeometryExecution",

  "exactCadModeling",

  "openCascadeExecution",

  "geometryWorkerExecution",

  "constraintSolving",

  "geometryExport",

  "manufacturingValidation",

  "projectPersistence",

  "projectIntegration",

  "backendIntegration",
]);

/* =========================================================
 * SUPPORTED STATE TRANSITIONS
 * ======================================================= */

const freezeTransitions = (transitions) =>
  Object.freeze(
    Object.fromEntries(
      Object.entries(transitions).map(([state, targets]) => [
        state,

        Object.freeze(targets),
      ]),
    ),
  );

export const SKETCH_INTERACTION_TRANSITIONS = freezeTransitions({
  [INTERACTION_STATE.DISABLED]: [INTERACTION_STATE.IDLE],

  [INTERACTION_STATE.IDLE]: [
    INTERACTION_STATE.HOVERING,

    INTERACTION_STATE.SELECTING,

    INTERACTION_STATE.DRAWING,

    INTERACTION_STATE.NUMERIC_INPUT,

    INTERACTION_STATE.DISABLED,
  ],

  [INTERACTION_STATE.HOVERING]: [
    INTERACTION_STATE.IDLE,

    INTERACTION_STATE.SELECTING,

    INTERACTION_STATE.DRAWING,

    INTERACTION_STATE.NUMERIC_INPUT,

    INTERACTION_STATE.DISABLED,
  ],

  [INTERACTION_STATE.SELECTING]: [
    INTERACTION_STATE.DRAGGING,

    INTERACTION_STATE.IDLE,

    INTERACTION_STATE.CANCELLING,

    INTERACTION_STATE.DISABLED,
  ],

  [INTERACTION_STATE.DRAWING]: [
    INTERACTION_STATE.DRAGGING,

    INTERACTION_STATE.CONFIRMING,

    INTERACTION_STATE.CANCELLING,

    INTERACTION_STATE.IDLE,

    INTERACTION_STATE.DISABLED,
  ],

  [INTERACTION_STATE.DRAGGING]: [
    INTERACTION_STATE.IDLE,

    INTERACTION_STATE.CANCELLING,

    INTERACTION_STATE.DISABLED,
  ],

  [INTERACTION_STATE.NUMERIC_INPUT]: [
    INTERACTION_STATE.CONFIRMING,

    INTERACTION_STATE.CANCELLING,

    INTERACTION_STATE.IDLE,

    INTERACTION_STATE.DISABLED,
  ],

  [INTERACTION_STATE.CONFIRMING]: [
    INTERACTION_STATE.IDLE,

    INTERACTION_STATE.CANCELLING,

    INTERACTION_STATE.DISABLED,
  ],

  [INTERACTION_STATE.CANCELLING]: [
    INTERACTION_STATE.IDLE,

    INTERACTION_STATE.DISABLED,
  ],
});

/* =========================================================
 * GENERAL UTILITIES
 * ======================================================= */

const EMPTY_ARRAY = Object.freeze([]);

const TAU = Math.PI * 2;

const hasOwn = (object, key) =>
  Object.prototype.hasOwnProperty.call(object, key);

function isPlainObject(value) {
  if (value === null || typeof value !== "object") {
    return false;
  }

  const prototype = Object.getPrototypeOf(value);

  return prototype === Object.prototype || prototype === null;
}

function isFiniteNumber(value) {
  return typeof value === "number" && Number.isFinite(value);
}

function isValidRevision(value) {
  return Number.isSafeInteger(value) && value >= 0;
}

function freezeValue(value) {
  if (value !== null && typeof value === "object") {
    for (const child of Object.values(value)) {
      freezeValue(child);
    }

    Object.freeze(value);
  }

  return value;
}

function cloneSerializable(value) {
  return freezeValue(JSON.parse(JSON.stringify(value)));
}

function distance2D(first, second) {
  return Math.hypot(
    second[0] - first[0],

    second[1] - first[1],
  );
}

function dot3D(first, second) {
  return first[0] * second[0] + first[1] * second[1] + first[2] * second[2];
}

function subtract3D(first, second) {
  return [first[0] - second[0], first[1] - second[1], first[2] - second[2]];
}

function getErrorMessage(error) {
  return error instanceof Error ? error.message : "Unknown interaction error.";
}

function isKnownValue(group, value) {
  return Object.values(group).includes(value);
}

/* =========================================================
 * RESULT FACTORIES
 * ======================================================= */

export function createInteractionFailure(code, message, path = "interaction") {
  return freezeValue({
    ok: false,

    value: null,

    error: {
      code,
      message,
      path,
    },

    executionEnabled: false,
  });
}

export function createInteractionSuccess(value) {
  return Object.freeze({
    ok: true,

    value,

    error: null,

    executionEnabled: false,
  });
}

function disabledResult() {
  return createInteractionFailure(
    SKETCH_INTERACTION_ERROR.EVENT_HANDLING_DISABLED,

    "Interaction descriptor collection is disabled.",

    "enabled",
  );
}

function executionDisabledResult() {
  return createInteractionFailure(
    SKETCH_INTERACTION_ERROR.EXECUTION_DISABLED,

    "CAD interaction execution is not available in this phase.",

    "execution",
  );
}

/* =========================================================
 * SERIALIZATION AND RESOURCE VALIDATION
 * ======================================================= */

export function validateInteractionResourceBudget(resources = {}) {
  if (!isPlainObject(resources)) {
    return createInteractionFailure(
      SKETCH_INTERACTION_ERROR.INVALID_INPUT,

      "Interaction resources must be a plain object.",

      "resources",
    );
  }

  const allowed = ["draftPoints", "selectedEntities", "previewVertices"];

  for (const key of Object.keys(resources)) {
    if (
      !allowed.includes(key) ||
      !Number.isSafeInteger(resources[key]) ||
      resources[key] < 0
    ) {
      return createInteractionFailure(
        SKETCH_INTERACTION_ERROR.INVALID_INPUT,

        `Invalid resource count: ${key}.`,

        `resources.${key}`,
      );
    }
  }

  const counts = {
    pointsPerEntity: resources.draftPoints ?? 0,

    selectedObjects: resources.selectedEntities ?? 0,

    previewVertices: resources.previewVertices ?? 0,
  };

  const validation = validateResourceBudget(counts);

  if (
    !validation.valid ||
    counts.pointsPerEntity > SKETCH_INTERACTION_LIMITS.maximumDraftPoints ||
    counts.selectedObjects > SKETCH_INTERACTION_LIMITS.maximumSelectedEntities
  ) {
    return createInteractionFailure(
      SKETCH_INTERACTION_ERROR.RESOURCE_LIMIT_EXCEEDED,

      "Interaction resource budget exceeded.",

      "resources",
    );
  }

  return createInteractionSuccess(
    freezeValue({
      ...counts,

      valid: true,
    }),
  );
}

export function validateInteractionSerializableData(value) {
  try {
    const report = validateSerializablePayload(value);

    if (!report.valid || report.complete === false) {
      return createInteractionFailure(
        SKETCH_INTERACTION_ERROR.INVALID_INPUT,

        "Interaction data must be serializable.",

        "payload",
      );
    }

    const serialized = JSON.stringify(value);

    const bytes = new TextEncoder().encode(serialized).byteLength;

    if (bytes > SKETCH_INTERACTION_LIMITS.maximumRequestBytes) {
      return createInteractionFailure(
        SKETCH_INTERACTION_ERROR.RESOURCE_LIMIT_EXCEEDED,

        "Interaction payload exceeds its byte budget.",

        "payload",
      );
    }

    return createInteractionSuccess(
      Object.freeze({
        valid: true,

        byteLength: bytes,
      }),
    );
  } catch (error) {
    return createInteractionFailure(
      SKETCH_INTERACTION_ERROR.INVALID_INPUT,

      getErrorMessage(error),

      "payload",
    );
  }
}

/* =========================================================
 * INTERACTION STATE VALIDATION
 * ======================================================= */

export function isValidInteractionState(state) {
  return hasOwn(
    SKETCH_INTERACTION_TRANSITIONS,

    state,
  );
}

export function getAllowedInteractionTransitions(state) {
  return SKETCH_INTERACTION_TRANSITIONS[state] ?? EMPTY_ARRAY;
}

export function canTransitionInteractionState(current, next) {
  if (!isValidInteractionState(current) || !isValidInteractionState(next)) {
    return false;
  }

  if (current === next) {
    return true;
  }

  return getAllowedInteractionTransitions(current).includes(next);
}

export function validateInteractionTransition(current, next) {
  if (!canTransitionInteractionState(current, next)) {
    return createInteractionFailure(
      SKETCH_INTERACTION_ERROR.INVALID_TRANSITION,

      `Unsupported interaction transition: ${current} → ${next}.`,

      "state",
    );
  }

  return createInteractionSuccess(
    Object.freeze({
      previous: current,

      current: next,
    }),
  );
}

/* =========================================================
 * POINTER INPUT NORMALIZATION
 * ======================================================= */

const POINTER_EVENT_ALIASES = Object.freeze({
  pointerdown: "pointerdown",

  pointermove: "pointermove",

  pointerup: "pointerup",

  pointercancel: "pointercancel",

  mousedown: "pointerdown",

  mousemove: "pointermove",

  mouseup: "pointerup",

  touchstart: "pointerdown",

  touchmove: "pointermove",

  touchend: "pointerup",

  touchcancel: "pointercancel",

  lostpointercapture: "pointercancel",
});

function normalizePointerType(event) {
  if (
    isKnownValue(
      SKETCH_POINTER_TYPE,

      event.pointerType,
    )
  ) {
    return event.pointerType;
  }

  if (event.type?.startsWith("touch")) {
    return SKETCH_POINTER_TYPE.TOUCH;
  }

  if (event.type?.startsWith("mouse")) {
    return SKETCH_POINTER_TYPE.MOUSE;
  }

  return SKETCH_POINTER_TYPE.UNKNOWN;
}

function readTouchPoint(event, expectedId) {
  const ending = event.type === "touchend" || event.type === "touchcancel";

  const list = ending
    ? event.changedTouches
    : (event.changedTouches ?? event.touches);

  if (!list || list.length === 0) {
    return null;
  }

  if (expectedId !== null) {
    return (
      Array.from(list).find((touch) => touch.identifier === expectedId) ?? null
    );
  }

  // Single-touch foundation only.
  if (list.length !== 1) {
    return null;
  }

  return list[0];
}

function normalizeModifiers(event) {
  return Object.freeze({
    shift: event.shiftKey === true,

    control: event.ctrlKey === true,

    alt: event.altKey === true,

    meta: event.metaKey === true,
  });
}

function validateScreenCoordinate(value) {
  return (
    isFiniteNumber(value) &&
    Math.abs(value) <= SKETCH_INTERACTION_LIMITS.maximumScreenCoordinate
  );
}

export function normalizePointerInput(
  event,
  {
    bounds = null,

    expectedPointerId = null,
  } = {},
) {
  try {
    if (
      !event ||
      typeof event.type !== "string" ||
      !hasOwn(
        POINTER_EVENT_ALIASES,

        event.type,
      )
    ) {
      return createInteractionFailure(
        SKETCH_INTERACTION_ERROR.INVALID_POINTER,

        "Unsupported pointer event.",

        "event.type",
      );
    }

    const type = POINTER_EVENT_ALIASES[event.type];

    const pointerType = normalizePointerType(event);

    const legacyTouch = event.type.startsWith("touch");

    const source = legacyTouch
      ? readTouchPoint(
          event,

          expectedPointerId,
        )
      : event;

    if (!source) {
      return createInteractionFailure(
        SKETCH_INTERACTION_ERROR.INVALID_POINTER,

        "A matching single-touch point is required.",

        "event.changedTouches",
      );
    }

    const pointerId = legacyTouch ? source.identifier : (event.pointerId ?? 1);

    if (!Number.isSafeInteger(pointerId) || pointerId < 0) {
      return createInteractionFailure(
        SKETCH_INTERACTION_ERROR.INVALID_POINTER,

        "Invalid pointer identifier.",

        "pointerId",
      );
    }

    if (expectedPointerId !== null && pointerId !== expectedPointerId) {
      return createInteractionFailure(
        SKETCH_INTERACTION_ERROR.POINTER_MISMATCH,

        "Input belongs to a different pointer.",

        "pointerId",
      );
    }

    const clientX = source.clientX;

    const clientY = source.clientY;

    if (
      !validateScreenCoordinate(clientX) ||
      !validateScreenCoordinate(clientY)
    ) {
      return createInteractionFailure(
        SKETCH_INTERACTION_ERROR.INVALID_COORDINATE,

        "Invalid pointer screen coordinates.",

        "client",
      );
    }

    let viewport = null;

    let normalizedDevice = null;

    let insideViewport = null;

    if (bounds !== null) {
      const {
        left,

        top,

        width,

        height,
      } = bounds;

      if (
        !validateScreenCoordinate(left) ||
        !validateScreenCoordinate(top) ||
        !isFiniteNumber(width) ||
        !isFiniteNumber(height) ||
        width <= 0 ||
        height <= 0
      ) {
        return createInteractionFailure(
          SKETCH_INTERACTION_ERROR.INVALID_COORDINATE,

          "Invalid viewport bounds.",

          "bounds",
        );
      }

      const x = clientX - left;

      const y = clientY - top;

      const ndcX = (x / width) * 2 - 1;

      const ndcY = 1 - (y / height) * 2;

      if (!Number.isFinite(ndcX) || !Number.isFinite(ndcY)) {
        return createInteractionFailure(
          SKETCH_INTERACTION_ERROR.INVALID_COORDINATE,

          "Viewport normalization overflow.",

          "normalizedDevice",
        );
      }

      viewport = [x, y];

      normalizedDevice = [ndcX, ndcY];

      insideViewport = x >= 0 && x <= width && y >= 0 && y <= height;
    }

    const button = legacyTouch
      ? type === SKETCH_POINTER_EVENT.MOVE
        ? -1
        : 0
      : (event.button ?? -1);

    const buttons = legacyTouch
      ? type === SKETCH_POINTER_EVENT.UP || type === SKETCH_POINTER_EVENT.CANCEL
        ? 0
        : 1
      : (event.buttons ?? 0);

    if (
      !Number.isInteger(button) ||
      button < -1 ||
      button > 4 ||
      !Number.isInteger(buttons) ||
      buttons < 0 ||
      buttons > 31
    ) {
      return createInteractionFailure(
        SKETCH_INTERACTION_ERROR.INVALID_POINTER,

        "Invalid pointer button state.",

        "buttons",
      );
    }

    const pressure = legacyTouch ? (source.force ?? 0) : (event.pressure ?? 0);

    if (!isFiniteNumber(pressure) || pressure < 0 || pressure > 1) {
      return createInteractionFailure(
        SKETCH_INTERACTION_ERROR.INVALID_POINTER,

        "Pointer pressure must be between 0 and 1.",

        "pressure",
      );
    }

    const descriptor = {
      type,

      pointerId,

      pointerType,

      button,

      buttons,

      pressure,

      isPrimary: event.isPrimary !== false,

      client: [clientX, clientY],

      viewport,

      normalizedDevice,

      insideViewport,

      modifiers: normalizeModifiers(event),

      timestamp:
        isFiniteNumber(event.timeStamp) && event.timeStamp >= 0
          ? event.timeStamp
          : null,

      executionEnabled: false,
    };

    const validation = validateInteractionSerializableData(descriptor);

    if (!validation.ok) {
      return validation;
    }

    return createInteractionSuccess(freezeValue(descriptor));
  } catch (error) {
    return createInteractionFailure(
      SKETCH_INTERACTION_ERROR.INVALID_POINTER,

      getErrorMessage(error),

      "event",
    );
  }
}

/* =========================================================
 * EDITABLE ELEMENT DETECTION
 * ======================================================= */

/**
 * DOM objects are inspected synchronously.
 *
 * No DOM element is retained in a descriptor,
 * React interaction state or Zustand.
 */

export function isEditableInteractionTarget(target) {
  let current = target;

  let depth = 0;

  while (current && depth < 32) {
    const tag = String(current.tagName ?? "").toLowerCase();

    const role = current.getAttribute?.("role");

    if (
      tag === "input" ||
      tag === "textarea" ||
      tag === "select" ||
      current.isContentEditable === true ||
      role === "textbox" ||
      role === "combobox" ||
      role === "spinbutton"
    ) {
      return true;
    }

    current = current.parentElement ?? current.host ?? null;

    depth += 1;
  }

  return false;
}

function isEditableKeyboardEvent(event) {
  if (isEditableInteractionTarget(event.target)) {
    return true;
  }

  const path = event.composedPath?.();

  if (Array.isArray(path)) {
    return path.slice(0, 32).some(isEditableInteractionTarget);
  }

  return false;
}

/* =========================================================
 * KEYBOARD INPUT NORMALIZATION
 * ======================================================= */

export function normalizeKeyboardInput(event) {
  try {
    if (
      !event ||
      !["keydown", "keyup"].includes(event.type) ||
      typeof event.key !== "string" ||
      event.key.length === 0 ||
      event.key.length > SKETCH_INTERACTION_LIMITS.maximumKeyboardKeyLength
    ) {
      return createInteractionFailure(
        SKETCH_INTERACTION_ERROR.INVALID_KEYBOARD,

        "Invalid keyboard event.",

        "event",
      );
    }

    const key =
      event.key === "Esc"
        ? "Escape"
        : event.key === "Del"
          ? "Delete"
          : event.key;

    const modifiers = normalizeModifiers(event);

    const editable = isEditableKeyboardEvent(event);

    const browserShortcut =
      modifiers.control || modifiers.meta || modifiers.alt;

    const ignored =
      event.type !== "keydown" ||
      editable ||
      event.repeat === true ||
      event.isComposing === true ||
      key === "Process" ||
      browserShortcut;

    let intent = SKETCH_INTERACTION_INTENT.NONE;

    if (!ignored) {
      switch (key) {
        case "Escape":
          intent = SKETCH_INTERACTION_INTENT.CANCEL;
          break;

        case "Enter":
          intent = SKETCH_INTERACTION_INTENT.CONFIRM;
          break;

        case "Delete":
          intent = SKETCH_INTERACTION_INTENT.DELETE_SELECTION;
          break;

        default:
          break;
      }
    }

    const descriptor = {
      type: event.type,

      key,

      code: typeof event.code === "string" ? event.code.slice(0, 64) : "",

      modifiers,

      repeat: event.repeat === true,

      composing: event.isComposing === true,

      editable,

      browserShortcut,

      ignored,

      intent,

      timestamp:
        isFiniteNumber(event.timeStamp) && event.timeStamp >= 0
          ? event.timeStamp
          : null,

      preventDefault: false,

      executionEnabled: false,
    };

    return createInteractionSuccess(freezeValue(descriptor));
  } catch (error) {
    return createInteractionFailure(
      SKETCH_INTERACTION_ERROR.INVALID_KEYBOARD,

      getErrorMessage(error),

      "event",
    );
  }
}

/* =========================================================
 * CONSTRUCTION PLANE COORDINATE CONVERSION
 * ======================================================= */

/**
 * Uses canonical plane origin and basis arrays.
 *
 * No Three.js vectors, cameras, raycasters or
 * native CAD objects are required.
 */

export function sketchInteractionLocalToWorld(point, plane) {
  if (!validateSketchPoint(point).valid) {
    return createInteractionFailure(
      SKETCH_INTERACTION_ERROR.INVALID_COORDINATE,

      "Invalid local sketch point.",

      "point",
    );
  }

  if (!validateSketchConstructionPlane(plane).valid) {
    return createInteractionFailure(
      SKETCH_INTERACTION_ERROR.INVALID_PLANE,

      "Invalid construction plane.",

      "plane",
    );
  }

  const world = [0, 1, 2].map(
    (axis) =>
      plane.origin[axis] + plane.u[axis] * point[0] + plane.v[axis] * point[1],
  );

  if (!validateSketchWorldPoint(world).valid) {
    return createInteractionFailure(
      SKETCH_INTERACTION_ERROR.INVALID_COORDINATE,

      "World point exceeds coordinate limits.",

      "world",
    );
  }

  return createInteractionSuccess(
    freezeValue({
      planeId: plane.id,

      local: [...point],

      world,

      distanceFromPlane: 0,
    }),
  );
}

export function sketchInteractionWorldToLocal(
  point,
  plane,
  { requirePlanar = true } = {},
) {
  if (!validateSketchWorldPoint(point).valid) {
    return createInteractionFailure(
      SKETCH_INTERACTION_ERROR.INVALID_COORDINATE,

      "Invalid world point.",

      "point",
    );
  }

  if (!validateSketchConstructionPlane(plane).valid) {
    return createInteractionFailure(
      SKETCH_INTERACTION_ERROR.INVALID_PLANE,

      "Invalid construction plane.",

      "plane",
    );
  }

  const relative = subtract3D(
    point,

    plane.origin,
  );

  const local = [dot3D(relative, plane.u), dot3D(relative, plane.v)];

  const signedDistance = dot3D(
    relative,

    plane.normal,
  );

  const planar =
    Math.abs(signedDistance) <= SKETCH_INTERACTION_LIMITS.planarTolerance;

  if (requirePlanar && !planar) {
    return createInteractionFailure(
      SKETCH_INTERACTION_ERROR.NON_PLANAR_POINT,

      "World point is outside the active construction plane.",

      "point",
    );
  }

  const projected = sketchInteractionLocalToWorld(
    local,

    plane,
  );

  if (!projected.ok) {
    return projected;
  }

  return createInteractionSuccess(
    freezeValue({
      planeId: plane.id,

      local,

      world: [...point],

      projectedWorld: projected.value.world,

      distanceFromPlane: signedDistance,

      planar,
    }),
  );
}

export function projectInteractionPointToPlane(point, plane) {
  return sketchInteractionWorldToLocal(
    point,

    plane,

    {
      requirePlanar: false,
    },
  );
}

/* =========================================================
 * PURE RAY / PLANE INTERSECTION
 * ======================================================= */

/**
 * The viewport may supply a serializable ray.
 *
 * This module does not create a camera ray or
 * perform scene picking.
 */

export function intersectInteractionRayWithPlane(ray, plane) {
  if (
    !isPlainObject(ray) ||
    !validateSketchWorldPoint(ray.origin).valid ||
    !Array.isArray(ray.direction) ||
    ray.direction.length !== 3 ||
    !ray.direction.every(isFiniteNumber)
  ) {
    return createInteractionFailure(
      SKETCH_INTERACTION_ERROR.INVALID_COORDINATE,

      "Invalid serializable ray.",

      "ray",
    );
  }

  if (!validateSketchConstructionPlane(plane).valid) {
    return createInteractionFailure(
      SKETCH_INTERACTION_ERROR.INVALID_PLANE,

      "Invalid construction plane.",

      "plane",
    );
  }

  const magnitude = Math.hypot(...ray.direction);

  if (
    !Number.isFinite(magnitude) ||
    magnitude <= BASIC_TOOLS_TOLERANCES.zeroLength
  ) {
    return createInteractionFailure(
      SKETCH_INTERACTION_ERROR.DEGENERATE_GEOMETRY,

      "Ray direction is degenerate.",

      "ray.direction",
    );
  }

  const direction = ray.direction.map((value) => value / magnitude);

  const denominator = dot3D(
    direction,

    plane.normal,
  );

  if (Math.abs(denominator) <= BASIC_TOOLS_TOLERANCES.angular) {
    return createInteractionFailure(
      SKETCH_INTERACTION_ERROR.DEGENERATE_GEOMETRY,

      "Ray is parallel to the construction plane.",

      "ray",
    );
  }

  const distance =
    dot3D(
      subtract3D(
        plane.origin,

        ray.origin,
      ),

      plane.normal,
    ) / denominator;

  if (!Number.isFinite(distance) || distance < 0) {
    return createInteractionFailure(
      SKETCH_INTERACTION_ERROR.INVALID_COORDINATE,

      "Plane intersection is behind the ray origin.",

      "ray",
    );
  }

  const world = ray.origin.map(
    (value, axis) => value + direction[axis] * distance,
  );

  const converted = sketchInteractionWorldToLocal(
    world,

    plane,
  );

  if (!converted.ok) {
    return converted;
  }

  return createInteractionSuccess(
    freezeValue({
      ...converted.value,

      rayDistance: distance,

      intersectionFound: true,
    }),
  );
}

/* =========================================================
 * CLICK AND DRAG CALCULATIONS
 * ======================================================= */

export function calculatePointerMovement(start, current, previousMaximum = 0) {
  if (
    !Array.isArray(start) ||
    start.length !== 2 ||
    !start.every(validateScreenCoordinate) ||
    !Array.isArray(current) ||
    current.length !== 2 ||
    !current.every(validateScreenCoordinate) ||
    !isFiniteNumber(previousMaximum) ||
    previousMaximum < 0
  ) {
    return createInteractionFailure(
      SKETCH_INTERACTION_ERROR.INVALID_COORDINATE,

      "Invalid pointer movement coordinates.",

      "movement",
    );
  }

  const delta = [current[0] - start[0], current[1] - start[1]];

  const distance = Math.hypot(...delta);

  const maximumDistance = Math.max(
    distance,

    previousMaximum,
  );

  return createInteractionSuccess(
    freezeValue({
      delta,

      distance,

      maximumDistance,

      isClickCandidate:
        maximumDistance <= SKETCH_INTERACTION_LIMITS.clickTolerancePx,

      isDrag: maximumDistance >= SKETCH_INTERACTION_LIMITS.dragThresholdPx,

      hasMeaningfulMovement:
        distance >= SKETCH_INTERACTION_LIMITS.minimumPointerMovePx,
    }),
  );
}

export function isDoubleClickCandidate(previous, current) {
  if (
    !previous ||
    !current ||
    previous.pointerType !== current.pointerType ||
    previous.button !== current.button ||
    !isFiniteNumber(previous.timestamp) ||
    !isFiniteNumber(current.timestamp)
  ) {
    return false;
  }

  const elapsed = current.timestamp - previous.timestamp;

  if (
    elapsed < 0 ||
    elapsed > SKETCH_INTERACTION_LIMITS.doubleClickIntervalMs
  ) {
    return false;
  }

  const movement = calculatePointerMovement(
    previous.client,

    current.client,
  );

  return movement.ok && movement.value.isClickCandidate;
}

/* =========================================================
 * DRAFT POINT LIMITS
 * ======================================================= */

export function getInteractionDraftPointLimit(type) {
  const config = BASIC_TOOLS_SKETCH_CONFIG.primitives[type];

  switch (type) {
    case "line":
      return 2;

    case "circle":
    case "arc":
    case "ellipse":
      return 3;

    case "polyline":
      return Math.min(
        config?.maximumPoints ?? 0,

        SKETCH_INTERACTION_LIMITS.maximumDraftPoints,
      );

    case "spline":
      return Math.min(
        config?.maximumControlPoints ?? 0,

        SKETCH_INTERACTION_LIMITS.maximumDraftPoints,
      );

    default:
      return 0;
  }
}

/* =========================================================
 * DRAFT POINT CANDIDATE VALIDATION
 * ======================================================= */

export function validateDraftPointCandidate(point, draft) {
  if (!validateSketchPoint(point).valid) {
    return createInteractionFailure(
      SKETCH_INTERACTION_ERROR.INVALID_COORDINATE,

      "Invalid draft point.",

      "point",
    );
  }

  if (
    !draft ||
    !isSketchIdentifier(draft.id) ||
    !SKETCH_ENTITY_TYPES.includes(draft.type) ||
    !Array.isArray(draft.points) ||
    draft.status === "idle"
  ) {
    return createInteractionFailure(
      SKETCH_INTERACTION_ERROR.NO_ACTIVE_DRAFT,

      "An active primitive draft is required.",

      "draft",
    );
  }

  const maximum = getInteractionDraftPointLimit(draft.type);

  if (maximum <= 0 || draft.points.length >= maximum) {
    return createInteractionFailure(
      SKETCH_INTERACTION_ERROR.RESOURCE_LIMIT_EXCEEDED,

      "Maximum draft point count reached.",

      "draft.points",
    );
  }

  for (let index = 0; index < draft.points.length; index += 1) {
    const existing = draft.points[index];

    if (!validateSketchPoint(existing).valid) {
      return createInteractionFailure(
        SKETCH_INTERACTION_ERROR.INVALID_COORDINATE,

        "Draft contains an invalid point.",

        `draft.points.${index}`,
      );
    }

    if (
      distance2D(existing, point) <= SKETCH_INTERACTION_LIMITS.pointTolerance
    ) {
      return createInteractionFailure(
        SKETCH_INTERACTION_ERROR.DUPLICATE_POINT,

        "The candidate duplicates an existing draft point.",

        `draft.points.${index}`,
      );
    }
  }

  const previous = draft.points.at(-1);

  if (
    previous &&
    distance2D(previous, point) < SKETCH_INTERACTION_LIMITS.minimumPointDistance
  ) {
    return createInteractionFailure(
      SKETCH_INTERACTION_ERROR.DEGENERATE_GEOMETRY,

      "Candidate is too close to the previous point.",

      "point",
    );
  }

  const resources = validateInteractionResourceBudget({
    draftPoints: draft.points.length + 1,
  });

  if (!resources.ok) {
    return resources;
  }

  return createInteractionSuccess(
    freezeValue({
      draftId: draft.id,

      primitiveType: draft.type,

      point: [...point],

      pointIndex: draft.points.length,

      resultingPointCount: draft.points.length + 1,

      maximumPoints: maximum,

      candidateOnly: true,

      primitiveParametersVerified: false,

      executionEnabled: false,
    }),
  );
}

/* =========================================================
 * SELECTION INTENT DESCRIPTORS
 * ======================================================= */

export function createSketchSelectionIntent({
  entityId = null,

  modifiers = {},

  multipleSelection = false,

  visible = true,

  locked = false,

  archived = false,
} = {}) {
  if (
    !isPlainObject(modifiers) ||
    typeof multipleSelection !== "boolean" ||
    typeof visible !== "boolean" ||
    typeof locked !== "boolean" ||
    typeof archived !== "boolean"
  ) {
    return createInteractionFailure(
      SKETCH_INTERACTION_ERROR.INVALID_SELECTION,

      "Invalid selection options.",

      "selection",
    );
  }

  if (entityId === null) {
    return createInteractionSuccess(
      freezeValue({
        type: SKETCH_INTERACTION_INTENT.CLEAR_SELECTION,

        operation: SKETCH_SELECTION_INTENT.CLEAR,

        entityIds: [],

        executionEnabled: false,
      }),
    );
  }

  if (!isSketchIdentifier(entityId) || !visible || archived) {
    return createInteractionFailure(
      SKETCH_INTERACTION_ERROR.INVALID_SELECTION,

      "Entity cannot be selected.",

      "entityId",
    );
  }

  let operation = SKETCH_SELECTION_INTENT.REPLACE;

  if (multipleSelection && modifiers.shift === true) {
    operation = SKETCH_SELECTION_INTENT.TOGGLE;
  }

  return createInteractionSuccess(
    freezeValue({
      type: SKETCH_INTERACTION_INTENT.SELECT,

      operation,

      entityIds: [entityId],

      locked,

      multipleSelection,

      entityExistenceVerified: false,

      executionEnabled: false,
    }),
  );
}

/* =========================================================
 * NUMERIC INPUT VALIDATION
 * ======================================================= */

export function validateSketchNumericInput(
  input,
  {
    type = SKETCH_NUMERIC_INPUT_TYPE.SCALAR,

    angleUnit = "rad",

    minimum,

    maximum,
  } = {},
) {
  if (
    !isKnownValue(
      SKETCH_NUMERIC_INPUT_TYPE,

      type,
    ) ||
    typeof input !== "string" ||
    input.length === 0 ||
    input.length > SKETCH_INTERACTION_LIMITS.maximumInputLength
  ) {
    return createInteractionFailure(
      SKETCH_INTERACTION_ERROR.INVALID_NUMERIC_INPUT,

      "Invalid numeric input.",

      "input",
    );
  }

  if (!["rad", "deg"].includes(angleUnit)) {
    return createInteractionFailure(
      SKETCH_INTERACTION_ERROR.INVALID_NUMERIC_INPUT,

      "Unsupported angle unit.",

      "angleUnit",
    );
  }

  let lower = -100000;

  let upper = 100000;

  let integer = false;

  let unit = null;

  switch (type) {
    case SKETCH_NUMERIC_INPUT_TYPE.LENGTH:
      lower = SKETCH_TYPE_LIMITS.minimumLength;

      upper = SKETCH_TYPE_LIMITS.maximumLength;

      unit = "mm";

      break;

    case SKETCH_NUMERIC_INPUT_TYPE.RADIUS:
      lower = SKETCH_TYPE_LIMITS.minimumRadius;

      upper = SKETCH_TYPE_LIMITS.maximumRadius;

      unit = "mm";

      break;

    case SKETCH_NUMERIC_INPUT_TYPE.COORDINATE:
      lower = -SKETCH_INTERACTION_LIMITS.maximumCoordinateMagnitude;

      upper = SKETCH_INTERACTION_LIMITS.maximumCoordinateMagnitude;

      unit = "mm";

      break;

    case SKETCH_NUMERIC_INPUT_TYPE.ANGLE:
      lower = -TAU;

      upper = TAU;

      unit = "rad";

      break;

    case SKETCH_NUMERIC_INPUT_TYPE.COUNT:
      lower = 1;

      upper = SKETCH_INTERACTION_LIMITS.maximumDraftPoints;

      integer = true;

      break;

    default:
      break;
  }

  // Custom limits may narrow, never expand,
  // the canonical internal numeric range.

  if (minimum !== undefined) {
    if (!isFiniteNumber(minimum)) {
      return createInteractionFailure(
        SKETCH_INTERACTION_ERROR.INVALID_NUMERIC_INPUT,

        "Invalid minimum value.",

        "minimum",
      );
    }

    lower = Math.max(lower, minimum);
  }

  if (maximum !== undefined) {
    if (!isFiniteNumber(maximum)) {
      return createInteractionFailure(
        SKETCH_INTERACTION_ERROR.INVALID_NUMERIC_INPUT,

        "Invalid maximum value.",

        "maximum",
      );
    }

    upper = Math.min(upper, maximum);
  }

  if (lower > upper) {
    return createInteractionFailure(
      SKETCH_INTERACTION_ERROR.INVALID_NUMERIC_INPUT,

      "Numeric range is empty.",

      "range",
    );
  }

  const parsed = parseNumericInput(
    input,

    { integer },
  );

  if (!parsed.valid || !isFiniteNumber(parsed.value)) {
    return createInteractionFailure(
      SKETCH_INTERACTION_ERROR.INVALID_NUMERIC_INPUT,

      "Enter a valid decimal number.",

      "input",
    );
  }

  const value =
    type === SKETCH_NUMERIC_INPUT_TYPE.ANGLE && angleUnit === "deg"
      ? degreesToRadians(parsed.value)
      : parsed.value;

  if (!Number.isFinite(value) || value < lower || value > upper) {
    return createInteractionFailure(
      SKETCH_INTERACTION_ERROR.INVALID_NUMERIC_INPUT,

      `Value must be between ${lower} and ${upper}${unit ? ` ${unit}` : ""}.`,

      "input",
    );
  }

  return createInteractionSuccess(
    freezeValue({
      type,

      input,

      value,

      unit,

      inputUnit: type === SKETCH_NUMERIC_INPUT_TYPE.ANGLE ? angleUnit : unit,

      minimum: lower,

      maximum: upper,

      integer,

      executionEnabled: false,
    }),
  );
}

/* =========================================================
 * INTERACTION CONTEXT
 * ======================================================= */

export function createSketchInteractionContext({
  sketchId = null,

  planeId = null,

  draftId = null,

  activeTool = TOOL_ID.SELECT,

  revision,
} = {}) {
  if (!isValidRevision(revision)) {
    return createInteractionFailure(
      SKETCH_INTERACTION_ERROR.INVALID_REVISION,

      "Invalid sketch revision.",

      "revision",
    );
  }

  for (const [key, value] of Object.entries({
    sketchId,

    planeId,

    draftId,
  })) {
    if (value !== null && !isSketchIdentifier(value)) {
      return createInteractionFailure(
        SKETCH_INTERACTION_ERROR.INVALID_IDENTIFIER,

        `Invalid ${key}.`,

        key,
      );
    }
  }

  if (
    activeTool !== TOOL_ID.SELECT &&
    !SKETCH_ENTITY_TYPES.includes(activeTool)
  ) {
    return createInteractionFailure(
      SKETCH_INTERACTION_ERROR.INVALID_INPUT,

      "Unsupported active interaction tool.",

      "activeTool",
    );
  }

  return createInteractionSuccess(
    freezeValue({
      sketchId,

      planeId,

      draftId,

      activeTool,

      revision,

      coordinateSystem: "right-handed",

      upAxis: "Y",

      lengthUnit: "mm",

      angleUnit: "rad",
    }),
  );
}

/* =========================================================
 * REVISION-PROTECTED REQUEST DESCRIPTORS
 * ======================================================= */

export function createSketchInteractionRequest({
  id,

  intent,

  context,

  payload = {},
} = {}) {
  if (!isSketchIdentifier(id)) {
    return createInteractionFailure(
      SKETCH_INTERACTION_ERROR.INVALID_IDENTIFIER,

      "Invalid interaction request identifier.",

      "id",
    );
  }

  if (
    !isKnownValue(
      SKETCH_INTERACTION_INTENT,

      intent,
    ) ||
    intent === SKETCH_INTERACTION_INTENT.NONE
  ) {
    return createInteractionFailure(
      SKETCH_INTERACTION_ERROR.INVALID_REQUEST,

      "Unsupported interaction intent.",

      "intent",
    );
  }

  const serialized = validateInteractionSerializableData({
    context,

    payload,
  });

  if (!serialized.ok) {
    return serialized;
  }

  const normalizedContext = createSketchInteractionContext(context);

  if (!normalizedContext.ok) {
    return normalizedContext;
  }

  if (!normalizedContext.value.sketchId || !normalizedContext.value.planeId) {
    return createInteractionFailure(
      SKETCH_INTERACTION_ERROR.NO_ACTIVE_SKETCH,

      "An active sketch and construction plane are required.",

      "context",
    );
  }

  if (!isPlainObject(payload)) {
    return createInteractionFailure(
      SKETCH_INTERACTION_ERROR.INVALID_REQUEST,

      "Interaction payload must be a plain object.",

      "payload",
    );
  }

  const request = {
    id,

    version: SKETCH_INTERACTION_VERSION,

    intent,

    context: normalizedContext.value,

    expectedRevision: normalizedContext.value.revision,

    payload,

    status: "proposed",

    semanticValidationVerified: false,

    descriptorOnly: true,

    executionEnabled: false,
  };

  const validation = validateInteractionSerializableData(request);

  if (!validation.ok) {
    return validation;
  }

  return createInteractionSuccess(cloneSerializable(request));
}

export function validateInteractionRequestRevision(request, currentContext) {
  if (
    !request ||
    !request.context ||
    !currentContext ||
    request.executionEnabled !== false ||
    request.status !== "proposed"
  ) {
    return createInteractionFailure(
      SKETCH_INTERACTION_ERROR.INVALID_REQUEST,

      "Invalid interaction request.",

      "request",
    );
  }

  const guard = validateSketchRevisionGuard(
    currentContext.revision,

    request.expectedRevision,
  );

  if (!guard.ok) {
    return createInteractionFailure(
      SKETCH_INTERACTION_ERROR.REVISION_CONFLICT,

      "Interaction request revision is stale.",

      "expectedRevision",
    );
  }

  for (const key of ["sketchId", "planeId", "draftId", "activeTool"]) {
    if (request.context[key] !== currentContext[key]) {
      return createInteractionFailure(
        SKETCH_INTERACTION_ERROR.REVISION_CONFLICT,

        `Interaction context changed: ${key}.`,

        `context.${key}`,
      );
    }
  }

  return createInteractionSuccess(
    freezeValue({
      revisionMatched: true,

      contextMatched: true,

      semanticValidationVerified: false,

      executionEnabled: false,
    }),
  );
}

/* =========================================================
 * HOVER DESCRIPTOR
 * ======================================================= */

export function createSketchHoverDescriptor({
  entityId = null,

  localPoint = null,

  worldPoint = null,

  planeId = null,

  revision = 0,
} = {}) {
  if (
    !isValidRevision(revision) ||
    (entityId !== null && !isSketchIdentifier(entityId)) ||
    (planeId !== null && !isSketchIdentifier(planeId))
  ) {
    return createInteractionFailure(
      SKETCH_INTERACTION_ERROR.INVALID_INPUT,

      "Invalid hover context.",

      "hover",
    );
  }

  if (localPoint !== null && !validateSketchPoint(localPoint).valid) {
    return createInteractionFailure(
      SKETCH_INTERACTION_ERROR.INVALID_COORDINATE,

      "Invalid hover local point.",

      "localPoint",
    );
  }

  if (worldPoint !== null && !validateSketchWorldPoint(worldPoint).valid) {
    return createInteractionFailure(
      SKETCH_INTERACTION_ERROR.INVALID_COORDINATE,

      "Invalid hover world point.",

      "worldPoint",
    );
  }

  return createInteractionSuccess(
    freezeValue({
      entityId,

      planeId,

      localPoint: localPoint === null ? null : [...localPoint],

      worldPoint: worldPoint === null ? null : [...worldPoint],

      revision,

      hasEntity: entityId !== null,

      hasPoint: localPoint !== null || worldPoint !== null,

      pickingVerified: false,

      coordinateConsistencyVerified: false,

      executionEnabled: false,
    }),
  );
}

/* =========================================================
 * LOCAL INTERACTION STATE
 * ======================================================= */

/**
 * Interaction state is component-local.
 *
 * The shared sketch Zustand store remains
 * unchanged by this module.
 */

export function createInitialSketchInteractionState(enabled = false) {
  return freezeValue({
    enabled: enabled === true,

    status:
      enabled === true ? INTERACTION_STATE.IDLE : INTERACTION_STATE.DISABLED,

    activePointerId: null,

    pointerStart: null,

    lastPointer: null,

    lastClick: null,

    maximumMovement: 0,

    gestureContext: null,

    dragging: false,

    hover: null,

    lastKeyboard: null,

    lastIntent: SKETCH_INTERACTION_INTENT.NONE,

    numericInput: null,

    executionEnabled: false,
  });
}

function clearGesture(state, overrides = {}) {
  return freezeValue({
    ...state,

    activePointerId: null,

    pointerStart: null,

    maximumMovement: 0,

    gestureContext: null,

    dragging: false,

    ...overrides,
  });
}

function sameGestureContext(first, second) {
  return (
    first !== null &&
    second !== null &&
    first.revision === second.revision &&
    first.sketchId === second.sketchId &&
    first.planeId === second.planeId &&
    first.draftId === second.draftId &&
    first.activeTool === second.activeTool
  );
}

/* =========================================================
 * PURE POINTER INTERACTION REDUCER
 * ======================================================= */

export function reduceSketchPointerInteraction(state, pointer, context) {
  if (!state || !isValidInteractionState(state.status)) {
    return createInteractionFailure(
      SKETCH_INTERACTION_ERROR.INVALID_STATE,

      "Invalid interaction state.",

      "state",
    );
  }

  if (!state.enabled) {
    return disabledResult();
  }

  if (
    !pointer ||
    !isKnownValue(
      SKETCH_POINTER_EVENT,

      pointer.type,
    ) ||
    !Array.isArray(pointer.client) ||
    pointer.client.length !== 2 ||
    !pointer.client.every(validateScreenCoordinate) ||
    !Number.isSafeInteger(pointer.pointerId) ||
    pointer.pointerId < 0
  ) {
    return createInteractionFailure(
      SKETCH_INTERACTION_ERROR.INVALID_POINTER,

      "Invalid normalized pointer.",

      "pointer",
    );
  }

  const normalizedContext = createSketchInteractionContext(context);

  if (!normalizedContext.ok) {
    return normalizedContext;
  }

  const currentContext = normalizedContext.value;

  if (
    state.activePointerId !== null &&
    pointer.pointerId !== state.activePointerId
  ) {
    return createInteractionFailure(
      SKETCH_INTERACTION_ERROR.POINTER_MISMATCH,

      "Another pointer owns the active gesture.",

      "pointerId",
    );
  }

  if (
    state.activePointerId !== null &&
    !sameGestureContext(
      state.gestureContext,

      currentContext,
    )
  ) {
    return createInteractionSuccess(
      clearGesture(
        state,

        {
          status: INTERACTION_STATE.IDLE,

          lastIntent: SKETCH_INTERACTION_INTENT.CANCEL,

          hover: null,
        },
      ),
    );
  }

  let next;

  switch (pointer.type) {
    /* ---------------------------------------------------
     * Pointer down
     * ------------------------------------------------- */

    case SKETCH_POINTER_EVENT.DOWN: {
      if (
        state.activePointerId !== null ||
        pointer.isPrimary === false ||
        pointer.button !== SKETCH_POINTER_BUTTON.PRIMARY ||
        pointer.insideViewport === false
      ) {
        return createInteractionFailure(
          SKETCH_INTERACTION_ERROR.INVALID_POINTER,

          "Only a primary pointer can begin a gesture.",

          "pointer",
        );
      }

      if (!currentContext.sketchId) {
        return createInteractionFailure(
          SKETCH_INTERACTION_ERROR.NO_ACTIVE_SKETCH,

          "An active sketch is required.",

          "context.sketchId",
        );
      }

      const status =
        currentContext.activeTool === TOOL_ID.SELECT
          ? INTERACTION_STATE.SELECTING
          : INTERACTION_STATE.DRAWING;

      const transition = validateInteractionTransition(
        state.status,

        status,
      );

      if (!transition.ok) {
        return transition;
      }

      next = {
        ...state,

        status,

        activePointerId: pointer.pointerId,

        pointerStart: pointer,

        lastPointer: pointer,

        maximumMovement: 0,

        gestureContext: currentContext,

        dragging: false,

        hover: null,

        lastIntent: SKETCH_INTERACTION_INTENT.POINTER_DOWN,
      };

      break;
    }

    /* ---------------------------------------------------
     * Pointer move
     * ------------------------------------------------- */

    case SKETCH_POINTER_EVENT.MOVE: {
      if (state.activePointerId === null) {
        if (
          ![INTERACTION_STATE.IDLE, INTERACTION_STATE.HOVERING].includes(
            state.status,
          )
        ) {
          return createInteractionFailure(
            SKETCH_INTERACTION_ERROR.INVALID_TRANSITION,

            "Hover is unavailable in the current state.",

            "state",
          );
        }

        next = {
          ...state,

          status:
            pointer.insideViewport === false
              ? INTERACTION_STATE.IDLE
              : INTERACTION_STATE.HOVERING,

          lastPointer: pointer,

          hover: pointer.insideViewport === false ? null : state.hover,

          lastIntent:
            pointer.insideViewport === false
              ? SKETCH_INTERACTION_INTENT.NONE
              : SKETCH_INTERACTION_INTENT.HOVER,
        };

        break;
      }

      const movement = calculatePointerMovement(
        state.pointerStart.client,

        pointer.client,

        state.maximumMovement,
      );

      if (!movement.ok) {
        return movement;
      }

      const dragging = state.dragging || movement.value.isDrag;

      const status = dragging ? INTERACTION_STATE.DRAGGING : state.status;

      const transition = validateInteractionTransition(
        state.status,

        status,
      );

      if (!transition.ok) {
        return transition;
      }

      next = {
        ...state,

        status,

        dragging,

        maximumMovement: movement.value.maximumDistance,

        lastPointer: pointer,

        lastIntent: dragging
          ? state.dragging
            ? SKETCH_INTERACTION_INTENT.DRAG_MOVE
            : SKETCH_INTERACTION_INTENT.DRAG_START
          : SKETCH_INTERACTION_INTENT.POINTER_MOVE,
      };

      break;
    }

    /* ---------------------------------------------------
     * Pointer up
     * ------------------------------------------------- */

    case SKETCH_POINTER_EVENT.UP: {
      if (state.activePointerId === null || !state.pointerStart) {
        return createInteractionFailure(
          SKETCH_INTERACTION_ERROR.INVALID_STATE,

          "No active pointer gesture.",

          "state",
        );
      }

      const movement = calculatePointerMovement(
        state.pointerStart.client,

        pointer.client,

        state.maximumMovement,
      );

      if (!movement.ok) {
        return movement;
      }

      const dragging = state.dragging || movement.value.isDrag;

      const click =
        !dragging &&
        movement.value.isClickCandidate &&
        pointer.insideViewport !== false;

      const intent = dragging
        ? SKETCH_INTERACTION_INTENT.DRAG_END
        : click
          ? SKETCH_INTERACTION_INTENT.CLICK
          : SKETCH_INTERACTION_INTENT.POINTER_UP;

      return createInteractionSuccess(
        clearGesture(
          state,

          {
            status: INTERACTION_STATE.IDLE,

            lastPointer: pointer,

            lastClick: click ? pointer : state.lastClick,

            lastIntent: intent,
          },
        ),
      );
    }

    /* ---------------------------------------------------
     * Pointer cancellation
     * ------------------------------------------------- */

    case SKETCH_POINTER_EVENT.CANCEL:
      return createInteractionSuccess(
        clearGesture(
          state,

          {
            status: INTERACTION_STATE.IDLE,

            lastPointer: pointer,

            hover: null,

            lastIntent: SKETCH_INTERACTION_INTENT.POINTER_CANCEL,
          },
        ),
      );

    default:
      return createInteractionFailure(
        SKETCH_INTERACTION_ERROR.INVALID_POINTER,

        "Unsupported pointer event.",

        "pointer.type",
      );
  }

  return createInteractionSuccess(cloneSerializable(next));
}

/* =========================================================
 * PURE KEYBOARD INTERACTION REDUCER
 * ======================================================= */

export function reduceSketchKeyboardInteraction(state, keyboard) {
  if (!state || !isValidInteractionState(state.status)) {
    return createInteractionFailure(
      SKETCH_INTERACTION_ERROR.INVALID_STATE,

      "Invalid interaction state.",

      "state",
    );
  }

  if (!state.enabled) {
    return disabledResult();
  }

  if (
    !keyboard ||
    !isKnownValue(
      SKETCH_INTERACTION_INTENT,

      keyboard.intent,
    )
  ) {
    return createInteractionFailure(
      SKETCH_INTERACTION_ERROR.INVALID_KEYBOARD,

      "Invalid keyboard descriptor.",

      "keyboard",
    );
  }

  if (keyboard.ignored) {
    return createInteractionSuccess(state);
  }

  if (keyboard.intent === SKETCH_INTERACTION_INTENT.CANCEL) {
    return createInteractionSuccess(
      clearGesture(
        state,

        {
          status: INTERACTION_STATE.IDLE,

          hover: null,

          numericInput: null,

          lastKeyboard: keyboard,

          lastIntent: SKETCH_INTERACTION_INTENT.CANCEL,
        },
      ),
    );
  }

  return createInteractionSuccess(
    cloneSerializable({
      ...state,

      lastKeyboard: keyboard,

      lastIntent: keyboard.intent,
    }),
  );
}

/* =========================================================
 * DERIVED INTERACTION INFORMATION
 * ======================================================= */

export function deriveSketchInteractionInformation(state) {
  return Object.freeze({
    enabled: state.enabled,

    status: state.status,

    hasActivePointer: state.activePointerId !== null,

    activePointerId: state.activePointerId,

    isIdle: state.status === INTERACTION_STATE.IDLE,

    isHovering: state.status === INTERACTION_STATE.HOVERING,

    isSelecting: state.status === INTERACTION_STATE.SELECTING,

    isDrawing: state.status === INTERACTION_STATE.DRAWING,

    isDragging: state.dragging,

    hasHover: state.hover !== null,

    hasNumericInput: state.numericInput !== null,

    maximumMovement: state.maximumMovement,

    lastIntent: state.lastIntent,

    canCancel:
      state.enabled &&
      (state.activePointerId !== null ||
        state.numericInput !== null ||
        state.status !== INTERACTION_STATE.IDLE),

    canCommit: false,

    canExecute: false,

    executionEnabled: false,
  });
}

/* =========================================================
 * LATEST STORE CONTEXT
 * ======================================================= */

/**
 * Reads the current Zustand state at invocation.
 *
 * No store mutation is performed.
 */

export function readLatestSketchInteractionContext(storeApi = useSketchStore) {
  try {
    const state = storeApi.getState();

    const data = state.data;

    if (!data) {
      throw new TypeError("Sketch store data is unavailable.");
    }

    const document = data.activeSketchId
      ? data.documentsById[data.activeSketchId]
      : null;

    const plane = document?.plane ?? data.constructionPlane ?? null;

    return createSketchInteractionContext({
      sketchId: data.activeSketchId ?? null,

      planeId: plane?.id ?? null,

      draftId: data.draft?.id ?? null,

      activeTool: data.activeTool,

      revision: data.revision,
    });
  } catch (error) {
    return createInteractionFailure(
      SKETCH_INTERACTION_ERROR.CONTRACT_MISMATCH,

      getErrorMessage(error),

      "store",
    );
  }
}

/* =========================================================
 * EXPLICIT EVENT LISTENER REGISTRATION
 * ======================================================= */

/**
 * This utility never registers listeners by itself.
 *
 * A caller must explicitly provide a target,
 * handlers and enabled: true.
 *
 * The returned dispose callback is idempotent.
 */

export function attachSketchInteractionListeners(
  target,
  handlers,
  {
    enabled = false,

    includeKeyboard = false,

    inputMode = "pointer",
  } = {},
) {
  if (enabled !== true) {
    return disabledResult();
  }

  if (
    !target ||
    typeof target.addEventListener !== "function" ||
    typeof target.removeEventListener !== "function" ||
    !isPlainObject(handlers) ||
    !["pointer", "legacy"].includes(inputMode)
  ) {
    return createInteractionFailure(
      SKETCH_INTERACTION_ERROR.INVALID_INPUT,

      "Invalid event listener target or handlers.",

      "listeners",
    );
  }

  // Explicit global listener registration is
  // also excluded from this foundation.

  if (
    (typeof window !== "undefined" && target === window) ||
    (typeof document !== "undefined" && target === document)
  ) {
    return createInteractionFailure(
      SKETCH_INTERACTION_ERROR.INVALID_INPUT,

      "Global listener targets are unsupported.",

      "target",
    );
  }

  const mapping =
    inputMode === "pointer"
      ? {
          pointerdown: "onPointerDown",

          pointermove: "onPointerMove",

          pointerup: "onPointerUp",

          pointercancel: "onPointerCancel",

          lostpointercapture: "onPointerCancel",
        }
      : {
          mousedown: "onPointerDown",

          mousemove: "onPointerMove",

          mouseup: "onPointerUp",

          touchstart: "onPointerDown",

          touchmove: "onPointerMove",

          touchend: "onPointerUp",

          touchcancel: "onPointerCancel",
        };

  if (includeKeyboard) {
    mapping.keydown = "onKeyDown";

    mapping.keyup = "onKeyUp";
  }

  const registrations = [];

  let disposed = false;

  function dispose() {
    if (disposed) {
      return;
    }

    disposed = true;

    for (const registration of registrations) {
      target.removeEventListener(
        registration.type,

        registration.listener,

        false,
      );
    }

    registrations.length = 0;
  }

  try {
    for (const [type, handlerName] of Object.entries(mapping)) {
      const listener = handlers[handlerName];

      if (typeof listener !== "function") {
        continue;
      }

      target.addEventListener(
        type,

        listener,

        {
          passive: true,

          capture: false,
        },
      );

      registrations.push({
        type,

        listener,
      });
    }

    return createInteractionSuccess(
      Object.freeze({
        listenerCount: registrations.length,

        dispose,

        automaticRegistration: false,

        executionEnabled: false,
      }),
    );
  } catch (error) {
    dispose();

    return createInteractionFailure(
      SKETCH_INTERACTION_ERROR.INTERNAL_ERROR,

      getErrorMessage(error),

      "listeners",
    );
  }
}

/* =========================================================
 * MAIN REACT INTERACTION HOOK
 * ======================================================= */

/**
 * enabled permits local descriptor collection only.
 *
 * It does not enable CAD interaction execution.
 *
 * No event listener is registered on mount.
 */

export function useSketchInteraction({ enabled = false } = {}) {
  const activeSketchId = useActiveSketchId();

  const activeTool = useActiveSketchTool();

  const plane = useSketchConstructionPlane();

  const draft = useSketchDraft();

  const selection = useSketchSelection();

  const revision = useSketchRevision();

  const sketchActions = useSketchActions();

  const [state, setState] = useState(() =>
    createInitialSketchInteractionState(enabled),
  );

  const stateRef = useRef(state);

  const listenerRef = useRef(null);

  const mountedRef = useRef(true);

  const enabledRef = useRef(enabled === true);

  /* -------------------------------------------------------
   * Local state publication
   * ----------------------------------------------------- */

  const publish = useCallback(
    (next) => {
      if (!mountedRef.current) {
        return createInteractionFailure(
          SKETCH_INTERACTION_ERROR.INVALID_STATE,

          "Interaction component is unmounted.",

          "lifecycle",
        );
      }

      if (stateRef.current !== next) {
        stateRef.current = next;

        setState(next);
      }

      return createInteractionSuccess(next);
    },

    [],
  );

  /* -------------------------------------------------------
   * Explicit listener cleanup
   * ----------------------------------------------------- */

  const detachListeners = useCallback(() => {
    if (listenerRef.current) {
      listenerRef.current.dispose();

      listenerRef.current = null;
    }
  }, []);

  /* -------------------------------------------------------
   * Lifecycle cleanup
   * ----------------------------------------------------- */

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;

      detachListeners();
    };
  }, [detachListeners]);

  /* -------------------------------------------------------
   * Synchronize descriptor collection policy
   * ----------------------------------------------------- */

  useEffect(() => {
    const nextEnabled = enabled === true;

    enabledRef.current = nextEnabled;

    if (stateRef.current.enabled !== nextEnabled) {
      publish(createInitialSketchInteractionState(nextEnabled));
    }

    if (!nextEnabled) {
      detachListeners();
    }
  }, [enabled, publish, detachListeners]);

  /* -------------------------------------------------------
   * Latest context
   * ----------------------------------------------------- */

  const getContext = useCallback(
    () => readLatestSketchInteractionContext(useSketchStore),

    [],
  );

  /* -------------------------------------------------------
   * Pointer descriptor collection
   * ----------------------------------------------------- */

  const handlePointer = useCallback(
    (event, bounds = null) => {
      if (!enabledRef.current) {
        return disabledResult();
      }

      const current = stateRef.current;

      const context = getContext();

      if (!context.ok) {
        return context;
      }

      const pointer = normalizePointerInput(
        event,

        {
          bounds,

          expectedPointerId: current.activePointerId,
        },
      );

      if (!pointer.ok) {
        return pointer;
      }

      const reduced = reduceSketchPointerInteraction(
        current,

        pointer.value,

        context.value,
      );

      if (!reduced.ok) {
        return reduced;
      }

      return publish(reduced.value);
    },

    [getContext, publish],
  );

  const handleKeyboard = useCallback(
    (event) => {
      if (!enabledRef.current) {
        return disabledResult();
      }

      const keyboard = normalizeKeyboardInput(event);

      if (!keyboard.ok) {
        return keyboard;
      }

      const reduced = reduceSketchKeyboardInteraction(
        stateRef.current,

        keyboard.value,
      );

      if (!reduced.ok) {
        return reduced;
      }

      return publish(reduced.value);
    },

    [publish],
  );

  /* -------------------------------------------------------
   * Pointer event handlers
   * ----------------------------------------------------- */

  const onPointerDown = useCallback(
    (event, bounds = null) => handlePointer(event, bounds),

    [handlePointer],
  );

  const onPointerMove = useCallback(
    (event, bounds = null) => handlePointer(event, bounds),

    [handlePointer],
  );

  const onPointerUp = useCallback(
    (event, bounds = null) => handlePointer(event, bounds),

    [handlePointer],
  );

  const onPointerCancel = useCallback(
    (event, bounds = null) => handlePointer(event, bounds),

    [handlePointer],
  );

  const onKeyDown = useCallback(
    (event) => handleKeyboard(event),

    [handleKeyboard],
  );

  const onKeyUp = useCallback(
    (event) => handleKeyboard(event),

    [handleKeyboard],
  );

  /* -------------------------------------------------------
   * Explicit listener attachment
   * ----------------------------------------------------- */

  const attachListeners = useCallback(
    (
      target,

      {
        includeKeyboard = false,

        inputMode = "pointer",
      } = {},
    ) => {
      if (!enabledRef.current || !mountedRef.current) {
        return disabledResult();
      }

      detachListeners();

      const getBounds = () => {
        if (typeof target?.getBoundingClientRect !== "function") {
          return null;
        }

        const rect = target.getBoundingClientRect();

        return {
          left: rect.left,

          top: rect.top,

          width: rect.width,

          height: rect.height,
        };
      };

      const result = attachSketchInteractionListeners(
        target,

        {
          onPointerDown: (event) =>
            onPointerDown(
              event,

              getBounds(),
            ),

          onPointerMove: (event) =>
            onPointerMove(
              event,

              getBounds(),
            ),

          onPointerUp: (event) =>
            onPointerUp(
              event,

              getBounds(),
            ),

          onPointerCancel: (event) =>
            onPointerCancel(
              event,

              getBounds(),
            ),

          onKeyDown,

          onKeyUp,
        },

        {
          enabled: true,

          includeKeyboard,

          inputMode,
        },
      );

      if (result.ok) {
        listenerRef.current = result.value;
      }

      return result;
    },

    [
      detachListeners,

      onPointerDown,

      onPointerMove,

      onPointerUp,

      onPointerCancel,

      onKeyDown,

      onKeyUp,
    ],
  );

  /* -------------------------------------------------------
   * Current construction plane
   * ----------------------------------------------------- */

  const getCurrentPlane = useCallback(() => {
    const data = useSketchStore.getState().data;

    return (
      data.documentsById[data.activeSketchId]?.plane ??
      data.constructionPlane ??
      null
    );
  }, []);

  const localToWorld = useCallback(
    (point) =>
      sketchInteractionLocalToWorld(
        point,

        getCurrentPlane(),
      ),

    [getCurrentPlane],
  );

  const worldToLocal = useCallback(
    (point, options = {}) =>
      sketchInteractionWorldToLocal(
        point,

        getCurrentPlane(),

        options,
      ),

    [getCurrentPlane],
  );

  const projectToPlane = useCallback(
    (point) =>
      projectInteractionPointToPlane(
        point,

        getCurrentPlane(),
      ),

    [getCurrentPlane],
  );

  const intersectRay = useCallback(
    (ray) =>
      intersectInteractionRayWithPlane(
        ray,

        getCurrentPlane(),
      ),

    [getCurrentPlane],
  );

  /* -------------------------------------------------------
   * Draft candidate validation
   * ----------------------------------------------------- */

  const validateDraftPoint = useCallback(
    (point) => {
      const currentDraft = useSketchStore.getState().data.draft;

      return validateDraftPointCandidate(
        point,

        currentDraft,
      );
    },

    [],
  );

  /* -------------------------------------------------------
   * Hover management
   * ----------------------------------------------------- */

  const setHover = useCallback(
    (input = {}) => {
      if (!enabledRef.current) {
        return disabledResult();
      }

      const context = getContext();

      if (!context.ok) {
        return context;
      }

      const result = createSketchHoverDescriptor({
        ...input,

        revision: context.value.revision,

        planeId: context.value.planeId,
      });

      if (!result.ok) {
        return result;
      }

      return publish(
        Object.freeze({
          ...stateRef.current,

          hover: result.value,
        }),
      );
    },

    [getContext, publish],
  );

  const clearHover = useCallback(() => {
    if (stateRef.current.hover === null) {
      return createInteractionSuccess(stateRef.current);
    }

    return publish(
      Object.freeze({
        ...stateRef.current,

        hover: null,
      }),
    );
  }, [publish]);

  /* -------------------------------------------------------
   * Numeric input descriptor management
   * ----------------------------------------------------- */

  const setNumericInput = useCallback(
    (input, options = {}) => {
      if (!enabledRef.current) {
        return disabledResult();
      }

      const current = stateRef.current;

      const transition = validateInteractionTransition(
        current.status,

        INTERACTION_STATE.NUMERIC_INPUT,
      );

      if (!transition.ok) {
        return transition;
      }

      const result = validateSketchNumericInput(
        input,

        options,
      );

      if (!result.ok) {
        return result;
      }

      return publish(
        Object.freeze({
          ...current,

          status: INTERACTION_STATE.NUMERIC_INPUT,

          numericInput: result.value,

          lastIntent: SKETCH_INTERACTION_INTENT.NUMERIC_INPUT,
        }),
      );
    },

    [publish],
  );

  const clearNumericInput = useCallback(() => {
    const current = stateRef.current;

    return publish(
      Object.freeze({
        ...current,

        numericInput: null,

        status:
          current.status === INTERACTION_STATE.NUMERIC_INPUT
            ? INTERACTION_STATE.IDLE
            : current.status,
      }),
    );
  }, [publish]);

  /* -------------------------------------------------------
   * Revision-protected requests
   * ----------------------------------------------------- */

  const createRequest = useCallback(
    ({
      id,

      intent,

      payload = {},

      expectedRevision,
    } = {}) => {
      if (!enabledRef.current) {
        return disabledResult();
      }

      const context = getContext();

      if (!context.ok) {
        return context;
      }

      if (!isValidRevision(expectedRevision)) {
        return createInteractionFailure(
          SKETCH_INTERACTION_ERROR.INVALID_REVISION,

          "An explicit expected revision is required.",

          "expectedRevision",
        );
      }

      const guard = validateSketchRevisionGuard(
        context.value.revision,

        expectedRevision,
      );

      if (!guard.ok) {
        return createInteractionFailure(
          SKETCH_INTERACTION_ERROR.REVISION_CONFLICT,

          "The interaction revision is stale.",

          "expectedRevision",
        );
      }

      return createSketchInteractionRequest({
        id,

        intent,

        context: context.value,

        payload,
      });
    },

    [getContext],
  );

  const validateRequest = useCallback(
    (request) => {
      const context = getContext();

      if (!context.ok) {
        return context;
      }

      return validateInteractionRequestRevision(
        request,

        context.value,
      );
    },

    [getContext],
  );

  /* -------------------------------------------------------
   * Selection intent creation
   * ----------------------------------------------------- */

  const createSelectionIntent = useCallback(
    (
      entityId,

      modifiers = {},
    ) => {
      const data = useSketchStore.getState().data;

      const multipleSelection = data.selection.mode === "multiple";

      if (entityId === null) {
        return createSketchSelectionIntent({
          entityId: null,

          modifiers,

          multipleSelection,
        });
      }

      const entity = data.entitiesById[entityId];

      if (!entity || entity.sketchId !== data.activeSketchId) {
        return createInteractionFailure(
          SKETCH_INTERACTION_ERROR.INVALID_SELECTION,

          "Entity is not part of the active sketch.",

          "entityId",
        );
      }

      const result = createSketchSelectionIntent({
        entityId,

        modifiers,

        multipleSelection,

        visible: entity.visible,

        locked: entity.locked,

        archived: entity.status === "archived",
      });

      if (!result.ok) {
        return result;
      }

      return createInteractionSuccess(
        Object.freeze({
          ...result.value,

          entityExistenceVerified: true,

          revision: data.revision,
        }),
      );
    },

    [],
  );

  /* -------------------------------------------------------
   * Local cancellation and reset
   * ----------------------------------------------------- */

  const cancelInteraction = useCallback(() => {
    const current = stateRef.current;

    return publish(
      clearGesture(
        current,

        {
          status: current.enabled
            ? INTERACTION_STATE.IDLE
            : INTERACTION_STATE.DISABLED,

          hover: null,

          numericInput: null,

          lastIntent: SKETCH_INTERACTION_INTENT.CANCEL,
        },
      ),
    );
  }, [publish]);

  const resetInteraction = useCallback(
    () => publish(createInitialSketchInteractionState(enabledRef.current)),

    [publish],
  );

  /* -------------------------------------------------------
   * Restricted operations
   * ----------------------------------------------------- */

  const executeInteraction = useCallback(
    () => executionDisabledResult(),

    [],
  );

  /* -------------------------------------------------------
   * Memoized derived state
   * ----------------------------------------------------- */

  const information = useMemo(
    () => deriveSketchInteractionInformation(state),

    [state],
  );

  const context = useMemo(
    () =>
      createSketchInteractionContext({
        sketchId: activeSketchId,

        planeId: plane?.id ?? null,

        draftId: draft?.id ?? null,

        activeTool,

        revision,
      }),

    [activeSketchId, plane, draft?.id, activeTool, revision],
  );

  const resources = useMemo(
    () =>
      validateInteractionResourceBudget({
        draftPoints: draft?.points?.length ?? 0,

        selectedEntities: selection?.ids?.length ?? 0,
      }),

    [draft?.points?.length, selection?.ids?.length],
  );

  const gestureStale =
    state.gestureContext !== null &&
    (!context.ok ||
      !sameGestureContext(
        state.gestureContext,

        context.value,
      ));

  const hoverStale = state.hover !== null && state.hover.revision !== revision;

  const effectiveHover = hoverStale ? null : state.hover;

  /* -------------------------------------------------------
   * Stable handler collection
   * ----------------------------------------------------- */

  const handlers = useMemo(
    () =>
      Object.freeze({
        onPointerDown,

        onPointerMove,

        onPointerUp,

        onPointerCancel,

        onKeyDown,

        onKeyUp,
      }),

    [
      onPointerDown,

      onPointerMove,

      onPointerUp,

      onPointerCancel,

      onKeyDown,

      onKeyUp,
    ],
  );

  /* -------------------------------------------------------
   * Public interaction interface
   * ----------------------------------------------------- */

  return useMemo(
    () =>
      Object.freeze({
        state,

        information,

        context,

        resources,

        activeSketchId,

        activeTool,

        constructionPlane: plane,

        revision,

        enabled: enabled === true && state.enabled,

        gestureStale,

        hoverStale,

        hover: effectiveHover,

        handlers,

        getContext,

        normalizePointerInput,

        normalizeKeyboardInput,

        localToWorld,

        worldToLocal,

        projectToPlane,

        intersectRay,

        validateDraftPoint,

        validateNumericInput: validateSketchNumericInput,

        createSelectionIntent,

        createRequest,

        validateRequest,

        setHover,

        clearHover,

        setNumericInput,

        clearNumericInput,

        attachListeners,

        detachListeners,

        cancelInteraction,

        resetInteraction,

        getSketchRevision: sketchActions.getRevision,

        executeInteraction,

        commitDraft: executeInteraction,

        executeCommand: executeInteraction,

        automaticListenerRegistration: false,

        automaticStoreMutation: false,

        interactiveExecutionEnabled: false,

        geometryGenerationEnabled: false,

        executionEnabled: false,
      }),

    [
      state,

      information,

      context,

      resources,

      activeSketchId,

      activeTool,

      plane,

      revision,

      enabled,

      gestureStale,

      hoverStale,

      effectiveHover,

      handlers,

      getContext,

      localToWorld,

      worldToLocal,

      projectToPlane,

      intersectRay,

      validateDraftPoint,

      createSelectionIntent,

      createRequest,

      validateRequest,

      setHover,

      clearHover,

      setNumericInput,

      clearNumericInput,

      attachListeners,

      detachListeners,

      cancelInteraction,

      resetInteraction,

      sketchActions,

      executeInteraction,
    ],
  );
}

/* =========================================================
 * RESTRICTION DIAGNOSTICS
 * ======================================================= */

export function inspectSketchInteractionRestrictions() {
  const checks = SKETCH_INTERACTION_RESTRICTED_CAPABILITIES.map(
    (capability) => ({
      capability,

      configured: hasOwn(
        BASIC_TOOLS_FEATURES,

        capability,
      ),

      disabled: BASIC_TOOLS_FEATURES[capability] === false,
    }),
  );

  return freezeValue({
    valid:
      SKETCH_INTERACTION_EXECUTION_ENABLED === false &&
      checks.every((check) => check.configured && check.disabled),

    checks,

    automaticEventListeners: false,

    automaticGlobalListeners: false,

    workspaceMutationEnabled: false,

    geometryGenerationEnabled: false,

    executionEnabled: false,

    applicationWideRestrictionsVerified: false,
  });
}

/* =========================================================
 * DEPENDENCY COMPATIBILITY
 * ======================================================= */

export function inspectSketchInteractionDependencies() {
  const context = readLatestSketchInteractionContext();

  const checks = [
    {
      id: "react-hooks",

      passed:
        typeof useState === "function" &&
        typeof useEffect === "function" &&
        typeof useMemo === "function" &&
        typeof useCallback === "function" &&
        typeof useRef === "function",
    },

    {
      id: "zustand-store-api",

      passed:
        typeof useSketchStore.getState === "function" &&
        typeof useSketchStore.subscribe === "function",
    },

    {
      id: "sketch-context-contract",

      passed: context.ok,
    },

    {
      id: "revision-guard",

      passed: typeof validateSketchRevisionGuard === "function",
    },

    {
      id: "coordinate-handedness",

      passed: BASIC_TOOLS_COORDINATES.handedness === "right",
    },

    {
      id: "coordinate-up-axis",

      passed: BASIC_TOOLS_COORDINATES.upAxis === "Y",
    },

    {
      id: "length-unit",

      passed: BASIC_TOOLS_COORDINATES.lengthUnit === "mm",
    },

    {
      id: "angle-unit",

      passed: BASIC_TOOLS_COORDINATES.angleUnit === "rad",
    },

    {
      id: "pointer-thresholds",

      passed:
        SKETCH_INTERACTION_LIMITS.clickTolerancePx >= 0 &&
        SKETCH_INTERACTION_LIMITS.dragThresholdPx >
          SKETCH_INTERACTION_LIMITS.clickTolerancePx,
    },

    {
      id: "default-disabled",

      passed: createInitialSketchInteractionState().enabled === false,
    },

    {
      id: "state-identifiers",

      passed: Object.keys(SKETCH_INTERACTION_TRANSITIONS).every((state) =>
        Object.values(INTERACTION_STATE).includes(state),
      ),
    },
  ].map((check) => ({
    ...check,

    status: check.passed ? "passed" : "failed",
  }));

  return freezeValue({
    valid: checks.every((check) => check.passed),

    checks,

    modules: [
      {
        name: "sketchUtils.js",

        loaded: typeof sketchUtils === "object",

        exportCount: Object.keys(sketchUtils).length,

        semanticCompatibilityVerified: false,

        status: "unverified",
      },

      {
        name: "workspaceStore.js",

        loaded: typeof workspaceStoreModule === "object",

        exportCount: Object.keys(workspaceStoreModule).length,

        semanticCompatibilityVerified: false,

        status: "unverified",
      },
    ],

    reactRenderingVerified: false,

    viewportCoordinateMappingVerified: false,

    browserEventIntegrationVerified: false,

    workspaceIntegrationVerified: false,
  });
}

/* =========================================================
 * ISOLATED SELF-CHECK FIXTURES
 * ======================================================= */

function createDiagnosticPlane(type = "XZ") {
  const basis = BASIC_TOOLS_COORDINATES.planeDefinitions[type];

  return freezeValue({
    id: `diagnostic-${type.toLowerCase()}`,

    type,

    origin: [0, 0, 0],

    u: [...basis.uAxis],

    v: [...basis.vAxis],

    normal: [...basis.normal],

    lengthUnit: "mm",

    handedness: "right",

    upAxis: "Y",
  });
}

function createDiagnosticContext(revision = 1) {
  return {
    sketchId: "diagnostic-sketch",

    planeId: "diagnostic-xz",

    draftId: null,

    activeTool: TOOL_ID.SELECT,

    revision,
  };
}

function createDiagnosticPointer(
  type,

  x = 10,

  y = 20,
) {
  return normalizePointerInput({
    type,

    pointerId: 1,

    pointerType: "mouse",

    clientX: x,

    clientY: y,

    button: type === "pointermove" ? -1 : 0,

    buttons: type === "pointerup" || type === "pointercancel" ? 0 : 1,

    pressure: 0,

    isPrimary: true,

    timeStamp: 100,
  }).value;
}

function approximatelyEqual(
  first,

  second,

  tolerance = 1e-6,
) {
  return Math.abs(first - second) <= tolerance;
}

/* =========================================================
 * ISOLATED PURE-FUNCTION SELF-CHECKS
 * ======================================================= */

export function runSketchInteractionSelfChecks() {
  const checks = [];

  function check(id, callback) {
    try {
      const passed = callback() === true;

      checks.push({
        id,

        passed,

        status: passed ? "passed" : "failed",

        message: passed ? "Check passed." : "Unexpected result.",
      });
    } catch (error) {
      checks.push({
        id,

        passed: false,

        status: "failed",

        message: getErrorMessage(error),
      });
    }
  }

  /* -------------------------------------------------------
   * Execution policy
   * ----------------------------------------------------- */

  check("disabled-by-default", () => {
    const state = createInitialSketchInteractionState();

    return !state.enabled && state.status === INTERACTION_STATE.DISABLED;
  });

  check("execution-disabled", () => {
    return SKETCH_INTERACTION_EXECUTION_ENABLED === false;
  });

  check("disabled-pointer-rejected", () => {
    const result = reduceSketchPointerInteraction(
      createInitialSketchInteractionState(),

      createDiagnosticPointer("pointerdown"),

      createDiagnosticContext(),
    );

    return (
      !result.ok &&
      result.error.code === SKETCH_INTERACTION_ERROR.EVENT_HANDLING_DISABLED
    );
  });

  /* -------------------------------------------------------
   * State transitions
   * ----------------------------------------------------- */

  check("valid-state-transition", () => {
    return canTransitionInteractionState(
      INTERACTION_STATE.IDLE,

      INTERACTION_STATE.SELECTING,
    );
  });

  check("invalid-state-transition", () => {
    return !canTransitionInteractionState(
      INTERACTION_STATE.DISABLED,

      INTERACTION_STATE.DRAGGING,
    );
  });

  check("unknown-state-rejected", () => {
    return !isValidInteractionState("unknown-state");
  });

  /* -------------------------------------------------------
   * Pointer normalization
   * ----------------------------------------------------- */

  check("mouse-pointer-normalization", () => {
    const result = normalizePointerInput({
      type: "pointerdown",

      pointerType: "mouse",

      pointerId: 1,

      clientX: 50,

      clientY: 100,

      button: 0,

      buttons: 1,
    });

    return (
      result.ok &&
      result.value.pointerType === "mouse" &&
      result.value.client[0] === 50
    );
  });

  check("legacy-mouse-normalization", () => {
    const result = normalizePointerInput({
      type: "mousedown",

      clientX: 10,

      clientY: 20,

      button: 0,

      buttons: 1,
    });

    return result.ok && result.value.type === "pointerdown";
  });

  check("touch-normalization", () => {
    const result = normalizePointerInput({
      type: "touchstart",

      changedTouches: [
        {
          identifier: 7,

          clientX: 30,

          clientY: 40,
        },
      ],
    });

    return (
      result.ok &&
      result.value.pointerId === 7 &&
      result.value.pointerType === "touch"
    );
  });

  check("multi-touch-start-rejected", () => {
    return !normalizePointerInput({
      type: "touchstart",

      changedTouches: [
        {
          identifier: 1,

          clientX: 0,

          clientY: 0,
        },

        {
          identifier: 2,

          clientX: 10,

          clientY: 10,
        },
      ],
    }).ok;
  });

  check("touch-end-normalization", () => {
    const result = normalizePointerInput(
      {
        type: "touchend",

        changedTouches: [
          {
            identifier: 7,

            clientX: 30,

            clientY: 40,
          },
        ],
      },

      {
        expectedPointerId: 7,
      },
    );

    return (
      result.ok &&
      result.value.type === "pointerup" &&
      result.value.buttons === 0
    );
  });

  check("invalid-pointer-coordinate", () => {
    return !normalizePointerInput({
      type: "pointermove",

      clientX: Infinity,

      clientY: 0,
    }).ok;
  });

  check("pointer-mismatch-rejected", () => {
    return !normalizePointerInput(
      {
        type: "pointermove",

        pointerId: 2,

        clientX: 10,

        clientY: 20,
      },

      {
        expectedPointerId: 1,
      },
    ).ok;
  });

  check("viewport-center-normalization", () => {
    const result = normalizePointerInput(
      {
        type: "pointermove",

        clientX: 150,

        clientY: 100,
      },

      {
        bounds: {
          left: 100,

          top: 50,

          width: 100,

          height: 100,
        },
      },
    );

    return (
      result.ok &&
      result.value.normalizedDevice[0] === 0 &&
      result.value.normalizedDevice[1] === 0
    );
  });

  check("zero-size-viewport-rejected", () => {
    return !normalizePointerInput(
      {
        type: "pointermove",

        clientX: 10,

        clientY: 10,
      },

      {
        bounds: {
          left: 0,

          top: 0,

          width: 0,

          height: 100,
        },
      },
    ).ok;
  });

  /* -------------------------------------------------------
   * Keyboard normalization
   * ----------------------------------------------------- */

  check("escape-cancel-intent", () => {
    const result = normalizeKeyboardInput({
      type: "keydown",

      key: "Escape",
    });

    return (
      result.ok && result.value.intent === SKETCH_INTERACTION_INTENT.CANCEL
    );
  });

  check("enter-confirm-intent", () => {
    const result = normalizeKeyboardInput({
      type: "keydown",

      key: "Enter",
    });

    return (
      result.ok && result.value.intent === SKETCH_INTERACTION_INTENT.CONFIRM
    );
  });

  check("editable-target-ignored", () => {
    const result = normalizeKeyboardInput({
      type: "keydown",

      key: "Enter",

      target: {
        tagName: "INPUT",
      },
    });

    return result.ok && result.value.ignored;
  });

  check("browser-shortcut-preserved", () => {
    const result = normalizeKeyboardInput({
      type: "keydown",

      key: "z",

      ctrlKey: true,
    });

    return result.ok && result.value.ignored && !result.value.preventDefault;
  });

  check("repeated-key-ignored", () => {
    return normalizeKeyboardInput({
      type: "keydown",

      key: "Delete",

      repeat: true,
    }).value.ignored;
  });

  check("ime-composition-ignored", () => {
    return normalizeKeyboardInput({
      type: "keydown",

      key: "Enter",

      isComposing: true,
    }).value.ignored;
  });

  /* -------------------------------------------------------
   * Coordinate conversion
   * ----------------------------------------------------- */

  for (const type of ["XY", "XZ", "YZ"]) {
    check(
      `plane-round-trip-${type}`,

      () => {
        const plane = createDiagnosticPlane(type);

        const local = [12, 8];

        const world = sketchInteractionLocalToWorld(
          local,

          plane,
        );

        if (!world.ok) {
          return false;
        }

        const restored = sketchInteractionWorldToLocal(
          world.value.world,

          plane,
        );

        return (
          restored.ok &&
          approximatelyEqual(
            restored.value.local[0],

            local[0],
          ) &&
          approximatelyEqual(
            restored.value.local[1],

            local[1],
          )
        );
      },
    );
  }

  check("right-handed-xz-basis", () => {
    const result = sketchInteractionLocalToWorld(
      [5, 10],

      createDiagnosticPlane("XZ"),
    );

    return (
      result.ok &&
      result.value.world[0] === 5 &&
      result.value.world[1] === 0 &&
      result.value.world[2] === -10
    );
  });

  check("non-planar-point-rejected", () => {
    return !sketchInteractionWorldToLocal(
      [0, 10, 0],

      createDiagnosticPlane("XZ"),
    ).ok;
  });

  check("plane-projection", () => {
    const result = projectInteractionPointToPlane(
      [5, 10, -8],

      createDiagnosticPlane("XZ"),
    );

    return (
      result.ok &&
      result.value.projectedWorld[1] === 0 &&
      result.value.distanceFromPlane === 10
    );
  });

  check("ray-plane-intersection", () => {
    const result = intersectInteractionRayWithPlane(
      {
        origin: [5, 10, -8],

        direction: [0, -1, 0],
      },

      createDiagnosticPlane("XZ"),
    );

    return (
      result.ok && result.value.local[0] === 5 && result.value.local[1] === 8
    );
  });

  check("parallel-ray-rejected", () => {
    return !intersectInteractionRayWithPlane(
      {
        origin: [0, 10, 0],

        direction: [1, 0, 0],
      },

      createDiagnosticPlane("XZ"),
    ).ok;
  });

  check("behind-ray-rejected", () => {
    return !intersectInteractionRayWithPlane(
      {
        origin: [0, 10, 0],

        direction: [0, 1, 0],
      },

      createDiagnosticPlane("XZ"),
    ).ok;
  });

  /* -------------------------------------------------------
   * Click and drag
   * ----------------------------------------------------- */

  check("click-threshold", () => {
    return calculatePointerMovement(
      [0, 0],

      [1, 1],
    ).value.isClickCandidate;
  });

  check("drag-threshold", () => {
    return calculatePointerMovement(
      [0, 0],

      [20, 20],
    ).value.isDrag;
  });

  check("drag-return-not-click", () => {
    const result = calculatePointerMovement(
      [0, 0],

      [0, 0],

      50,
    );

    return result.ok && result.value.isDrag && !result.value.isClickCandidate;
  });

  check("double-click-candidate", () => {
    const first = createDiagnosticPointer("pointerup");

    const second = {
      ...first,

      timestamp: first.timestamp + 100,
    };

    return isDoubleClickCandidate(
      first,

      second,
    );
  });

  /* -------------------------------------------------------
   * Draft point validation
   * ----------------------------------------------------- */

  check("valid-line-draft-candidate", () => {
    return validateDraftPointCandidate(
      [10, 0],

      {
        id: "draft-001",

        type: "line",

        status: "active",

        points: [[0, 0]],
      },
    ).ok;
  });

  check("duplicate-draft-point-rejected", () => {
    const result = validateDraftPointCandidate(
      [0, 0],

      {
        id: "draft-001",

        type: "line",

        status: "active",

        points: [[0, 0]],
      },
    );

    return (
      !result.ok &&
      result.error.code === SKETCH_INTERACTION_ERROR.DUPLICATE_POINT
    );
  });

  check("line-draft-point-limit", () => {
    return !validateDraftPointCandidate(
      [20, 0],

      {
        id: "draft-001",

        type: "line",

        status: "active",

        points: [
          [0, 0],

          [10, 0],
        ],
      },
    ).ok;
  });

  /* -------------------------------------------------------
   * Numeric input
   * ----------------------------------------------------- */

  check("valid-length-input", () => {
    const result = validateSketchNumericInput(
      "12.5",

      {
        type: "length",
      },
    );

    return (
      result.ok && result.value.value === 12.5 && result.value.unit === "mm"
    );
  });

  check("degree-to-radian-input", () => {
    const result = validateSketchNumericInput(
      "90",

      {
        type: "angle",

        angleUnit: "deg",
      },
    );

    return (
      result.ok &&
      approximatelyEqual(
        result.value.value,

        Math.PI / 2,
      )
    );
  });

  check("negative-radius-rejected", () => {
    return !validateSketchNumericInput(
      "-5",

      {
        type: "radius",
      },
    ).ok;
  });

  check("numeric-expression-rejected", () => {
    return !validateSketchNumericInput("5+10").ok;
  });

  check("scientific-notation-rejected", () => {
    return !validateSketchNumericInput("1e5").ok;
  });

  check("fractional-count-rejected", () => {
    return !validateSketchNumericInput(
      "2.5",

      {
        type: "count",
      },
    ).ok;
  });

  /* -------------------------------------------------------
   * Selection and hover
   * ----------------------------------------------------- */

  check("single-selection-intent", () => {
    const result = createSketchSelectionIntent({
      entityId: "entity-001",
    });

    return result.ok && result.value.operation === "replace";
  });

  check("multiple-selection-intent", () => {
    const result = createSketchSelectionIntent({
      entityId: "entity-001",

      multipleSelection: true,

      modifiers: {
        shift: true,
      },
    });

    return result.ok && result.value.operation === "toggle";
  });

  check("hidden-entity-rejected", () => {
    return !createSketchSelectionIntent({
      entityId: "entity-001",

      visible: false,
    }).ok;
  });

  check("hover-descriptor-immutable", () => {
    const result = createSketchHoverDescriptor({
      entityId: "entity-001",

      localPoint: [10, 20],

      revision: 1,
    });

    return (
      result.ok &&
      Object.isFrozen(result.value) &&
      Object.isFrozen(result.value.localPoint)
    );
  });

  /* -------------------------------------------------------
   * Revision-protected requests
   * ----------------------------------------------------- */

  check("valid-interaction-request", () => {
    const result = createSketchInteractionRequest({
      id: "request-001",

      intent: "click",

      context: createDiagnosticContext(),

      payload: {
        point: [10, 20],
      },
    });

    return (
      result.ok &&
      result.value.expectedRevision === 1 &&
      result.value.executionEnabled === false
    );
  });

  check("stale-request-rejected", () => {
    const result = createSketchInteractionRequest({
      id: "request-001",

      intent: "click",

      context: createDiagnosticContext(1),
    });

    return (
      result.ok &&
      !validateInteractionRequestRevision(
        result.value,

        createDiagnosticContext(2),
      ).ok
    );
  });

  check("changed-tool-request-rejected", () => {
    const result = createSketchInteractionRequest({
      id: "request-001",

      intent: "click",

      context: createDiagnosticContext(),
    });

    return (
      result.ok &&
      !validateInteractionRequestRevision(
        result.value,

        {
          ...createDiagnosticContext(),

          activeTool: "line",
        },
      ).ok
    );
  });

  check("non-serializable-request-rejected", () => {
    return !createSketchInteractionRequest({
      id: "request-001",

      intent: "click",

      context: createDiagnosticContext(),

      payload: {
        callback: () => true,
      },
    }).ok;
  });

  /* -------------------------------------------------------
   * Pure interaction reducer
   * ----------------------------------------------------- */

  check("pointer-click-lifecycle", () => {
    const context = createDiagnosticContext();

    const down = reduceSketchPointerInteraction(
      createInitialSketchInteractionState(true),

      createDiagnosticPointer("pointerdown"),

      context,
    );

    if (!down.ok) {
      return false;
    }

    const up = reduceSketchPointerInteraction(
      down.value,

      createDiagnosticPointer("pointerup"),

      context,
    );

    return (
      up.ok &&
      up.value.lastIntent === "click" &&
      up.value.activePointerId === null
    );
  });

  check("pointer-drag-lifecycle", () => {
    const context = createDiagnosticContext();

    const down = reduceSketchPointerInteraction(
      createInitialSketchInteractionState(true),

      createDiagnosticPointer("pointerdown"),

      context,
    );

    if (!down.ok) {
      return false;
    }

    const move = reduceSketchPointerInteraction(
      down.value,

      createDiagnosticPointer(
        "pointermove",

        100,

        100,
      ),

      context,
    );

    if (!move.ok) {
      return false;
    }

    const up = reduceSketchPointerInteraction(
      move.value,

      createDiagnosticPointer(
        "pointerup",

        10,

        20,
      ),

      context,
    );

    return up.ok && up.value.lastIntent === "drag-end";
  });

  check("stale-gesture-cancelled", () => {
    const down = reduceSketchPointerInteraction(
      createInitialSketchInteractionState(true),

      createDiagnosticPointer("pointerdown"),

      createDiagnosticContext(1),
    );

    if (!down.ok) {
      return false;
    }

    const move = reduceSketchPointerInteraction(
      down.value,

      createDiagnosticPointer("pointermove"),

      createDiagnosticContext(2),
    );

    return (
      move.ok &&
      move.value.activePointerId === null &&
      move.value.lastIntent === "cancel"
    );
  });

  check("escape-clears-local-gesture", () => {
    const down = reduceSketchPointerInteraction(
      createInitialSketchInteractionState(true),

      createDiagnosticPointer("pointerdown"),

      createDiagnosticContext(),
    );

    if (!down.ok) {
      return false;
    }

    const keyboard = normalizeKeyboardInput({
      type: "keydown",

      key: "Escape",
    });

    const cancelled = reduceSketchKeyboardInteraction(
      down.value,

      keyboard.value,
    );

    return (
      cancelled.ok &&
      cancelled.value.activePointerId === null &&
      cancelled.value.status === "idle"
    );
  });

  /* -------------------------------------------------------
   * Resource validation
   * ----------------------------------------------------- */

  check("valid-resource-budget", () => {
    return validateInteractionResourceBudget({
      draftPoints: 2,

      selectedEntities: 5,
    }).ok;
  });

  check("exceeded-resource-budget", () => {
    return !validateInteractionResourceBudget({
      draftPoints: 100000,
    }).ok;
  });

  check("invalid-resource-count", () => {
    return !validateInteractionResourceBudget({
      draftPoints: -1,
    }).ok;
  });

  /* -------------------------------------------------------
   * Listener lifecycle using fake target
   * ----------------------------------------------------- */

  check("listener-registration-disabled", () => {
    return !attachSketchInteractionListeners(
      {},

      {},
    ).ok;
  });

  check("explicit-listener-cleanup", () => {
    const registered = new Map();

    const target = {
      addEventListener(type, listener) {
        registered.set(
          type,

          listener,
        );
      },

      removeEventListener(type, listener) {
        if (registered.get(type) === listener) {
          registered.delete(type);
        }
      },
    };

    const result = attachSketchInteractionListeners(
      target,

      {
        onPointerDown: () => {},

        onPointerUp: () => {},
      },

      {
        enabled: true,
      },
    );

    if (!result.ok || registered.size !== 2) {
      return false;
    }

    result.value.dispose();

    result.value.dispose();

    return registered.size === 0;
  });

  check("listener-registration-rollback", () => {
    const registered = new Map();

    const target = {
      addEventListener(type, listener) {
        if (type === "pointerup") {
          throw new Error("Simulated registration failure.");
        }

        registered.set(
          type,

          listener,
        );
      },

      removeEventListener(type) {
        registered.delete(type);
      },
    };

    const result = attachSketchInteractionListeners(
      target,

      {
        onPointerDown: () => {},

        onPointerUp: () => {},
      },

      {
        enabled: true,
      },
    );

    return !result.ok && registered.size === 0;
  });

  /* -------------------------------------------------------
   * Restricted capabilities
   * ----------------------------------------------------- */

  check("restricted-capabilities", () => {
    return inspectSketchInteractionRestrictions().valid;
  });

  const passed = checks.filter((item) => item.passed).length;

  const failed = checks.length - passed;

  return freezeValue({
    version: SKETCH_INTERACTION_VERSION,

    phase: SKETCH_INTERACTION_PHASE,

    passed: failed === 0,

    summary: {
      total: checks.length,

      passed,

      failed,

      percentage:
        checks.length > 0
          ? Number(((passed / checks.length) * 100).toFixed(2))
          : 0,
    },

    checks,

    pureFunctionChecks: true,

    fakeEventTargetChecks: true,

    realBrowserEventsVerified: false,

    reactHooksInvoked: false,

    globalStoreMutated: false,

    geometryGenerated: false,

    executionEnabled: false,
  });
}

/* =========================================================
 * COMPLETE INTERACTION DIAGNOSTICS
 * ======================================================= */

export function runSketchInteractionDiagnostics() {
  const dependencies = inspectSketchInteractionDependencies();

  const restrictions = inspectSketchInteractionRestrictions();

  const selfChecks = runSketchInteractionSelfChecks();

  const passed = dependencies.valid && restrictions.valid && selfChecks.passed;

  return freezeValue({
    version: SKETCH_INTERACTION_VERSION,

    phase: SKETCH_INTERACTION_PHASE,

    status: passed ? "isolated-checks-passed" : "failed",

    metadata: SKETCH_INTERACTION_METADATA,

    dependencies,

    restrictions,

    selfChecks,

    executionEnabled: false,

    runtimeAcceptanceVerified: false,

    browserInteractionVerified: false,

    mobileInteractionVerified: false,

    reactRenderingVerified: false,

    workspaceIntegrationVerified: false,

    viewportPickingVerified: false,

    phase4TechnicalAcceptance: "pending",

    phase51TechnicalAcceptance: "pending",

    phase52TechnicalAcceptance: "pending",

    deferredPhase3Steps: 5,
  });
}

export function printSketchInteractionDiagnostics() {
  const report = runSketchInteractionDiagnostics();

  console.table(report.dependencies.checks);

  console.table(report.restrictions.checks);

  console.table(report.selfChecks.checks);

  console.log(
    "Sketch interaction status:",

    report.status,
  );

  console.log(
    "Self-check summary:",

    report.selfChecks.summary,
  );

  return report;
}

/* =========================================================
 * DEFAULT EXPORT
 * ======================================================= */

export default useSketchInteraction;

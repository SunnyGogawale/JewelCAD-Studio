/**
 * JewelCAD Studio
 *
 * File:
 * web/src/features/cad/utils/workspaceDiagnostics.js
 *
 * Phase 4 — CAD Workspace Foundation
 * Step 4.3.3 — CAD Workspace Integration Diagnostics
 *
 * Responsibilities:
 * - Centralized workspace integration diagnostics.
 * - Configuration and constants validation.
 * - Zustand store contract validation.
 * - Serializable workspace state validation.
 * - Coordinate system and unit validation.
 * - Preview object and selection validation.
 * - Transform validation.
 * - Undo/redo foundation validation.
 * - Workspace component integration validation.
 * - Theme and workspace token validation.
 * - Routing and navigation validation.
 * - Restricted capability validation.
 * - Resource lifecycle diagnostics.
 * - Consolidated diagnostic reports.
 * - Development self-checks.
 *
 * Restrictions:
 * - No workspace state mutations.
 * - No Three.js resource creation.
 * - No geometry engine initialization.
 * - No geometry worker execution.
 * - No project persistence.
 * - No manufacturing validation.
 * - No geometry export.
 * - No backend integration.
 *
 * All five unresolved Phase 3 steps remain deferred.
 */

/* =========================================================
 * 1. Diagnostic version
 * ======================================================= */

export const WORKSPACE_DIAGNOSTICS_VERSION = "1.0.0";

/* =========================================================
 * 2. Diagnostic constants
 * ======================================================= */

export const DIAGNOSTIC_STATUS = Object.freeze({
  PASSED: "passed",
  FAILED: "failed",
  WARNING: "warning",
  SKIPPED: "skipped",
  UNVERIFIED: "unverified",
});

export const DIAGNOSTIC_SEVERITY = Object.freeze({
  INFO: "info",
  LOW: "low",
  MEDIUM: "medium",
  HIGH: "high",
  CRITICAL: "critical",
});

export const DIAGNOSTIC_CATEGORY = Object.freeze({
  CONFIGURATION: "configuration",
  CONSTANTS: "constants",
  UTILITIES: "utilities",
  STORE: "store",
  STATE: "state",
  COORDINATES: "coordinates",
  OBJECTS: "objects",
  SELECTION: "selection",
  TRANSFORMS: "transforms",
  HISTORY: "history",
  CAMERA: "camera",
  VIEWPORT: "viewport",
  THEME: "theme",
  COMPONENTS: "components",
  HOOKS: "hooks",
  SHORTCUTS: "shortcuts",
  ROUTING: "routing",
  NAVIGATION: "navigation",
  CAPABILITIES: "capabilities",
  RESOURCES: "resources",
  LIFECYCLE: "lifecycle",
  INTEGRATION: "integration",
});

/* =========================================================
 * 3. Diagnostic defaults
 * ======================================================= */

export const WORKSPACE_DIAGNOSTIC_DEFAULTS = Object.freeze({
  maximumDepth: 30,

  maximumNodes: 100000,

  maximumIssues: 250,

  maximumHistoryEntries: 100,

  expectedUpAxis: "Y",

  expectedHandedness: "right",

  expectedLengthUnit: "mm",

  expectedAngleUnit: "rad",

  workspaceRoute: "/workspace",

  workspaceFeature: "cadWorkspace",

  includeSuccessfulChecks: true,

  includeUnverifiedChecks: true,

  includeTimestamps: true,
});

const EMPTY_ARRAY = Object.freeze([]);

const EMPTY_OBJECT = Object.freeze({});

const STATUS_VALUES = new Set(Object.values(DIAGNOSTIC_STATUS));

const SEVERITY_VALUES = new Set(Object.values(DIAGNOSTIC_SEVERITY));

/* =========================================================
 * 4. Expected workspace component contracts
 * ======================================================= */

export const WORKSPACE_COMPONENT_CONTRACTS = Object.freeze([
  "WorkspaceProvider",

  "WorkspaceErrorBoundary",

  "WorkspaceLayout",

  "WorkspaceHeader",

  "WorkspaceToolbar",

  "WorkspaceViewport",

  "WorkspaceScene",

  "WorkspaceCamera",

  "WorkspaceGrid",

  "WorkspaceAxes",

  "WorkspaceObjectExplorer",

  "WorkspaceProperties",

  "WorkspaceLayers",

  "WorkspaceStatusBar",

  "WorkspacePage",
]);

export const WORKSPACE_HOOK_CONTRACTS = Object.freeze([
  "useWorkspace",

  "useWorkspaceShortcuts",
]);

/* =========================================================
 * 5. Restricted capability contracts
 * ======================================================= */

export const RESTRICTED_WORKSPACE_CAPABILITIES = Object.freeze([
  "exactCadModeling",

  "geometryWorkerExecution",

  "geometryExport",

  "manufacturingValidation",

  "projectPersistence",

  "projectIntegration",

  "backendIntegration",
]);

/* =========================================================
 * 6. General utility functions
 * ======================================================= */

function isObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function isPlainObject(value) {
  if (!isObject(value)) {
    return false;
  }

  const prototype = Object.getPrototypeOf(value);

  return prototype === Object.prototype || prototype === null;
}

function hasOwn(object, key) {
  return (
    object !== null &&
    object !== undefined &&
    Object.prototype.hasOwnProperty.call(object, key)
  );
}

function normalizeText(value, fallback = "") {
  if (typeof value !== "string") {
    return fallback;
  }

  return value.trim() || fallback;
}

function normalizeIdentifier(value) {
  if (typeof value !== "string") {
    return null;
  }

  const normalized = value.trim();

  return normalized || null;
}

function toArray(value) {
  return Array.isArray(value) ? value : EMPTY_ARRAY;
}

function isFiniteNumber(value) {
  return typeof value === "number" && Number.isFinite(value);
}

function normalizeInteger(value, fallback, minimum, maximum) {
  if (!Number.isSafeInteger(value)) {
    return fallback;
  }

  return Math.min(maximum, Math.max(minimum, value));
}

function normalizeError(error) {
  if (error instanceof Error) {
    return error.message;
  }

  return String(error);
}

function getTimestamp() {
  return new Date().toISOString();
}

function isThenable(value) {
  return (
    value !== null && value !== undefined && typeof value.then === "function"
  );
}

function normalizeStatus(value) {
  return STATUS_VALUES.has(value) ? value : DIAGNOSTIC_STATUS.UNVERIFIED;
}

function normalizeSeverity(value) {
  return SEVERITY_VALUES.has(value) ? value : DIAGNOSTIC_SEVERITY.INFO;
}

/* =========================================================
 * 7. Safe property resolution
 * ======================================================= */

function readPath(source, path) {
  if (!source || typeof path !== "string") {
    return undefined;
  }

  const segments = path.split(".");

  let current = source;

  for (const segment of segments) {
    if (
      current === null ||
      current === undefined ||
      !hasOwn(current, segment)
    ) {
      return undefined;
    }

    current = current[segment];
  }

  return current;
}

function readFirstDefined(source, paths = EMPTY_ARRAY) {
  for (const path of paths) {
    const value = readPath(source, path);

    if (value !== undefined) {
      return value;
    }
  }

  return undefined;
}

/* =========================================================
 * 8. Diagnostic option normalization
 * ======================================================= */

export function normalizeWorkspaceDiagnosticOptions(options = EMPTY_OBJECT) {
  const source = isObject(options) ? options : EMPTY_OBJECT;

  return Object.freeze({
    maximumDepth: normalizeInteger(
      source.maximumDepth,
      WORKSPACE_DIAGNOSTIC_DEFAULTS.maximumDepth,
      1,
      100,
    ),

    maximumNodes: normalizeInteger(
      source.maximumNodes,
      WORKSPACE_DIAGNOSTIC_DEFAULTS.maximumNodes,
      100,
      1000000,
    ),

    maximumIssues: normalizeInteger(
      source.maximumIssues,
      WORKSPACE_DIAGNOSTIC_DEFAULTS.maximumIssues,
      1,
      10000,
    ),

    maximumHistoryEntries: normalizeInteger(
      source.maximumHistoryEntries,
      WORKSPACE_DIAGNOSTIC_DEFAULTS.maximumHistoryEntries,
      1,
      10000,
    ),

    expectedUpAxis: WORKSPACE_DIAGNOSTIC_DEFAULTS.expectedUpAxis,

    expectedHandedness: WORKSPACE_DIAGNOSTIC_DEFAULTS.expectedHandedness,

    expectedLengthUnit: WORKSPACE_DIAGNOSTIC_DEFAULTS.expectedLengthUnit,

    expectedAngleUnit: WORKSPACE_DIAGNOSTIC_DEFAULTS.expectedAngleUnit,

    workspaceRoute: WORKSPACE_DIAGNOSTIC_DEFAULTS.workspaceRoute,

    workspaceFeature: WORKSPACE_DIAGNOSTIC_DEFAULTS.workspaceFeature,

    includeSuccessfulChecks: source.includeSuccessfulChecks !== false,

    includeUnverifiedChecks: source.includeUnverifiedChecks !== false,

    includeTimestamps: source.includeTimestamps !== false,
  });
}

/* =========================================================
 * 9. Serializable diagnostic details
 * ======================================================= */

function sanitizeDiagnosticDetails(
  value,
  depth = 0,
  ancestors = new WeakSet(),
) {
  if (depth > 8) {
    return "[Maximum detail depth]";
  }

  if (value === null) {
    return null;
  }

  if (typeof value === "string") {
    return value.slice(0, 1000);
  }

  if (typeof value === "boolean") {
    return value;
  }

  if (typeof value === "number") {
    return Number.isFinite(value) ? value : String(value);
  }

  if (typeof value === "undefined") {
    return null;
  }

  if (
    typeof value === "function" ||
    typeof value === "symbol" ||
    typeof value === "bigint"
  ) {
    return `[${typeof value}]`;
  }

  if (typeof value !== "object") {
    return String(value);
  }

  if (ancestors.has(value)) {
    return "[Circular reference]";
  }

  if (!Array.isArray(value) && !isPlainObject(value)) {
    return "[Non-plain object]";
  }

  ancestors.add(value);

  try {
    if (Array.isArray(value)) {
      return Object.freeze(
        value
          .slice(0, 100)
          .map((entry) =>
            sanitizeDiagnosticDetails(entry, depth + 1, ancestors),
          ),
      );
    }

    const entries = Object.keys(value)
      .slice(0, 100)
      .map((key) => {
        const descriptor = Object.getOwnPropertyDescriptor(value, key);

        return [
          key,

          descriptor && hasOwn(descriptor, "value")
            ? sanitizeDiagnosticDetails(descriptor.value, depth + 1, ancestors)
            : "[Accessor property]",
        ];
      });

    return Object.freeze(Object.fromEntries(entries));
  } finally {
    ancestors.delete(value);
  }
}

/* =========================================================
 * 10. Diagnostic result factory
 * ======================================================= */

export function createDiagnosticResult({
  id,

  category = DIAGNOSTIC_CATEGORY.INTEGRATION,

  name,

  status = DIAGNOSTIC_STATUS.UNVERIFIED,

  severity = DIAGNOSTIC_SEVERITY.INFO,

  message = "",

  details = null,
} = EMPTY_OBJECT) {
  const normalizedStatus = normalizeStatus(status);

  return Object.freeze({
    id: normalizeText(id, "unknown-diagnostic"),

    category: normalizeText(category, DIAGNOSTIC_CATEGORY.INTEGRATION),

    name: normalizeText(name, "Unnamed diagnostic"),

    status: normalizedStatus,

    severity: normalizeSeverity(severity),

    passed: normalizedStatus === DIAGNOSTIC_STATUS.PASSED,

    message: normalizeText(message),

    details: sanitizeDiagnosticDetails(details),
  });
}

/* =========================================================
 * 11. Diagnostic result helpers
 * ======================================================= */

function passedResult(id, category, name, message, details = null) {
  return createDiagnosticResult({
    id,
    category,
    name,

    status: DIAGNOSTIC_STATUS.PASSED,

    severity: DIAGNOSTIC_SEVERITY.INFO,

    message,
    details,
  });
}

function failedResult(
  id,
  category,
  name,
  message,
  details = null,
  severity = DIAGNOSTIC_SEVERITY.HIGH,
) {
  return createDiagnosticResult({
    id,
    category,
    name,

    status: DIAGNOSTIC_STATUS.FAILED,

    severity,

    message,
    details,
  });
}

function warningResult(id, category, name, message, details = null) {
  return createDiagnosticResult({
    id,
    category,
    name,

    status: DIAGNOSTIC_STATUS.WARNING,

    severity: DIAGNOSTIC_SEVERITY.MEDIUM,

    message,
    details,
  });
}

function unverifiedResult(id, category, name, message, details = null) {
  return createDiagnosticResult({
    id,
    category,
    name,

    status: DIAGNOSTIC_STATUS.UNVERIFIED,

    severity: DIAGNOSTIC_SEVERITY.INFO,

    message,
    details,
  });
}

/* =========================================================
 * 12. Safe diagnostic execution
 * ======================================================= */

export function executeWorkspaceDiagnostic(definition, callback) {
  const source = isObject(definition) ? definition : EMPTY_OBJECT;

  const id = normalizeText(source.id, "unknown-check");

  const category = normalizeText(
    source.category,
    DIAGNOSTIC_CATEGORY.INTEGRATION,
  );

  const name = normalizeText(source.name, id);

  if (typeof callback !== "function") {
    return unverifiedResult(
      id,
      category,
      name,
      "Diagnostic callback was not supplied.",
    );
  }

  try {
    const result = callback();

    if (isThenable(result)) {
      Promise.resolve(result).catch(() => {});

      return unverifiedResult(
        id,
        category,
        name,
        "Asynchronous diagnostics require the asynchronous runner.",
      );
    }

    if (result === true) {
      return passedResult(id, category, name, "Diagnostic passed.");
    }

    if (result === false) {
      return failedResult(id, category, name, "Diagnostic failed.");
    }

    if (isObject(result) && STATUS_VALUES.has(result.status)) {
      return createDiagnosticResult({
        ...result,

        id,

        category,

        name,
      });
    }

    return unverifiedResult(
      id,
      category,
      name,
      "Diagnostic returned an unsupported result.",
    );
  } catch (error) {
    return failedResult(id, category, name, normalizeError(error));
  }
}

/* =========================================================
 * 13. Asynchronous diagnostic execution
 * ======================================================= */

export async function executeAsyncWorkspaceDiagnostic(definition, callback) {
  if (typeof callback !== "function") {
    return executeWorkspaceDiagnostic(definition, null);
  }

  try {
    const result = await callback();

    return executeWorkspaceDiagnostic(definition, () => result);
  } catch (error) {
    return executeWorkspaceDiagnostic(definition, () => {
      throw error;
    });
  }
}

/* =========================================================
 * 14. Three.js runtime resource detection
 * ======================================================= */

export function isUnsupportedWorkspaceResource(value) {
  if (value === null || typeof value !== "object") {
    return false;
  }

  return (
    value.isObject3D === true ||
    value.isBufferGeometry === true ||
    value.isGeometry === true ||
    value.isMaterial === true ||
    value.isTexture === true ||
    value.isCamera === true ||
    value.isWebGLRenderer === true ||
    value.isWebGLRenderTarget === true ||
    value.isVector2 === true ||
    value.isVector3 === true ||
    value.isVector4 === true ||
    value.isQuaternion === true ||
    value.isEuler === true ||
    value.isMatrix3 === true ||
    value.isMatrix4 === true ||
    value.isColor === true
  );
}

/* =========================================================
 * 15. Serializable state validation
 * ======================================================= */

export function validateSerializableWorkspaceState(
  state,
  options = EMPTY_OBJECT,
) {
  const settings = normalizeWorkspaceDiagnosticOptions(options);

  const issues = [];

  const ancestors = new WeakSet();

  let visitedNodes = 0;

  let truncated = false;

  function addIssue(path, reason) {
    if (issues.length >= settings.maximumIssues) {
      truncated = true;

      return;
    }

    issues.push(
      Object.freeze({
        path,
        reason,
      }),
    );
  }

  function visit(value, path, depth) {
    if (visitedNodes >= settings.maximumNodes) {
      truncated = true;

      return;
    }

    if (issues.length >= settings.maximumIssues) {
      truncated = true;

      return;
    }

    visitedNodes += 1;

    if (depth > settings.maximumDepth) {
      addIssue(path, "Maximum validation depth exceeded.");

      return;
    }

    if (value === null) {
      return;
    }

    const type = typeof value;

    if (type === "string" || type === "boolean") {
      return;
    }

    if (type === "number") {
      if (!Number.isFinite(value)) {
        addIssue(path, "Non-finite numeric value.");
      }

      return;
    }

    if (
      type === "undefined" ||
      type === "function" ||
      type === "symbol" ||
      type === "bigint"
    ) {
      addIssue(path, `Unsupported value type: ${type}.`);

      return;
    }

    if (type !== "object") {
      addIssue(path, "Unsupported state value.");

      return;
    }

    if (ancestors.has(value)) {
      addIssue(path, "Circular reference detected.");

      return;
    }

    if (!Array.isArray(value) && !isPlainObject(value)) {
      addIssue(
        path,
        isUnsupportedWorkspaceResource(value)
          ? "Three.js runtime resource found in state."
          : "Non-plain object found in state.",
      );

      return;
    }

    if (isUnsupportedWorkspaceResource(value)) {
      addIssue(path, "Three.js runtime resource found in state.");

      return;
    }

    ancestors.add(value);

    try {
      if (Object.getOwnPropertySymbols(value).length > 0) {
        addIssue(path, "Symbol-keyed properties are unsupported.");
      }

      if (Array.isArray(value)) {
        for (let index = 0; index < value.length; index += 1) {
          if (
            visitedNodes >= settings.maximumNodes ||
            issues.length >= settings.maximumIssues
          ) {
            truncated = true;

            break;
          }

          const descriptor = Object.getOwnPropertyDescriptor(
            value,
            String(index),
          );

          if (!descriptor) {
            addIssue(`${path}[${index}]`, "Sparse array entry.");

            continue;
          }

          if (!hasOwn(descriptor, "value")) {
            addIssue(
              `${path}[${index}]`,
              "Accessor properties are unsupported.",
            );

            continue;
          }

          visit(descriptor.value, `${path}[${index}]`, depth + 1);
        }

        const extraKeys = Object.keys(value).filter(
          (key) => !/^(0|[1-9]\d*)$/u.test(key) || Number(key) >= value.length,
        );

        if (extraKeys.length > 0) {
          addIssue(path, "Array contains non-index properties.");
        }

        return;
      }

      for (const key of Object.keys(value)) {
        if (
          visitedNodes >= settings.maximumNodes ||
          issues.length >= settings.maximumIssues
        ) {
          truncated = true;

          break;
        }

        const descriptor = Object.getOwnPropertyDescriptor(value, key);

        if (!descriptor || !hasOwn(descriptor, "value")) {
          addIssue(`${path}.${key}`, "Accessor properties are unsupported.");

          continue;
        }

        visit(descriptor.value, `${path}.${key}`, depth + 1);
      }
    } finally {
      ancestors.delete(value);
    }
  }

  try {
    visit(state, "state", 0);
  } catch (error) {
    addIssue("state", normalizeError(error));
  }

  return Object.freeze({
    valid: issues.length === 0 && !truncated,

    complete: !truncated,

    visitedNodes,

    issueCount: issues.length,

    truncated,

    issues: Object.freeze(issues),
  });
}

/* =========================================================
 * 16. Zustand state snapshot extraction
 *
 * Zustand actions may exist as top-level functions.
 * They are excluded from the serializable data snapshot.
 * Nested functions are not excluded.
 * ======================================================= */

export function createWorkspaceStateSnapshot(storeOrState) {
  const source =
    typeof storeOrState?.getState === "function"
      ? storeOrState.getState()
      : storeOrState;

  if (!isPlainObject(source)) {
    return null;
  }

  const entries = [];

  for (const key of Object.keys(source)) {
    const descriptor = Object.getOwnPropertyDescriptor(source, key);

    if (!descriptor || !hasOwn(descriptor, "value")) {
      throw new Error(`Unsupported state accessor: ${key}`);
    }

    if (typeof descriptor.value !== "function") {
      entries.push([key, descriptor.value]);
    }
  }

  const snapshot = Object.fromEntries(entries);

  for (const symbol of Object.getOwnPropertySymbols(source)) {
    const descriptor = Object.getOwnPropertyDescriptor(source, symbol);

    if (descriptor) {
      Object.defineProperty(snapshot, symbol, descriptor);
    }
  }

  return Object.freeze(snapshot);
}

/* =========================================================
 * 17. Workspace configuration diagnostics
 * ======================================================= */

export function diagnoseWorkspaceConfiguration(configuration) {
  const category = DIAGNOSTIC_CATEGORY.CONFIGURATION;

  if (configuration === undefined) {
    return Object.freeze([
      unverifiedResult(
        "configuration.available",
        category,
        "Workspace configuration",
        "Workspace configuration was not supplied.",
      ),
    ]);
  }

  return Object.freeze([
    executeWorkspaceDiagnostic(
      {
        id: "configuration.available",
        category,
        name: "Workspace configuration",
      },

      () => isPlainObject(configuration),
    ),

    executeWorkspaceDiagnostic(
      {
        id: "configuration.serializable",
        category,
        name: "Configuration serializability",
      },

      () => {
        const result = validateSerializableWorkspaceState(configuration);

        return createDiagnosticResult({
          status: result.valid
            ? DIAGNOSTIC_STATUS.PASSED
            : DIAGNOSTIC_STATUS.FAILED,

          message: result.valid
            ? "Configuration contains serializable data."
            : "Configuration contains unsupported data.",

          details: result,
        });
      },
    ),
  ]);
}

/* =========================================================
 * 18. Workspace constants diagnostics
 * ======================================================= */

export function diagnoseWorkspaceConstants(constants) {
  const category = DIAGNOSTIC_CATEGORY.CONSTANTS;

  if (constants === undefined) {
    return Object.freeze([
      unverifiedResult(
        "constants.available",
        category,
        "Workspace constants",
        "Workspace constants were not supplied.",
      ),
    ]);
  }

  return Object.freeze([
    executeWorkspaceDiagnostic(
      {
        id: "constants.available",
        category,
        name: "Workspace constants",
      },

      () => isObject(constants) && Object.keys(constants).length > 0,
    ),
  ]);
}

/* =========================================================
 * 19. Coordinate system diagnostics
 * ======================================================= */

function normalizeUpAxis(value) {
  return normalizeText(value).toUpperCase().replace(/^\+/u, "");
}

function normalizeHandedness(value) {
  const normalized = normalizeText(value)
    .toLowerCase()
    .replace(/[\s_-]+/gu, "");

  if (normalized === "right" || normalized === "righthanded") {
    return "right";
  }

  if (normalized === "left" || normalized === "lefthanded") {
    return "left";
  }

  return normalized;
}

function normalizeLengthUnit(value) {
  const normalized = normalizeText(value).toLowerCase();

  if (
    ["mm", "millimeter", "millimeters", "millimetre", "millimetres"].includes(
      normalized,
    )
  ) {
    return "mm";
  }

  return normalized;
}

function normalizeAngleUnit(value) {
  const normalized = normalizeText(value).toLowerCase();

  if (["rad", "radian", "radians"].includes(normalized)) {
    return "rad";
  }

  return normalized;
}

export function diagnoseWorkspaceCoordinates(
  configuration,
  options = EMPTY_OBJECT,
) {
  const category = DIAGNOSTIC_CATEGORY.COORDINATES;

  const settings = normalizeWorkspaceDiagnosticOptions(options);

  const definitions = [
    {
      id: "coordinates.up-axis",

      name: "Y-up coordinate system",

      value: readFirstDefined(configuration, [
        "upAxis",
        "coordinateSystem.upAxis",
        "coordinates.upAxis",
      ]),

      expected: settings.expectedUpAxis,

      normalize: normalizeUpAxis,
    },

    {
      id: "coordinates.handedness",

      name: "Right-handed coordinates",

      value: readFirstDefined(configuration, [
        "handedness",
        "coordinateSystem.handedness",
        "coordinates.handedness",
      ]),

      expected: settings.expectedHandedness,

      normalize: normalizeHandedness,
    },

    {
      id: "coordinates.length-unit",

      name: "Millimeter length units",

      value: readFirstDefined(configuration, [
        "lengthUnit",
        "units.length",
        "units.lengthUnit",
        "coordinateSystem.lengthUnit",
      ]),

      expected: settings.expectedLengthUnit,

      normalize: normalizeLengthUnit,
    },

    {
      id: "coordinates.angle-unit",

      name: "Radian angle units",

      value: readFirstDefined(configuration, [
        "angleUnit",
        "units.angle",
        "units.angleUnit",
        "coordinateSystem.angleUnit",
      ]),

      expected: settings.expectedAngleUnit,

      normalize: normalizeAngleUnit,
    },
  ];

  return Object.freeze(
    definitions.map((definition) => {
      if (definition.value === undefined) {
        return unverifiedResult(
          definition.id,
          category,
          definition.name,
          "Coordinate contract was not supplied.",
        );
      }

      const actual = definition.normalize(definition.value);

      if (actual === definition.expected) {
        return passedResult(
          definition.id,
          category,
          definition.name,
          "Coordinate contract is valid.",

          {
            expected: definition.expected,

            actual,
          },
        );
      }

      return failedResult(
        definition.id,
        category,
        definition.name,
        "Coordinate contract does not match the expected workspace convention.",

        {
          expected: definition.expected,

          actual,
        },
      );
    }),
  );
}

/* =========================================================
 * 20. Zustand store contract diagnostics
 * ======================================================= */

export function diagnoseWorkspaceStore(store, options = EMPTY_OBJECT) {
  const category = DIAGNOSTIC_CATEGORY.STORE;

  if (!store) {
    return Object.freeze([
      unverifiedResult(
        "store.available",
        category,
        "Workspace store",
        "Zustand store was not supplied.",
      ),
    ]);
  }

  const checks = [];

  for (const method of ["getState", "setState", "subscribe"]) {
    checks.push(
      executeWorkspaceDiagnostic(
        {
          id: `store.${method}`,

          category,

          name: `Zustand ${method} contract`,
        },

        () => typeof store[method] === "function",
      ),
    );
  }

  checks.push(
    executeWorkspaceDiagnostic(
      {
        id: "store.snapshot",

        category,

        name: "Workspace data snapshot",
      },

      () => {
        const snapshot = createWorkspaceStateSnapshot(store);

        if (!snapshot) {
          return false;
        }

        const validation = validateSerializableWorkspaceState(
          snapshot,
          options,
        );

        return createDiagnosticResult({
          status: validation.valid
            ? DIAGNOSTIC_STATUS.PASSED
            : DIAGNOSTIC_STATUS.FAILED,

          severity: validation.valid
            ? DIAGNOSTIC_SEVERITY.INFO
            : DIAGNOSTIC_SEVERITY.HIGH,

          message: validation.valid
            ? "Workspace data is serializable."
            : "Workspace data contains unsupported values.",

          details: validation,
        });
      },
    ),
  );

  return Object.freeze(checks);
}

/* =========================================================
 * 21. Vector validation
 * ======================================================= */

export function validateWorkspaceVector(vector, options = EMPTY_OBJECT) {
  let values = null;

  if (Array.isArray(vector)) {
    if (vector.length === 3) {
      values = [...vector];
    }
  } else if (isPlainObject(vector)) {
    values = [vector.x, vector.y, vector.z];
  }

  if (!values || !values.every(isFiniteNumber)) {
    return Object.freeze({
      valid: false,

      reason: "Expected three finite numeric components.",
    });
  }

  if (options.positiveOnly === true && values.some((value) => value <= 0)) {
    return Object.freeze({
      valid: false,

      reason: "Vector components must be positive.",
    });
  }

  return Object.freeze({
    valid: true,

    values: Object.freeze(values),

    reason: "",
  });
}

/* =========================================================
 * 22. Transform validation
 * ======================================================= */

export function validateWorkspaceTransform(transform) {
  if (!isPlainObject(transform)) {
    return Object.freeze({
      valid: false,

      issues: Object.freeze(["Transform must be a plain object."]),
    });
  }

  const issues = [];

  const position = validateWorkspaceVector(transform.position);

  const rotation = validateWorkspaceVector(transform.rotation);

  const scale = validateWorkspaceVector(transform.scale, {
    positiveOnly: true,
  });

  if (!position.valid) {
    issues.push(`Position: ${position.reason}`);
  }

  if (!rotation.valid) {
    issues.push(`Rotation: ${rotation.reason}`);
  }

  if (!scale.valid) {
    issues.push(`Scale: ${scale.reason}`);
  }

  return Object.freeze({
    valid: issues.length === 0,

    issues: Object.freeze(issues),
  });
}

/* =========================================================
 * 23. Preview object registry normalization
 * ======================================================= */

export function normalizeWorkspaceObjectRegistry(registry) {
  if (Array.isArray(registry)) {
    return Object.freeze(
      registry.map((object) =>
        Object.freeze({
          registryId: null,
          object,
        }),
      ),
    );
  }

  if (isPlainObject(registry)) {
    return Object.freeze(
      Object.entries(registry).map(([registryId, object]) =>
        Object.freeze({
          registryId,
          object,
        }),
      ),
    );
  }

  return null;
}

/* =========================================================
 * 24. Preview object diagnostics
 * ======================================================= */

export function diagnoseWorkspaceObjects(registry) {
  const category = DIAGNOSTIC_CATEGORY.OBJECTS;

  if (registry === undefined) {
    return Object.freeze([
      unverifiedResult(
        "objects.registry",
        category,
        "Preview object registry",
        "Preview object registry was not supplied.",
      ),
    ]);
  }

  const entries = normalizeWorkspaceObjectRegistry(registry);

  if (!entries) {
    return Object.freeze([
      failedResult(
        "objects.registry",
        category,
        "Preview object registry",
        "Registry must be an array or plain object.",
      ),
    ]);
  }

  const ids = new Set();

  const issues = [];

  const transformIssues = [];

  let transformCount = 0;

  for (const entry of entries) {
    const object = entry.object;

    if (!isPlainObject(object)) {
      issues.push("Invalid preview object record.");

      continue;
    }

    const id = normalizeIdentifier(object.id);

    if (!id || id !== object.id) {
      issues.push("Missing or invalid preview object ID.");

      continue;
    }

    if (ids.has(id)) {
      issues.push(`Duplicate object ID: ${id}`);
    }

    ids.add(id);

    if (entry.registryId !== null && entry.registryId !== id) {
      issues.push(`Registry key does not match object ID: ${id}`);
    }

    if (hasOwn(object, "visible") && typeof object.visible !== "boolean") {
      issues.push(`Invalid visibility value: ${id}`);
    }

    if (hasOwn(object, "locked") && typeof object.locked !== "boolean") {
      issues.push(`Invalid locking value: ${id}`);
    }

    const transform =
      object.transform ??
      (hasOwn(object, "position") ||
      hasOwn(object, "rotation") ||
      hasOwn(object, "scale")
        ? object
        : undefined);

    if (transform !== undefined) {
      transformCount += 1;

      const result = validateWorkspaceTransform(transform);

      if (!result.valid) {
        transformIssues.push({
          id,

          issues: result.issues,
        });
      }
    }
  }

  const checks = [
    issues.length === 0
      ? passedResult(
          "objects.registry",
          category,
          "Preview object registry",
          "Preview object identifiers are valid.",

          {
            objectCount: entries.length,
          },
        )
      : failedResult(
          "objects.registry",
          category,
          "Preview object registry",
          "Invalid preview object records detected.",

          {
            issues,
          },
        ),
  ];

  if (entries.length === 0 || transformCount !== entries.length) {
    checks.push(
      unverifiedResult(
        "objects.transform-coverage",
        DIAGNOSTIC_CATEGORY.TRANSFORMS,
        "Preview transform coverage",
        "Not all preview object transforms could be inspected.",

        {
          objectCount: entries.length,

          transformCount,
        },
      ),
    );
  }

  if (transformCount > 0) {
    checks.push(
      transformIssues.length === 0
        ? passedResult(
            "objects.transforms",
            DIAGNOSTIC_CATEGORY.TRANSFORMS,
            "Preview object transforms",
            "Inspected transforms are valid.",

            {
              transformCount,
            },
          )
        : failedResult(
            "objects.transforms",
            DIAGNOSTIC_CATEGORY.TRANSFORMS,
            "Preview object transforms",
            "Invalid preview object transforms detected.",

            {
              transformIssues,
            },
          ),
    );
  }

  return Object.freeze(checks);
}

/* =========================================================
 * 25. Workspace selection diagnostics
 * ======================================================= */

export function diagnoseWorkspaceSelection({
  registry,

  selectedIds,

  activeId,
} = EMPTY_OBJECT) {
  const category = DIAGNOSTIC_CATEGORY.SELECTION;

  if (registry === undefined || selectedIds === undefined) {
    return Object.freeze([
      unverifiedResult(
        "selection.integrity",
        category,
        "Workspace selection integrity",
        "Object registry or selection data was not supplied.",
      ),
    ]);
  }

  const entries = normalizeWorkspaceObjectRegistry(registry);

  if (!entries || !Array.isArray(selectedIds)) {
    return Object.freeze([
      failedResult(
        "selection.integrity",
        category,
        "Workspace selection integrity",
        "Invalid selection or object registry format.",
      ),
    ]);
  }

  const availableIds = new Set(
    entries
      .map((entry) => normalizeIdentifier(entry.object?.id))
      .filter(Boolean),
  );

  const issues = [];

  const uniqueIds = new Set();

  for (const id of selectedIds) {
    if (typeof id !== "string" || !id.trim() || id.trim() !== id) {
      issues.push("Invalid selected object identifier.");

      continue;
    }

    if (uniqueIds.has(id)) {
      issues.push(`Duplicate selected ID: ${id}`);
    }

    uniqueIds.add(id);

    if (!availableIds.has(id)) {
      issues.push(`Stale selected object ID: ${id}`);
    }
  }

  if (activeId !== undefined && activeId !== null) {
    if (!availableIds.has(activeId)) {
      issues.push("Active object does not exist.");
    }

    if (!uniqueIds.has(activeId)) {
      issues.push("Active object is not selected.");
    }
  }

  return Object.freeze([
    issues.length === 0
      ? passedResult(
          "selection.integrity",
          category,
          "Workspace selection integrity",
          "Selection references valid object identifiers.",

          {
            selectedCount: selectedIds.length,
          },
        )
      : failedResult(
          "selection.integrity",
          category,
          "Workspace selection integrity",
          "Invalid or stale selection detected.",

          {
            issues,
          },
        ),
  ]);
}

/* =========================================================
 * 26. Undo/redo history diagnostics
 * ======================================================= */

export function diagnoseWorkspaceHistory(history, options = EMPTY_OBJECT) {
  const category = DIAGNOSTIC_CATEGORY.HISTORY;

  if (history === undefined) {
    return Object.freeze([
      unverifiedResult(
        "history.foundation",
        category,
        "Undo/redo foundation",
        "Workspace history was not supplied.",
      ),
    ]);
  }

  if (!isPlainObject(history)) {
    return Object.freeze([
      failedResult(
        "history.foundation",
        category,
        "Undo/redo foundation",
        "History must be a plain object.",
      ),
    ]);
  }

  const past = history.past ?? history.undoStack;

  const future = history.future ?? history.redoStack;

  if (!Array.isArray(past) || !Array.isArray(future)) {
    return Object.freeze([
      unverifiedResult(
        "history.foundation",
        category,
        "Undo/redo foundation",
        "History stack contract could not be resolved.",
      ),
    ]);
  }

  const settings = normalizeWorkspaceDiagnosticOptions(options);

  const configuredLimit =
    history.limit ?? history.maximumEntries ?? options.maximumHistoryEntries;

  const issues = [];

  if (
    configuredLimit !== undefined &&
    (!Number.isSafeInteger(configuredLimit) || configuredLimit < 1)
  ) {
    issues.push("Invalid history entry limit.");
  }

  const limit =
    Number.isSafeInteger(configuredLimit) && configuredLimit > 0
      ? configuredLimit
      : settings.maximumHistoryEntries;

  if (past.length > limit) {
    issues.push("Undo stack exceeds the diagnostic history limit.");
  }

  if (future.length > limit) {
    issues.push("Redo stack exceeds the diagnostic history limit.");
  }

  const validation = validateSerializableWorkspaceState(
    {
      past,
      future,
    },
    options,
  );

  if (!validation.valid) {
    issues.push("History contains unsupported state data.");
  }

  const checks = [
    issues.length === 0
      ? passedResult(
          "history.foundation",
          category,
          "Undo/redo foundation",
          "History stacks satisfy inspected bounds and data contracts.",

          {
            undoCount: past.length,

            redoCount: future.length,

            limit,
          },
        )
      : failedResult(
          "history.foundation",
          category,
          "Undo/redo foundation",
          "Invalid history state detected.",

          {
            issues,
          },
        ),
  ];

  if (configuredLimit === undefined) {
    checks.push(
      unverifiedResult(
        "history.configured-limit",
        category,
        "Configured history limit",
        "The actual store limit was not supplied; the diagnostic fallback was used.",
      ),
    );
  }

  checks.push(
    unverifiedResult(
      "history.transitions",
      category,
      "Undo/redo transitions",
      "Undo and redo actions were not executed by the read-only diagnostic.",
    ),
  );

  return Object.freeze(checks);
}

/* =========================================================
 * 27. Camera state diagnostics
 * ======================================================= */

export function diagnoseWorkspaceCamera(camera) {
  const category = DIAGNOSTIC_CATEGORY.CAMERA;

  if (camera === undefined) {
    return Object.freeze([
      unverifiedResult(
        "camera.state",
        category,
        "Workspace camera state",
        "Camera state was not supplied.",
      ),
    ]);
  }

  if (!isPlainObject(camera)) {
    return Object.freeze([
      failedResult(
        "camera.state",
        category,
        "Workspace camera state",
        "Camera state must contain plain serializable data.",
      ),
    ]);
  }

  const issues = [];

  let inspectedFields = 0;

  const projection = camera.projection ?? camera.type ?? camera.mode;

  if (projection !== undefined) {
    inspectedFields += 1;

    if (!["perspective", "orthographic"].includes(projection)) {
      issues.push("Unsupported camera projection.");
    }
  }

  for (const key of ["position", "target", "up"]) {
    if (camera[key] !== undefined) {
      inspectedFields += 1;

      if (!validateWorkspaceVector(camera[key]).valid) {
        issues.push(`Invalid camera ${key} vector.`);
      }
    }
  }

  if (camera.zoom !== undefined) {
    inspectedFields += 1;

    if (!isFiniteNumber(camera.zoom) || camera.zoom <= 0) {
      issues.push("Camera zoom must be positive.");
    }
  }

  if (camera.fov !== undefined) {
    inspectedFields += 1;

    if (!isFiniteNumber(camera.fov) || camera.fov <= 0 || camera.fov >= 180) {
      issues.push("Camera FOV must be between 0 and 180 degrees.");
    }
  }

  if (camera.near !== undefined || camera.far !== undefined) {
    inspectedFields += 1;

    if (
      !isFiniteNumber(camera.near) ||
      !isFiniteNumber(camera.far) ||
      camera.near < 0 ||
      camera.far <= camera.near ||
      (projection === "perspective" && camera.near === 0)
    ) {
      issues.push("Invalid camera clipping planes.");
    }
  }

  if (issues.length > 0) {
    return Object.freeze([
      failedResult(
        "camera.state",
        category,
        "Workspace camera state",
        "Invalid camera configuration detected.",

        {
          issues,
        },
      ),
    ]);
  }

  if (inspectedFields === 0) {
    return Object.freeze([
      unverifiedResult(
        "camera.state",
        category,
        "Workspace camera state",
        "Recognized camera fields were not supplied.",
      ),
    ]);
  }

  return Object.freeze([
    passedResult(
      "camera.state",
      category,
      "Workspace camera state",
      "Inspected camera fields are valid.",

      {
        inspectedFields,
      },
    ),
  ]);
}

/* =========================================================
 * 28. Viewport state diagnostics
 * ======================================================= */

export function diagnoseWorkspaceViewport(viewport) {
  const category = DIAGNOSTIC_CATEGORY.VIEWPORT;

  if (viewport === undefined) {
    return Object.freeze([
      unverifiedResult(
        "viewport.state",
        category,
        "Viewport state",
        "Viewport state was not supplied.",
      ),
    ]);
  }

  if (!isPlainObject(viewport)) {
    return Object.freeze([
      failedResult(
        "viewport.state",
        category,
        "Viewport state",
        "Viewport state must be a plain object.",
      ),
    ]);
  }

  const issues = [];

  let inspectedFields = 0;

  for (const key of ["width", "height"]) {
    if (viewport[key] !== undefined) {
      inspectedFields += 1;

      if (!isFiniteNumber(viewport[key]) || viewport[key] < 0) {
        issues.push(`Invalid viewport ${key}.`);
      }
    }
  }

  for (const key of ["gridVisible", "axesVisible", "snappingEnabled"]) {
    if (viewport[key] !== undefined) {
      inspectedFields += 1;

      if (typeof viewport[key] !== "boolean") {
        issues.push(`Invalid viewport ${key} value.`);
      }
    }
  }

  if (viewport.snapIncrement !== undefined) {
    inspectedFields += 1;

    if (
      !isFiniteNumber(viewport.snapIncrement) ||
      viewport.snapIncrement <= 0
    ) {
      issues.push("Snap increment must be positive.");
    }
  }

  if (issues.length > 0) {
    return Object.freeze([
      failedResult(
        "viewport.state",
        category,
        "Viewport state",
        "Invalid viewport values detected.",

        {
          issues,
        },
      ),
    ]);
  }

  if (inspectedFields === 0) {
    return Object.freeze([
      unverifiedResult(
        "viewport.state",
        category,
        "Viewport state",
        "Recognized viewport fields were not supplied.",
      ),
    ]);
  }

  return Object.freeze([
    passedResult(
      "viewport.state",
      category,
      "Viewport state",
      "Inspected viewport values are valid.",

      {
        inspectedFields,
      },
    ),
  ]);
}

/* =========================================================
 * 29. Material UI theme diagnostics
 * ======================================================= */

export function diagnoseWorkspaceTheme(theme, tokens) {
  const category = DIAGNOSTIC_CATEGORY.THEME;

  const checks = [];

  if (theme === undefined) {
    checks.push(
      unverifiedResult(
        "theme.material-ui",
        category,
        "Centralized Material UI theme",
        "Material UI theme was not supplied.",
      ),
    );
  } else {
    checks.push(
      executeWorkspaceDiagnostic(
        {
          id: "theme.material-ui",

          category,

          name: "Centralized Material UI theme",
        },

        () =>
          isObject(theme) &&
          ["light", "dark"].includes(theme.palette?.mode) &&
          typeof theme.spacing === "function" &&
          isObject(theme.breakpoints),
      ),
    );
  }

  if (tokens === undefined) {
    checks.push(
      unverifiedResult(
        "theme.workspace-tokens",
        category,
        "Workspace design tokens",
        "Workspace tokens were not supplied.",
      ),
    );
  } else {
    checks.push(
      executeWorkspaceDiagnostic(
        {
          id: "theme.workspace-tokens",

          category,

          name: "Workspace design tokens",
        },

        () => isObject(tokens) && Object.keys(tokens).length > 0,
      ),
    );
  }

  checks.push(
    unverifiedResult(
      "theme.visual-integration",
      category,
      "Workspace visual integration",
      "Theme consistency and light/dark rendering require browser verification.",
    ),
  );

  return Object.freeze(checks);
}

/* =========================================================
 * 30. React component contract validation
 * ======================================================= */

function isReactComponent(value) {
  if (typeof value === "function") {
    return true;
  }

  if (!isObject(value)) {
    return false;
  }

  return [
    Symbol.for("react.memo"),

    Symbol.for("react.forward_ref"),

    Symbol.for("react.lazy"),
  ].includes(value.$$typeof);
}

function resolveComponentExport(registry, name) {
  const candidate = registry?.[name];

  if (isReactComponent(candidate)) {
    return candidate;
  }

  if (isReactComponent(candidate?.[name])) {
    return candidate[name];
  }

  if (isReactComponent(candidate?.default)) {
    return candidate.default;
  }

  return candidate;
}

export function diagnoseWorkspaceComponents(components = EMPTY_OBJECT) {
  const category = DIAGNOSTIC_CATEGORY.COMPONENTS;

  return Object.freeze(
    WORKSPACE_COMPONENT_CONTRACTS.map((name) => {
      const id = `components.${name}`;

      const component = resolveComponentExport(components, name);

      if (component === undefined) {
        return unverifiedResult(
          id,
          category,
          name,
          "Component export was not supplied.",
        );
      }

      return isReactComponent(component)
        ? passedResult(
            id,
            category,
            name,
            "React component export is available.",
          )
        : failedResult(id, category, name, "Invalid React component export.");
    }),
  );
}

/* =========================================================
 * 31. Workspace hook diagnostics
 *
 * React hooks must never be executed outside React.
 * Only exported function contracts are inspected.
 * ======================================================= */

export function diagnoseWorkspaceHooks(hooks = EMPTY_OBJECT) {
  return Object.freeze(
    WORKSPACE_HOOK_CONTRACTS.map((name) => {
      const category =
        name === "useWorkspaceShortcuts"
          ? DIAGNOSTIC_CATEGORY.SHORTCUTS
          : DIAGNOSTIC_CATEGORY.HOOKS;

      const id = `hooks.${name}`;

      const candidate = hooks?.[name];

      const hook =
        typeof candidate === "function"
          ? candidate
          : (candidate?.[name] ?? candidate?.default);

      if (candidate === undefined) {
        return unverifiedResult(
          id,
          category,
          name,
          "Hook export was not supplied.",
        );
      }

      return typeof hook === "function"
        ? passedResult(id, category, name, "Hook function export is available.")
        : failedResult(id, category, name, "Invalid workspace hook export.");
    }),
  );
}

/* =========================================================
 * 32. Application routing diagnostics
 * ======================================================= */

export function diagnoseWorkspaceRouting(routing) {
  const category = DIAGNOSTIC_CATEGORY.ROUTING;

  if (!routing) {
    return Object.freeze([
      unverifiedResult(
        "routing.workspace",
        category,
        "CAD Workspace route",
        "Application routing information was not supplied.",
      ),
    ]);
  }

  const definitions = routing.APP_ROUTE_DEFINITIONS ?? routing.routeDefinitions;

  if (!Array.isArray(definitions)) {
    return Object.freeze([
      unverifiedResult(
        "routing.workspace",
        category,
        "CAD Workspace route",
        "Route definition contract could not be resolved.",
      ),
    ]);
  }

  const routes = definitions.filter(
    (route) => route?.path === WORKSPACE_DIAGNOSTIC_DEFAULTS.workspaceRoute,
  );

  const checks = [];

  if (routes.length !== 1) {
    checks.push(
      failedResult(
        "routing.workspace",
        category,
        "CAD Workspace route",
        "Exactly one workspace route must be registered.",

        {
          matchingRoutes: routes.length,
        },
      ),
    );

    return Object.freeze(checks);
  }

  const route = routes[0];

  checks.push(
    passedResult(
      "routing.workspace",
      category,
      "CAD Workspace route",
      "Exactly one workspace route is registered.",
    ),
  );

  const features = [route.feature, ...toArray(route.requiredFeatures)].filter(
    Boolean,
  );

  checks.push(
    features.includes(WORKSPACE_DIAGNOSTIC_DEFAULTS.workspaceFeature)
      ? passedResult(
          "routing.feature",
          category,
          "Workspace route feature protection",
          "Workspace route declares the CAD feature requirement.",
        )
      : failedResult(
          "routing.feature",
          category,
          "Workspace route feature protection",
          "Workspace route does not declare the expected CAD feature requirement.",
        ),
  );

  checks.push(
    typeof route.load === "function"
      ? passedResult(
          "routing.loader",
          category,
          "Workspace route loader",
          "Workspace lazy loader is available.",
        )
      : unverifiedResult(
          "routing.loader",
          category,
          "Workspace route loader",
          "Workspace route loader contract could not be resolved.",
        ),
  );

  checks.push(
    unverifiedResult(
      "routing.runtime",
      category,
      "Workspace route runtime",
      "Route loader execution and authentication guards require application verification.",
    ),
  );

  return Object.freeze(checks);
}

/* =========================================================
 * 33. Centralized navigation diagnostics
 * ======================================================= */

export function diagnoseWorkspaceNavigation(
  navigation,
  options = EMPTY_OBJECT,
) {
  const category = DIAGNOSTIC_CATEGORY.NAVIGATION;

  if (typeof navigation?.createNavigationConfig !== "function") {
    return Object.freeze([
      unverifiedResult(
        "navigation.workspace",
        category,
        "Workspace navigation",
        "Centralized navigation factory was not supplied.",
      ),
    ]);
  }

  const checks = [];

  try {
    const path = WORKSPACE_DIAGNOSTIC_DEFAULTS.workspaceRoute;

    const feature = WORKSPACE_DIAGNOSTIC_DEFAULTS.workspaceFeature;

    const registeredPaths = ["/dashboard", path];

    const enabledConfig = navigation.createNavigationConfig({
      ...options,

      registeredPaths,

      enforceFeatureFlags: true,

      featureFlags: {
        ...options.featureFlags,

        [feature]: true,
      },
    });

    const enabledItems = toArray(enabledConfig.availableItems).filter(
      (item) => item.path === path,
    );

    checks.push(
      enabledItems.length === 1
        ? passedResult(
            "navigation.workspace",
            category,
            "Workspace navigation",
            "Exactly one workspace navigation item is available in the enabled-feature fixture.",
          )
        : failedResult(
            "navigation.workspace",
            category,
            "Workspace navigation",
            "Missing or duplicate workspace navigation item in the enabled-feature fixture.",

            {
              matchingItems: enabledItems.length,
            },
          ),
    );

    const disabledConfig = navigation.createNavigationConfig({
      ...options,

      registeredPaths,

      enforceFeatureFlags: true,

      featureFlags: {
        ...options.featureFlags,

        [feature]: false,
      },
    });

    const disabledAvailable = toArray(disabledConfig.availableItems).some(
      (item) => item.path === path,
    );

    checks.push(
      disabledAvailable
        ? failedResult(
            "navigation.feature-disabled",
            category,
            "Workspace feature protection",
            "Disabled workspace feature remains available.",
          )
        : passedResult(
            "navigation.feature-disabled",
            category,
            "Workspace feature protection",
            "Disabled workspace feature is unavailable.",
          ),
    );

    const unregisteredConfig = navigation.createNavigationConfig({
      ...options,

      registeredPaths: ["/dashboard"],

      enforceFeatureFlags: true,

      featureFlags: {
        ...options.featureFlags,

        [feature]: true,
      },
    });

    const unregisteredAvailable = toArray(
      unregisteredConfig.availableItems,
    ).some((item) => item.path === path);

    checks.push(
      unregisteredAvailable
        ? failedResult(
            "navigation.unregistered",
            category,
            "Unregistered route protection",
            "Unregistered workspace route became available.",
          )
        : passedResult(
            "navigation.unregistered",
            category,
            "Unregistered route protection",
            "Feature flags cannot enable an unregistered workspace route.",
          ),
    );

    if (typeof navigation.getActiveNavigationItem === "function") {
      const active = navigation.getActiveNavigationItem(
        path,

        enabledConfig.groups,
      );

      checks.push(
        active?.path === path
          ? passedResult(
              "navigation.active",
              category,
              "Active workspace navigation",
              "Workspace route resolves to its active navigation item.",
            )
          : failedResult(
              "navigation.active",
              category,
              "Active workspace navigation",
              "Workspace active navigation item could not be resolved.",
            ),
      );
    } else {
      checks.push(
        unverifiedResult(
          "navigation.active",
          category,
          "Active workspace navigation",
          "Active navigation resolver was not supplied.",
        ),
      );
    }

    checks.push(
      unverifiedResult(
        "navigation.preloading",
        category,
        "Workspace navigation preloading",
        "Sidebar hover/focus preloading was not executed.",
      ),
    );

    checks.push(
      unverifiedResult(
        "navigation.accessibility",
        category,
        "Responsive navigation accessibility",
        "Keyboard, focus, mobile drawer and screen reader behavior require browser verification.",
      ),
    );
  } catch (error) {
    checks.push(
      failedResult(
        "navigation.execution",
        category,
        "Navigation diagnostic execution",
        normalizeError(error),
      ),
    );
  }

  return Object.freeze(checks);
}

/* =========================================================
 * 34. Restricted capability diagnostics
 *
 * These checks do not enable or disable features.
 * They inspect supplied capability state only.
 * ======================================================= */

export function diagnoseRestrictedWorkspaceCapabilities(capabilities) {
  const category = DIAGNOSTIC_CATEGORY.CAPABILITIES;

  return Object.freeze(
    RESTRICTED_WORKSPACE_CAPABILITIES.map((capability) => {
      const id = `capabilities.${capability}`;

      const value = capabilities?.[capability];

      if (value === undefined) {
        return unverifiedResult(
          id,
          category,
          capability,
          "Capability state was not supplied.",
        );
      }

      if (value === false) {
        return passedResult(
          id,
          category,
          capability,
          "Restricted capability is declared disabled.",
        );
      }

      return failedResult(
        id,
        category,
        capability,
        "Restricted capability must remain explicitly disabled.",

        {
          actual: value,
        },

        DIAGNOSTIC_SEVERITY.CRITICAL,
      );
    }),
  );
}

/* =========================================================
 * 35. Resource lifecycle diagnostics
 *
 * Resource counters must be supplied by existing
 * runtime instrumentation.
 *
 * No geometry or materials are created or disposed here.
 * ======================================================= */

export function diagnoseWorkspaceResources(resources) {
  const category = DIAGNOSTIC_CATEGORY.RESOURCES;

  if (!resources) {
    return Object.freeze([
      unverifiedResult(
        "resources.lifecycle",
        category,
        "Workspace resource lifecycle",
        "Runtime resource instrumentation was not supplied.",
      ),
    ]);
  }

  const definitions = [
    "geometries",

    "materials",

    "textures",

    "listeners",

    "subscriptions",

    "animationFrames",

    "workers",
  ];

  const checks = [];

  for (const name of definitions) {
    const resource = resources[name];

    const id = `resources.${name}`;

    if (resource === undefined) {
      checks.push(
        unverifiedResult(
          id,
          category,
          name,
          "Resource counters were not supplied.",
        ),
      );

      continue;
    }

    const created = resource?.created;

    const disposed = resource?.disposed;

    const active = resource?.active;

    const valid =
      [created, disposed, active].every(
        (value) => Number.isSafeInteger(value) && value >= 0,
      ) &&
      disposed <= created &&
      created - disposed === active;

    if (!valid) {
      checks.push(
        failedResult(
          id,
          category,
          name,
          "Resource counters are inconsistent.",

          {
            created,
            disposed,
            active,
          },
        ),
      );

      continue;
    }

    if (resources.unmounted === true && active > 0) {
      if (resource.exclusiveOwnership === true) {
        checks.push(
          failedResult(
            id,
            category,
            name,
            "Exclusively owned resources remain active after workspace unmount.",

            {
              active,
            },
          ),
        );
      } else {
        checks.push(
          warningResult(
            id,
            category,
            name,
            "Resources remain active after unmount; shared ownership must be verified.",

            {
              active,
            },
          ),
        );
      }

      continue;
    }

    checks.push(
      passedResult(
        id,
        category,
        name,
        "Supplied resource counters are consistent.",

        {
          created,
          disposed,
          active,
        },
      ),
    );
  }

  return Object.freeze(checks);
}

/* =========================================================
 * 36. Workspace lifecycle diagnostics
 * ======================================================= */

export function diagnoseWorkspaceLifecycle(lifecycle) {
  const category = DIAGNOSTIC_CATEGORY.LIFECYCLE;

  const definitions = [
    "providerMounted",

    "viewportReady",

    "sceneReady",

    "cameraReady",

    "shortcutsRegistered",

    "cleanupVerified",
  ];

  return Object.freeze(
    definitions.map((name) => {
      const id = `lifecycle.${name}`;

      const value = lifecycle?.[name];

      if (value === undefined) {
        return unverifiedResult(
          id,
          category,
          name,
          "Runtime lifecycle evidence was not supplied.",
        );
      }

      if (value === true) {
        return passedResult(
          id,
          category,
          name,
          "Supplied lifecycle evidence reports success.",
        );
      }

      if (value === false) {
        return warningResult(
          id,
          category,
          name,
          "Lifecycle readiness has not been established.",
        );
      }

      return failedResult(
        id,
        category,
        name,
        "Lifecycle evidence must be a boolean.",
      );
    }),
  );
}

/* =========================================================
 * 37. Existing diagnostic report integration
 * ======================================================= */

export function normalizeExternalDiagnosticReport(name, report) {
  const category = DIAGNOSTIC_CATEGORY.INTEGRATION;

  const id = `external.${normalizeText(name, "unknown")}`;

  if (!isObject(report)) {
    return Object.freeze([
      unverifiedResult(
        id,
        category,
        name,
        "External diagnostic report was not supplied.",
      ),
    ]);
  }

  const checks = Array.isArray(report.checks) ? report.checks : null;

  if (checks && checks.length > 0) {
    return Object.freeze(
      checks.map((check, index) => {
        let status = DIAGNOSTIC_STATUS.UNVERIFIED;

        if (STATUS_VALUES.has(check?.status)) {
          status = check.status;
        } else if (check?.passed === true) {
          status = DIAGNOSTIC_STATUS.PASSED;
        } else if (check?.passed === false) {
          status = DIAGNOSTIC_STATUS.FAILED;
        }

        if (check?.passed === false && status === DIAGNOSTIC_STATUS.PASSED) {
          status = DIAGNOSTIC_STATUS.FAILED;
        }

        return createDiagnosticResult({
          id: `${id}.${index}`,

          category,

          name: `${name}: ${normalizeText(check?.name, `Check ${index + 1}`)}`,

          status,

          severity:
            status === DIAGNOSTIC_STATUS.FAILED
              ? DIAGNOSTIC_SEVERITY.HIGH
              : DIAGNOSTIC_SEVERITY.INFO,

          message: normalizeText(
            check?.error ?? check?.message,

            "Imported external diagnostic result.",
          ),
        });
      }),
    );
  }

  if (
    report.passed === false ||
    report.valid === false ||
    (Number.isSafeInteger(report.failedCount) && report.failedCount > 0)
  ) {
    return Object.freeze([
      failedResult(
        id,
        category,
        name,
        "External diagnostic reports a failure.",
      ),
    ]);
  }

  return Object.freeze([
    unverifiedResult(
      id,
      category,
      name,
      "External report does not contain inspectable individual checks.",
    ),
  ]);
}

/* =========================================================
 * 38. Diagnostic summary
 * ======================================================= */

export function summarizeWorkspaceDiagnostics(checks = EMPTY_ARRAY) {
  const summary = {
    total: 0,

    passed: 0,

    failed: 0,

    warnings: 0,

    skipped: 0,

    unverified: 0,

    criticalFailures: 0,
  };

  for (const check of toArray(checks)) {
    summary.total += 1;

    switch (check.status) {
      case DIAGNOSTIC_STATUS.PASSED:
        summary.passed += 1;

        break;

      case DIAGNOSTIC_STATUS.FAILED:
        summary.failed += 1;

        if (check.severity === DIAGNOSTIC_SEVERITY.CRITICAL) {
          summary.criticalFailures += 1;
        }

        break;

      case DIAGNOSTIC_STATUS.WARNING:
        summary.warnings += 1;

        break;

      case DIAGNOSTIC_STATUS.SKIPPED:
        summary.skipped += 1;

        break;

      default:
        summary.unverified += 1;

        break;
    }
  }

  const executed = summary.passed + summary.failed + summary.warnings;

  const passPercentage =
    summary.total > 0
      ? Number(((summary.passed / summary.total) * 100).toFixed(2))
      : 0;

  const verificationCoverage =
    summary.total > 0
      ? Number(((executed / summary.total) * 100).toFixed(2))
      : 0;

  return Object.freeze({
    ...summary,

    executed,

    passPercentage,

    verificationCoverage,

    hasFailures: summary.failed > 0,

    hasCriticalFailures: summary.criticalFailures > 0,

    fullyVerified: summary.total > 0 && summary.passed === summary.total,
  });
}

/* =========================================================
 * 39. Diagnostic report factory
 * ======================================================= */

export function createWorkspaceDiagnosticReport(
  checks = EMPTY_ARRAY,
  options = EMPTY_OBJECT,
) {
  const settings = normalizeWorkspaceDiagnosticOptions(options);

  const normalizedChecks = toArray(checks).map((check) =>
    createDiagnosticResult(check),
  );

  const seenIds = new Set();

  const uniqueChecks = [];

  let duplicateCount = 0;

  for (const check of normalizedChecks) {
    if (seenIds.has(check.id)) {
      duplicateCount += 1;

      continue;
    }

    seenIds.add(check.id);

    uniqueChecks.push(check);
  }

  if (duplicateCount > 0) {
    let duplicateId = "diagnostics.duplicate-identifiers";

    while (seenIds.has(duplicateId)) {
      duplicateId += ".internal";
    }

    uniqueChecks.push(
      failedResult(
        duplicateId,
        DIAGNOSTIC_CATEGORY.INTEGRATION,
        "Diagnostic identifier integrity",
        "Duplicate diagnostic identifiers were detected.",

        {
          duplicateCount,
        },
      ),
    );
  }

  const summary = summarizeWorkspaceDiagnostics(uniqueChecks);

  const visibleChecks = uniqueChecks.filter((check) => {
    if (
      !settings.includeSuccessfulChecks &&
      check.status === DIAGNOSTIC_STATUS.PASSED
    ) {
      return false;
    }

    if (
      !settings.includeUnverifiedChecks &&
      check.status === DIAGNOSTIC_STATUS.UNVERIFIED
    ) {
      return false;
    }

    return true;
  });

  let status = DIAGNOSTIC_STATUS.UNVERIFIED;

  if (summary.hasFailures) {
    status = DIAGNOSTIC_STATUS.FAILED;
  } else if (summary.warnings > 0) {
    status = DIAGNOSTIC_STATUS.WARNING;
  } else if (summary.fullyVerified) {
    status = DIAGNOSTIC_STATUS.PASSED;
  }

  return Object.freeze({
    version: WORKSPACE_DIAGNOSTICS_VERSION,

    phase: "4.3.3",

    generatedAt: settings.includeTimestamps ? getTimestamp() : null,

    status,

    passed: summary.fullyVerified,

    summary,

    checks: Object.freeze(visibleChecks),

    hiddenCheckCount: uniqueChecks.length - visibleChecks.length,

    restrictions: Object.freeze({
      stateMutationPerformed: false,

      geometryEngineInitialized: false,

      geometryWorkerExecuted: false,

      backendRequestPerformed: false,

      browserIntegrationVerified: false,

      phase3DeferredSteps: 5,
    }),
  });
}

/* =========================================================
 * 40. Main workspace diagnostic runner
 * ======================================================= */

export function runWorkspaceDiagnostics(
  context = EMPTY_OBJECT,
  options = EMPTY_OBJECT,
) {
  const source = isObject(context) ? context : EMPTY_OBJECT;

  const settings = normalizeWorkspaceDiagnosticOptions(options);

  const checks = [];

  function append(callback) {
    try {
      checks.push(...toArray(callback()));
    } catch (error) {
      checks.push(
        failedResult(
          `integration.execution.${checks.length}`,
          DIAGNOSTIC_CATEGORY.INTEGRATION,
          "Diagnostic execution",
          normalizeError(error),
        ),
      );
    }
  }

  let state = source.state;

  if (state === undefined && source.store) {
    try {
      state = createWorkspaceStateSnapshot(source.store);
    } catch (error) {
      checks.push(
        failedResult(
          "state.snapshot",
          DIAGNOSTIC_CATEGORY.STATE,
          "Workspace state snapshot",
          normalizeError(error),
        ),
      );
    }
  }

  append(() => diagnoseWorkspaceConfiguration(source.configuration));

  append(() => diagnoseWorkspaceConstants(source.constants));

  append(() =>
    diagnoseWorkspaceCoordinates(
      source.coordinates ?? source.configuration,

      settings,
    ),
  );

  append(() =>
    diagnoseWorkspaceStore(
      source.store,

      settings,
    ),
  );

  if (state !== undefined) {
    append(() => {
      const validation = validateSerializableWorkspaceState(state, settings);

      return [
        validation.valid
          ? passedResult(
              "state.serializable",
              DIAGNOSTIC_CATEGORY.STATE,
              "Serializable workspace state",
              "Workspace state is serializable.",

              validation,
            )
          : failedResult(
              "state.serializable",
              DIAGNOSTIC_CATEGORY.STATE,
              "Serializable workspace state",
              "Workspace state contains invalid or unverified data.",

              validation,
            ),
      ];
    });
  } else {
    checks.push(
      unverifiedResult(
        "state.serializable",
        DIAGNOSTIC_CATEGORY.STATE,
        "Serializable workspace state",
        "Workspace state was not supplied.",
      ),
    );
  }

  const registry =
    source.objects ??
    readFirstDefined(state, [
      "objects",
      "previewObjects",
      "objectsById",
      "previewObjectsById",
      "scene.objects",
    ]);

  const selectedIds =
    source.selectedIds ??
    readFirstDefined(state, [
      "selectedIds",
      "selectedObjectIds",
      "selection.selectedIds",
      "selection.selectedObjectIds",
    ]);

  const activeId =
    source.activeId ??
    readFirstDefined(state, [
      "activeObjectId",
      "activeId",
      "selection.activeObjectId",
      "selection.activeId",
    ]);

  append(() => diagnoseWorkspaceObjects(registry));

  append(() =>
    diagnoseWorkspaceSelection({
      registry,

      selectedIds,

      activeId,
    }),
  );

  append(() =>
    diagnoseWorkspaceHistory(
      source.history ?? readFirstDefined(state, ["history", "undoRedo"]),

      options,
    ),
  );

  append(() =>
    diagnoseWorkspaceCamera(
      source.camera ??
        readFirstDefined(state, ["camera", "cameraState", "viewport.camera"]),
    ),
  );

  append(() =>
    diagnoseWorkspaceViewport(
      source.viewport ?? readFirstDefined(state, ["viewport", "viewportState"]),
    ),
  );

  append(() =>
    diagnoseWorkspaceTheme(
      source.theme,

      source.tokens,
    ),
  );

  append(() => diagnoseWorkspaceComponents(source.components));

  append(() => diagnoseWorkspaceHooks(source.hooks));

  append(() => diagnoseWorkspaceRouting(source.routing));

  append(() =>
    diagnoseWorkspaceNavigation(
      source.navigation,

      source.navigationOptions,
    ),
  );

  append(() => diagnoseRestrictedWorkspaceCapabilities(source.capabilities));

  append(() => diagnoseWorkspaceResources(source.resources));

  append(() => diagnoseWorkspaceLifecycle(source.lifecycle));

  if (isObject(source.externalReports)) {
    for (const [name, report] of Object.entries(source.externalReports)) {
      append(() =>
        normalizeExternalDiagnosticReport(
          name,

          report,
        ),
      );
    }
  } else {
    checks.push(
      unverifiedResult(
        "integration.external-reports",
        DIAGNOSTIC_CATEGORY.INTEGRATION,
        "Existing workspace diagnostics",
        "Existing utility and component self-check reports were not supplied.",
      ),
    );
  }

  return createWorkspaceDiagnosticReport(
    checks,

    settings,
  );
}

/* =========================================================
 * 41. Diagnostic report filtering
 * ======================================================= */

export function filterWorkspaceDiagnostics(report, filters = EMPTY_OBJECT) {
  const checks = toArray(report?.checks);

  return Object.freeze(
    checks.filter((check) => {
      if (filters.status && check.status !== filters.status) {
        return false;
      }

      if (filters.category && check.category !== filters.category) {
        return false;
      }

      if (filters.severity && check.severity !== filters.severity) {
        return false;
      }

      return true;
    }),
  );
}

/* =========================================================
 * 42. Diagnostic category grouping
 * ======================================================= */

export function groupWorkspaceDiagnostics(report) {
  const groups = new Map();

  for (const check of toArray(report?.checks)) {
    const category = check.category ?? DIAGNOSTIC_CATEGORY.INTEGRATION;

    if (!groups.has(category)) {
      groups.set(category, []);
    }

    groups.get(category).push(check);
  }

  return Object.freeze(
    Array.from(groups.entries(), ([category, checks]) =>
      Object.freeze({
        category,

        summary: summarizeWorkspaceDiagnostics(checks),

        checks: Object.freeze(checks),
      }),
    ),
  );
}

/* =========================================================
 * 43. Diagnostic console rows
 * ======================================================= */

export function createWorkspaceDiagnosticRows(report) {
  return Object.freeze(
    toArray(report?.checks).map((check) =>
      Object.freeze({
        ID: check.id,

        Category: check.category,

        Check: check.name,

        Status: check.status,

        Severity: check.severity,

        Message: check.message,
      }),
    ),
  );
}

/* =========================================================
 * 44. Development console reporting
 *
 * Explicitly invoked by the consumer.
 * No automatic console output during module import.
 * ======================================================= */

export function printWorkspaceDiagnosticReport(report, logger = console) {
  if (!report || !logger) {
    return false;
  }

  if (typeof logger.groupCollapsed === "function") {
    logger.groupCollapsed("JewelCAD Studio — Workspace Diagnostics");
  }

  try {
    if (typeof logger.table === "function") {
      logger.table(createWorkspaceDiagnosticRows(report));
    }

    if (typeof logger.log === "function") {
      logger.log(
        "Diagnostic summary:",

        report.summary,
      );
    }
  } finally {
    if (typeof logger.groupEnd === "function") {
      logger.groupEnd();
    }
  }

  return true;
}

/* =========================================================
 * 45. Diagnostic JSON serialization
 *
 * Serializes diagnostic reports only.
 * Does not export geometry or persist projects.
 * ======================================================= */

export function serializeWorkspaceDiagnosticReport(report, pretty = true) {
  if (!isObject(report)) {
    return null;
  }

  try {
    return JSON.stringify(
      report,

      null,

      pretty ? 2 : 0,
    );
  } catch {
    return null;
  }
}

/* =========================================================
 * 46. Diagnostic module self-checks
 *
 * These are isolated utility checks using local fixtures.
 * They do not verify the actual application runtime.
 * ======================================================= */

export function runWorkspaceDiagnosticSelfChecks() {
  const checks = [];

  function check(id, name, callback) {
    checks.push(
      executeWorkspaceDiagnostic(
        {
          id: `self-check.${id}`,

          category: DIAGNOSTIC_CATEGORY.INTEGRATION,

          name,
        },

        callback,
      ),
    );
  }

  check(
    "plain-state",

    "Plain serializable state is accepted",

    () =>
      validateSerializableWorkspaceState({
        id: "object-1",

        visible: true,

        position: [0, 0, 0],
      }).valid,
  );

  check(
    "non-finite-number",

    "Non-finite numbers are rejected",

    () =>
      !validateSerializableWorkspaceState({
        value: Infinity,
      }).valid,
  );

  check(
    "nan",

    "NaN is rejected",

    () =>
      !validateSerializableWorkspaceState({
        value: NaN,
      }).valid,
  );

  check(
    "nested-function",

    "Nested functions are rejected",

    () =>
      !validateSerializableWorkspaceState({
        nested: {
          action() {},
        },
      }).valid,
  );

  check(
    "circular-reference",

    "Circular references are rejected",

    () => {
      const state = {};

      state.self = state;

      return !validateSerializableWorkspaceState(state).valid;
    },
  );

  check(
    "shared-reference",

    "Non-circular shared references are accepted",

    () => {
      const shared = {
        value: 1,
      };

      return validateSerializableWorkspaceState({
        first: shared,

        second: shared,
      }).valid;
    },
  );

  check(
    "three-resource",

    "Three.js resource markers are rejected",

    () =>
      !validateSerializableWorkspaceState({
        geometry: {
          isBufferGeometry: true,
        },
      }).valid,
  );

  check(
    "map",

    "Map instances are rejected",

    () =>
      !validateSerializableWorkspaceState({
        objects: new Map(),
      }).valid,
  );

  check(
    "set",

    "Set instances are rejected",

    () =>
      !validateSerializableWorkspaceState({
        selection: new Set(),
      }).valid,
  );

  check(
    "date",

    "Date instances are rejected",

    () =>
      !validateSerializableWorkspaceState({
        createdAt: new Date(),
      }).valid,
  );

  check(
    "undefined",

    "Undefined state values are rejected",

    () =>
      !validateSerializableWorkspaceState({
        value: undefined,
      }).valid,
  );

  check(
    "sparse-array",

    "Sparse arrays are rejected",

    () => !validateSerializableWorkspaceState(new Array(3)).valid,
  );

  check(
    "symbol-key",

    "Symbol-keyed state is rejected",

    () =>
      !validateSerializableWorkspaceState({
        [Symbol("hidden")]: true,
      }).valid,
  );

  check(
    "state-actions",

    "Top-level Zustand actions are excluded",

    () => {
      const snapshot = createWorkspaceStateSnapshot({
        count: 1,

        reset() {},
      });

      return snapshot.count === 1 && !hasOwn(snapshot, "reset");
    },
  );

  check(
    "vector",

    "Valid three-component vector is accepted",

    () => validateWorkspaceVector([1, 2, 3]).valid,
  );

  check(
    "invalid-vector",

    "Invalid vector length is rejected",

    () => !validateWorkspaceVector([1, 2]).valid,
  );

  check(
    "zero-scale",

    "Zero scale is rejected",

    () =>
      !validateWorkspaceVector(
        [1, 0, 1],

        {
          positiveOnly: true,
        },
      ).valid,
  );

  check(
    "negative-scale",

    "Negative scale is rejected",

    () =>
      !validateWorkspaceVector(
        [1, -1, 1],

        {
          positiveOnly: true,
        },
      ).valid,
  );

  check(
    "transform",

    "Valid transform is accepted",

    () =>
      validateWorkspaceTransform({
        position: [0, 0, 0],

        rotation: [0, 0, 0],

        scale: [1, 1, 1],
      }).valid,
  );

  check(
    "invalid-transform",

    "Invalid transform is rejected",

    () =>
      !validateWorkspaceTransform({
        position: [0, 0, 0],

        rotation: [0, NaN, 0],

        scale: [1, 1, 1],
      }).valid,
  );

  check(
    "duplicate-object",

    "Duplicate object identifiers are detected",

    () =>
      diagnoseWorkspaceObjects([
        {
          id: "object-1",
        },

        {
          id: "object-1",
        },
      ]).some((result) => result.status === DIAGNOSTIC_STATUS.FAILED),
  );

  check(
    "stale-selection",

    "Stale selection is detected",

    () =>
      diagnoseWorkspaceSelection({
        registry: [
          {
            id: "object-1",
          },
        ],

        selectedIds: ["missing-object"],
      }).some((result) => result.status === DIAGNOSTIC_STATUS.FAILED),
  );

  check(
    "valid-selection",

    "Valid selection is accepted",

    () =>
      diagnoseWorkspaceSelection({
        registry: [
          {
            id: "object-1",
          },
        ],

        selectedIds: ["object-1"],

        activeId: "object-1",
      }).every((result) => result.status === DIAGNOSTIC_STATUS.PASSED),
  );

  check(
    "history-limit",

    "History limit violations are detected",

    () =>
      diagnoseWorkspaceHistory({
        past: [{}, {}, {}],

        future: [],

        limit: 2,
      }).some((result) => result.status === DIAGNOSTIC_STATUS.FAILED),
  );

  check(
    "camera-zoom",

    "Invalid camera zoom is rejected",

    () =>
      diagnoseWorkspaceCamera({
        zoom: 0,
      }).some((result) => result.status === DIAGNOSTIC_STATUS.FAILED),
  );

  check(
    "coordinates",

    "Expected coordinate conventions are accepted",

    () =>
      diagnoseWorkspaceCoordinates({
        upAxis: "Y",

        handedness: "right-handed",

        lengthUnit: "mm",

        angleUnit: "rad",
      }).every((result) => result.status === DIAGNOSTIC_STATUS.PASSED),
  );

  check(
    "wrong-units",

    "Unsupported length units are rejected",

    () =>
      diagnoseWorkspaceCoordinates({
        lengthUnit: "cm",
      }).some((result) => result.status === DIAGNOSTIC_STATUS.FAILED),
  );

  check(
    "restricted-capability",

    "Enabled restricted capabilities are rejected",

    () =>
      diagnoseRestrictedWorkspaceCapabilities({
        exactCadModeling: true,
      }).some(
        (result) =>
          result.status === DIAGNOSTIC_STATUS.FAILED &&
          result.severity === DIAGNOSTIC_SEVERITY.CRITICAL,
      ),
  );

  check(
    "missing-capability",

    "Missing capability evidence remains unverified",

    () =>
      diagnoseRestrictedWorkspaceCapabilities({}).every(
        (result) => result.status === DIAGNOSTIC_STATUS.UNVERIFIED,
      ),
  );

  check(
    "resource-counters",

    "Inconsistent resource counters are rejected",

    () =>
      diagnoseWorkspaceResources({
        geometries: {
          created: 1,

          disposed: 2,

          active: 0,
        },
      }).some((result) => result.status === DIAGNOSTIC_STATUS.FAILED),
  );

  check(
    "resource-cleanup",

    "Exclusive resource leaks are detected",

    () =>
      diagnoseWorkspaceResources({
        unmounted: true,

        geometries: {
          created: 1,

          disposed: 0,

          active: 1,

          exclusiveOwnership: true,
        },
      }).some((result) => result.status === DIAGNOSTIC_STATUS.FAILED),
  );

  check(
    "missing-component",

    "Missing component exports remain unverified",

    () =>
      diagnoseWorkspaceComponents({}).every(
        (result) => result.status === DIAGNOSTIC_STATUS.UNVERIFIED,
      ),
  );

  check(
    "missing-hook",

    "Missing hook exports remain unverified",

    () =>
      diagnoseWorkspaceHooks({}).every(
        (result) => result.status === DIAGNOSTIC_STATUS.UNVERIFIED,
      ),
  );

  check(
    "duplicate-check",

    "Duplicate diagnostic identifiers fail validation",

    () => {
      const result = createDiagnosticResult({
        id: "duplicate",

        status: DIAGNOSTIC_STATUS.PASSED,
      });

      const report = createWorkspaceDiagnosticReport([result, result]);

      return report.summary.failed === 1;
    },
  );

  check(
    "unverified-report",

    "Unverified reports cannot claim full success",

    () => {
      const report = createWorkspaceDiagnosticReport([
        createDiagnosticResult({
          id: "unverified",

          status: DIAGNOSTIC_STATUS.UNVERIFIED,
        }),
      ]);

      return report.passed === false && report.summary.fullyVerified === false;
    },
  );

  check(
    "empty-context",

    "Missing application context remains unverified",

    () => {
      const report = runWorkspaceDiagnostics();

      return report.passed === false && report.summary.unverified > 0;
    },
  );

  check(
    "report-filter",

    "Filtering does not change verification totals",

    () => {
      const report = createWorkspaceDiagnosticReport(
        [
          createDiagnosticResult({
            id: "passed",

            status: DIAGNOSTIC_STATUS.PASSED,
          }),

          createDiagnosticResult({
            id: "failed",

            status: DIAGNOSTIC_STATUS.FAILED,
          }),
        ],

        {
          includeSuccessfulChecks: false,
        },
      );

      return (
        report.summary.total === 2 &&
        report.summary.passed === 1 &&
        report.summary.failed === 1 &&
        report.checks.length === 1
      );
    },
  );

  check(
    "report-serialization",

    "Diagnostic reports are JSON serializable",

    () => {
      const report = createWorkspaceDiagnosticReport([
        createDiagnosticResult({
          id: "serializable",

          status: DIAGNOSTIC_STATUS.PASSED,
        }),
      ]);

      const serialized = serializeWorkspaceDiagnosticReport(report);

      return (
        typeof serialized === "string" &&
        JSON.parse(serialized).summary.passed === 1
      );
    },
  );

  check(
    "validation-budget",

    "Incomplete state inspection cannot pass",

    () => {
      const state = Array.from(
        {
          length: 200,
        },

        (_, index) => index,
      );

      const validation = validateSerializableWorkspaceState(
        state,

        {
          maximumNodes: 100,
        },
      );

      return validation.valid === false && validation.truncated === true;
    },
  );

  check(
    "external-failure",

    "External diagnostic failures are preserved",

    () =>
      normalizeExternalDiagnosticReport(
        "external-fixture",

        {
          checks: [
            {
              name: "Failed check",

              passed: false,
            },
          ],
        },
      ).some((result) => result.status === DIAGNOSTIC_STATUS.FAILED),
  );

  return createWorkspaceDiagnosticReport(checks);
}

/* =========================================================
 * 47. Workspace diagnostics service
 * ======================================================= */

export const workspaceDiagnosticsService = Object.freeze({
  version: WORKSPACE_DIAGNOSTICS_VERSION,

  statuses: DIAGNOSTIC_STATUS,

  severities: DIAGNOSTIC_SEVERITY,

  categories: DIAGNOSTIC_CATEGORY,

  defaults: WORKSPACE_DIAGNOSTIC_DEFAULTS,

  componentContracts: WORKSPACE_COMPONENT_CONTRACTS,

  hookContracts: WORKSPACE_HOOK_CONTRACTS,

  restrictedCapabilities: RESTRICTED_WORKSPACE_CAPABILITIES,

  normalizeOptions: normalizeWorkspaceDiagnosticOptions,

  createResult: createDiagnosticResult,

  execute: executeWorkspaceDiagnostic,

  executeAsync: executeAsyncWorkspaceDiagnostic,

  validateSerializableState: validateSerializableWorkspaceState,

  createStateSnapshot: createWorkspaceStateSnapshot,

  validateVector: validateWorkspaceVector,

  validateTransform: validateWorkspaceTransform,

  diagnoseConfiguration: diagnoseWorkspaceConfiguration,

  diagnoseConstants: diagnoseWorkspaceConstants,

  diagnoseCoordinates: diagnoseWorkspaceCoordinates,

  diagnoseStore: diagnoseWorkspaceStore,

  diagnoseObjects: diagnoseWorkspaceObjects,

  diagnoseSelection: diagnoseWorkspaceSelection,

  diagnoseHistory: diagnoseWorkspaceHistory,

  diagnoseCamera: diagnoseWorkspaceCamera,

  diagnoseViewport: diagnoseWorkspaceViewport,

  diagnoseTheme: diagnoseWorkspaceTheme,

  diagnoseComponents: diagnoseWorkspaceComponents,

  diagnoseHooks: diagnoseWorkspaceHooks,

  diagnoseRouting: diagnoseWorkspaceRouting,

  diagnoseNavigation: diagnoseWorkspaceNavigation,

  diagnoseCapabilities: diagnoseRestrictedWorkspaceCapabilities,

  diagnoseResources: diagnoseWorkspaceResources,

  diagnoseLifecycle: diagnoseWorkspaceLifecycle,

  normalizeExternalReport: normalizeExternalDiagnosticReport,

  summarize: summarizeWorkspaceDiagnostics,

  createReport: createWorkspaceDiagnosticReport,

  run: runWorkspaceDiagnostics,

  filter: filterWorkspaceDiagnostics,

  group: groupWorkspaceDiagnostics,

  createRows: createWorkspaceDiagnosticRows,

  print: printWorkspaceDiagnosticReport,

  serialize: serializeWorkspaceDiagnosticReport,

  runSelfChecks: runWorkspaceDiagnosticSelfChecks,
});

/* =========================================================
 * 48. Default export
 * ======================================================= */

export default workspaceDiagnosticsService;

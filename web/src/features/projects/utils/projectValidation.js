/**
 * JewelCAD Studio
 * Phase 3 — Step 3.1.4
 *
 * Centralized Project Validation Utilities
 *
 * Step 3.1.3 remains deferred.
 *
 * Existing Zod schemas must be explicitly injected.
 * No unavailable schema exports are assumed.
 *
 * Validation does not perform repository mutations,
 * backend authorization or CAD geometry operations.
 *
 * Existing projectConstants.js and projectConfig.js
 * contracts require local verification.
 */

import * as projectConstants from "../constants/projectConstants.js";

import * as projectConfiguration from "../config/projectConfig.js";

/* =========================================================
 * 1. Version
 * ======================================================= */

export const PROJECT_VALIDATION_VERSION = "1.0.0";

/* =========================================================
 * 2. Validation operations
 * ======================================================= */

export const PROJECT_VALIDATION_OPERATIONS = Object.freeze({
  CREATE: "create",
  UPDATE: "update",
  DUPLICATE: "duplicate",
  RECORD: "record",
  CATEGORY: "category",
  MATERIAL: "material",
  GEMSTONE: "gemstone",
  TRANSITION: "transition",
  REVISION: "revision",
  WORKSPACE: "workspace",
  GEOMETRY: "geometry",
  RECOVERY: "recovery",
  AUTOSAVE: "autosave",
  SEARCH: "search",
  FILTER: "filter",
  SORT: "sort",
  PAGINATION: "pagination",
  LIST_QUERY: "list-query",
  OWNERSHIP: "ownership",
  PERMISSION: "permission",
});

/* =========================================================
 * 3. Validation error codes
 * ======================================================= */

export const PROJECT_VALIDATION_ERROR_CODES = Object.freeze({
  INVALID_INPUT: "PROJECT_INVALID_INPUT",

  UNKNOWN_OPERATION: "PROJECT_UNKNOWN_OPERATION",

  SCHEMA_UNAVAILABLE: "PROJECT_SCHEMA_UNAVAILABLE",

  INVALID_SCHEMA: "PROJECT_INVALID_SCHEMA",

  SCHEMA_VALIDATION_FAILED: "PROJECT_SCHEMA_VALIDATION_FAILED",

  SCHEMA_EXECUTION_FAILED: "PROJECT_SCHEMA_EXECUTION_FAILED",

  ASYNC_VALIDATION_REQUIRED: "PROJECT_ASYNC_VALIDATION_REQUIRED",

  CONTRACT_UNAVAILABLE: "PROJECT_CONTRACT_UNAVAILABLE",

  INVALID_CATEGORY: "PROJECT_INVALID_CATEGORY",

  INVALID_PROJECT_TYPE: "PROJECT_INVALID_TYPE",

  INVALID_STATUS: "PROJECT_INVALID_STATUS",

  INVALID_TRANSITION: "PROJECT_INVALID_TRANSITION",

  INVALID_REFERENCE: "PROJECT_INVALID_REFERENCE",

  REFERENCE_NOT_FOUND: "PROJECT_REFERENCE_NOT_FOUND",

  REFERENCE_INACTIVE: "PROJECT_REFERENCE_INACTIVE",

  REFERENCE_UNVERIFIED: "PROJECT_REFERENCE_UNVERIFIED",

  REVISION_LOCKED: "PROJECT_REVISION_LOCKED",

  REVISION_UNVERIFIED: "PROJECT_REVISION_UNVERIFIED",

  REVISION_CONFLICT: "PROJECT_REVISION_CONFLICT",

  PERMISSION_DENIED: "PROJECT_PERMISSION_DENIED",

  OWNERSHIP_DENIED: "PROJECT_OWNERSHIP_DENIED",

  ACCESS_UNVERIFIED: "PROJECT_ACCESS_UNVERIFIED",

  REPOSITORY_UNAVAILABLE: "PROJECT_REPOSITORY_UNAVAILABLE",

  REPOSITORY_READ_ONLY: "PROJECT_REPOSITORY_READ_ONLY",

  INVALID_DATA_SOURCE: "PROJECT_INVALID_DATA_SOURCE",

  MOCK_DATA_CONFLICT: "PROJECT_MOCK_DATA_CONFLICT",

  MOCK_MUTATION_DENIED: "PROJECT_MOCK_MUTATION_DENIED",

  WORKSPACE_UNAVAILABLE: "PROJECT_WORKSPACE_UNAVAILABLE",

  GEOMETRY_UNVERIFIED: "PROJECT_GEOMETRY_UNVERIFIED",

  INVALID_GEOMETRY_METADATA: "PROJECT_INVALID_GEOMETRY_METADATA",

  RECOVERY_CONFLICT: "PROJECT_RECOVERY_CONFLICT",

  RECOVERY_UNAVAILABLE: "PROJECT_RECOVERY_UNAVAILABLE",

  INVALID_SEARCH: "PROJECT_INVALID_SEARCH",

  INVALID_FILTER: "PROJECT_INVALID_FILTER",

  INVALID_SORT: "PROJECT_INVALID_SORT",

  INVALID_PAGINATION: "PROJECT_INVALID_PAGINATION",

  PROTECTED_FIELD: "PROJECT_PROTECTED_FIELD",

  UNSAFE_OBJECT_KEY: "PROJECT_UNSAFE_OBJECT_KEY",

  INVALID_VALIDATOR: "PROJECT_INVALID_VALIDATOR",

  VALIDATION_CANCELLED: "PROJECT_VALIDATION_CANCELLED",

  VALIDATION_FAILED: "PROJECT_VALIDATION_FAILED",
});

/* =========================================================
 * 4. Validation severity
 * ======================================================= */

export const PROJECT_VALIDATION_SEVERITIES = Object.freeze({
  ERROR: "error",
  WARNING: "warning",
  INFO: "info",
});

/* =========================================================
 * 5. Validation defaults
 *
 * These are utility safety limits, not jewellery
 * manufacturing or project business constraints.
 * ======================================================= */

export const PROJECT_VALIDATION_DEFAULTS = Object.freeze({
  abortEarly: false,

  maximumIssues: 100,

  maximumObjectDepth: 32,

  maximumObjectNodes: 20000,

  maximumMessageLength: 500,

  requireSchema: true,

  requireVerifiedReferences: true,

  requireVerifiedProjectAccess: true,

  requireVerifiedRevision: true,

  allowUnknownOperations: false,

  allowUnsafeObjectKeys: false,

  allowUnverifiedSchemaMutation: false,

  exposeInternalErrors: false,
});

/* =========================================================
 * 6. Protected metadata fields
 *
 * These fields must not be assigned directly by
 * ordinary create/update form payloads.
 *
 * The final field list must be reconciled with the
 * existing centralized project schema.
 * ======================================================= */

export const PROJECT_PROTECTED_FIELDS = Object.freeze([
  "id",
  "_id",
  "ownerId",
  "createdBy",
  "updatedBy",
  "createdAt",
  "updatedAt",
  "approvedBy",
  "approvedAt",
  "approvedRevisionId",
  "submittedRevisionId",
  "currentRevisionId",
  "revisionHistory",
  "validationStatus",
  "manufacturingValidated",
  "productionExportApproved",
  "isMock",
  "dataSource",
  "permissions",
  "auditLogs",
]);

const PROTECTED_UPDATE_FIELDS = Object.freeze([
  ...PROJECT_PROTECTED_FIELDS,
  "status",
  "previousStatus",
]);

/* =========================================================
 * 7. Internal utilities
 * ======================================================= */

const BLOCKED_KEYS = new Set(["__proto__", "prototype", "constructor"]);

const KNOWN_OPERATIONS = new Set(Object.values(PROJECT_VALIDATION_OPERATIONS));

const ERROR_CODES = PROJECT_VALIDATION_ERROR_CODES;

const OPERATIONS = PROJECT_VALIDATION_OPERATIONS;

function isPlainObject(value) {
  if (value === null || typeof value !== "object") {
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

function isNonEmptyString(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function isSafeKey(key) {
  return typeof key === "string" && key.length > 0 && !BLOCKED_KEYS.has(key);
}

function isPromiseLike(value) {
  return (
    value !== null && value !== undefined && typeof value.then === "function"
  );
}

function normalizePositiveInteger(value, fallback, maximum) {
  if (!Number.isSafeInteger(value) || value < 1) {
    return fallback;
  }

  return Math.min(value, maximum);
}

function normalizeOptions(options = {}) {
  const source = isPlainObject(options) ? options : {};

  return {
    abortEarly: source.abortEarly === true,

    maximumIssues: normalizePositiveInteger(
      source.maximumIssues,
      PROJECT_VALIDATION_DEFAULTS.maximumIssues,
      1000,
    ),

    maximumObjectDepth: normalizePositiveInteger(
      source.maximumObjectDepth,
      PROJECT_VALIDATION_DEFAULTS.maximumObjectDepth,
      64,
    ),

    maximumObjectNodes: normalizePositiveInteger(
      source.maximumObjectNodes,
      PROJECT_VALIDATION_DEFAULTS.maximumObjectNodes,
      100000,
    ),

    signal: source.signal ?? null,
  };
}

/* =========================================================
 * 8. Safe validation message normalization
 * ======================================================= */

export function sanitizeProjectValidationMessage(
  message,
  fallback = "Project validation failed.",
) {
  if (!isNonEmptyString(message)) {
    return fallback;
  }

  const withoutControlCharacters = Array.from(message)
    .map((character) => {
      const code = character.charCodeAt(0);
      return code <= 31 || code === 127 ? " " : character;
    })
    .join("");

  return (
    withoutControlCharacters
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, PROJECT_VALIDATION_DEFAULTS.maximumMessageLength) || fallback
  );
}

/* =========================================================
 * 9. Field path normalization
 *
 * Example:
 *
 * ['gemstones', 0, 'diameter']
 * becomes:
 * gemstones.0.diameter
 * ======================================================= */

export function normalizeProjectValidationPath(path) {
  if (path === null || path === undefined) {
    return [];
  }

  const segments = Array.isArray(path)
    ? path
    : typeof path === "string"
      ? path.replace(/\[(\d+)\]/g, ".$1").split(".")
      : [];

  const normalized = [];

  for (const segment of segments) {
    if (Number.isSafeInteger(segment) && segment >= 0) {
      normalized.push(segment);

      continue;
    }

    if (typeof segment !== "string" || !isSafeKey(segment)) {
      return [];
    }

    normalized.push(segment);
  }

  return normalized;
}

export function getProjectValidationFieldName(path) {
  return normalizeProjectValidationPath(path).map(String).join(".");
}

/* =========================================================
 * 10. Validation issue factory
 * ======================================================= */

export function createProjectValidationIssue({
  code = ERROR_CODES.VALIDATION_FAILED,

  message = "Project validation failed.",

  path = [],

  severity = PROJECT_VALIDATION_SEVERITIES.ERROR,

  source = "project-validation",
} = {}) {
  const normalizedPath = normalizeProjectValidationPath(path);

  const normalizedSeverity = Object.values(
    PROJECT_VALIDATION_SEVERITIES,
  ).includes(severity)
    ? severity
    : PROJECT_VALIDATION_SEVERITIES.ERROR;

  return {
    code: isNonEmptyString(code) ? code : ERROR_CODES.VALIDATION_FAILED,

    message: sanitizeProjectValidationMessage(message),

    path: normalizedPath,

    field: getProjectValidationFieldName(normalizedPath),

    severity: normalizedSeverity,

    source,
  };
}

/* =========================================================
 * 11. Normalize Zod validation errors
 *
 * Compatible with the standard Zod error.issues
 * contract without importing specific schema exports.
 * ======================================================= */

export function normalizeProjectZodErrors(error, options = {}) {
  const settings = normalizeOptions(options);

  if (!Array.isArray(error?.issues)) {
    return [
      createProjectValidationIssue({
        code: ERROR_CODES.SCHEMA_VALIDATION_FAILED,

        message: "The supplied project data is invalid.",

        source: "zod",
      }),
    ];
  }

  return error.issues.slice(0, settings.maximumIssues).map((issue) =>
    createProjectValidationIssue({
      code: isNonEmptyString(issue.code)
        ? `ZOD_${issue.code.toUpperCase()}`
        : ERROR_CODES.SCHEMA_VALIDATION_FAILED,

      path: issue.path,

      message: issue.message,

      source: "zod",
    }),
  );
}

/* =========================================================
 * 12. Normalize arbitrary validation issues
 * ======================================================= */

export function normalizeProjectValidationIssues(issues, options = {}) {
  const settings = normalizeOptions(options);

  if (!Array.isArray(issues)) {
    return [];
  }

  const normalized = [];
  const seen = new Set();

  for (const issue of issues) {
    const item = createProjectValidationIssue(
      typeof issue === "string"
        ? { message: issue }
        : isPlainObject(issue)
          ? issue
          : {},
    );

    const key = JSON.stringify([
      item.code,
      item.field,
      item.message,
      item.severity,
    ]);

    if (seen.has(key)) {
      continue;
    }

    seen.add(key);
    normalized.push(item);

    if (normalized.length >= settings.maximumIssues) {
      break;
    }
  }

  return normalized;
}

/* =========================================================
 * 13. Material UI field errors
 * ======================================================= */

export function createProjectFieldErrors(issues = []) {
  const errors = Object.create(null);

  normalizeProjectValidationIssues(issues)
    .filter((issue) => issue.severity === PROJECT_VALIDATION_SEVERITIES.ERROR)
    .forEach((issue) => {
      if (!issue.field || !isSafeKey(issue.field)) {
        return;
      }

      if (!hasOwn(errors, issue.field)) {
        errors[issue.field] = issue.message;
      }
    });

  return errors;
}

export function createProjectFieldErrorGroups(issues = []) {
  const groups = Object.create(null);

  normalizeProjectValidationIssues(issues)
    .filter((issue) => issue.severity === PROJECT_VALIDATION_SEVERITIES.ERROR)
    .forEach((issue) => {
      if (!issue.field) {
        return;
      }

      if (!hasOwn(groups, issue.field)) {
        groups[issue.field] = [];
      }

      groups[issue.field].push(issue.message);
    });

  return groups;
}

export function getProjectFieldError(validation, field) {
  const key = getProjectValidationFieldName(field);

  if (!key || !hasOwn(validation?.fieldErrors, key)) {
    return "";
  }

  return validation.fieldErrors[key];
}

export function hasProjectFieldError(validation, field) {
  return Boolean(getProjectFieldError(validation, field));
}

export function getProjectMuiFieldProps(
  validation,
  field,
  { helperText = "", showError = true } = {},
) {
  const message = getProjectFieldError(validation, field);

  return {
    error: showError === true && Boolean(message),

    helperText: showError === true && message ? message : helperText,
  };
}

/* =========================================================
 * 14. Validation result factory
 * ======================================================= */

export function createProjectValidationResult({
  operation = null,

  data = null,

  issues = [],

  schemaAvailable = false,

  schemaValidated = false,

  cancelled = false,

  options = {},
} = {}) {
  /*
   * Determine validity before applying display limits.
   * An error must not disappear merely because the
   * maximum displayed issue count was reached.
   */

  const allIssues = Array.isArray(issues)
    ? issues.map((issue) => createProjectValidationIssue(issue))
    : [];

  const valid =
    !cancelled &&
    !allIssues.some(
      (issue) => issue.severity === PROJECT_VALIDATION_SEVERITIES.ERROR,
    );

  const normalized = normalizeProjectValidationIssues(allIssues, options);

  const errors = normalized.filter(
    (issue) => issue.severity === PROJECT_VALIDATION_SEVERITIES.ERROR,
  );

  const warnings = normalized.filter(
    (issue) => issue.severity === PROJECT_VALIDATION_SEVERITIES.WARNING,
  );

  const formErrors = errors
    .filter((issue) => !issue.field)
    .map((issue) => issue.message);

  return {
    operation,

    valid,

    success: valid,

    data: valid ? data : null,

    issues: normalized,

    errors,

    warnings,

    fieldErrors: createProjectFieldErrors(errors),

    fieldErrorGroups: createProjectFieldErrorGroups(errors),

    formErrors,

    firstError:
      errors[0]?.message ?? (valid ? null : "Project validation failed."),

    firstErrorField: errors.find((issue) => issue.field)?.field ?? null,

    schemaAvailable,

    schemaValidated,

    cancelled,

    truncated: allIssues.length > normalized.length,

    authorizationVerified: false,

    manufacturingCertified: false,
  };
}

function failure(operation, code, message, path = [], options = {}) {
  return createProjectValidationResult({
    operation,

    issues: [
      createProjectValidationIssue({
        code,
        message,
        path,
      }),
    ],

    options,
  });
}

function cancelledResult(operation, options) {
  return createProjectValidationResult({
    operation,

    cancelled: true,

    issues: [
      createProjectValidationIssue({
        code: ERROR_CODES.VALIDATION_CANCELLED,

        message: "Project validation was cancelled.",
      }),
    ],

    options,
  });
}

/* =========================================================
 * 15. Validation error class
 * ======================================================= */

export class ProjectValidationError extends Error {
  constructor(result) {
    super(result?.firstError ?? "Project validation failed.");

    this.name = "ProjectValidationError";

    this.code = result?.errors?.[0]?.code ?? ERROR_CODES.VALIDATION_FAILED;

    this.result = result;

    this.fieldErrors = result?.fieldErrors ?? Object.create(null);
  }
}

export function assertValidProjectResult(result) {
  if (result?.valid !== true) {
    throw new ProjectValidationError(result);
  }

  return result.data;
}

/* =========================================================
 * 16. Safe input inspection
 *
 * Prevent cyclic objects, unsafe keys, accessors,
 * non-finite numbers and unsupported object types
 * from reaching the schema validation pipeline.
 *
 * Date objects are permitted for existing schemas
 * that explicitly support them.
 * ======================================================= */

export function inspectProjectValidationInput(input, options = {}) {
  const settings = normalizeOptions(options);

  const ancestors = new WeakSet();

  const issues = [];

  let visitedNodes = 0;
  let limitReached = false;

  const addIssue = (code, message, path) => {
    if (issues.length >= settings.maximumIssues) {
      return;
    }

    issues.push(
      createProjectValidationIssue({
        code,
        message,
        path,
      }),
    );
  };

  function visit(value, path, depth) {
    if (limitReached || (settings.abortEarly && issues.length > 0)) {
      return;
    }

    visitedNodes += 1;

    if (visitedNodes > settings.maximumObjectNodes) {
      limitReached = true;

      addIssue(
        ERROR_CODES.INVALID_INPUT,

        "Project data exceeds the supported input size.",

        path,
      );

      return;
    }

    if (depth > settings.maximumObjectDepth) {
      addIssue(
        ERROR_CODES.INVALID_INPUT,

        "Project data exceeds the supported nesting depth.",

        path,
      );

      return;
    }

    if (
      value === null ||
      value === undefined ||
      typeof value === "string" ||
      typeof value === "boolean"
    ) {
      return;
    }

    if (typeof value === "number") {
      if (!Number.isFinite(value)) {
        addIssue(
          ERROR_CODES.INVALID_INPUT,

          "Numeric values must be finite.",

          path,
        );
      }

      return;
    }

    if (value instanceof Date) {
      if (Number.isNaN(value.getTime())) {
        addIssue(
          ERROR_CODES.INVALID_INPUT,

          "Invalid date value.",

          path,
        );
      }

      return;
    }

    if (!Array.isArray(value) && !isPlainObject(value)) {
      addIssue(
        ERROR_CODES.INVALID_INPUT,

        "Unsupported project data value.",

        path,
      );

      return;
    }

    if (ancestors.has(value)) {
      addIssue(
        ERROR_CODES.INVALID_INPUT,

        "Circular project data is not permitted.",

        path,
      );

      return;
    }

    ancestors.add(value);

    try {
      const descriptors = Object.getOwnPropertyDescriptors(value);

      for (const [key, descriptor] of Object.entries(descriptors)) {
        if (Array.isArray(value) && key === "length") {
          continue;
        }

        if (!isSafeKey(key)) {
          addIssue(
            ERROR_CODES.UNSAFE_OBJECT_KEY,

            "Unsafe project data field.",

            path,
          );

          continue;
        }

        const childPath = [...path, key];

        if (
          typeof descriptor.get === "function" ||
          typeof descriptor.set === "function"
        ) {
          addIssue(
            ERROR_CODES.INVALID_INPUT,

            "Accessor properties are not permitted.",

            childPath,
          );

          continue;
        }

        visit(descriptor.value, childPath, depth + 1);

        if (limitReached || (settings.abortEarly && issues.length > 0)) {
          break;
        }
      }
    } finally {
      ancestors.delete(value);
    }
  }

  try {
    visit(input, [], 0);
  } catch {
    addIssue(
      ERROR_CODES.INVALID_INPUT,

      "Project input could not be inspected safely.",

      [],
    );
  }

  return {
    valid: issues.length === 0 && !limitReached,

    issues,

    visitedNodes,

    limitReached,
  };
}

/* =========================================================
 * 17. Explicit schema injection
 *
 * No global mutable schema registry.
 *
 * No assumed named exports from project.schema.js.
 *
 * Consumers must supply the actual verified schemas.
 * ======================================================= */

export function isProjectValidationSchema(schema) {
  return (
    schema !== null &&
    schema !== undefined &&
    typeof schema.safeParse === "function"
  );
}

export function isAsyncProjectValidationSchema(schema) {
  return (
    isProjectValidationSchema(schema) &&
    typeof schema.safeParseAsync === "function"
  );
}

export function createProjectSchemaRegistry(schemas = {}) {
  if (!isPlainObject(schemas)) {
    throw new TypeError("Project schemas must be supplied as an object.");
  }

  const registry = Object.create(null);

  for (const [operation, schema] of Object.entries(schemas)) {
    if (!isSafeKey(operation) || !KNOWN_OPERATIONS.has(operation)) {
      throw new TypeError(`Unknown schema operation: ${operation}`);
    }

    if (!isProjectValidationSchema(schema)) {
      throw new TypeError(`Invalid schema for operation: ${operation}`);
    }

    registry[operation] = schema;
  }

  return Object.freeze(registry);
}

export const EMPTY_PROJECT_SCHEMA_REGISTRY = createProjectSchemaRegistry();

export function resolveProjectValidationSchema(
  operation,
  registry = EMPTY_PROJECT_SCHEMA_REGISTRY,
) {
  if (!KNOWN_OPERATIONS.has(operation) || !hasOwn(registry, operation)) {
    return null;
  }

  const schema = registry[operation];

  return isProjectValidationSchema(schema) ? schema : null;
}

/* =========================================================
 * 18. Schema execution result normalization
 * ======================================================= */

function normalizeSchemaResult(operation, result, options) {
  if (result?.success === true && hasOwn(result, "data")) {
    const inspection = inspectProjectValidationInput(result.data, options);

    return createProjectValidationResult({
      operation,

      data: result.data,

      issues: inspection.issues,

      schemaAvailable: true,

      schemaValidated: inspection.valid,

      options,
    });
  }

  if (result?.success === false) {
    return createProjectValidationResult({
      operation,

      issues: normalizeProjectZodErrors(result.error, options),

      schemaAvailable: true,

      schemaValidated: false,

      options,
    });
  }

  return failure(
    operation,

    ERROR_CODES.INVALID_SCHEMA,

    "The schema returned an invalid validation result.",

    [],

    options,
  );
}

/* =========================================================
 * 19. Synchronous schema validation
 * ======================================================= */

export function validateProjectSchemaSync(
  operation,
  input,
  { schemas = EMPTY_PROJECT_SCHEMA_REGISTRY, ...options } = {},
) {
  const settings = normalizeOptions(options);

  if (settings.signal?.aborted) {
    return cancelledResult(operation, settings);
  }

  if (!KNOWN_OPERATIONS.has(operation)) {
    return failure(
      operation,

      ERROR_CODES.UNKNOWN_OPERATION,

      "Unknown project validation operation.",

      [],

      settings,
    );
  }

  const schema = resolveProjectValidationSchema(operation, schemas);

  if (!schema) {
    return failure(
      operation,

      ERROR_CODES.SCHEMA_UNAVAILABLE,

      "The required project schema has not been configured.",

      [],

      settings,
    );
  }

  const inspection = inspectProjectValidationInput(input, settings);

  if (!inspection.valid) {
    return createProjectValidationResult({
      operation,

      issues: inspection.issues,

      schemaAvailable: true,

      options: settings,
    });
  }

  try {
    const result = schema.safeParse(input);

    if (isPromiseLike(result)) {
      /*
       * Avoid an unhandled rejection from a
       * nonstandard asynchronous schema adapter.
       */

      Promise.resolve(result).catch(() => {});

      return failure(
        operation,

        ERROR_CODES.ASYNC_VALIDATION_REQUIRED,

        "This schema requires asynchronous validation.",

        [],

        settings,
      );
    }

    return normalizeSchemaResult(operation, result, settings);
  } catch {
    /*
     * Do not expose exception details or guess
     * whether an internal exception is a Zod
     * asynchronous refinement error.
     */

    return failure(
      operation,

      ERROR_CODES.SCHEMA_EXECUTION_FAILED,

      "Schema validation could not complete. Verify the schema contract or use asynchronous validation.",

      [],

      settings,
    );
  }
}

/* =========================================================
 * 20. Asynchronous schema validation
 *
 * AbortSignal prevents accepting cancelled results.
 * It does not forcibly interrupt Zod refinements.
 * ======================================================= */

export async function validateProjectSchemaAsync(
  operation,
  input,
  { schemas = EMPTY_PROJECT_SCHEMA_REGISTRY, ...options } = {},
) {
  const settings = normalizeOptions(options);

  if (settings.signal?.aborted) {
    return cancelledResult(operation, settings);
  }

  if (!KNOWN_OPERATIONS.has(operation)) {
    return failure(
      operation,

      ERROR_CODES.UNKNOWN_OPERATION,

      "Unknown project validation operation.",

      [],

      settings,
    );
  }

  const schema = resolveProjectValidationSchema(operation, schemas);

  if (!schema) {
    return failure(
      operation,

      ERROR_CODES.SCHEMA_UNAVAILABLE,

      "The required project schema has not been configured.",

      [],

      settings,
    );
  }

  const inspection = inspectProjectValidationInput(input, settings);

  if (!inspection.valid) {
    return createProjectValidationResult({
      operation,

      issues: inspection.issues,

      schemaAvailable: true,

      options: settings,
    });
  }

  try {
    const result = isAsyncProjectValidationSchema(schema)
      ? await schema.safeParseAsync(input)
      : await schema.safeParse(input);

    if (settings.signal?.aborted) {
      return cancelledResult(operation, settings);
    }

    return normalizeSchemaResult(operation, result, settings);
  } catch {
    if (settings.signal?.aborted) {
      return cancelledResult(operation, settings);
    }

    return failure(
      operation,

      ERROR_CODES.SCHEMA_EXECUTION_FAILED,

      "Asynchronous project schema validation failed.",

      [],

      settings,
    );
  }
}

/* =========================================================
 * 21. Existing project contract resolution
 *
 * Namespace imports avoid assuming that named
 * exports are available.
 *
 * Missing helpers produce explicit validation
 * failures instead of permissive fallbacks.
 * ======================================================= */

function resolveContractFunction(namespace, name) {
  return typeof namespace?.[name] === "function" ? namespace[name] : null;
}

function getProjectConfiguration() {
  return (
    projectConfiguration.default ?? projectConfiguration.projectConfig ?? null
  );
}

function missingContractIssue(name) {
  return createProjectValidationIssue({
    code: ERROR_CODES.CONTRACT_UNAVAILABLE,

    message: `Required project contract is unavailable: ${name}.`,

    source: "project-contract",
  });
}

/* =========================================================
 * 22. Category and project type validation
 *
 * Existing category/type relationships remain
 * authoritative in projectConstants.js.
 * ======================================================= */

export function validateProjectCategoryAndType(category, type) {
  const issues = [];

  const isCategory = resolveContractFunction(
    projectConstants,
    "isProjectCategory",
  );

  const isTypeAllowed = resolveContractFunction(
    projectConstants,
    "isProjectTypeAllowed",
  );

  if (!isCategory || !isTypeAllowed) {
    return createProjectValidationResult({
      operation: OPERATIONS.CATEGORY,

      issues: [missingContractIssue("category/type validation")],
    });
  }

  try {
    if (isCategory(category) !== true) {
      issues.push(
        createProjectValidationIssue({
          code: ERROR_CODES.INVALID_CATEGORY,

          path: ["category"],

          message: "Select a valid jewellery category.",
        }),
      );
    } else if (isTypeAllowed(category, type) !== true) {
      issues.push(
        createProjectValidationIssue({
          code: ERROR_CODES.INVALID_PROJECT_TYPE,

          path: ["type"],

          message:
            "The selected project type is not valid for this jewellery category.",
        }),
      );
    }
  } catch {
    issues.push(missingContractIssue("category/type validation execution"));
  }

  return createProjectValidationResult({
    operation: OPERATIONS.CATEGORY,

    data: {
      category,
      type,
    },

    issues,
  });
}

/* =========================================================
 * 23. Protected field validation
 * ======================================================= */

export function validateProjectProtectedFields(
  input,
  { operation = OPERATIONS.UPDATE } = {},
) {
  if (!isPlainObject(input)) {
    return failure(
      operation,

      ERROR_CODES.INVALID_INPUT,

      "Project input must be an object.",
    );
  }

  const fields =
    operation === OPERATIONS.CREATE
      ? PROJECT_PROTECTED_FIELDS
      : PROTECTED_UPDATE_FIELDS;

  const issues = fields
    .filter((field) => hasOwn(input, field))
    .map((field) =>
      createProjectValidationIssue({
        code: ERROR_CODES.PROTECTED_FIELD,

        path: [field],

        message:
          "This field is managed by the project system and cannot be assigned directly.",
      }),
    );

  return createProjectValidationResult({
    operation,

    data: input,

    issues,
  });
}

/* =========================================================
 * 24. Project status validation
 * ======================================================= */

export function validateProjectStatus(status) {
  const isStatus = resolveContractFunction(projectConstants, "isProjectStatus");

  if (!isStatus) {
    return failure(
      OPERATIONS.RECORD,

      ERROR_CODES.CONTRACT_UNAVAILABLE,

      "Project status validation is unavailable.",

      ["status"],
    );
  }

  try {
    if (isStatus(status) === true) {
      return createProjectValidationResult({
        operation: OPERATIONS.RECORD,

        data: status,
      });
    }
  } catch {
    return failure(
      OPERATIONS.RECORD,

      ERROR_CODES.CONTRACT_UNAVAILABLE,

      "Project status validation could not complete.",

      ["status"],
    );
  }

  return failure(
    OPERATIONS.RECORD,

    ERROR_CODES.INVALID_STATUS,

    "Invalid project lifecycle status.",

    ["status"],
  );
}

/* =========================================================
 * 25. Material and gemstone reference validation
 *
 * Reference shape is validated by injected schemas.
 * Actual existence is checked by explicitly injected
 * repository lookup functions.
 *
 * No database or network request is created here.
 * ======================================================= */

export async function validateProjectReference(
  reference,
  {
    operation,

    schemas = EMPTY_PROJECT_SCHEMA_REGISTRY,

    lookup,

    getReferenceId,

    isReferenceActive,

    verifyReferenceAccess,

    signal,

    path = [],
  } = {},
) {
  if (operation !== OPERATIONS.MATERIAL && operation !== OPERATIONS.GEMSTONE) {
    return failure(
      operation,

      ERROR_CODES.UNKNOWN_OPERATION,

      "Unsupported project reference type.",

      path,
    );
  }

  const parsed = await validateProjectSchemaAsync(
    operation,

    reference,

    {
      schemas,
      signal,
    },
  );

  if (!parsed.valid) {
    return parsed;
  }

  if (
    typeof lookup !== "function" ||
    typeof getReferenceId !== "function" ||
    typeof isReferenceActive !== "function" ||
    typeof verifyReferenceAccess !== "function"
  ) {
    return failure(
      operation,

      ERROR_CODES.REFERENCE_UNVERIFIED,

      "Reference lookup and access validation are unavailable.",

      path,
    );
  }

  try {
    if (signal?.aborted) {
      return cancelledResult(operation, { signal });
    }

    const referenceId = getReferenceId(parsed.data);

    if (!isNonEmptyString(referenceId)) {
      return failure(
        operation,

        ERROR_CODES.INVALID_REFERENCE,

        "The reference identifier is invalid.",

        path,
      );
    }

    const record = await lookup(referenceId, { signal });

    if (signal?.aborted) {
      return cancelledResult(operation, { signal });
    }

    if (!record) {
      return failure(
        operation,

        ERROR_CODES.REFERENCE_NOT_FOUND,

        "The selected reference is unavailable.",

        path,
      );
    }

    if ((await verifyReferenceAccess(record)) !== true) {
      return failure(
        operation,

        ERROR_CODES.PERMISSION_DENIED,

        "The selected reference is unavailable.",

        path,
      );
    }

    if ((await isReferenceActive(record)) !== true) {
      return failure(
        operation,

        ERROR_CODES.REFERENCE_INACTIVE,

        "The selected reference is inactive.",

        path,
      );
    }

    if (signal?.aborted) {
      return cancelledResult(operation, { signal });
    }

    return createProjectValidationResult({
      operation,

      data: parsed.data,

      schemaAvailable: true,

      schemaValidated: true,
    });
  } catch {
    if (signal?.aborted) {
      return cancelledResult(operation, { signal });
    }

    return failure(
      operation,

      ERROR_CODES.REFERENCE_UNVERIFIED,

      "The selected reference could not be verified.",

      path,
    );
  }
}

export function validateProjectMaterialReference(reference, options = {}) {
  return validateProjectReference(
    reference,

    {
      ...options,

      operation: OPERATIONS.MATERIAL,
    },
  );
}

export function validateProjectGemstoneReference(reference, options = {}) {
  return validateProjectReference(
    reference,

    {
      ...options,

      operation: OPERATIONS.GEMSTONE,
    },
  );
}

/* =========================================================
 * 26. Project revision protection
 *
 * A verified revision context must be supplied
 * by the future repository integration.
 *
 * No revision identifiers are generated here.
 * ======================================================= */

export function validateProjectRevisionProtection(
  project,
  {
    revisionVerified = false,

    expectedRevisionId = null,

    currentRevisionId = null,

    revisionLocked = null,

    submittedRevision = null,

    approvedRevision = null,
  } = {},
) {
  const operation = OPERATIONS.REVISION;

  if (!isPlainObject(project)) {
    return failure(
      operation,

      ERROR_CODES.INVALID_INPUT,

      "A valid project record is required.",
    );
  }

  const configuration = getProjectConfiguration();

  const editableStatuses = configuration?.lifecycle?.editableStatuses;

  if (!Array.isArray(editableStatuses)) {
    return failure(
      operation,

      ERROR_CODES.CONTRACT_UNAVAILABLE,

      "Project revision policy is unavailable.",
    );
  }

  if (
    revisionVerified !== true ||
    typeof revisionLocked !== "boolean" ||
    typeof submittedRevision !== "boolean" ||
    typeof approvedRevision !== "boolean"
  ) {
    return failure(
      operation,

      ERROR_CODES.REVISION_UNVERIFIED,

      "The current project revision has not been verified.",
    );
  }

  if (
    revisionLocked ||
    submittedRevision ||
    approvedRevision ||
    !editableStatuses.includes(project.status)
  ) {
    return failure(
      operation,

      ERROR_CODES.REVISION_LOCKED,

      "The current project revision cannot be modified.",

      ["revision"],
    );
  }

  if (
    !isNonEmptyString(expectedRevisionId) ||
    !isNonEmptyString(currentRevisionId) ||
    expectedRevisionId !== currentRevisionId
  ) {
    return failure(
      operation,

      ERROR_CODES.REVISION_CONFLICT,

      "The project revision has changed. Refresh the project before continuing.",

      ["revision"],
    );
  }

  return createProjectValidationResult({
    operation,

    data: {
      revisionId: currentRevisionId,
    },
  });
}

/* =========================================================
 * 27. Project ownership and access validation
 *
 * This is a frontend availability check only.
 *
 * Project access must eventually be enforced by
 * backend authorization and repository policies.
 * ======================================================= */

export function validateProjectOwnership(
  project,
  {
    identity,

    projectAccessVerified = false,

    verifyOwnership,
  } = {},
) {
  const operation = OPERATIONS.OWNERSHIP;

  if (!isPlainObject(project) || !isPlainObject(identity)) {
    return failure(
      operation,

      ERROR_CODES.INVALID_INPUT,

      "Project and identity information are required.",
    );
  }

  if (
    identity.authenticated !== true ||
    projectAccessVerified !== true ||
    typeof verifyOwnership !== "function"
  ) {
    return failure(
      operation,

      ERROR_CODES.ACCESS_UNVERIFIED,

      "Project ownership or access has not been verified.",
    );
  }

  try {
    const allowed = verifyOwnership(project, identity);

    if (isPromiseLike(allowed)) {
      Promise.resolve(allowed).catch(() => {});

      return failure(
        operation,

        ERROR_CODES.ASYNC_VALIDATION_REQUIRED,

        "Ownership verification requires asynchronous validation.",
      );
    }

    if (allowed !== true) {
      return failure(
        operation,

        ERROR_CODES.OWNERSHIP_DENIED,

        "You do not have access to this project.",
      );
    }

    return createProjectValidationResult({
      operation,

      data: true,
    });
  } catch {
    return failure(
      operation,

      ERROR_CODES.ACCESS_UNVERIFIED,

      "Project ownership could not be verified.",
    );
  }
}

/* =========================================================
 * 28. Project permission validation
 *
 * Existing projectConfig.js permission evaluator
 * remains authoritative for UI availability.
 * ======================================================= */

export function validateProjectPermission(permission, identity) {
  const operation = OPERATIONS.PERMISSION;

  const hasPermission = resolveContractFunction(
    projectConfiguration,
    "hasConfiguredProjectPermission",
  );

  if (!hasPermission) {
    return failure(
      operation,

      ERROR_CODES.CONTRACT_UNAVAILABLE,

      "Project permission configuration is unavailable.",
    );
  }

  try {
    if (hasPermission(permission, identity) !== true) {
      return failure(
        operation,

        ERROR_CODES.PERMISSION_DENIED,

        "You do not have permission to perform this project operation.",
      );
    }

    return createProjectValidationResult({
      operation,

      data: true,
    });
  } catch {
    return failure(
      operation,

      ERROR_CODES.PERMISSION_DENIED,

      "Project permissions could not be verified.",
    );
  }
}

/* =========================================================
 * 29. Repository source validation
 * ======================================================= */

export function validateProjectRepositorySource(
  source,
  { requireWrite = false } = {},
) {
  const resolveRepository = resolveContractFunction(
    projectConfiguration,
    "resolveProjectRepository",
  );

  if (!resolveRepository || !isNonEmptyString(source)) {
    return failure(
      OPERATIONS.RECORD,

      ERROR_CODES.INVALID_DATA_SOURCE,

      "A verified project repository source is required.",
    );
  }

  try {
    const repository = resolveRepository(source);

    if (
      repository?.available !== true ||
      repository.source !== source ||
      repository.canRead !== true
    ) {
      return failure(
        OPERATIONS.RECORD,

        ERROR_CODES.REPOSITORY_UNAVAILABLE,

        "The selected project repository is unavailable.",
      );
    }

    if (requireWrite && repository.isMock === true) {
      return failure(
        OPERATIONS.RECORD,

        ERROR_CODES.MOCK_MUTATION_DENIED,

        "Mock project records cannot be modified.",
      );
    }

    if (requireWrite && repository.canWrite !== true) {
      return failure(
        OPERATIONS.RECORD,

        ERROR_CODES.REPOSITORY_READ_ONLY,

        "The selected project repository is read-only.",
      );
    }

    return createProjectValidationResult({
      operation: OPERATIONS.RECORD,

      data: repository,
    });
  } catch {
    return failure(
      OPERATIONS.RECORD,

      ERROR_CODES.REPOSITORY_UNAVAILABLE,

      "Project repository availability could not be verified.",
    );
  }
}

/* =========================================================
 * 30. Mock and real data isolation
 *
 * Record classification is delegated to
 * projectConfig.js.
 * ======================================================= */

export function validateProjectDataIsolation(
  project,
  {
    expectedSource,

    requireWrite = false,
  } = {},
) {
  const getDataSource = resolveContractFunction(
    projectConfiguration,
    "getProjectRecordDataSource",
  );

  if (
    !getDataSource ||
    !isPlainObject(project) ||
    !isNonEmptyString(expectedSource)
  ) {
    return failure(
      OPERATIONS.RECORD,

      ERROR_CODES.INVALID_DATA_SOURCE,

      "Project data source could not be verified.",
    );
  }

  try {
    const source = getDataSource(project);

    const unavailable = projectConstants.PROJECT_DATA_SOURCES?.UNAVAILABLE;

    if (
      !isNonEmptyString(unavailable) ||
      !isNonEmptyString(source) ||
      source === unavailable
    ) {
      return failure(
        OPERATIONS.RECORD,

        ERROR_CODES.INVALID_DATA_SOURCE,

        "The project contains invalid or conflicting source metadata.",
      );
    }

    if (source !== expectedSource) {
      return failure(
        OPERATIONS.RECORD,

        ERROR_CODES.MOCK_DATA_CONFLICT,

        "Project records from different repositories cannot be combined.",
      );
    }

    return validateProjectRepositorySource(
      source,

      {
        requireWrite,
      },
    );
  } catch {
    return failure(
      OPERATIONS.RECORD,

      ERROR_CODES.INVALID_DATA_SOURCE,

      "Project source isolation could not be verified.",
    );
  }
}

/* =========================================================
 * 31. Lifecycle transition validation
 *
 * Transition definitions are not duplicated.
 *
 * projectConfig.js evaluates existing transition
 * rules, permissions and repository availability.
 * ======================================================= */

export function validateProjectLifecycleTransition(
  project,
  nextStatus,
  context = {},
) {
  const operation = OPERATIONS.TRANSITION;

  const evaluateTransition = resolveContractFunction(
    projectConfiguration,
    "evaluateProjectTransitionAvailability",
  );

  if (!evaluateTransition) {
    return failure(
      operation,

      ERROR_CODES.CONTRACT_UNAVAILABLE,

      "Project lifecycle validation is unavailable.",
    );
  }

  if (!isPlainObject(project)) {
    return failure(
      operation,

      ERROR_CODES.INVALID_INPUT,

      "A valid project record is required.",
    );
  }

  const currentStatusResult = validateProjectStatus(project.status);

  const nextStatusResult = validateProjectStatus(nextStatus);

  if (!currentStatusResult.valid || !nextStatusResult.valid) {
    return createProjectValidationResult({
      operation,

      issues: [...currentStatusResult.issues, ...nextStatusResult.issues],
    });
  }

  try {
    const availability = evaluateTransition(project, nextStatus, context);

    if (availability?.available !== true) {
      return failure(
        operation,

        ERROR_CODES.INVALID_TRANSITION,

        "The requested lifecycle transition is unavailable or has unmet requirements.",

        ["status"],
      );
    }

    return createProjectValidationResult({
      operation,

      data: {
        previousStatus: project.status,

        nextStatus,

        transition: availability.transition,
      },
    });
  } catch {
    return failure(
      operation,

      ERROR_CODES.INVALID_TRANSITION,

      "The project lifecycle transition could not be verified.",

      ["status"],
    );
  }
}

/* =========================================================
 * 32. Project action availability validation
 * ======================================================= */

export function validateProjectAction(action, context = {}) {
  const evaluateAction = resolveContractFunction(
    projectConfiguration,
    "evaluateProjectActionAvailability",
  );

  if (!evaluateAction || !isNonEmptyString(action)) {
    return failure(
      null,

      ERROR_CODES.CONTRACT_UNAVAILABLE,

      "Project action configuration is unavailable.",
    );
  }

  try {
    const availability = evaluateAction(
      action,

      {
        ...context,

        requireNavigation: false,
      },
    );

    if (availability?.available !== true) {
      return failure(
        null,

        ERROR_CODES.PERMISSION_DENIED,

        "The requested project operation is unavailable.",
      );
    }

    return createProjectValidationResult({
      data: availability,
    });
  } catch {
    return failure(
      null,

      ERROR_CODES.PERMISSION_DENIED,

      "Project action availability could not be verified.",
    );
  }
}

/* =========================================================
 * 33. CAD workspace metadata validation
 *
 * Schema validation is separate from actual
 * CAD workspace availability.
 * ======================================================= */

export function validateProjectWorkspaceMetadata(metadata, options = {}) {
  return validateProjectSchemaSync(
    OPERATIONS.WORKSPACE,

    metadata,

    options,
  );
}

export function validateProjectWorkspaceAccess() {
  const getAvailability = resolveContractFunction(
    projectConfiguration,
    "getProjectWorkspaceAvailability",
  );

  if (!getAvailability) {
    return failure(
      OPERATIONS.WORKSPACE,

      ERROR_CODES.CONTRACT_UNAVAILABLE,

      "CAD workspace configuration is unavailable.",
    );
  }

  try {
    const availability = getAvailability();

    if (availability?.available !== true) {
      return failure(
        OPERATIONS.WORKSPACE,

        ERROR_CODES.WORKSPACE_UNAVAILABLE,

        "The CAD workspace has not been implemented and verified.",
      );
    }

    return createProjectValidationResult({
      operation: OPERATIONS.WORKSPACE,

      data: availability,
    });
  } catch {
    return failure(
      OPERATIONS.WORKSPACE,

      ERROR_CODES.WORKSPACE_UNAVAILABLE,

      "CAD workspace availability could not be verified.",
    );
  }
}

/* =========================================================
 * 34. CAD geometry metadata validation
 *
 * No tessellation or exact B-rep validation
 * is performed by this utility.
 * ======================================================= */

export function validateProjectGeometryMetadata(
  metadata,
  {
    requireExactGeometry = false,

    ...options
  } = {},
) {
  const result = validateProjectSchemaSync(
    OPERATIONS.GEOMETRY,

    metadata,

    options,
  );

  if (!result.valid || !requireExactGeometry) {
    return result;
  }

  /*
   * Exact geometry requires independent verification
   * from the future CAD kernel integration.
   *
   * Metadata flags alone are not sufficient.
   */

  return failure(
    OPERATIONS.GEOMETRY,

    ERROR_CODES.GEOMETRY_UNVERIFIED,

    "Exact CAD geometry requires verified kernel validation.",
  );
}

/* =========================================================
 * 35. Recovery metadata validation
 *
 * Field names are obtained through explicit
 * identity adapters instead of guessing the
 * existing recovery schema structure.
 * ======================================================= */

export function validateProjectRecoveryMetadata(
  recovery,
  {
    project,

    expectedSource,

    getRecoveryIdentity,

    getProjectIdentity,

    ...options
  } = {},
) {
  const result = validateProjectSchemaSync(
    OPERATIONS.RECOVERY,

    recovery,

    options,
  );

  if (!result.valid) {
    return result;
  }

  const configuration = getProjectConfiguration();

  if (configuration?.recovery?.recoveryEnabled !== true) {
    return failure(
      OPERATIONS.RECOVERY,

      ERROR_CODES.RECOVERY_UNAVAILABLE,

      "Project recovery integration is unavailable.",
    );
  }

  if (
    typeof getRecoveryIdentity !== "function" ||
    typeof getProjectIdentity !== "function" ||
    !isPlainObject(project)
  ) {
    return failure(
      OPERATIONS.RECOVERY,

      ERROR_CODES.RECOVERY_CONFLICT,

      "Recovery identity verification is unavailable.",
    );
  }

  const sourceValidation = validateProjectDataIsolation(
    project,

    {
      expectedSource,

      requireWrite: true,
    },
  );

  if (!sourceValidation.valid) {
    return sourceValidation;
  }

  try {
    const recoveredIdentity = getRecoveryIdentity(result.data);

    const projectIdentity = getProjectIdentity(project);

    /*
     * These are adapter output fields.
     * They are not assumed source schema fields.
     */

    if (
      !isPlainObject(recoveredIdentity) ||
      !isPlainObject(projectIdentity) ||
      !isNonEmptyString(recoveredIdentity.projectId) ||
      !isNonEmptyString(recoveredIdentity.revisionId) ||
      recoveredIdentity.projectId !== projectIdentity.projectId ||
      recoveredIdentity.revisionId !== projectIdentity.revisionId ||
      recoveredIdentity.dataSource !== expectedSource ||
      projectIdentity.dataSource !== expectedSource ||
      projectIdentity.revisionLocked !== false
    ) {
      return failure(
        OPERATIONS.RECOVERY,

        ERROR_CODES.RECOVERY_CONFLICT,

        "Recovery data does not match an editable project revision.",
      );
    }

    return result;
  } catch {
    return failure(
      OPERATIONS.RECOVERY,

      ERROR_CODES.RECOVERY_CONFLICT,

      "Recovery data could not be verified.",
    );
  }
}

/* =========================================================
 * 36. Autosave metadata validation
 * ======================================================= */

export function validateProjectAutosaveMetadata(
  metadata,
  {
    project,

    revisionContext = {},

    expectedSource,

    ...options
  } = {},
) {
  const result = validateProjectSchemaSync(
    OPERATIONS.AUTOSAVE,

    metadata,

    options,
  );

  if (!result.valid) {
    return result;
  }

  const configuration = getProjectConfiguration();

  if (configuration?.recovery?.autosaveEnabled !== true) {
    return failure(
      OPERATIONS.AUTOSAVE,

      ERROR_CODES.RECOVERY_UNAVAILABLE,

      "Project autosave integration is unavailable.",
    );
  }

  const revisionValidation = validateProjectRevisionProtection(
    project,

    revisionContext,
  );

  const sourceValidation = validateProjectDataIsolation(
    project,

    {
      expectedSource,

      requireWrite: true,
    },
  );

  return createProjectValidationResult({
    operation: OPERATIONS.AUTOSAVE,

    data: result.data,

    issues: [...revisionValidation.issues, ...sourceValidation.issues],

    schemaAvailable: true,

    schemaValidated: true,
  });
}

/* =========================================================
 * 37. Search validation
 *
 * Search limits and normalization are owned by
 * the injected centralized schema.
 * ======================================================= */

export function validateProjectSearch(input, options = {}) {
  return validateProjectSchemaSync(
    OPERATIONS.SEARCH,

    input,

    options,
  );
}

/* =========================================================
 * 38. Filter validation
 * ======================================================= */

export function validateProjectFilters(input, options = {}) {
  return validateProjectSchemaSync(
    OPERATIONS.FILTER,

    input,

    options,
  );
}

/* =========================================================
 * 39. Sort validation
 * ======================================================= */

export function validateProjectSort(input, options = {}) {
  return validateProjectSchemaSync(
    OPERATIONS.SORT,

    input,

    options,
  );
}

/* =========================================================
 * 40. Pagination validation
 * ======================================================= */

export function validateProjectPagination(input, options = {}) {
  return validateProjectSchemaSync(
    OPERATIONS.PAGINATION,

    input,

    options,
  );
}

/* =========================================================
 * 41. Complete project list query validation
 * ======================================================= */

export function validateProjectListQuery(input, options = {}) {
  return validateProjectSchemaSync(
    OPERATIONS.LIST_QUERY,

    input,

    options,
  );
}

/* =========================================================
 * 42. Project record validation
 *
 * Structural validation only.
 * Repository access must be checked separately.
 * ======================================================= */

export function validateProjectRecord(input, options = {}) {
  return validateProjectSchemaSync(
    OPERATIONS.RECORD,

    input,

    options,
  );
}

/* =========================================================
 * 43. Project form validation
 *
 * Structural validation does not authorize
 * repository mutations.
 *
 * Both raw and transformed payloads are checked
 * for protected metadata fields.
 * ======================================================= */

function finalizeProjectFormValidation(
  operation,
  rawInput,
  parsed,
  {
    currentProject = null,

    ...options
  } = {},
) {
  if (!parsed.valid) {
    return parsed;
  }

  if (!isPlainObject(rawInput) || !isPlainObject(parsed.data)) {
    return failure(
      operation,

      ERROR_CODES.INVALID_INPUT,

      "Project form data must be an object.",
    );
  }

  const rawProtectedFields = validateProjectProtectedFields(
    rawInput,

    {
      operation,
    },
  );

  const parsedProtectedFields = validateProjectProtectedFields(
    parsed.data,

    {
      operation,
    },
  );

  const issues = [
    ...rawProtectedFields.issues,
    ...parsedProtectedFields.issues,
  ];

  const requiresCategoryValidation =
    operation === OPERATIONS.CREATE ||
    hasOwn(parsed.data, "category") ||
    hasOwn(parsed.data, "type");

  if (requiresCategoryValidation) {
    const category = parsed.data.category ?? currentProject?.category;

    const type = parsed.data.type ?? currentProject?.type;

    const categoryValidation = validateProjectCategoryAndType(category, type);

    issues.push(...categoryValidation.issues);
  }

  if (operation === OPERATIONS.CREATE && hasOwn(parsed.data, "status")) {
    const initialStatus = getProjectConfiguration()?.lifecycle?.initialStatus;

    if (
      !isNonEmptyString(initialStatus) ||
      parsed.data.status !== initialStatus
    ) {
      issues.push(
        createProjectValidationIssue({
          code: ERROR_CODES.INVALID_STATUS,

          path: ["status"],

          message:
            "A new project must use the configured initial lifecycle status.",
        }),
      );
    }
  }

  return createProjectValidationResult({
    operation,

    data: parsed.data,

    issues,

    schemaAvailable: true,

    schemaValidated: true,

    options,
  });
}

/* =========================================================
 * 44. Create project form validation
 * ======================================================= */

export function validateProjectCreation(input, options = {}) {
  const result = validateProjectSchemaSync(
    OPERATIONS.CREATE,

    input,

    options,
  );

  return finalizeProjectFormValidation(
    OPERATIONS.CREATE,

    input,

    result,

    options,
  );
}

export async function validateProjectCreationAsync(input, options = {}) {
  const result = await validateProjectSchemaAsync(
    OPERATIONS.CREATE,

    input,

    options,
  );

  return finalizeProjectFormValidation(
    OPERATIONS.CREATE,

    input,

    result,

    options,
  );
}

/* =========================================================
 * 45. Update project form validation
 * ======================================================= */

export function validateProjectUpdate(input, options = {}) {
  const result = validateProjectSchemaSync(
    OPERATIONS.UPDATE,

    input,

    options,
  );

  return finalizeProjectFormValidation(
    OPERATIONS.UPDATE,

    input,

    result,

    options,
  );
}

export async function validateProjectUpdateAsync(input, options = {}) {
  const result = await validateProjectSchemaAsync(
    OPERATIONS.UPDATE,

    input,

    options,
  );

  return finalizeProjectFormValidation(
    OPERATIONS.UPDATE,

    input,

    result,

    options,
  );
}

/* =========================================================
 * 46. Duplicate project form validation
 *
 * The duplicate schema must describe the requested
 * duplication payload, not an entire cloned record.
 *
 * New IDs, ownership and revision metadata must be
 * assigned by the future repository.
 * ======================================================= */

export function validateProjectDuplication(input, options = {}) {
  const result = validateProjectSchemaSync(
    OPERATIONS.DUPLICATE,

    input,

    options,
  );

  return finalizeProjectFormValidation(
    OPERATIONS.DUPLICATE,

    input,

    result,

    options,
  );
}

export async function validateProjectDuplicationAsync(input, options = {}) {
  const result = await validateProjectSchemaAsync(
    OPERATIONS.DUPLICATE,

    input,

    options,
  );

  return finalizeProjectFormValidation(
    OPERATIONS.DUPLICATE,

    input,

    result,

    options,
  );
}

/* =========================================================
 * 47. Merge validation results
 *
 * A failed result remains failed even when its
 * displayed issues have been truncated.
 * ======================================================= */

export function mergeProjectValidationResults(
  results,
  {
    operation = null,

    data = null,

    ...options
  } = {},
) {
  if (!Array.isArray(results) || results.length === 0) {
    return failure(
      operation,

      ERROR_CODES.INVALID_INPUT,

      "Validation results are required.",
    );
  }

  const issues = [];

  for (const result of results) {
    if (
      !result ||
      typeof result.valid !== "boolean" ||
      !Array.isArray(result.issues)
    ) {
      issues.push(
        createProjectValidationIssue({
          code: ERROR_CODES.INVALID_INPUT,

          message: "An invalid validation result was supplied.",
        }),
      );

      continue;
    }

    issues.push(...result.issues);

    if (
      result.valid === false &&
      !result.issues.some(
        (issue) => issue.severity === PROJECT_VALIDATION_SEVERITIES.ERROR,
      )
    ) {
      issues.push(
        createProjectValidationIssue({
          code: ERROR_CODES.VALIDATION_FAILED,

          message: result.firstError ?? "Project validation failed.",
        }),
      );
    }
  }

  return createProjectValidationResult({
    operation,

    data,

    issues,

    schemaAvailable: results.some((result) => result?.schemaAvailable === true),

    schemaValidated:
      results.some((result) => result?.schemaValidated === true) &&
      results.every((result) => result?.valid === true),

    cancelled: results.some((result) => result?.cancelled === true),

    options,
  });
}

/* =========================================================
 * 48. Mutation validation pipeline
 *
 * Combines form validation, action availability,
 * repository isolation, ownership and revision
 * protection.
 *
 * The result is a UI preflight check only.
 * It must never be treated as server authorization.
 * ======================================================= */

export async function validateProjectMutation(
  operation,
  input,
  {
    schemas = EMPTY_PROJECT_SCHEMA_REGISTRY,

    currentProject = null,

    identity = {},

    permission = null,

    repositorySource = null,

    projectAccessVerified = false,

    verifyOwnership,

    revisionContext = {},

    referenceValidators = [],

    signal,
  } = {},
) {
  if (signal?.aborted) {
    return cancelledResult(operation, { signal });
  }

  const validators = {
    [OPERATIONS.CREATE]: validateProjectCreationAsync,

    [OPERATIONS.UPDATE]: validateProjectUpdateAsync,

    [OPERATIONS.DUPLICATE]: validateProjectDuplicationAsync,
  };

  if (!hasOwn(validators, operation)) {
    return failure(
      operation,

      ERROR_CODES.UNKNOWN_OPERATION,

      "Unsupported project mutation.",
    );
  }

  const formResult = await validators[operation](
    input,

    {
      schemas,

      currentProject,

      signal,
    },
  );

  if (!formResult.valid) {
    return formResult;
  }

  const actionKeys = {
    [OPERATIONS.CREATE]: "CREATE",

    [OPERATIONS.UPDATE]: "EDIT",

    [OPERATIONS.DUPLICATE]: "DUPLICATE",
  };

  const action = projectConstants.PROJECT_ACTIONS?.[actionKeys[operation]];

  const results = [
    formResult,

    validateProjectAction(
      action,

      {
        project: currentProject,

        identity,

        projectAccessVerified,

        repositorySource,
      },
    ),

    validateProjectPermission(
      permission,

      identity,
    ),

    validateProjectRepositorySource(
      repositorySource,

      {
        requireWrite: true,
      },
    ),
  ];

  if (operation === OPERATIONS.UPDATE || operation === OPERATIONS.DUPLICATE) {
    results.push(
      validateProjectOwnership(
        currentProject,

        {
          identity,

          projectAccessVerified,

          verifyOwnership,
        },
      ),

      validateProjectDataIsolation(
        currentProject,

        {
          expectedSource: repositorySource,

          requireWrite: operation === OPERATIONS.UPDATE,
        },
      ),
    );
  }

  if (operation === OPERATIONS.UPDATE) {
    results.push(
      validateProjectRevisionProtection(
        currentProject,

        revisionContext,
      ),
    );
  }

  /*
   * Do not run repository reference lookups when
   * earlier permission or availability checks fail.
   */

  if (results.some((result) => result.valid !== true)) {
    return mergeProjectValidationResults(
      results,

      {
        operation,
      },
    );
  }

  if (!Array.isArray(referenceValidators)) {
    return failure(
      operation,

      ERROR_CODES.INVALID_VALIDATOR,

      "Invalid reference validator configuration.",
    );
  }

  /*
   * Reference requirements must be defined by
   * the verified project schema and integration.
   *
   * An empty validator list does not establish
   * that all material or gemstone references
   * have been verified.
   */

  if (referenceValidators.length === 0) {
    return failure(
      operation,

      ERROR_CODES.REFERENCE_UNVERIFIED,

      "Project reference validation has not been configured.",
    );
  }

  for (const validator of referenceValidators) {
    if (signal?.aborted) {
      return cancelledResult(operation, { signal });
    }

    if (typeof validator !== "function") {
      return failure(
        operation,

        ERROR_CODES.INVALID_VALIDATOR,

        "Invalid project reference validator.",
      );
    }

    try {
      const result = await validator(
        formResult.data,

        {
          operation,

          currentProject,

          identity,

          repositorySource,

          signal,
        },
      );

      results.push(result);
    } catch {
      results.push(
        failure(
          operation,

          ERROR_CODES.REFERENCE_UNVERIFIED,

          "Project reference validation failed.",
        ),
      );
    }
  }

  if (signal?.aborted) {
    return cancelledResult(operation, { signal });
  }

  return mergeProjectValidationResults(
    results,

    {
      operation,

      data: formResult.data,
    },
  );
}

/* =========================================================
 * 49. Generic synchronous validation pipeline
 *
 * Validators receive the parsed payload.
 * Validators must return a validation result.
 * ======================================================= */

export function runProjectValidationPipeline(
  operation,
  input,
  {
    schemas = EMPTY_PROJECT_SCHEMA_REGISTRY,

    validators = [],

    ...options
  } = {},
) {
  const settings = normalizeOptions(options);

  const schemaResult = validateProjectSchemaSync(
    operation,

    input,

    {
      schemas,

      ...settings,
    },
  );

  if (!schemaResult.valid) {
    return schemaResult;
  }

  if (!Array.isArray(validators)) {
    return failure(
      operation,

      ERROR_CODES.INVALID_VALIDATOR,

      "Validation pipeline must contain an array of validators.",
    );
  }

  const results = [schemaResult];

  for (const validator of validators) {
    if (settings.signal?.aborted) {
      return cancelledResult(operation, settings);
    }

    if (typeof validator !== "function") {
      results.push(
        failure(
          operation,

          ERROR_CODES.INVALID_VALIDATOR,

          "Invalid project validator.",
        ),
      );

      break;
    }

    try {
      const result = validator(
        schemaResult.data,

        {
          operation,

          signal: settings.signal,
        },
      );

      if (isPromiseLike(result)) {
        Promise.resolve(result).catch(() => {});

        results.push(
          failure(
            operation,

            ERROR_CODES.ASYNC_VALIDATION_REQUIRED,

            "An asynchronous validator requires the asynchronous pipeline.",
          ),
        );

        break;
      }

      results.push(result);

      if (settings.abortEarly && result?.valid !== true) {
        break;
      }
    } catch {
      results.push(
        failure(
          operation,

          ERROR_CODES.VALIDATION_FAILED,

          "A project validation rule could not complete.",
        ),
      );

      if (settings.abortEarly) {
        break;
      }
    }
  }

  return mergeProjectValidationResults(
    results,

    {
      operation,

      data: schemaResult.data,

      ...settings,
    },
  );
}

/* =========================================================
 * 50. Generic asynchronous validation pipeline
 * ======================================================= */

export async function runProjectValidationPipelineAsync(
  operation,
  input,
  {
    schemas = EMPTY_PROJECT_SCHEMA_REGISTRY,

    validators = [],

    ...options
  } = {},
) {
  const settings = normalizeOptions(options);

  const schemaResult = await validateProjectSchemaAsync(
    operation,

    input,

    {
      schemas,

      ...settings,
    },
  );

  if (!schemaResult.valid) {
    return schemaResult;
  }

  if (!Array.isArray(validators)) {
    return failure(
      operation,

      ERROR_CODES.INVALID_VALIDATOR,

      "Validation pipeline must contain an array of validators.",
    );
  }

  const results = [schemaResult];

  for (const validator of validators) {
    if (settings.signal?.aborted) {
      return cancelledResult(operation, settings);
    }

    if (typeof validator !== "function") {
      results.push(
        failure(
          operation,

          ERROR_CODES.INVALID_VALIDATOR,

          "Invalid project validator.",
        ),
      );

      break;
    }

    try {
      const result = await validator(
        schemaResult.data,

        {
          operation,

          signal: settings.signal,
        },
      );

      if (settings.signal?.aborted) {
        return cancelledResult(operation, settings);
      }

      results.push(result);

      if (settings.abortEarly && result?.valid !== true) {
        break;
      }
    } catch {
      results.push(
        failure(
          operation,

          ERROR_CODES.VALIDATION_FAILED,

          "An asynchronous validation rule could not complete.",
        ),
      );

      if (settings.abortEarly) {
        break;
      }
    }
  }

  return mergeProjectValidationResults(
    results,

    {
      operation,

      data: schemaResult.data,

      ...settings,
    },
  );
}

/* =========================================================
 * 51. Latest-request validation controller
 *
 * Useful for debounced forms, search fields and
 * asynchronous Material UI form validation.
 *
 * Superseded results are discarded.
 *
 * No React dependency or global controller.
 * ======================================================= */

export function createProjectValidationController() {
  let activeController = null;

  let requestId = 0;

  let disposed = false;

  function cancel() {
    requestId += 1;

    activeController?.abort();

    activeController = null;
  }

  async function validate(operation, input, options = {}) {
    if (disposed) {
      return cancelledResult(operation, {});
    }

    cancel();

    const currentRequestId = requestId;

    const controller = new AbortController();

    activeController = controller;

    const externalSignal = options.signal;

    const abortFromExternalSignal = () => {
      controller.abort();
    };

    if (externalSignal?.aborted) {
      controller.abort();
    } else {
      externalSignal?.addEventListener(
        "abort",

        abortFromExternalSignal,

        {
          once: true,
        },
      );
    }

    try {
      const result = await runProjectValidationPipelineAsync(
        operation,

        input,

        {
          ...options,

          signal: controller.signal,
        },
      );

      if (
        disposed ||
        controller.signal.aborted ||
        currentRequestId !== requestId
      ) {
        return {
          ...cancelledResult(operation, {}),

          requestId: currentRequestId,

          stale: true,
        };
      }

      return {
        ...result,

        requestId: currentRequestId,

        stale: false,
      };
    } finally {
      externalSignal?.removeEventListener(
        "abort",

        abortFromExternalSignal,
      );

      if (activeController === controller) {
        activeController = null;
      }
    }
  }

  function dispose() {
    disposed = true;

    cancel();
  }

  return Object.freeze({
    validate,

    cancel,

    dispose,

    getRequestId: () => requestId,

    isPending: () => activeController !== null,

    isDisposed: () => disposed,
  });
}

/* =========================================================
 * 52. Project form error summary
 * ======================================================= */

export function getProjectValidationSummary(result) {
  if (!result) {
    return {
      valid: false,

      errorCount: 0,

      warningCount: 0,

      fieldCount: 0,

      message: "Project validation has not been performed.",
    };
  }

  const errorCount = result.errors?.length ?? 0;

  const warningCount = result.warnings?.length ?? 0;

  const fieldCount = Object.keys(result.fieldErrors ?? {}).length;

  return {
    valid: result.valid === true,

    errorCount,

    warningCount,

    fieldCount,

    cancelled: result.cancelled === true,

    truncated: result.truncated === true,

    firstError: result.firstError ?? null,

    firstErrorField: result.firstErrorField ?? null,

    message:
      result.valid === true
        ? "Project validation completed successfully."
        : (result.firstError ?? "Project validation failed."),
  };
}

/* =========================================================
 * 53. Focus first invalid form field
 *
 * Optional DOM helper.
 *
 * Does not access document during module loading.
 * Compatible with server-side module inspection.
 * ======================================================= */

export function focusFirstProjectValidationError(result, formElement) {
  const field = result?.firstErrorField;

  if (
    !isNonEmptyString(field) ||
    !formElement ||
    typeof formElement.querySelectorAll !== "function"
  ) {
    return false;
  }

  const elements = formElement.querySelectorAll(
    "[name], [data-validation-field]",
  );

  for (const element of elements) {
    const matches =
      element.getAttribute("name") === field ||
      element.getAttribute("data-validation-field") === field;

    if (
      !matches ||
      element.disabled ||
      element.getAttribute("aria-disabled") === "true"
    ) {
      continue;
    }

    if (
      typeof element.focus !== "function" ||
      element.getClientRects().length === 0
    ) {
      continue;
    }

    element.focus();

    return true;
  }

  return false;
}

/* =========================================================
 * 54. Required source contracts
 * ======================================================= */

export const PROJECT_VALIDATION_REQUIRED_CONTRACTS = Object.freeze({
  constants: Object.freeze([
    "isProjectCategory",
    "isProjectTypeAllowed",
    "isProjectStatus",
  ]),

  configuration: Object.freeze([
    "resolveProjectRepository",
    "getProjectRecordDataSource",
    "hasConfiguredProjectPermission",
    "evaluateProjectActionAvailability",
    "evaluateProjectTransitionAvailability",
    "getProjectWorkspaceAvailability",
  ]),
});

/* =========================================================
 * 55. Source contract diagnostics
 *
 * Export presence does not establish behavioral
 * compatibility.
 * ======================================================= */

export function inspectProjectValidationContracts() {
  const constants = Object.fromEntries(
    PROJECT_VALIDATION_REQUIRED_CONTRACTS.constants.map((name) => [
      name,

      typeof projectConstants[name] === "function",
    ]),
  );

  const configuration = Object.fromEntries(
    PROJECT_VALIDATION_REQUIRED_CONTRACTS.configuration.map((name) => [
      name,

      typeof projectConfiguration[name] === "function",
    ]),
  );

  const missing = [
    ...Object.entries(constants)
      .filter(([, available]) => !available)
      .map(([name]) => `constants.${name}`),

    ...Object.entries(configuration)
      .filter(([, available]) => !available)
      .map(([name]) => `configuration.${name}`),
  ];

  return {
    constants,

    configuration,

    configurationObjectAvailable: getProjectConfiguration() !== null,

    actionConstantsAvailable: isPlainObject(projectConstants.PROJECT_ACTIONS),

    dataSourceConstantsAvailable: isPlainObject(
      projectConstants.PROJECT_DATA_SOURCES,
    ),

    missing,

    exportsAvailable: missing.length === 0,

    behaviorVerified: false,
  };
}

/* =========================================================
 * 56. Schema registry diagnostics
 * ======================================================= */

export function getProjectSchemaRegistryDiagnostics(
  schemas = EMPTY_PROJECT_SCHEMA_REGISTRY,
) {
  const operations = Object.values(PROJECT_VALIDATION_OPERATIONS);

  const availability = operations.map((operation) => {
    const schema = resolveProjectValidationSchema(
      operation,

      schemas,
    );

    return {
      operation,

      available: schema !== null,

      supportsAsync: isAsyncProjectValidationSchema(schema),

      compatibilityVerified: false,
    };
  });

  return {
    totalOperations: operations.length,

    configuredOperations: availability.filter((item) => item.available).length,

    missingOperations: availability
      .filter((item) => !item.available)
      .map((item) => item.operation),

    availability,

    originalSchemaInspected: false,

    schemaIntegrationVerified: false,
  };
}

/* =========================================================
 * 57. Integration blockers
 * ======================================================= */

export const PROJECT_VALIDATION_INTEGRATION_BLOCKERS = Object.freeze([
  Object.freeze({
    id: "centralized-project-schema",

    severity: "blocking",

    path: "web/src/schemas/project.schema.js",

    message:
      "Step 3.1.3 remains deferred. Existing schema exports and field definitions require inspection.",
  }),

  Object.freeze({
    id: "schema-registry-integration",

    severity: "blocking",

    path: null,

    message:
      "Actual project schemas must be explicitly supplied to the validation service.",
  }),

  Object.freeze({
    id: "constants-contract",

    severity: "blocking",

    path: "web/src/features/projects/constants/projectConstants.js",

    message:
      "Project constant values and helper behavior require local verification.",
  }),

  Object.freeze({
    id: "configuration-contract",

    severity: "blocking",

    path: "web/src/features/projects/config/projectConfig.js",

    message:
      "Existing configuration imports and policy evaluation require local verification.",
  }),

  Object.freeze({
    id: "protected-field-contract",

    severity: "blocking",

    path: "web/src/schemas/project.schema.js",

    message:
      "Protected field names must be reconciled with the original project schema.",
  }),

  Object.freeze({
    id: "reference-repositories",

    severity: "blocking",

    path: null,

    message:
      "Material and gemstone reference lookups and access adapters are not implemented.",
  }),

  Object.freeze({
    id: "project-permissions",

    severity: "blocking",

    path: "web/src/constants/roles.js",

    message: "Role and permission mappings remain unverified.",
  }),

  Object.freeze({
    id: "revision-protection",

    severity: "blocking",

    path: null,

    message:
      "Repository revision identity and concurrency enforcement are not implemented.",
  }),

  Object.freeze({
    id: "geometry-validation",

    severity: "blocking",

    path: "web/src/cad/kernel/kernelClient.js",

    message:
      "Exact CAD geometry validation is not implemented by this utility.",
  }),

  Object.freeze({
    id: "recovery-integration",

    severity: "blocking",

    path: "web/src/services/recovery/recoveryStore.js",

    message:
      "Recovery identity adapters and autosave integration require verification.",
  }),

  Object.freeze({
    id: "backend-authorization",

    severity: "blocking",

    path: null,

    message: "Frontend validation does not replace backend authorization.",
  }),

  Object.freeze({
    id: "runtime-verification",

    severity: "blocking",

    path: null,

    message:
      "Local lint, module loading and production build verification remain pending.",
  }),
]);

/* =========================================================
 * 58. Validation diagnostics
 * ======================================================= */

export function getProjectValidationDiagnostics(
  schemas = EMPTY_PROJECT_SCHEMA_REGISTRY,
) {
  const contracts = inspectProjectValidationContracts();

  const registry = getProjectSchemaRegistryDiagnostics(schemas);

  return {
    version: PROJECT_VALIDATION_VERSION,

    contracts,

    schemas: registry,

    operations: Object.values(PROJECT_VALIDATION_OPERATIONS),

    capabilities: {
      explicitSchemaInjection: true,

      synchronousValidation: true,

      asynchronousValidation: true,

      normalizedFieldErrors: true,

      muiFieldIntegration: true,

      cancellation: true,

      staleResultProtection: true,

      protectedFieldChecks: true,

      referenceValidationAdapters: true,

      lifecyclePolicyDelegation: true,

      repositoryIsolationDelegation: true,

      revisionProtectionChecks: true,
    },

    verification: {
      originalSchemaInspected: false,

      schemaCompatibilityVerified: false,

      constantsBehaviorVerified: false,

      configurationBehaviorVerified: false,

      repositoryVerified: false,

      backendAuthorizationVerified: false,

      exactGeometryVerified: false,

      recoveryVerified: false,

      lintVerified: false,

      buildVerified: false,

      runtimeVerified: false,
    },

    blockers: PROJECT_VALIDATION_INTEGRATION_BLOCKERS.map((blocker) => ({
      ...blocker,
    })),

    blockingIssueCount: PROJECT_VALIDATION_INTEGRATION_BLOCKERS.length,

    implementationReady: false,

    productionReady: false,

    manufacturingCertified: false,

    additionalDependencies: false,

    automatedTestsDeferred: true,
  };
}

/* =========================================================
 * 59. Configurable project validation service
 *
 * Schema registry belongs to the service instance.
 *
 * No global mutation or schema initialization.
 * ======================================================= */

export function createProjectValidationService({ schemas = {} } = {}) {
  const registry = createProjectSchemaRegistry(schemas);

  const withSchemas = (options = {}) => ({
    ...options,

    schemas: registry,
  });

  return Object.freeze({
    version: PROJECT_VALIDATION_VERSION,

    schemas: registry,

    validate: (operation, input, options) =>
      validateProjectSchemaSync(
        operation,

        input,

        withSchemas(options),
      ),

    validateAsync: (operation, input, options) =>
      validateProjectSchemaAsync(
        operation,

        input,

        withSchemas(options),
      ),

    validateCreation: (input, options) =>
      validateProjectCreation(
        input,

        withSchemas(options),
      ),

    validateCreationAsync: (input, options) =>
      validateProjectCreationAsync(
        input,

        withSchemas(options),
      ),

    validateUpdate: (input, options) =>
      validateProjectUpdate(
        input,

        withSchemas(options),
      ),

    validateUpdateAsync: (input, options) =>
      validateProjectUpdateAsync(
        input,

        withSchemas(options),
      ),

    validateDuplication: (input, options) =>
      validateProjectDuplication(
        input,

        withSchemas(options),
      ),

    validateDuplicationAsync: (input, options) =>
      validateProjectDuplicationAsync(
        input,

        withSchemas(options),
      ),

    validateRecord: (input, options) =>
      validateProjectRecord(
        input,

        withSchemas(options),
      ),

    validateCategoryAndType: validateProjectCategoryAndType,

    validateStatus: validateProjectStatus,

    validateProtectedFields: validateProjectProtectedFields,

    validateMaterial: (input, options) =>
      validateProjectMaterialReference(
        input,

        withSchemas(options),
      ),

    validateGemstone: (input, options) =>
      validateProjectGemstoneReference(
        input,

        withSchemas(options),
      ),

    validateRevision: validateProjectRevisionProtection,

    validateOwnership: validateProjectOwnership,

    validatePermission: validateProjectPermission,

    validateRepository: validateProjectRepositorySource,

    validateDataIsolation: validateProjectDataIsolation,

    validateTransition: validateProjectLifecycleTransition,

    validateAction: validateProjectAction,

    validateWorkspace: (input, options) =>
      validateProjectWorkspaceMetadata(
        input,

        withSchemas(options),
      ),

    validateWorkspaceAccess: validateProjectWorkspaceAccess,

    validateGeometry: (input, options) =>
      validateProjectGeometryMetadata(
        input,

        withSchemas(options),
      ),

    validateRecovery: (input, options) =>
      validateProjectRecoveryMetadata(
        input,

        withSchemas(options),
      ),

    validateAutosave: (input, options) =>
      validateProjectAutosaveMetadata(
        input,

        withSchemas(options),
      ),

    validateSearch: (input, options) =>
      validateProjectSearch(
        input,

        withSchemas(options),
      ),

    validateFilters: (input, options) =>
      validateProjectFilters(
        input,

        withSchemas(options),
      ),

    validateSort: (input, options) =>
      validateProjectSort(
        input,

        withSchemas(options),
      ),

    validatePagination: (input, options) =>
      validateProjectPagination(
        input,

        withSchemas(options),
      ),

    validateListQuery: (input, options) =>
      validateProjectListQuery(
        input,

        withSchemas(options),
      ),

    validateMutation: (operation, input, options) =>
      validateProjectMutation(
        operation,

        input,

        withSchemas(options),
      ),

    runPipeline: (operation, input, options) =>
      runProjectValidationPipeline(
        operation,

        input,

        withSchemas(options),
      ),

    runPipelineAsync: (operation, input, options) =>
      runProjectValidationPipelineAsync(
        operation,

        input,

        withSchemas(options),
      ),

    getFieldError: getProjectFieldError,

    hasFieldError: hasProjectFieldError,

    getMuiFieldProps: getProjectMuiFieldProps,

    getSummary: getProjectValidationSummary,

    assertValid: assertValidProjectResult,

    focusFirstError: focusFirstProjectValidationError,

    createController: createProjectValidationController,

    getDiagnostics: () => getProjectValidationDiagnostics(registry),
  });
}

/* =========================================================
 * 60. Default validation service
 *
 * Intentionally contains no injected schemas.
 *
 * Schema-dependent operations fail safely until
 * Step 3.1.3 is resolved.
 * ======================================================= */

export const projectValidationService = createProjectValidationService();

/* =========================================================
 * 61. Default export
 * ======================================================= */

export default projectValidationService;

/* =========================================================
 * 62. Implementation limitations
 *
 * 1. Original project.schema.js remains unchanged.
 *
 * 2. Schema injection avoids guessing unavailable
 *    named schema exports.
 *
 * 3. Existing projectConstants.js and projectConfig.js
 *    are reused through namespace imports. Their
 *    internal imports must still resolve successfully.
 *
 * 4. Protected field names are provisional until
 *    reconciled with the original project schema.
 *
 * 5. Material and gemstone reference validation
 *    requires explicit lookup and access adapters.
 *
 * 6. Search, filter, sort, pagination, measurement
 *    units and CAD metadata constraints remain owned
 *    by the injected centralized schemas.
 *
 * 7. Revision checks depend on verified repository
 *    metadata. They do not provide database-level
 *    concurrency protection.
 *
 * 8. Permission and ownership checks are frontend
 *    preflight checks, not security boundaries.
 *
 * 9. Autosave metadata must eventually be reconciled
 *    with actual recovery and revision identifiers.
 *
 * 10. Exact geometry validation remains unavailable.
 *
 * 11. AbortSignal prevents accepting cancelled
 *     validation results but does not interrupt
 *     arbitrary asynchronous schema refinements.
 *
 * 12. No repository mutations, API requests,
 *     storage operations or CAD worker initialization
 *     are performed directly by this module.
 *
 * 13. Schema-dependent functionality remains blocked
 *     until verified schemas are injected.
 *
 * 14. No additional npm dependencies.
 *
 * 15. All test and spec files remain deferred.
 *
 * 16. Local syntax, lint, import and production
 *     build verification have not been executed.
 * ======================================================= */

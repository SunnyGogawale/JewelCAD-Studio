/**
 * JewelCAD Studio
 * Phase 3 — Step 3.1.5
 *
 * Centralized Project Utility Functions
 *
 * Responsibilities:
 * - Immutable project data transformations.
 * - Project display formatting.
 * - Search, filtering, sorting and pagination.
 * - Project statistics and activity formatting.
 * - Safe project creation and duplication preparation.
 * - Delegation to centralized validation and policies.
 *
 * Integration limitations:
 * - Step 3.1.3 remains deferred.
 * - Existing schema contracts remain unverified.
 * - Record-specific field access requires explicit adapters.
 * - Utility functions do not authorize mutations.
 * - No repository, storage or CAD worker side effects.
 */

import appConfig from "../../../config/appConfig.js";

import * as units from "../../../constants/units.js";

import * as projectConstants from "../constants/projectConstants.js";

import * as projectConfiguration from "../config/projectConfig.js";

import {
  validateProjectCreation,
  validateProjectDuplication,
  validateProjectCategoryAndType,
  validateProjectDataIsolation,
  validateProjectAction,
  validateProjectOwnership,
  validateProjectPermission,
  validateProjectMutation,
  inspectProjectValidationInput,
} from "./projectValidation.js";

/* =========================================================
 * 1. Version
 * ======================================================= */

export const PROJECT_UTILS_VERSION = "1.0.0";

/* =========================================================
 * 2. Utility error codes
 * ======================================================= */

export const PROJECT_UTILS_ERROR_CODES = Object.freeze({
  INVALID_INPUT: "PROJECT_UTILS_INVALID_INPUT",

  INVALID_ADAPTER: "PROJECT_UTILS_INVALID_ADAPTER",

  CONTRACT_UNAVAILABLE: "PROJECT_UTILS_CONTRACT_UNAVAILABLE",

  INVALID_IDENTIFIER: "PROJECT_UTILS_INVALID_IDENTIFIER",

  INVALID_CATEGORY: "PROJECT_UTILS_INVALID_CATEGORY",

  INVALID_QUERY: "PROJECT_UTILS_INVALID_QUERY",

  INVALID_SORT: "PROJECT_UTILS_INVALID_SORT",

  INVALID_PAGINATION: "PROJECT_UTILS_INVALID_PAGINATION",

  INVALID_DATA_SOURCE: "PROJECT_UTILS_INVALID_DATA_SOURCE",

  DATA_SOURCE_CONFLICT: "PROJECT_UTILS_DATA_SOURCE_CONFLICT",

  VALIDATION_FAILED: "PROJECT_UTILS_VALIDATION_FAILED",

  DUPLICATION_UNAVAILABLE: "PROJECT_UTILS_DUPLICATION_UNAVAILABLE",

  UNSUPPORTED_UNIT: "PROJECT_UTILS_UNSUPPORTED_UNIT",

  INVALID_TRANSFORMATION: "PROJECT_UTILS_INVALID_TRANSFORMATION",
});

/* =========================================================
 * 3. Presentation defaults
 *
 * Presentation defaults are not project business rules.
 * ======================================================= */

export const PROJECT_UTILS_DEFAULTS = Object.freeze({
  emptyValue: "—",

  unknownLabel: "Unknown",

  untitledLabel: "Untitled project",

  locale: appConfig?.app?.locale ?? "en-IN",

  timeZone: appConfig?.app?.timezone ?? "Asia/Kolkata",

  minimumFractionDigits: 0,

  maximumFractionDigits: 2,

  searchCaseSensitive: false,

  searchIgnoreDiacritics: true,

  nullValuesLast: true,

  maximumCloneDepth: 32,

  maximumCloneNodes: 20000,
});

/* =========================================================
 * 4. Sort directions
 *
 * Generic utility directions.
 * Allowed project sort fields remain configuration-owned.
 * ======================================================= */

export const PROJECT_UTILS_SORT_DIRECTIONS = Object.freeze({
  ASC: "asc",

  DESC: "desc",
});

/* =========================================================
 * 5. Internal constants
 * ======================================================= */

const ERROR_CODES = PROJECT_UTILS_ERROR_CODES;

const BLOCKED_KEYS = new Set(["__proto__", "prototype", "constructor"]);

/* =========================================================
 * 6. Internal type helpers
 * ======================================================= */

function isPlainObject(value) {
  if (value === null || typeof value !== "object") {
    return false;
  }

  const prototype = Object.getPrototypeOf(value);

  return prototype === Object.prototype || prototype === null;
}

function isNonEmptyString(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function isFiniteNumber(value) {
  return typeof value === "number" && Number.isFinite(value);
}

function hasOwn(object, key) {
  return (
    object !== null &&
    object !== undefined &&
    Object.prototype.hasOwnProperty.call(object, key)
  );
}

function isSafeKey(key) {
  return typeof key === "string" && key.length > 0 && !BLOCKED_KEYS.has(key);
}

function isPromiseLike(value) {
  return (
    value !== null && value !== undefined && typeof value.then === "function"
  );
}

function resolveFunction(namespace, name) {
  return typeof namespace?.[name] === "function" ? namespace[name] : null;
}

/* =========================================================
 * 7. Utility result factory
 * ======================================================= */

export function createProjectUtilsResult({
  data = null,

  error = null,

  code = null,

  details = null,
} = {}) {
  return {
    success: error === null,

    valid: error === null,

    data: error === null ? data : null,

    error,

    code,

    details,
  };
}

function failure(code, error, details = null) {
  return createProjectUtilsResult({
    code,
    error,
    details,
  });
}

function success(data) {
  return createProjectUtilsResult({
    data,
  });
}

/* =========================================================
 * 8. Utility error class
 * ======================================================= */

export class ProjectUtilsError extends Error {
  constructor(message, code = ERROR_CODES.INVALID_INPUT) {
    super(message);

    this.name = "ProjectUtilsError";

    this.code = code;
  }
}

/* =========================================================
 * 9. Centralized configuration resolution
 *
 * Only previously identified exports are referenced.
 * Nested configuration contracts remain unverified.
 * ======================================================= */

export function getProjectUtilsConfiguration() {
  return (
    projectConfiguration.projectConfig ??
    projectConfiguration.PROJECT_CONFIG ??
    projectConfiguration.default ??
    null
  );
}

export function getProjectUtilsConstants() {
  return projectConstants.PROJECT_CONSTANTS ?? null;
}

export function getProjectUtilsPresentationDefaults() {
  return {
    ...PROJECT_UTILS_DEFAULTS,
  };
}

/* =========================================================
 * 10. Safe immutable cloning
 *
 * No JSON stringify/parse cloning.
 *
 * Supports:
 * - Plain objects.
 * - Arrays.
 * - Valid Date objects.
 * - Primitive project data.
 *
 * Rejects:
 * - Circular references.
 * - Unsafe object keys.
 * - Accessor properties.
 * - Unsupported object instances.
 * - Non-finite numbers.
 * ======================================================= */

export function cloneProjectData(
  input,
  {
    maximumDepth = PROJECT_UTILS_DEFAULTS.maximumCloneDepth,

    maximumNodes = PROJECT_UTILS_DEFAULTS.maximumCloneNodes,
  } = {},
) {
  if (
    !Number.isSafeInteger(maximumDepth) ||
    maximumDepth < 1 ||
    maximumDepth > 64 ||
    !Number.isSafeInteger(maximumNodes) ||
    maximumNodes < 1 ||
    maximumNodes > 100000
  ) {
    throw new ProjectUtilsError("Invalid project cloning limits.");
  }

  const ancestors = new WeakSet();

  let visitedNodes = 0;

  function clone(value, depth) {
    visitedNodes += 1;

    if (visitedNodes > maximumNodes || depth > maximumDepth) {
      throw new ProjectUtilsError(
        "Project data exceeds supported cloning limits.",
      );
    }

    if (
      value === null ||
      value === undefined ||
      typeof value === "string" ||
      typeof value === "boolean"
    ) {
      return value;
    }

    if (typeof value === "number") {
      if (!Number.isFinite(value)) {
        throw new ProjectUtilsError("Project numbers must be finite.");
      }

      return value;
    }

    if (value instanceof Date) {
      const timestamp = Date.prototype.getTime.call(value);

      if (!Number.isFinite(timestamp)) {
        throw new ProjectUtilsError("Invalid project date.");
      }

      return new Date(timestamp);
    }

    if (!Array.isArray(value) && !isPlainObject(value)) {
      throw new ProjectUtilsError("Unsupported project data type.");
    }

    if (ancestors.has(value)) {
      throw new ProjectUtilsError("Circular project data is not supported.");
    }

    if (Object.getOwnPropertySymbols(value).length > 0) {
      throw new ProjectUtilsError("Symbol properties are not supported.");
    }

    ancestors.add(value);

    try {
      const output = Array.isArray(value)
        ? new Array(value.length)
        : Object.create(null);

      const descriptors = Object.getOwnPropertyDescriptors(value);

      for (const [key, descriptor] of Object.entries(descriptors)) {
        if (Array.isArray(value) && key === "length") {
          continue;
        }

        if (!isSafeKey(key)) {
          throw new ProjectUtilsError("Unsafe project object key.");
        }

        if (!hasOwn(descriptor, "value") || !descriptor.enumerable) {
          throw new ProjectUtilsError(
            "Unsupported project property descriptor.",
          );
        }

        output[key] = clone(descriptor.value, depth + 1);
      }

      return output;
    } finally {
      ancestors.delete(value);
    }
  }

  return clone(input, 0);
}

/* =========================================================
 * 11. Deep freeze
 *
 * Date instances are rejected because Object.freeze
 * does not prevent Date.setTime() mutations.
 * ======================================================= */

export function freezeProjectData(input) {
  const cloned = cloneProjectData(input);

  function freeze(value) {
    if (value === null || typeof value !== "object") {
      return value;
    }

    if (value instanceof Date) {
      throw new ProjectUtilsError(
        "Convert Date values to ISO strings before freezing project data.",
      );
    }

    Object.values(value).forEach(freeze);

    return Object.freeze(value);
  }

  return freeze(cloned);
}

/* =========================================================
 * 12. Safe cloning result
 * ======================================================= */

export function tryCloneProjectData(input) {
  try {
    return success(cloneProjectData(input));
  } catch {
    return failure(
      ERROR_CODES.INVALID_TRANSFORMATION,

      "Project data could not be cloned safely.",
    );
  }
}

/* =========================================================
 * 13. Safe field access
 *
 * Does not execute accessor properties.
 * ======================================================= */

export function getProjectValue(object, path, fallback = undefined) {
  const segments = Array.isArray(path)
    ? path
    : typeof path === "string"
      ? path.split(".")
      : [];

  if (segments.length === 0) {
    return fallback;
  }

  let current = object;

  for (const segment of segments) {
    if (
      typeof segment !== "string" &&
      !(Number.isSafeInteger(segment) && segment >= 0)
    ) {
      return fallback;
    }

    const key = String(segment);

    if (!isSafeKey(key) || current === null || typeof current !== "object") {
      return fallback;
    }

    const descriptor = Object.getOwnPropertyDescriptor(current, key);

    if (!descriptor || !hasOwn(descriptor, "value")) {
      return fallback;
    }

    current = descriptor.value;
  }

  return current === undefined ? fallback : current;
}

/* =========================================================
 * 14. Text normalization
 *
 * No business validation or silent truncation.
 * ======================================================= */

function hasProjectControlCharacter(value) {
  return Array.from(value).some((character) => {
    const code = character.charCodeAt(0);
    return code <= 31 || code === 127;
  });
}

function sanitizeProjectTextCharacters(value, multiline) {
  return Array.from(value)
    .map((character) => {
      const code = character.charCodeAt(0);

      if (code === 127) {
        return multiline ? "" : " ";
      }

      if (code === 10 && multiline) {
        return character;
      }

      if (code === 9 && multiline) {
        return character;
      }

      if (code <= 31) {
        return multiline ? "" : " ";
      }

      return character;
    })
    .join("");
}

export function normalizeProjectText(
  value,
  {
    trim = true,

    collapseWhitespace = false,

    multiline = false,

    unicodeForm = "NFC",
  } = {},
) {
  if (typeof value !== "string") {
    return "";
  }

  let normalized = value;

  if (["NFC", "NFD", "NFKC", "NFKD"].includes(unicodeForm)) {
    normalized = normalized.normalize(unicodeForm);
  }

  normalized = normalized.replace(/\r\n?/g, "\n");

  normalized = sanitizeProjectTextCharacters(normalized, multiline);

  if (collapseWhitespace) {
    normalized = multiline
      ? normalized
          .split("\n")
          .map((line) => line.replace(/[ \t]+/g, " "))
          .join("\n")
      : normalized.replace(/\s+/g, " ");
  }

  return trim ? normalized.trim() : normalized;
}

/* =========================================================
 * 15. Project name normalization
 * ======================================================= */

export function normalizeProjectName(value) {
  return normalizeProjectText(
    value,

    {
      trim: true,

      collapseWhitespace: true,

      multiline: false,
    },
  );
}

/* =========================================================
 * 16. Project description normalization
 * ======================================================= */

export function normalizeProjectDescription(value) {
  return normalizeProjectText(
    value,

    {
      trim: true,

      collapseWhitespace: false,

      multiline: true,
    },
  );
}

/* =========================================================
 * 17. Project identifier normalization
 *
 * Existing IDs remain opaque and case-sensitive.
 * No MongoDB ObjectId or UUID format is assumed.
 * ======================================================= */

export function normalizeProjectIdentifier(value) {
  if (typeof value !== "string") {
    return null;
  }

  if (
    value.length === 0 ||
    value !== value.trim() ||
    hasProjectControlCharacter(value) ||
    BLOCKED_KEYS.has(value)
  ) {
    return null;
  }

  return value;
}

export function isProjectIdentifier(value) {
  return normalizeProjectIdentifier(value) !== null;
}

export function areProjectIdentifiersEqual(first, second) {
  const left = normalizeProjectIdentifier(first);

  const right = normalizeProjectIdentifier(second);

  return left !== null && right !== null && left === right;
}

/* =========================================================
 * 18. Project route identifier encoding
 *
 * Encodes a path segment only.
 * Does not construct or register application routes.
 * ======================================================= */

export function encodeProjectRouteIdentifier(identifier) {
  const normalized = normalizeProjectIdentifier(identifier);

  if (normalized === null || normalized === "." || normalized === "..") {
    return null;
  }

  try {
    return encodeURIComponent(normalized);
  } catch {
    return null;
  }
}

/* =========================================================
 * 19. Display label formatting
 *
 * Used only when a centralized label is unavailable.
 * Does not establish category or status validity.
 * ======================================================= */

export function formatProjectDisplayLabel(
  value,
  {
    fallback = PROJECT_UTILS_DEFAULTS.unknownLabel,

    locale = PROJECT_UTILS_DEFAULTS.locale,
  } = {},
) {
  const text = normalizeProjectText(
    value,

    {
      collapseWhitespace: true,
    },
  );

  if (!text) {
    return fallback;
  }

  const words = text
    .replace(/[_-]+/g, " ")
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .split(/\s+/)
    .filter(Boolean);

  try {
    return words
      .map((word) => word.charAt(0).toLocaleUpperCase(locale) + word.slice(1))
      .join(" ");
  } catch {
    return words.join(" ");
  }
}

/* =========================================================
 * 20. Registry label resolution
 *
 * Registry structure is supplied through an adapter.
 * No category/status registry shape is assumed.
 * ======================================================= */

export function resolveProjectRegistryLabel(
  value,
  {
    registry,

    getLabel,

    fallback = PROJECT_UTILS_DEFAULTS.unknownLabel,
  } = {},
) {
  if (!isNonEmptyString(value)) {
    return fallback;
  }

  if (typeof getLabel === "function") {
    try {
      const label = getLabel(registry, value);

      if (isNonEmptyString(label)) {
        return label;
      }
    } catch {
      return fallback;
    }
  }

  return formatProjectDisplayLabel(
    value,

    {
      fallback,
    },
  );
}

/* =========================================================
 * 21. Jewellery category helpers
 * ======================================================= */

export function getProjectCategoryRegistry() {
  return projectConstants.PROJECT_CATEGORIES ?? null;
}

export function getProjectCategoryLabel(category, options = {}) {
  return resolveProjectRegistryLabel(
    category,

    {
      ...options,

      registry: getProjectCategoryRegistry(),
    },
  );
}

export function getProjectTypeLabel(type, options = {}) {
  return resolveProjectRegistryLabel(
    type,

    options,
  );
}

export function isProjectCategoryTypeValid(category, type) {
  return validateProjectCategoryAndType(category, type).valid === true;
}

/* =========================================================
 * 22. Lifecycle status helpers
 * ======================================================= */

export function getProjectStatusRegistry() {
  return projectConstants.PROJECT_STATUSES ?? null;
}

export function getProjectStatusLabel(status, options = {}) {
  return resolveProjectRegistryLabel(
    status,

    {
      ...options,

      registry: getProjectStatusRegistry(),
    },
  );
}

/* =========================================================
 * 23. StatusChip presentation adapter
 *
 * No duplicated lifecycle-to-color mapping.
 *
 * Existing StatusChip domain registry remains
 * responsible for semantic colors and icons.
 * ======================================================= */

export function getProjectStatusChipProps(
  status,
  {
    getLabel,

    variant = "soft",

    size = "small",
  } = {},
) {
  return {
    status: isNonEmptyString(status) ? status : "unknown",

    domain: "project",

    label: getProjectStatusLabel(
      status,

      {
        getLabel,
      },
    ),

    variant,

    size,
  };
}

/* =========================================================
 * 24. Explicit project record adapters
 *
 * The original project schema remains unavailable.
 *
 * Consumers must explicitly map actual record fields
 * to these utility accessors.
 *
 * No default record field names are assumed.
 * ======================================================= */

export const PROJECT_RECORD_ADAPTER_KEYS = Object.freeze([
  "getId",

  "getName",

  "getDescription",

  "getCategory",

  "getType",

  "getStatus",

  "getCreatedAt",

  "getUpdatedAt",

  "getRevision",

  "getVersion",

  "getMaterial",

  "getGemstones",

  "getSearchValues",

  "getSortValue",

  "getFilterValue",

  "getDataSource",
]);

export function createProjectRecordAdapter(accessors = {}) {
  if (!isPlainObject(accessors)) {
    throw new ProjectUtilsError(
      "Project accessors must be an object.",

      ERROR_CODES.INVALID_ADAPTER,
    );
  }

  const adapter = Object.create(null);

  for (const [key, accessor] of Object.entries(accessors)) {
    if (
      !PROJECT_RECORD_ADAPTER_KEYS.includes(key) ||
      typeof accessor !== "function"
    ) {
      throw new ProjectUtilsError(
        `Invalid project accessor: ${key}.`,

        ERROR_CODES.INVALID_ADAPTER,
      );
    }

    adapter[key] = accessor;
  }

  return Object.freeze(adapter);
}

export const EMPTY_PROJECT_RECORD_ADAPTER = createProjectRecordAdapter();

function requireAccessor(adapter, name) {
  const accessor = adapter?.[name];

  if (typeof accessor !== "function") {
    throw new ProjectUtilsError(
      `Required project accessor is unavailable: ${name}.`,

      ERROR_CODES.INVALID_ADAPTER,
    );
  }

  return accessor;
}

function readProjectAccessor(adapter, name, project, ...args) {
  const accessor = requireAccessor(adapter, name);

  const result = accessor(project, ...args);

  if (isPromiseLike(result)) {
    Promise.resolve(result).catch(() => {});

    throw new ProjectUtilsError(
      "Project utility accessors must be synchronous.",

      ERROR_CODES.INVALID_ADAPTER,
    );
  }

  return result;
}

/* =========================================================
 * 25. Project record identity helpers
 * ======================================================= */

export function getProjectIdentifier(
  project,
  adapter = EMPTY_PROJECT_RECORD_ADAPTER,
) {
  return normalizeProjectIdentifier(
    readProjectAccessor(adapter, "getId", project),
  );
}

export function findProjectByIdentifier(
  projects,
  identifier,
  adapter = EMPTY_PROJECT_RECORD_ADAPTER,
) {
  if (!Array.isArray(projects) || !isProjectIdentifier(identifier)) {
    return null;
  }

  return (
    projects.find((project) =>
      areProjectIdentifiersEqual(
        getProjectIdentifier(project, adapter),

        identifier,
      ),
    ) ?? null
  );
}

export function indexProjectsByIdentifier(
  projects,
  adapter = EMPTY_PROJECT_RECORD_ADAPTER,
) {
  if (!Array.isArray(projects)) {
    throw new ProjectUtilsError("Projects must be supplied as an array.");
  }

  const index = new Map();

  for (const project of projects) {
    const identifier = getProjectIdentifier(project, adapter);

    if (identifier === null) {
      throw new ProjectUtilsError(
        "A project contains an invalid identifier.",

        ERROR_CODES.INVALID_IDENTIFIER,
      );
    }

    if (index.has(identifier)) {
      throw new ProjectUtilsError(
        "Duplicate project identifiers are not permitted.",

        ERROR_CODES.INVALID_IDENTIFIER,
      );
    }

    index.set(identifier, cloneProjectData(project));
  }

  return index;
}

/* =========================================================
 * 26. Project display name
 * ======================================================= */

export function getProjectDisplayName(
  project,
  {
    adapter = EMPTY_PROJECT_RECORD_ADAPTER,

    fallback = PROJECT_UTILS_DEFAULTS.untitledLabel,
  } = {},
) {
  const name = normalizeProjectName(
    readProjectAccessor(adapter, "getName", project),
  );

  return name || fallback;
}

/* =========================================================
 * 27. Project initials
 * ======================================================= */

export function getProjectInitials(
  name,
  {
    maximumCharacters = 2,

    locale = PROJECT_UTILS_DEFAULTS.locale,
  } = {},
) {
  if (
    !Number.isSafeInteger(maximumCharacters) ||
    maximumCharacters < 1 ||
    maximumCharacters > 4
  ) {
    throw new ProjectUtilsError("Invalid initials length.");
  }

  const words = normalizeProjectName(name).split(/\s+/).filter(Boolean);

  if (words.length === 0) {
    return "JC";
  }

  const initials = words
    .slice(0, maximumCharacters)
    .map((word) => Array.from(word)[0])
    .join("");

  try {
    return initials.toLocaleUpperCase(locale);
  } catch {
    return initials.toUpperCase();
  }
}

/* =========================================================
 * 28. Project description preview
 *
 * Presentation-only truncation.
 * Original project description is not modified.
 * ======================================================= */

export function getProjectDescriptionPreview(
  description,
  maximumCharacters = 120,
) {
  if (!Number.isSafeInteger(maximumCharacters) || maximumCharacters < 1) {
    throw new ProjectUtilsError("Invalid description preview length.");
  }

  const text = normalizeProjectDescription(description);

  const characters = Array.from(text);

  if (characters.length <= maximumCharacters) {
    return text;
  }

  return (
    characters
      .slice(0, maximumCharacters - 1)
      .join("")
      .trimEnd() + "…"
  );
}

/* =========================================================
 * 29. Material reference formatting
 *
 * Formatting does not establish material existence,
 * purity, availability or manufacturing suitability.
 * ======================================================= */

export function formatProjectMaterialReference(
  reference,
  {
    getLabel,

    fallback = PROJECT_UTILS_DEFAULTS.emptyValue,
  } = {},
) {
  if (reference === null || reference === undefined) {
    return fallback;
  }

  if (typeof getLabel === "function") {
    try {
      const label = getLabel(reference);

      return isNonEmptyString(label) ? label : fallback;
    } catch {
      return fallback;
    }
  }

  return typeof reference === "string"
    ? normalizeProjectText(reference) || fallback
    : fallback;
}

/* =========================================================
 * 30. Gemstone reference formatting
 * ======================================================= */

export function formatProjectGemstoneReference(reference, options = {}) {
  return formatProjectMaterialReference(
    reference,

    options,
  );
}

export function formatProjectGemstoneReferences(
  references,
  {
    getLabel,

    separator = ", ",

    fallback = PROJECT_UTILS_DEFAULTS.emptyValue,
  } = {},
) {
  if (!Array.isArray(references) || references.length === 0) {
    return fallback;
  }

  const labels = references
    .map((reference) =>
      formatProjectGemstoneReference(
        reference,

        {
          getLabel,

          fallback: "",
        },
      ),
    )
    .filter(Boolean);

  return labels.length > 0 ? labels.join(separator) : fallback;
}

/* =========================================================
 * 31. Revision configuration
 *
 * No revision numbers are generated or incremented.
 * ======================================================= */

export function getProjectRevisionConfiguration() {
  const configuration = projectConstants.PROJECT_REVISION_CONFIG;

  return isPlainObject(configuration) ? cloneProjectData(configuration) : null;
}

/* =========================================================
 * 32. Revision display formatting
 *
 * Revision identity and version semantics remain
 * owned by the centralized project configuration.
 * ======================================================= */

export function formatProjectRevision(
  revision,
  {
    formatter,

    fallback = PROJECT_UTILS_DEFAULTS.emptyValue,
  } = {},
) {
  if (revision === null || revision === undefined) {
    return fallback;
  }

  if (typeof formatter === "function") {
    try {
      const label = formatter(
        revision,

        getProjectRevisionConfiguration(),
      );

      return isNonEmptyString(label) ? label : fallback;
    } catch {
      return fallback;
    }
  }

  if (typeof revision === "string" && revision.trim()) {
    return revision;
  }

  if (Number.isSafeInteger(revision) && revision >= 0) {
    return String(revision);
  }

  return fallback;
}

/* =========================================================
 * 33. Project version formatting
 * ======================================================= */

export function formatProjectVersion(version, options = {}) {
  return formatProjectRevision(
    version,

    options,
  );
}

/* =========================================================
 * 34. Date parsing
 *
 * Accepts:
 * - Valid Date objects.
 * - Numeric Unix timestamps in milliseconds.
 * - ISO date strings.
 *
 * Ambiguous locale-specific date strings are rejected.
 * ======================================================= */

export function parseProjectDate(value) {
  if (value instanceof Date) {
    const timestamp = value.getTime();

    return Number.isFinite(timestamp) ? new Date(timestamp) : null;
  }

  if (isFiniteNumber(value)) {
    const date = new Date(value);

    return Number.isFinite(date.getTime()) ? date : null;
  }

  if (typeof value !== "string") {
    return null;
  }

  const isoPattern =
    /^\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}(?::\d{2}(?:\.\d{1,3})?)?(?:Z|[+-]\d{2}:\d{2}))?$/;

  if (!isoPattern.test(value)) {
    return null;
  }

  const datePart = value.slice(0, 10);

  const calendarDate = new Date(`${datePart}T00:00:00.000Z`);

  if (
    !Number.isFinite(calendarDate.getTime()) ||
    calendarDate.toISOString().slice(0, 10) !== datePart
  ) {
    return null;
  }

  const date = new Date(value);

  return Number.isFinite(date.getTime()) ? date : null;
}

export function getProjectTimestamp(value) {
  return parseProjectDate(value)?.getTime() ?? null;
}

export function formatProjectIsoDate(value) {
  return parseProjectDate(value)?.toISOString() ?? null;
}

/* =========================================================
 * 35. Date formatting
 * ======================================================= */

export function formatProjectDate(
  value,
  {
    locale = PROJECT_UTILS_DEFAULTS.locale,

    timeZone = PROJECT_UTILS_DEFAULTS.timeZone,

    dateStyle = "medium",

    fallback = PROJECT_UTILS_DEFAULTS.emptyValue,
  } = {},
) {
  const date = parseProjectDate(value);

  if (!date) {
    return fallback;
  }

  try {
    return new Intl.DateTimeFormat(
      locale,

      {
        dateStyle,
        timeZone,
      },
    ).format(date);
  } catch {
    return fallback;
  }
}

/* =========================================================
 * 36. Date and time formatting
 * ======================================================= */

export function formatProjectDateTime(
  value,
  {
    locale = PROJECT_UTILS_DEFAULTS.locale,

    timeZone = PROJECT_UTILS_DEFAULTS.timeZone,

    dateStyle = "medium",

    timeStyle = "short",

    fallback = PROJECT_UTILS_DEFAULTS.emptyValue,
  } = {},
) {
  const date = parseProjectDate(value);

  if (!date) {
    return fallback;
  }

  try {
    return new Intl.DateTimeFormat(
      locale,

      {
        dateStyle,
        timeStyle,
        timeZone,
      },
    ).format(date);
  } catch {
    return fallback;
  }
}

/* =========================================================
 * 37. Relative date formatting
 *
 * Reference time must be explicitly supplied.
 * This keeps the utility deterministic and pure.
 * ======================================================= */

export function formatProjectRelativeTime(
  value,
  {
    referenceTime,

    locale = PROJECT_UTILS_DEFAULTS.locale,

    fallback = PROJECT_UTILS_DEFAULTS.emptyValue,
  } = {},
) {
  const timestamp = getProjectTimestamp(value);

  const referenceTimestamp = getProjectTimestamp(referenceTime);

  if (timestamp === null || referenceTimestamp === null) {
    return fallback;
  }

  const difference = timestamp - referenceTimestamp;

  const absoluteDifference = Math.abs(difference);

  const intervals = [
    {
      unit: "day",
      milliseconds: 86400000,
    },
    {
      unit: "hour",
      milliseconds: 3600000,
    },
    {
      unit: "minute",
      milliseconds: 60000,
    },
    {
      unit: "second",
      milliseconds: 1000,
    },
  ];

  const interval =
    intervals.find((item) => absoluteDifference >= item.milliseconds) ??
    intervals[intervals.length - 1];

  try {
    return new Intl.RelativeTimeFormat(
      locale,

      {
        numeric: "auto",
      },
    ).format(
      Math.trunc(difference / interval.milliseconds),

      interval.unit,
    );
  } catch {
    return fallback;
  }
}

/* =========================================================
 * 38. Numeric display formatting
 *
 * Numeric strings are not implicitly converted.
 * ======================================================= */

export function formatProjectNumber(
  value,
  {
    locale = PROJECT_UTILS_DEFAULTS.locale,

    minimumFractionDigits = PROJECT_UTILS_DEFAULTS.minimumFractionDigits,

    maximumFractionDigits = PROJECT_UTILS_DEFAULTS.maximumFractionDigits,

    fallback = PROJECT_UTILS_DEFAULTS.emptyValue,
  } = {},
) {
  if (!isFiniteNumber(value)) {
    return fallback;
  }

  try {
    return new Intl.NumberFormat(
      locale,

      {
        minimumFractionDigits,

        maximumFractionDigits,
      },
    ).format(value);
  } catch {
    return fallback;
  }
}

/* =========================================================
 * 39. Centralized units adapter
 *
 * No unit conversion formula is duplicated.
 *
 * The actual Phase 1 units.js export signatures
 * must be inspected before wiring this adapter.
 * ======================================================= */

export function createProjectUnitsAdapter({
  convertLength,

  convertWeight,

  getUnitLabel,
} = {}) {
  const functions = {
    convertLength,

    convertWeight,

    getUnitLabel,
  };

  for (const [name, handler] of Object.entries(functions)) {
    if (handler !== undefined && typeof handler !== "function") {
      throw new ProjectUtilsError(
        `Invalid units adapter: ${name}.`,

        ERROR_CODES.INVALID_ADAPTER,
      );
    }
  }

  return Object.freeze(functions);
}

export function getProjectUnitsModule() {
  return units;
}

/* =========================================================
 * 40. Measurement conversion
 *
 * Values remain unchanged unless a verified
 * conversion adapter is explicitly supplied.
 * ======================================================= */

export function convertProjectMeasurement(
  value,
  {
    kind,

    fromUnit,

    toUnit,

    adapter,
  } = {},
) {
  if (
    !isFiniteNumber(value) ||
    !isNonEmptyString(fromUnit) ||
    !isNonEmptyString(toUnit)
  ) {
    return failure(
      ERROR_CODES.INVALID_INPUT,

      "A finite measurement and valid unit identifiers are required.",
    );
  }

  if (kind !== "length" && kind !== "weight") {
    return failure(
      ERROR_CODES.UNSUPPORTED_UNIT,

      "Unsupported measurement kind.",
    );
  }

  const converter =
    kind === "length" ? adapter?.convertLength : adapter?.convertWeight;

  if (typeof converter !== "function") {
    return failure(
      ERROR_CODES.CONTRACT_UNAVAILABLE,

      "The centralized unit conversion adapter is unavailable.",
    );
  }

  try {
    const converted = converter(value, fromUnit, toUnit);

    if (!isFiniteNumber(converted)) {
      return failure(
        ERROR_CODES.UNSUPPORTED_UNIT,

        "Measurement conversion returned an invalid value.",
      );
    }

    return success(converted);
  } catch {
    return failure(
      ERROR_CODES.UNSUPPORTED_UNIT,

      "Measurement conversion failed.",
    );
  }
}

/* =========================================================
 * 41. Measurement formatting
 *
 * Display formatting does not alter canonical
 * CAD geometry measurements.
 * ======================================================= */

export function formatProjectMeasurement(
  value,
  {
    unit,

    unitLabel,

    adapter,

    fallback = PROJECT_UTILS_DEFAULTS.emptyValue,

    ...options
  } = {},
) {
  if (!isFiniteNumber(value) || !isNonEmptyString(unit)) {
    return fallback;
  }

  let label = unitLabel ?? unit;

  if (typeof adapter?.getUnitLabel === "function") {
    try {
      label = adapter.getUnitLabel(unit) ?? label;
    } catch {
      return fallback;
    }
  }

  if (!isNonEmptyString(label)) {
    return fallback;
  }

  const formatted = formatProjectNumber(
    value,

    {
      ...options,

      fallback: "",
    },
  );

  return formatted ? `${formatted} ${label}` : fallback;
}

/* =========================================================
 * 42. Weight formatting
 * ======================================================= */

export function formatProjectWeight(value, options = {}) {
  return formatProjectMeasurement(
    value,

    options,
  );
}

/* =========================================================
 * 43. Dimension formatting
 *
 * No canonical unit is assumed.
 * The caller must supply the actual measurement unit.
 * ======================================================= */

export function formatProjectDimension(value, options = {}) {
  return formatProjectMeasurement(
    value,

    options,
  );
}

export function formatProjectDimensions(
  dimensions,
  {
    unit,

    separator = " × ",

    fallback = PROJECT_UTILS_DEFAULTS.emptyValue,

    ...options
  } = {},
) {
  if (
    !Array.isArray(dimensions) ||
    dimensions.length === 0 ||
    !dimensions.every((value) => isFiniteNumber(value) && value >= 0)
  ) {
    return fallback;
  }

  const values = dimensions.map((value) =>
    formatProjectNumber(
      value,

      {
        ...options,

        fallback: "",
      },
    ),
  );

  if (values.some((value) => !value) || !isNonEmptyString(unit)) {
    return fallback;
  }

  return `${values.join(separator)} ${unit}`;
}

/* =========================================================
 * 44. Currency formatting
 *
 * Display only. No jewellery cost calculations.
 * ======================================================= */

export function formatProjectCurrency(
  value,
  {
    currency = appConfig?.app?.currency ?? "INR",

    locale = PROJECT_UTILS_DEFAULTS.locale,

    fallback = PROJECT_UTILS_DEFAULTS.emptyValue,
  } = {},
) {
  if (!isFiniteNumber(value)) {
    return fallback;
  }

  try {
    return new Intl.NumberFormat(
      locale,

      {
        style: "currency",

        currency,
      },
    ).format(value);
  } catch {
    return fallback;
  }
}

/* =========================================================
 * 45. Search normalization
 * ======================================================= */

export function normalizeProjectSearchText(
  value,
  {
    caseSensitive = PROJECT_UTILS_DEFAULTS.searchCaseSensitive,

    ignoreDiacritics = PROJECT_UTILS_DEFAULTS.searchIgnoreDiacritics,

    locale = PROJECT_UTILS_DEFAULTS.locale,
  } = {},
) {
  if (typeof value !== "string" && !isFiniteNumber(value)) {
    return "";
  }

  let normalized = String(value).normalize(ignoreDiacritics ? "NFKD" : "NFC");

  if (ignoreDiacritics) {
    normalized = normalized.replace(/\p{M}/gu, "");
  }

  if (!caseSensitive) {
    try {
      normalized = normalized.toLocaleLowerCase(locale);
    } catch {
      normalized = normalized.toLowerCase();
    }
  }

  return normalized.replace(/\s+/g, " ").trim();
}

/* =========================================================
 * 46. Multi-keyword search tokenization
 * ======================================================= */

export function tokenizeProjectSearch(query, options = {}) {
  const normalized = normalizeProjectSearchText(
    query,

    options,
  );

  if (!normalized) {
    return [];
  }

  return [...new Set(normalized.split(/\s+/).filter(Boolean))];
}

/* =========================================================
 * 47. Searchable project text
 *
 * Explicit accessors prevent unintentionally searching
 * confidential or internal project metadata.
 * ======================================================= */

export function createProjectSearchText(
  project,
  {
    adapter = EMPTY_PROJECT_RECORD_ADAPTER,

    ...options
  } = {},
) {
  const values = readProjectAccessor(
    adapter,

    "getSearchValues",

    project,
  );

  if (!Array.isArray(values)) {
    throw new ProjectUtilsError(
      "Project search values must be an array.",

      ERROR_CODES.INVALID_ADAPTER,
    );
  }

  return values
    .map((value) =>
      normalizeProjectSearchText(
        value,

        options,
      ),
    )
    .filter(Boolean)
    .join(" ");
}

/* =========================================================
 * 48. Project search matching
 *
 * All keywords must match.
 * Search does not validate repository permissions.
 * ======================================================= */

export function matchesProjectSearch(project, query, options = {}) {
  const tokens = tokenizeProjectSearch(
    query,

    options,
  );

  if (tokens.length === 0) {
    return true;
  }

  const searchableText = createProjectSearchText(
    project,

    options,
  );

  return tokens.every((token) => searchableText.includes(token));
}

export function searchProjects(projects, query, options = {}) {
  if (!Array.isArray(projects)) {
    throw new ProjectUtilsError("Projects must be supplied as an array.");
  }

  if (typeof query !== "string") {
    throw new ProjectUtilsError(
      "Project search query must be a string.",

      ERROR_CODES.INVALID_QUERY,
    );
  }

  return projects.filter((project) =>
    matchesProjectSearch(
      project,

      query,

      options,
    ),
  );
}

/* =========================================================
 * 49. Generic project filtering
 *
 * Filter descriptors are utility-level contracts.
 * The project query schema must validate allowed
 * filter fields and values before this function runs.
 * ======================================================= */

export const PROJECT_FILTER_OPERATORS = Object.freeze({
  EQUALS: "equals",

  NOT_EQUALS: "not-equals",

  IN: "in",

  NOT_IN: "not-in",

  CONTAINS: "contains",

  BETWEEN: "between",

  EXISTS: "exists",
});

export function matchesProjectFilter(
  project,
  filter,
  { adapter = EMPTY_PROJECT_RECORD_ADAPTER } = {},
) {
  if (!isPlainObject(filter) || !isNonEmptyString(filter.field)) {
    throw new ProjectUtilsError(
      "Invalid project filter.",

      ERROR_CODES.INVALID_QUERY,
    );
  }

  const actualValue = readProjectAccessor(
    adapter,

    "getFilterValue",

    project,

    filter.field,
  );

  const expectedValue = filter.value;

  switch (filter.operator) {
    case PROJECT_FILTER_OPERATORS.EQUALS:
      return actualValue === expectedValue;

    case PROJECT_FILTER_OPERATORS.NOT_EQUALS:
      return actualValue !== expectedValue;

    case PROJECT_FILTER_OPERATORS.IN:
      if (!Array.isArray(expectedValue)) {
        throw new ProjectUtilsError("The in filter requires an array.");
      }

      return expectedValue.includes(actualValue);

    case PROJECT_FILTER_OPERATORS.NOT_IN:
      if (!Array.isArray(expectedValue)) {
        throw new ProjectUtilsError("The not-in filter requires an array.");
      }

      return !expectedValue.includes(actualValue);

    case PROJECT_FILTER_OPERATORS.CONTAINS:
      return (
        typeof actualValue === "string" &&
        isNonEmptyString(expectedValue) &&
        normalizeProjectSearchText(actualValue).includes(
          normalizeProjectSearchText(expectedValue),
        )
      );

    case PROJECT_FILTER_OPERATORS.BETWEEN: {
      if (
        !Array.isArray(expectedValue) ||
        expectedValue.length !== 2 ||
        !expectedValue.every(isFiniteNumber) ||
        expectedValue[0] > expectedValue[1]
      ) {
        throw new ProjectUtilsError(
          "The between filter requires an ordered numeric range.",
        );
      }

      return (
        isFiniteNumber(actualValue) &&
        actualValue >= expectedValue[0] &&
        actualValue <= expectedValue[1]
      );
    }

    case PROJECT_FILTER_OPERATORS.EXISTS:
      if (typeof expectedValue !== "boolean") {
        throw new ProjectUtilsError("The exists filter requires a boolean.");
      }

      return (
        (actualValue !== null && actualValue !== undefined) === expectedValue
      );

    default:
      throw new ProjectUtilsError(
        "Unsupported project filter operator.",

        ERROR_CODES.INVALID_QUERY,
      );
  }
}

export function filterProjects(projects, filters = [], options = {}) {
  if (!Array.isArray(projects) || !Array.isArray(filters)) {
    throw new ProjectUtilsError("Projects and filters must be arrays.");
  }

  return projects.filter((project) =>
    filters.every((filter) =>
      matchesProjectFilter(
        project,

        filter,

        options,
      ),
    ),
  );
}

/* =========================================================
 * 50. Centralized default filters
 * ======================================================= */

export function getDefaultProjectFilters() {
  const filters = projectConstants.PROJECT_DEFAULT_FILTERS;

  if (!isPlainObject(filters) && !Array.isArray(filters)) {
    return failure(
      ERROR_CODES.CONTRACT_UNAVAILABLE,

      "Centralized project filter defaults are unavailable.",
    );
  }

  return tryCloneProjectData(filters);
}

/* =========================================================
 * 51. Centralized default sorting
 * ======================================================= */

export function getDefaultProjectSort() {
  const sort = projectConstants.PROJECT_DEFAULT_SORT;

  if (!isPlainObject(sort) && !Array.isArray(sort) && !isNonEmptyString(sort)) {
    return failure(
      ERROR_CODES.CONTRACT_UNAVAILABLE,

      "Centralized project sorting defaults are unavailable.",
    );
  }

  return tryCloneProjectData(sort);
}

/* =========================================================
 * 52. Sort value comparison
 *
 * Null and undefined values remain last in both
 * ascending and descending sorting.
 * ======================================================= */

export function compareProjectValues(
  first,
  second,
  {
    direction = "asc",

    locale = PROJECT_UTILS_DEFAULTS.locale,

    type = "text",

    collator,
  } = {},
) {
  if (direction !== "asc" && direction !== "desc") {
    throw new ProjectUtilsError(
      "Invalid project sort direction.",

      ERROR_CODES.INVALID_SORT,
    );
  }

  function normalize(value) {
    if (value === null || value === undefined) {
      return null;
    }

    if (type === "date") {
      return getProjectTimestamp(value);
    }

    if (type === "number") {
      return isFiniteNumber(value) ? value : null;
    }

    if (type === "boolean") {
      return typeof value === "boolean" ? Number(value) : null;
    }

    if (type === "text") {
      return typeof value === "string" ? value : null;
    }

    throw new ProjectUtilsError(
      "Unsupported project sort value type.",

      ERROR_CODES.INVALID_SORT,
    );
  }

  const left = normalize(first);

  const right = normalize(second);

  if (left === null && right === null) {
    return 0;
  }

  if (left === null) {
    return 1;
  }

  if (right === null) {
    return -1;
  }

  let comparison = 0;

  if (typeof left === "number" && typeof right === "number") {
    comparison = left < right ? -1 : left > right ? 1 : 0;
  } else {
    const comparator =
      collator ??
      new Intl.Collator(
        locale,

        {
          numeric: true,

          sensitivity: "base",
        },
      );

    comparison = comparator.compare(
      left,

      right,
    );
  }

  return direction === "desc" ? -comparison : comparison;
}

/* =========================================================
 * 53. Stable project sorting
 *
 * Does not mutate the supplied project array.
 * Supports multiple sort descriptors.
 * ======================================================= */

export function sortProjects(
  projects,
  sort,
  {
    adapter = EMPTY_PROJECT_RECORD_ADAPTER,

    locale = PROJECT_UTILS_DEFAULTS.locale,
  } = {},
) {
  if (!Array.isArray(projects)) {
    throw new ProjectUtilsError("Projects must be supplied as an array.");
  }

  const descriptors = Array.isArray(sort) ? sort : [sort];

  for (const descriptor of descriptors) {
    if (
      !isPlainObject(descriptor) ||
      !isNonEmptyString(descriptor.field) ||
      !["asc", "desc"].includes(descriptor.direction) ||
      !["text", "number", "date", "boolean"].includes(descriptor.type ?? "text")
    ) {
      throw new ProjectUtilsError(
        "Invalid project sort descriptor.",

        ERROR_CODES.INVALID_SORT,
      );
    }
  }

  const collator = new Intl.Collator(
    locale,

    {
      numeric: true,

      sensitivity: "base",
    },
  );

  const decorated = projects.map((project, index) => ({
    project,

    index,

    values: descriptors.map((descriptor) =>
      readProjectAccessor(
        adapter,

        "getSortValue",

        project,

        descriptor.field,
      ),
    ),
  }));

  decorated.sort((first, second) => {
    for (let index = 0; index < descriptors.length; index += 1) {
      const descriptor = descriptors[index];

      const comparison = compareProjectValues(
        first.values[index],

        second.values[index],

        {
          direction: descriptor.direction,

          type: descriptor.type ?? "text",

          collator,
        },
      );

      if (comparison !== 0) {
        return comparison;
      }
    }

    return first.index - second.index;
  });

  return decorated.map((item) => item.project);
}

/* =========================================================
 * 54. Centralized pagination configuration
 * ======================================================= */

export function getProjectPaginationConfiguration() {
  const configuration = projectConstants.PROJECT_PAGINATION_CONFIG;

  return isPlainObject(configuration)
    ? tryCloneProjectData(configuration)
    : failure(
        ERROR_CODES.CONTRACT_UNAVAILABLE,

        "Centralized project pagination configuration is unavailable.",
      );
}

/* =========================================================
 * 55. Pagination calculations
 *
 * Explicit zero-based page index.
 * Does not assume the original schema page convention.
 * ======================================================= */

export function calculateProjectPagination(
  totalItems,
  {
    page,

    pageSize,
  } = {},
) {
  if (
    !Number.isSafeInteger(totalItems) ||
    totalItems < 0 ||
    !Number.isSafeInteger(page) ||
    page < 0 ||
    !Number.isSafeInteger(pageSize) ||
    pageSize < 1
  ) {
    throw new ProjectUtilsError(
      "Invalid project pagination values.",

      ERROR_CODES.INVALID_PAGINATION,
    );
  }

  const totalPages = Math.ceil(totalItems / pageSize);

  const maximumPage = Math.max(
    0,

    totalPages - 1,
  );

  const correctedPage = Math.min(
    page,

    maximumPage,
  );

  const offset = correctedPage * pageSize;

  const end = Math.min(
    offset + pageSize,

    totalItems,
  );

  return {
    page: correctedPage,

    requestedPage: page,

    pageSize,

    totalItems,

    totalPages,

    offset,

    end,

    firstItem: totalItems === 0 ? 0 : offset + 1,

    lastItem: end,

    hasPreviousPage: correctedPage > 0,

    hasNextPage: correctedPage + 1 < totalPages,

    pageCorrected: correctedPage !== page,
  };
}

export function paginateProjects(projects, pagination) {
  if (!Array.isArray(projects)) {
    throw new ProjectUtilsError("Projects must be supplied as an array.");
  }

  const metadata = calculateProjectPagination(
    projects.length,

    pagination,
  );

  return {
    items: projects.slice(
      metadata.offset,

      metadata.end,
    ),

    ...metadata,
  };
}

/* =========================================================
 * 56. Pagination label
 * ======================================================= */

export function formatProjectPaginationLabel(
  pagination,
  { locale = PROJECT_UTILS_DEFAULTS.locale } = {},
) {
  if (
    !pagination ||
    !Number.isSafeInteger(pagination.totalItems) ||
    !Number.isSafeInteger(pagination.firstItem) ||
    !Number.isSafeInteger(pagination.lastItem)
  ) {
    return PROJECT_UTILS_DEFAULTS.emptyValue;
  }

  const formatter = new Intl.NumberFormat(locale);

  return (
    `${formatter.format(pagination.firstItem)}` +
    `–${formatter.format(pagination.lastItem)}` +
    ` of ${formatter.format(pagination.totalItems)}`
  );
}

/* =========================================================
 * 57. Project data source isolation
 *
 * Delegates to projectValidation.js.
 * Missing repository contracts fail closed.
 * ======================================================= */

export function validateProjectCollectionSource(
  projects,
  { expectedSource } = {},
) {
  if (!Array.isArray(projects) || !isNonEmptyString(expectedSource)) {
    return failure(
      ERROR_CODES.INVALID_DATA_SOURCE,

      "A project collection and explicit data source are required.",
    );
  }

  for (const project of projects) {
    const validation = validateProjectDataIsolation(
      project,

      {
        expectedSource,

        requireWrite: false,
      },
    );

    if (validation.valid !== true) {
      return failure(
        ERROR_CODES.DATA_SOURCE_CONFLICT,

        "Project collection source verification failed.",

        validation,
      );
    }
  }

  return success({
    source: expectedSource,

    total: projects.length,

    recordsVerified: projects.length > 0,

    repositoryAvailabilityVerified: projects.length > 0,
  });
}

/* =========================================================
 * 58. Group projects by data source
 *
 * Classification is not repository verification.
 * Grouped collections must still be validated before use.
 * ======================================================= */

export function groupProjectsByDataSource(
  projects,
  { adapter = EMPTY_PROJECT_RECORD_ADAPTER } = {},
) {
  if (!Array.isArray(projects)) {
    throw new ProjectUtilsError("Projects must be supplied as an array.");
  }

  const groups = new Map();

  for (const project of projects) {
    const source = readProjectAccessor(
      adapter,

      "getDataSource",

      project,
    );

    if (!isNonEmptyString(source)) {
      throw new ProjectUtilsError(
        "Project data source is unavailable.",

        ERROR_CODES.INVALID_DATA_SOURCE,
      );
    }

    if (!groups.has(source)) {
      groups.set(source, []);
    }

    groups.get(source).push(cloneProjectData(project));
  }

  return groups;
}

/* =========================================================
 * 59. Project list processing
 *
 * Processing order:
 * 1. Verify collection isolation.
 * 2. Validate query through explicit schema adapter.
 * 3. Search.
 * 4. Filter.
 * 5. Sort.
 * 6. Paginate.
 *
 * Input must already be authorized for viewing.
 * ======================================================= */

export function processProjectList(
  projects,
  query,
  {
    adapter = EMPTY_PROJECT_RECORD_ADAPTER,

    expectedSource,

    validateQuery,

    mapQuery,
  } = {},
) {
  if (typeof validateQuery !== "function" || typeof mapQuery !== "function") {
    return failure(
      ERROR_CODES.CONTRACT_UNAVAILABLE,

      "Verified project query validation and mapping are required.",
    );
  }

  const isolation = validateProjectCollectionSource(
    projects,

    {
      expectedSource,
    },
  );

  if (!isolation.success) {
    return isolation;
  }

  try {
    const validation = validateQuery(query);

    if (isPromiseLike(validation) || validation?.valid !== true) {
      if (isPromiseLike(validation)) {
        Promise.resolve(validation).catch(() => {});
      }

      return failure(
        ERROR_CODES.INVALID_QUERY,

        "Project list query validation failed.",
      );
    }

    /*
     * mapQuery translates the verified centralized
     * schema into the utility-level query contract.
     */

    const mapped = mapQuery(validation.data);

    if (
      !isPlainObject(mapped) ||
      typeof mapped.search !== "string" ||
      !Array.isArray(mapped.filters) ||
      !hasOwn(mapped, "sort") ||
      !isPlainObject(mapped.pagination)
    ) {
      return failure(
        ERROR_CODES.INVALID_QUERY,

        "Project query mapping is invalid.",
      );
    }

    const searched = searchProjects(
      projects,

      mapped.search,

      {
        adapter,
      },
    );

    const filtered = filterProjects(
      searched,

      mapped.filters,

      {
        adapter,
      },
    );

    const sorted = sortProjects(
      filtered,

      mapped.sort,

      {
        adapter,
      },
    );

    const paginated = paginateProjects(
      sorted,

      mapped.pagination,
    );

    return success({
      ...paginated,

      items: cloneProjectData(paginated.items),

      source: expectedSource,

      originalTotal: projects.length,

      searchedTotal: searched.length,

      filteredTotal: filtered.length,

      query: cloneProjectData(validation.data),

      authorizationVerified: false,
    });
  } catch {
    return failure(
      ERROR_CODES.INVALID_QUERY,

      "Project list processing could not complete.",
    );
  }
}

/* =========================================================
 * 60. Group project counts
 *
 * No lifecycle business definitions are duplicated.
 * ======================================================= */

export function countProjectsBy(projects, getGroup) {
  if (!Array.isArray(projects) || typeof getGroup !== "function") {
    throw new ProjectUtilsError(
      "Projects and a grouping accessor are required.",
    );
  }

  const counts = new Map();

  let unclassified = 0;

  for (const project of projects) {
    const group = getGroup(project);

    if (!isNonEmptyString(group)) {
      unclassified += 1;

      continue;
    }

    counts.set(
      group,

      (counts.get(group) ?? 0) + 1,
    );
  }

  return {
    groups: Array.from(
      counts.entries(),

      ([value, count]) => ({
        value,
        count,
      }),
    ),

    unclassified,

    total: projects.length,
  };
}

/* =========================================================
 * 61. Category-wise project counts
 * ======================================================= */

export function countProjectsByCategory(
  projects,
  { adapter = EMPTY_PROJECT_RECORD_ADAPTER } = {},
) {
  return countProjectsBy(
    projects,

    (project) =>
      readProjectAccessor(
        adapter,

        "getCategory",

        project,
      ),
  );
}

/* =========================================================
 * 62. Type-wise project counts
 * ======================================================= */

export function countProjectsByType(
  projects,
  { adapter = EMPTY_PROJECT_RECORD_ADAPTER } = {},
) {
  return countProjectsBy(
    projects,

    (project) =>
      readProjectAccessor(
        adapter,

        "getType",

        project,
      ),
  );
}

/* =========================================================
 * 63. Status-wise project counts
 * ======================================================= */

export function countProjectsByStatus(
  projects,
  { adapter = EMPTY_PROJECT_RECORD_ADAPTER } = {},
) {
  return countProjectsBy(
    projects,

    (project) =>
      readProjectAccessor(
        adapter,

        "getStatus",

        project,
      ),
  );
}

/* =========================================================
 * 64. Percentage calculation
 * ======================================================= */

export function calculateProjectPercentage(value, total) {
  if (
    !isFiniteNumber(value) ||
    !isFiniteNumber(total) ||
    value < 0 ||
    total < 0 ||
    value > total
  ) {
    return null;
  }

  if (total === 0) {
    return 0;
  }

  return (value / total) * 100;
}

/* =========================================================
 * 65. Project statistics
 *
 * Active/archived/approved definitions must be
 * supplied by verified centralized lifecycle policies.
 *
 * No status list is hardcoded.
 * ======================================================= */

export function calculateProjectStatistics(
  projects,
  {
    adapter = EMPTY_PROJECT_RECORD_ADAPTER,

    expectedSource,

    statusGroups = {},
  } = {},
) {
  const isolation = validateProjectCollectionSource(
    projects,

    {
      expectedSource,
    },
  );

  if (!isolation.success) {
    return isolation;
  }

  if (!isPlainObject(statusGroups)) {
    return failure(
      ERROR_CODES.INVALID_INPUT,

      "Invalid project statistics configuration.",
    );
  }

  try {
    const statusCounts = countProjectsByStatus(
      projects,

      {
        adapter,
      },
    );

    const categoryCounts = countProjectsByCategory(
      projects,

      {
        adapter,
      },
    );

    const typeCounts = countProjectsByType(
      projects,

      {
        adapter,
      },
    );

    const statusMap = new Map(
      statusCounts.groups.map(({ value, count }) => [value, count]),
    );

    const metrics = Object.create(null);

    for (const [metric, statuses] of Object.entries(statusGroups)) {
      if (
        !isSafeKey(metric) ||
        !Array.isArray(statuses) ||
        !statuses.every(isNonEmptyString)
      ) {
        return failure(
          ERROR_CODES.INVALID_INPUT,

          "Invalid lifecycle statistics group.",
        );
      }

      const uniqueStatuses = [...new Set(statuses)];

      const count = uniqueStatuses.reduce(
        (total, status) => total + (statusMap.get(status) ?? 0),

        0,
      );

      metrics[metric] = {
        count,

        percentage: calculateProjectPercentage(
          count,

          projects.length,
        ),
      };
    }

    return success({
      totalProjects: projects.length,

      source: expectedSource,

      statusCounts,

      categoryCounts,

      typeCounts,

      metrics,

      datasetComplete: false,

      authorizationVerified: false,
    });
  } catch {
    return failure(
      ERROR_CODES.INVALID_INPUT,

      "Project statistics could not be calculated.",
    );
  }
}

/* =========================================================
 * 66. Recent project helpers
 *
 * No mutation of project updatedAt metadata.
 * ======================================================= */

export function getRecentProjects(
  projects,
  {
    adapter = EMPTY_PROJECT_RECORD_ADAPTER,

    limit,

    dateAccessor = "getUpdatedAt",
  } = {},
) {
  if (
    !Array.isArray(projects) ||
    !Number.isSafeInteger(limit) ||
    limit < 0 ||
    !["getCreatedAt", "getUpdatedAt"].includes(dateAccessor)
  ) {
    throw new ProjectUtilsError("Invalid recent projects configuration.");
  }

  const accessor = requireAccessor(
    adapter,

    dateAccessor,
  );

  return projects
    .map((project, index) => ({
      project,

      index,

      timestamp: getProjectTimestamp(accessor(project)),
    }))
    .filter((item) => item.timestamp !== null)
    .sort(
      (first, second) =>
        second.timestamp - first.timestamp || first.index - second.index,
    )
    .slice(0, limit)
    .map((item) => cloneProjectData(item.project));
}

/* =========================================================
 * 67. Projects within a date range
 *
 * Date range boundaries are inclusive.
 * ======================================================= */

export function filterProjectsByDateRange(
  projects,
  {
    adapter = EMPTY_PROJECT_RECORD_ADAPTER,

    from,

    to,

    dateAccessor = "getUpdatedAt",
  } = {},
) {
  if (!Array.isArray(projects)) {
    throw new ProjectUtilsError("Projects must be supplied as an array.");
  }

  if (!["getCreatedAt", "getUpdatedAt"].includes(dateAccessor)) {
    throw new ProjectUtilsError("Invalid project date accessor.");
  }

  const start =
    from === null || from === undefined ? null : getProjectTimestamp(from);

  const end = to === null || to === undefined ? null : getProjectTimestamp(to);

  if (
    (from !== null && from !== undefined && start === null) ||
    (to !== null && to !== undefined && end === null) ||
    (start !== null && end !== null && start > end)
  ) {
    throw new ProjectUtilsError("Invalid project date range.");
  }

  return projects.filter((project) => {
    const timestamp = getProjectTimestamp(
      readProjectAccessor(
        adapter,

        dateAccessor,

        project,
      ),
    );

    if (timestamp === null) {
      return false;
    }

    return (
      (start === null || timestamp >= start) &&
      (end === null || timestamp <= end)
    );
  });
}

/* =========================================================
 * 68. Activity display adapter
 *
 * Does not fabricate activity or audit records.
 * ======================================================= */

export function createProjectActivityAdapter({
  getId,

  getProjectId,

  getTitle,

  getDescription,

  getTimestamp,

  getActorLabel,

  getType,
} = {}) {
  const accessors = {
    getId,

    getProjectId,

    getTitle,

    getDescription,

    getTimestamp,

    getActorLabel,

    getType,
  };

  for (const [name, accessor] of Object.entries(accessors)) {
    if (accessor !== undefined && typeof accessor !== "function") {
      throw new ProjectUtilsError(
        `Invalid activity accessor: ${name}.`,

        ERROR_CODES.INVALID_ADAPTER,
      );
    }
  }

  return Object.freeze(accessors);
}

/* =========================================================
 * 69. Activity display model
 * ======================================================= */

export function formatProjectActivity(
  activity,
  {
    adapter,

    referenceTime,

    locale = PROJECT_UTILS_DEFAULTS.locale,

    timeZone = PROJECT_UTILS_DEFAULTS.timeZone,
  } = {},
) {
  const identifier = normalizeProjectIdentifier(
    readProjectAccessor(
      adapter,

      "getId",

      activity,
    ),
  );

  const timestamp = getProjectTimestamp(
    readProjectAccessor(
      adapter,

      "getTimestamp",

      activity,
    ),
  );

  if (identifier === null || timestamp === null) {
    return failure(
      ERROR_CODES.INVALID_INPUT,

      "Invalid project activity record.",
    );
  }

  const optionalRead = (name) =>
    typeof adapter?.[name] === "function"
      ? readProjectAccessor(
          adapter,

          name,

          activity,
        )
      : null;

  return success({
    id: identifier,

    projectId: normalizeProjectIdentifier(optionalRead("getProjectId")),

    title:
      normalizeProjectText(optionalRead("getTitle")) ||
      PROJECT_UTILS_DEFAULTS.unknownLabel,

    description: normalizeProjectDescription(optionalRead("getDescription")),

    actorLabel:
      normalizeProjectText(optionalRead("getActorLabel")) ||
      PROJECT_UTILS_DEFAULTS.emptyValue,

    type: optionalRead("getType"),

    timestamp,

    dateTime: formatProjectDateTime(
      timestamp,

      {
        locale,

        timeZone,
      },
    ),

    relativeTime: formatProjectRelativeTime(
      timestamp,

      {
        referenceTime,

        locale,
      },
    ),
  });
}

/* =========================================================
 * 70. Recent project activities
 *
 * The caller must supply an already authorized,
 * source-isolated activity collection.
 * ======================================================= */

export function getRecentProjectActivities(
  activities,
  {
    adapter,

    limit,

    ...options
  } = {},
) {
  if (!Array.isArray(activities) || !Number.isSafeInteger(limit) || limit < 0) {
    return failure(
      ERROR_CODES.INVALID_INPUT,

      "Invalid project activity configuration.",
    );
  }

  try {
    const formatted = [];

    let invalidCount = 0;

    activities.forEach((activity, index) => {
      const result = formatProjectActivity(
        activity,

        {
          ...options,

          adapter,
        },
      );

      if (result.success) {
        formatted.push({
          item: result.data,

          index,
        });
      } else {
        invalidCount += 1;
      }
    });

    formatted.sort(
      (first, second) =>
        second.item.timestamp - first.item.timestamp ||
        first.index - second.index,
    );

    return success({
      items: formatted.slice(0, limit).map(({ item }) => item),

      total: activities.length,

      invalidCount,

      authorizationVerified: false,

      sourceVerified: false,
    });
  } catch {
    return failure(
      ERROR_CODES.INVALID_INPUT,

      "Project activities could not be formatted.",
    );
  }
}

/* =========================================================
 * 71. Project creation defaults
 *
 * Reuses PROJECT_CREATION_DEFAULTS.
 *
 * Does not create project IDs, timestamps, ownership
 * information or revision metadata.
 * ======================================================= */

export function getProjectCreationDefaults() {
  const defaults = projectConstants.PROJECT_CREATION_DEFAULTS;

  if (!isPlainObject(defaults)) {
    return failure(
      ERROR_CODES.CONTRACT_UNAVAILABLE,

      "Centralized project creation defaults are unavailable.",
    );
  }

  return tryCloneProjectData(defaults);
}

/* =========================================================
 * 72. Immutable field selection
 *
 * Explicit allowlists prevent accidentally copying
 * entire records into editable form payloads.
 * ======================================================= */

export function pickProjectFields(source, fields) {
  if (
    !isPlainObject(source) ||
    !Array.isArray(fields) ||
    !fields.every(isSafeKey)
  ) {
    throw new ProjectUtilsError("Invalid project field selection.");
  }

  const result = Object.create(null);

  for (const field of new Set(fields)) {
    const descriptor = Object.getOwnPropertyDescriptor(
      source,

      field,
    );

    if (!descriptor) {
      continue;
    }

    if (!hasOwn(descriptor, "value")) {
      throw new ProjectUtilsError(
        "Project accessor properties cannot be copied.",
      );
    }

    result[field] = cloneProjectData(descriptor.value);
  }

  return result;
}

/* =========================================================
 * 73. Prepare project creation form
 *
 * Only explicitly allowed form fields are copied.
 *
 * The resulting form is not an authorized
 * repository creation request.
 * ======================================================= */

export function prepareProjectCreationForm({
  overrides = {},

  allowedFields,

  mapDefaults,
} = {}) {
  if (
    !isPlainObject(overrides) ||
    !Array.isArray(allowedFields) ||
    allowedFields.length === 0 ||
    !allowedFields.every(isSafeKey) ||
    typeof mapDefaults !== "function"
  ) {
    return failure(
      ERROR_CODES.INVALID_INPUT,

      "Verified project form field mappings are required.",
    );
  }

  const defaults = getProjectCreationDefaults();

  if (!defaults.success) {
    return defaults;
  }

  try {
    const mappedDefaults = mapDefaults(defaults.data);

    const base = pickProjectFields(
      mappedDefaults,

      allowedFields,
    );

    const supplied = pickProjectFields(
      overrides,

      allowedFields,
    );

    const unexpectedFields = Object.keys(overrides).filter(
      (field) => !allowedFields.includes(field),
    );

    if (unexpectedFields.length > 0) {
      return failure(
        ERROR_CODES.INVALID_INPUT,

        "Unexpected project form fields were supplied.",

        {
          fields: unexpectedFields,
        },
      );
    }

    return success(
      cloneProjectData({
        ...base,

        ...supplied,
      }),
    );
  } catch {
    return failure(
      ERROR_CODES.INVALID_TRANSFORMATION,

      "Project creation form could not be prepared.",
    );
  }
}

/* =========================================================
 * 74. Prepare validated creation payload
 *
 * Requires actual injected creation schema.
 * Step 3.1.3 remains deferred.
 * ======================================================= */

export function prepareProjectCreationPayload(
  input,
  {
    schemas,

    ...options
  } = {},
) {
  const validation = validateProjectCreation(
    input,

    {
      ...options,

      schemas,
    },
  );

  if (validation.valid !== true) {
    return failure(
      ERROR_CODES.VALIDATION_FAILED,

      "Project creation payload is invalid.",

      validation,
    );
  }

  const cloned = tryCloneProjectData(validation.data);

  if (!cloned.success) {
    return cloned;
  }

  return success({
    payload: cloned.data,

    schemaValidated: validation.schemaValidated === true,

    mutationAuthorized: false,

    repositoryWritePerformed: false,
  });
}

/* =========================================================
 * 75. Prepare project duplication payload
 *
 * Does not clone the complete source project.
 *
 * Approved revision metadata, ownership, geometry
 * artifacts and audit records are not automatically copied.
 *
 * The actual duplication schema defines the
 * permitted duplication request fields.
 * ======================================================= */

export function prepareProjectDuplicationPayload(
  project,
  {
    schemas,

    expectedSource,

    identity,

    permission,

    projectAccessVerified = false,

    verifyOwnership,

    mapDuplicationPayload,

    overrides = {},

    allowedFields,
  } = {},
) {
  if (
    !isPlainObject(project) ||
    !isPlainObject(overrides) ||
    typeof mapDuplicationPayload !== "function" ||
    !Array.isArray(allowedFields) ||
    allowedFields.length === 0 ||
    !allowedFields.every(isSafeKey)
  ) {
    return failure(
      ERROR_CODES.INVALID_INPUT,

      "Verified duplication payload mapping is required.",
    );
  }

  const action = projectConstants.PROJECT_ACTIONS?.DUPLICATE;

  if (!isNonEmptyString(action)) {
    return failure(
      ERROR_CODES.CONTRACT_UNAVAILABLE,

      "The centralized duplication action is unavailable.",
    );
  }

  const checks = [
    validateProjectDataIsolation(
      project,

      {
        expectedSource,

        requireWrite: false,
      },
    ),

    validateProjectOwnership(
      project,

      {
        identity,

        projectAccessVerified,

        verifyOwnership,
      },
    ),

    validateProjectPermission(
      permission,

      identity,
    ),

    validateProjectAction(
      action,

      {
        project,

        identity,

        projectAccessVerified,

        repositorySource: expectedSource,
      },
    ),
  ];

  const failed = checks.find((result) => result.valid !== true);

  if (failed) {
    return failure(
      ERROR_CODES.DUPLICATION_UNAVAILABLE,

      "Project duplication is unavailable.",

      failed,
    );
  }

  try {
    const source = cloneProjectData(project);

    const mapped = mapDuplicationPayload(source);

    const base = pickProjectFields(
      mapped,

      allowedFields,
    );

    const unexpectedFields = Object.keys(overrides).filter(
      (field) => !allowedFields.includes(field),
    );

    if (unexpectedFields.length > 0) {
      return failure(
        ERROR_CODES.INVALID_INPUT,

        "Unexpected duplication fields were supplied.",

        {
          fields: unexpectedFields,
        },
      );
    }

    const supplied = pickProjectFields(
      overrides,

      allowedFields,
    );

    const payload = {
      ...base,

      ...supplied,
    };

    const validation = validateProjectDuplication(
      payload,

      {
        schemas,

        currentProject: project,
      },
    );

    if (validation.valid !== true) {
      return failure(
        ERROR_CODES.VALIDATION_FAILED,

        "Project duplication payload is invalid.",

        validation,
      );
    }

    return success({
      payload: cloneProjectData(validation.data),

      sourceUnchanged: true,

      schemaValidated: validation.schemaValidated === true,

      mutationAuthorized: false,

      repositoryWritePerformed: false,

      geometryCopied: false,
    });
  } catch {
    return failure(
      ERROR_CODES.INVALID_TRANSFORMATION,

      "Project duplication payload could not be prepared.",
    );
  }
}

/* =========================================================
 * 76. Prepare mutation preflight
 *
 * Delegates the complete validation pipeline to
 * projectValidation.js.
 *
 * Does not authorize or perform a repository write.
 * ======================================================= */

export async function prepareProjectMutation(operation, payload, options = {}) {
  const validation = await validateProjectMutation(
    operation,

    payload,

    options,
  );

  if (validation.valid !== true) {
    return failure(
      ERROR_CODES.VALIDATION_FAILED,

      "Project mutation preflight failed.",

      validation,
    );
  }

  const cloned = tryCloneProjectData(validation.data);

  if (!cloned.success) {
    return cloned;
  }

  return success({
    operation,

    payload: cloned.data,

    preflightPassed: true,

    mutationAuthorized: false,

    repositoryWritePerformed: false,

    authorizationVerified: false,
  });
}

/* =========================================================
 * 77. Immutable form comparison
 *
 * Used for unsaved-change detection.
 *
 * Supports plain objects, arrays, Date values
 * and primitive values.
 * ======================================================= */

export function areProjectFormValuesEqual(first, second) {
  const firstInspection = inspectProjectValidationInput(first);

  const secondInspection = inspectProjectValidationInput(second);

  if (!firstInspection.valid || !secondInspection.valid) {
    return false;
  }

  function compare(left, right) {
    if (Object.is(left, right)) {
      return true;
    }

    if (left instanceof Date || right instanceof Date) {
      return (
        left instanceof Date &&
        right instanceof Date &&
        left.getTime() === right.getTime()
      );
    }

    if (
      left === null ||
      right === null ||
      typeof left !== "object" ||
      typeof right !== "object"
    ) {
      return false;
    }

    if (Array.isArray(left) !== Array.isArray(right)) {
      return false;
    }

    if (Array.isArray(left) && left.length !== right.length) {
      return false;
    }

    const leftKeys = Object.keys(left);

    const rightKeys = Object.keys(right);

    if (leftKeys.length !== rightKeys.length) {
      return false;
    }

    return leftKeys.every(
      (key) =>
        hasOwn(right, key) &&
        compare(
          left[key],

          right[key],
        ),
    );
  }

  try {
    return compare(
      cloneProjectData(first),

      cloneProjectData(second),
    );
  } catch {
    return false;
  }
}

export function hasProjectFormChanges(initialValues, currentValues) {
  return !areProjectFormValuesEqual(
    initialValues,

    currentValues,
  );
}

/* =========================================================
 * 78. Project form changed fields
 *
 * Returns field names only.
 * Does not construct a repository update payload.
 * ======================================================= */

export function getChangedProjectFormFields(
  initialValues,
  currentValues,
  allowedFields,
) {
  if (
    !isPlainObject(initialValues) ||
    !isPlainObject(currentValues) ||
    !Array.isArray(allowedFields) ||
    !allowedFields.every(isSafeKey)
  ) {
    throw new ProjectUtilsError("Invalid project form comparison.");
  }

  return [...new Set(allowedFields)].filter(
    (field) =>
      !areProjectFormValuesEqual(
        getProjectValue(
          initialValues,

          [field],
        ),

        getProjectValue(
          currentValues,

          [field],
        ),
      ),
  );
}

/* =========================================================
 * 79. Project display model
 *
 * Produces a read-only presentation snapshot.
 *
 * Suitable for project cards, dashboards,
 * project tables and details dialogs.
 * ======================================================= */

export function createProjectDisplayModel(
  project,
  {
    adapter = EMPTY_PROJECT_RECORD_ADAPTER,

    getCategoryLabel,

    getTypeLabel,

    getStatusLabel,

    getMaterialLabel,

    getGemstoneLabel,

    revisionFormatter,

    versionFormatter,

    locale = PROJECT_UTILS_DEFAULTS.locale,

    timeZone = PROJECT_UTILS_DEFAULTS.timeZone,
  } = {},
) {
  if (!isPlainObject(project)) {
    return failure(
      ERROR_CODES.INVALID_INPUT,

      "A valid project record is required.",
    );
  }

  try {
    const identifier = getProjectIdentifier(
      project,

      adapter,
    );

    if (identifier === null) {
      return failure(
        ERROR_CODES.INVALID_IDENTIFIER,

        "Project identifier is invalid.",
      );
    }

    const optionalRead = (name) =>
      typeof adapter?.[name] === "function"
        ? readProjectAccessor(
            adapter,

            name,

            project,
          )
        : null;

    const name = getProjectDisplayName(
      project,

      {
        adapter,
      },
    );

    const category = optionalRead("getCategory");

    const type = optionalRead("getType");

    const status = optionalRead("getStatus");

    const description = normalizeProjectDescription(
      optionalRead("getDescription"),
    );

    return success({
      id: identifier,

      name,

      initials: getProjectInitials(
        name,

        {
          locale,
        },
      ),

      description,

      descriptionPreview: getProjectDescriptionPreview(description),

      category,

      categoryLabel: getProjectCategoryLabel(
        category,

        {
          getLabel: getCategoryLabel,
        },
      ),

      type,

      typeLabel: getProjectTypeLabel(
        type,

        {
          getLabel: getTypeLabel,
        },
      ),

      status,

      statusLabel: getProjectStatusLabel(
        status,

        {
          getLabel: getStatusLabel,
        },
      ),

      revisionLabel: formatProjectRevision(
        optionalRead("getRevision"),

        {
          formatter: revisionFormatter,
        },
      ),

      versionLabel: formatProjectVersion(
        optionalRead("getVersion"),

        {
          formatter: versionFormatter,
        },
      ),

      materialLabel: formatProjectMaterialReference(
        optionalRead("getMaterial"),

        {
          getLabel: getMaterialLabel,
        },
      ),

      gemstonesLabel: formatProjectGemstoneReferences(
        optionalRead("getGemstones"),

        {
          getLabel: getGemstoneLabel,
        },
      ),

      createdAtLabel: formatProjectDateTime(
        optionalRead("getCreatedAt"),

        {
          locale,

          timeZone,
        },
      ),

      updatedAtLabel: formatProjectDateTime(
        optionalRead("getUpdatedAt"),

        {
          locale,

          timeZone,
        },
      ),

      dataSource: optionalRead("getDataSource"),

      authorizationVerified: false,
    });
  } catch {
    return failure(
      ERROR_CODES.INVALID_ADAPTER,

      "Project display model could not be created.",
    );
  }
}

/* =========================================================
 * 80. Centralized Material UI theme compatibility
 *
 * Consumes the supplied MUI theme.
 * No hardcoded application palette or duplicate
 * workspaceTokens.js definitions.
 * ======================================================= */

export function resolveProjectPresentationTheme(theme) {
  if (!theme || !theme.palette || !theme.typography) {
    return failure(
      ERROR_CODES.INVALID_INPUT,

      "A valid centralized Material UI theme is required.",
    );
  }

  return success({
    mode: theme.palette.mode,

    primary: theme.palette.primary?.main,

    secondary: theme.palette.secondary?.main,

    background: theme.palette.background?.default,

    surface: theme.palette.background?.paper,

    textPrimary: theme.palette.text?.primary,

    textSecondary: theme.palette.text?.secondary,

    divider: theme.palette.divider,

    success: theme.palette.success?.main,

    warning: theme.palette.warning?.main,

    error: theme.palette.error?.main,

    info: theme.palette.info?.main,

    borderRadius: theme.shape?.borderRadius,

    fontFamily: theme.typography.fontFamily,

    workspaceMetadataAvailable: Boolean(theme.jewelcad?.workspace),

    workspace: theme.jewelcad?.workspace ?? null,

    themeMetadataVerified: false,
  });
}

/* =========================================================
 * 81. Project presentation styles
 *
 * Uses semantic MUI palette references.
 * Compatible with centralized light and dark themes.
 * ======================================================= */

export function createProjectPresentationStyles() {
  return {
    card: {
      minWidth: 0,

      height: "100%",

      bgcolor: "background.paper",

      color: "text.primary",

      border: 1,

      borderColor: "divider",

      borderRadius: 2,
    },

    title: {
      minWidth: 0,

      color: "text.primary",

      fontWeight: 600,

      overflow: "hidden",

      textOverflow: "ellipsis",

      whiteSpace: "nowrap",
    },

    description: {
      color: "text.secondary",

      overflowWrap: "anywhere",
    },

    metadata: {
      color: "text.secondary",

      fontSize: "0.75rem",
    },

    identifier: {
      color: "text.secondary",

      overflowWrap: "anywhere",

      fontVariantNumeric: "tabular-nums",
    },

    statistic: {
      color: "text.primary",

      fontWeight: 700,

      fontVariantNumeric: "tabular-nums",
    },

    selected: {
      borderColor: "primary.main",

      bgcolor: "action.selected",
    },

    unavailable: {
      color: "text.disabled",
    },

    focusVisible: {
      "&:focus-visible": {
        outline: "2px solid",

        outlineColor: "primary.main",

        outlineOffset: 2,
      },
    },
  };
}

/* =========================================================
 * 82. Adapter diagnostics
 * ======================================================= */

export function getProjectRecordAdapterDiagnostics(
  adapter = EMPTY_PROJECT_RECORD_ADAPTER,
) {
  const accessors = PROJECT_RECORD_ADAPTER_KEYS.map((name) => ({
    name,

    available: typeof adapter?.[name] === "function",
  }));

  return {
    totalAccessors: accessors.length,

    configuredAccessors: accessors.filter((item) => item.available).length,

    missingAccessors: accessors
      .filter((item) => !item.available)
      .map((item) => item.name),

    accessors,

    originalSchemaVerified: false,

    adapterBehaviorVerified: false,
  };
}

/* =========================================================
 * 83. Source contract diagnostics
 *
 * Export availability does not establish compatibility.
 * ======================================================= */

export function inspectProjectUtilsContracts() {
  const constantNames = [
    "PROJECT_CONSTANTS",

    "PROJECT_CATEGORIES",

    "PROJECT_STATUSES",

    "PROJECT_ACTIONS",

    "PROJECT_CREATION_DEFAULTS",

    "PROJECT_REVISION_CONFIG",

    "PROJECT_DEFAULT_FILTERS",

    "PROJECT_DEFAULT_SORT",

    "PROJECT_PAGINATION_CONFIG",
  ];

  const constants = Object.fromEntries(
    constantNames.map((name) => [name, projectConstants[name] !== undefined]),
  );

  const configuration = getProjectUtilsConfiguration();

  return {
    constants,

    missingConstants: Object.entries(constants)
      .filter(([, available]) => !available)
      .map(([name]) => name),

    configurationAvailable: configuration !== null,

    applicationConfigurationAvailable:
      appConfig !== null && appConfig !== undefined,

    applicationLocale: appConfig?.app?.locale ?? null,

    applicationTimeZone: appConfig?.app?.timezone ?? null,

    unitModuleExports: Object.keys(units),

    configurationModuleExports: Object.keys(projectConfiguration),

    configurationValidationAvailable:
      resolveFunction(
        projectConfiguration,

        "validateProjectConfig",
      ) !== null,

    validationIntegrationAvailable:
      typeof validateProjectCreation === "function" &&
      typeof validateProjectDuplication === "function" &&
      typeof validateProjectMutation === "function",

    sourceContractsVerified: false,
  };
}

/* =========================================================
 * 84. Integration blockers
 * ======================================================= */

export const PROJECT_UTILS_INTEGRATION_BLOCKERS = Object.freeze([
  Object.freeze({
    id: "project-schema",

    severity: "blocking",

    path: "web/src/schemas/project.schema.js",

    message:
      "Step 3.1.3 remains deferred. Actual project record fields and schema exports require inspection.",
  }),

  Object.freeze({
    id: "record-adapter",

    severity: "blocking",

    path: null,

    message:
      "Project record accessors must be connected to verified schema fields.",
  }),

  Object.freeze({
    id: "project-query-adapter",

    severity: "blocking",

    path: null,

    message:
      "The centralized query schema must be mapped to utility search, filter, sort and pagination descriptors.",
  }),

  Object.freeze({
    id: "creation-defaults",

    severity: "blocking",

    path: "web/src/features/projects/constants/projectConstants.js",

    message: "Creation default field mappings require schema verification.",
  }),

  Object.freeze({
    id: "lifecycle-statistics",

    severity: "blocking",

    path: "web/src/features/projects/config/projectConfig.js",

    message:
      "Active, approved, archived and other grouped statistics must use verified lifecycle policies.",
  }),

  Object.freeze({
    id: "units-contract",

    severity: "blocking",

    path: "web/src/constants/units.js",

    message:
      "Actual unit conversion signatures must be wired through explicit adapters.",
  }),

  Object.freeze({
    id: "repository-isolation",

    severity: "blocking",

    path: null,

    message:
      "Repository source validation remains dependent on existing configuration contracts.",
  }),

  Object.freeze({
    id: "project-permissions",

    severity: "blocking",

    path: "web/src/features/projects/utils/projectPermissions.js",

    message: "Step 3.1.6 permission utilities remain pending.",
  }),

  Object.freeze({
    id: "revision-protection",

    severity: "blocking",

    path: null,

    message:
      "Repository-level approved revision immutability and concurrency enforcement are not implemented.",
  }),

  Object.freeze({
    id: "activity-source",

    severity: "blocking",

    path: null,

    message:
      "Activity records must be supplied by an authorized, source-isolated repository.",
  }),

  Object.freeze({
    id: "theme-integration",

    severity: "verification",

    path: "web/src/theme/workspaceTokens.js",

    message:
      "Centralized theme workspace metadata and StatusChip presentation contracts require runtime verification.",
  }),

  Object.freeze({
    id: "runtime-verification",

    severity: "verification",

    path: null,

    message:
      "Local syntax, lint, module loading and production build verification remain pending.",
  }),
]);

/* =========================================================
 * 85. Utility diagnostics
 * ======================================================= */

export function getProjectUtilsDiagnostics({
  adapter = EMPTY_PROJECT_RECORD_ADAPTER,
} = {}) {
  return {
    version: PROJECT_UTILS_VERSION,

    contracts: inspectProjectUtilsContracts(),

    recordAdapter: getProjectRecordAdapterDiagnostics(adapter),

    capabilities: {
      immutableCloning: true,

      immutableFormComparison: true,

      textNormalization: true,

      opaqueIdentifierHandling: true,

      categoryFormatting: true,

      statusFormatting: true,

      revisionFormatting: true,

      referenceFormatting: true,

      multiKeywordSearch: true,

      genericFiltering: true,

      stableSorting: true,

      pagination: true,

      statistics: true,

      activityFormatting: true,

      creationPayloadPreparation: true,

      duplicationPayloadPreparation: true,

      measurementConversionAdapters: true,

      repositoryIsolationDelegation: true,

      validationDelegation: true,

      materialUiPresentation: true,
    },

    verification: {
      originalSchemaInspected: false,

      schemaCompatibilityVerified: false,

      configurationBehaviorVerified: false,

      unitsBehaviorVerified: false,

      permissionBehaviorVerified: false,

      repositoryVerified: false,

      themeIntegrationVerified: false,

      lintVerified: false,

      buildVerified: false,

      runtimeVerified: false,
    },

    blockers: PROJECT_UTILS_INTEGRATION_BLOCKERS.map((blocker) => ({
      ...blocker,
    })),

    blockingIssueCount: PROJECT_UTILS_INTEGRATION_BLOCKERS.filter(
      (blocker) => blocker.severity === "blocking",
    ).length,

    backendImplemented: false,

    repositoryWritesPerformed: false,

    geometryOperationsPerformed: false,

    authorizationVerified: false,

    manufacturingCertified: false,

    implementationReady: false,

    productionReady: false,

    additionalDependencies: false,

    automatedTestsDeferred: true,
  };
}

/* =========================================================
 * 86. Configurable utility service
 *
 * Adapter configuration belongs to the service
 * instance instead of mutable global state.
 * ======================================================= */

export function createProjectUtilsService({
  recordAdapter = {},

  unitsAdapter = {},
} = {}) {
  const adapter = createProjectRecordAdapter(recordAdapter);

  const measurementAdapter = createProjectUnitsAdapter(unitsAdapter);

  const withAdapter = (options = {}) => ({
    ...options,

    adapter,
  });

  const withUnitsAdapter = (options = {}) => ({
    ...options,

    adapter: measurementAdapter,
  });

  return Object.freeze({
    version: PROJECT_UTILS_VERSION,

    adapter,

    unitsAdapter: measurementAdapter,

    clone: cloneProjectData,

    tryClone: tryCloneProjectData,

    freeze: freezeProjectData,

    getValue: getProjectValue,

    normalizeText: normalizeProjectText,

    normalizeName: normalizeProjectName,

    normalizeDescription: normalizeProjectDescription,

    normalizeIdentifier: normalizeProjectIdentifier,

    isIdentifier: isProjectIdentifier,

    encodeRouteIdentifier: encodeProjectRouteIdentifier,

    getIdentifier: (project) =>
      getProjectIdentifier(
        project,

        adapter,
      ),

    findByIdentifier: (projects, identifier) =>
      findProjectByIdentifier(
        projects,

        identifier,

        adapter,
      ),

    indexByIdentifier: (projects) =>
      indexProjectsByIdentifier(
        projects,

        adapter,
      ),

    getDisplayName: (project, options) =>
      getProjectDisplayName(
        project,

        withAdapter(options),
      ),

    getInitials: getProjectInitials,

    getDescriptionPreview: getProjectDescriptionPreview,

    getCategoryLabel: getProjectCategoryLabel,

    getTypeLabel: getProjectTypeLabel,

    getStatusLabel: getProjectStatusLabel,

    getStatusChipProps: getProjectStatusChipProps,

    isCategoryTypeValid: isProjectCategoryTypeValid,

    formatMaterial: formatProjectMaterialReference,

    formatGemstone: formatProjectGemstoneReference,

    formatGemstones: formatProjectGemstoneReferences,

    formatRevision: formatProjectRevision,

    formatVersion: formatProjectVersion,

    formatDate: formatProjectDate,

    formatDateTime: formatProjectDateTime,

    formatRelativeTime: formatProjectRelativeTime,

    formatIsoDate: formatProjectIsoDate,

    formatNumber: formatProjectNumber,

    formatCurrency: formatProjectCurrency,

    convertMeasurement: (value, options) =>
      convertProjectMeasurement(
        value,

        withUnitsAdapter(options),
      ),

    formatMeasurement: (value, options) =>
      formatProjectMeasurement(
        value,

        withUnitsAdapter(options),
      ),

    formatWeight: (value, options) =>
      formatProjectWeight(
        value,

        withUnitsAdapter(options),
      ),

    formatDimension: (value, options) =>
      formatProjectDimension(
        value,

        withUnitsAdapter(options),
      ),

    formatDimensions: formatProjectDimensions,

    normalizeSearch: normalizeProjectSearchText,

    tokenizeSearch: tokenizeProjectSearch,

    search: (projects, query, options) =>
      searchProjects(
        projects,

        query,

        withAdapter(options),
      ),

    filter: (projects, filters, options) =>
      filterProjects(
        projects,

        filters,

        withAdapter(options),
      ),

    sort: (projects, descriptors, options) =>
      sortProjects(
        projects,

        descriptors,

        withAdapter(options),
      ),

    paginate: paginateProjects,

    calculatePagination: calculateProjectPagination,

    formatPaginationLabel: formatProjectPaginationLabel,

    processList: (projects, query, options) =>
      processProjectList(
        projects,

        query,

        withAdapter(options),
      ),

    validateCollectionSource: validateProjectCollectionSource,

    groupByDataSource: (projects, options) =>
      groupProjectsByDataSource(
        projects,

        withAdapter(options),
      ),

    countByCategory: (projects, options) =>
      countProjectsByCategory(
        projects,

        withAdapter(options),
      ),

    countByType: (projects, options) =>
      countProjectsByType(
        projects,

        withAdapter(options),
      ),

    countByStatus: (projects, options) =>
      countProjectsByStatus(
        projects,

        withAdapter(options),
      ),

    calculateStatistics: (projects, options) =>
      calculateProjectStatistics(
        projects,

        withAdapter(options),
      ),

    getRecentProjects: (projects, options) =>
      getRecentProjects(
        projects,

        withAdapter(options),
      ),

    filterByDateRange: (projects, options) =>
      filterProjectsByDateRange(
        projects,

        withAdapter(options),
      ),

    formatActivity: formatProjectActivity,

    getRecentActivities: getRecentProjectActivities,

    getCreationDefaults: getProjectCreationDefaults,

    getDefaultFilters: getDefaultProjectFilters,

    getDefaultSort: getDefaultProjectSort,

    getPaginationConfiguration: getProjectPaginationConfiguration,

    prepareCreationForm: prepareProjectCreationForm,

    prepareCreationPayload: prepareProjectCreationPayload,

    prepareDuplicationPayload: prepareProjectDuplicationPayload,

    prepareMutation: prepareProjectMutation,

    pickFields: pickProjectFields,

    areFormValuesEqual: areProjectFormValuesEqual,

    hasFormChanges: hasProjectFormChanges,

    getChangedFormFields: getChangedProjectFormFields,

    createDisplayModel: (project, options) =>
      createProjectDisplayModel(
        project,

        withAdapter(options),
      ),

    resolvePresentationTheme: resolveProjectPresentationTheme,

    createPresentationStyles: createProjectPresentationStyles,

    getDiagnostics: () =>
      getProjectUtilsDiagnostics({
        adapter,
      }),
  });
}

/* =========================================================
 * 87. Default utility service
 *
 * Intentionally does not assume project record
 * fields or unit conversion signatures.
 * ======================================================= */

export const projectUtilsService = createProjectUtilsService();

/* =========================================================
 * 88. Default export
 * ======================================================= */

export default projectUtilsService;

/* =========================================================
 * 89. Implementation limitations
 *
 * 1. Step 3.1.3 remains deferred.
 *
 * 2. Record adapters must be connected to actual
 *    verified project schema fields.
 *
 * 3. Generic filter and sort descriptors are utility
 *    contracts, not replacements for project schemas.
 *
 * 4. Pagination uses an explicitly zero-based page
 *    index. Existing schema conventions require mapping.
 *
 * 5. Search, sorting and filtering return new arrays
 *    containing existing record references. Consumers
 *    must not mutate those records. processProjectList
 *    returns cloned page records.
 *
 * 6. Statistics describe the supplied dataset only.
 *    They do not represent database-wide totals unless
 *    the caller supplies the complete authorized dataset.
 *
 * 7. Lifecycle statistics groups must be provided
 *    from verified centralized configuration.
 *
 * 8. Relative time formatting requires an explicit
 *    reference timestamp to preserve deterministic behavior.
 *
 * 9. Date-only strings are interpreted at UTC midnight.
 *    Display time zones can change the displayed calendar day.
 *
 * 10. Unit conversion is delegated to explicit adapters.
 *     No measurement conversion formulas are duplicated.
 *
 * 11. Project creation and duplication preparation do
 *     not authorize repository writes.
 *
 * 12. Duplication field allowlists and mappings must be
 *     reconciled with the actual duplication schema.
 *
 * 13. Approved revision immutability must ultimately
 *     be enforced by the repository and backend.
 *
 * 14. Material UI theme metadata is consumed without
 *     introducing a duplicate palette or workspace tokens.
 *
 * 15. Record adapters and supplied callbacks must be
 *     trusted, synchronous and side-effect-free where
 *     synchronous utility operations require them.
 *
 * 16. Activity formatting does not verify audit authenticity.
 *
 * 17. Existing source files remain unchanged.
 *
 * 18. No additional npm dependencies.
 *
 * 19. All test and spec files remain deferred.
 *
 * 20. Local verification commands have not been executed.
 * ======================================================= */

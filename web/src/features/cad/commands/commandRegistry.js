import * as basicToolsConfig from "../config/basicToolsConfig.js";
import * as basicToolsConstants from "../constants/basicToolsConstants.js";
import * as basicToolsUtils from "../utils/basicToolsUtils.js";

import {
  COMMAND_TYPES_VERSION,
  COMMAND_CONTRACT_VERSION,
  COMMAND_TYPE,
  COMMAND_CATEGORY,
  COMMAND_DEFINITIONS,
  COMMAND_ERROR_CODE,
  COMMAND_EXECUTION_MODE,
  COMMAND_EXECUTION_ENABLED,
  COMMAND_CAPABILITY,
  COMMAND_TYPES_DEFAULTS,
  RESTRICTED_COMMAND_CAPABILITIES,
  getCommandDefinition,
  isKnownCommandType,
  isKnownCommandCategory,
  isCommandIdentifier,
  isCommandPlainObject,
  createCommandError,
  createCommandDescriptor,
  createImmutableCommandValue,
  validateCommandDefinitions,
  validateCommandDescriptor,
  validateCommandSerializablePayload,
  normalizeCommandCapabilities,
  validateCommandCapabilityRequirements,
  evaluateCommandExecutionReadiness,
  inspectCommandDependencyContracts,
  inspectCommandRestrictions,
} from "./commandTypes.js";

/* ==========================================================================
 * JewelCAD Studio
 * Phase 5.1.5 — Centralized Command Registry
 *
 * Responsibilities:
 * - Centralized command registration
 * - Immutable command definitions
 * - Duplicate registration prevention
 * - Command lookup and category indexing
 * - Capability filtering
 * - Command availability diagnostics
 * - Registry lifecycle management
 * - Immutable registry snapshots
 * - Descriptor compatibility validation
 * - Safe registration factories
 * - Isolated self-checks
 *
 * Coordinate system: Right-handed Y-up
 * Length unit: Millimeters
 * Angle unit: Radians
 *
 * IMPORTANT:
 * This module manages command contracts only.
 * Command execution remains disabled.
 * ========================================================================== */

/* ==========================================================================
 * 01. Module metadata
 * ========================================================================== */

export const COMMAND_REGISTRY_VERSION = "1.0.0";

export const COMMAND_REGISTRY_PHASE = "5.1.5";

export const COMMAND_REGISTRY_EXECUTION_ENABLED = false;

export const COMMAND_REGISTRY_METADATA = Object.freeze({
  application: "JewelCAD Studio",
  module: "commandRegistry",
  version: COMMAND_REGISTRY_VERSION,
  phase: COMMAND_REGISTRY_PHASE,
  commandTypesVersion: COMMAND_TYPES_VERSION,
  contractVersion: COMMAND_CONTRACT_VERSION,

  coordinateSystem: "right-handed",
  upAxis: "Y",
  lengthUnit: "mm",
  angleUnit: "rad",

  executionEnabled: false,
  phase4TechnicalAcceptance: "pending",
  deferredPhase3Steps: 5,
});

/* ==========================================================================
 * 02. Registry lifecycle
 * ========================================================================== */

export const COMMAND_REGISTRY_STATUS = Object.freeze({
  CREATED: "created",
  READY: "ready",
  SEALED: "sealed",
  DISPOSED: "disposed",
});

export const COMMAND_REGISTRY_OPERATION = Object.freeze({
  REGISTER: "register",
  REGISTER_BATCH: "register-batch",
  UNREGISTER: "unregister",
  INITIALIZE: "initialize",
  RESET: "reset",
  SEAL: "seal",
  DISPOSE: "dispose",
});

export const COMMAND_REGISTRY_STATUS_TRANSITIONS = Object.freeze({
  [COMMAND_REGISTRY_STATUS.CREATED]: Object.freeze([
    COMMAND_REGISTRY_STATUS.READY,
    COMMAND_REGISTRY_STATUS.SEALED,
    COMMAND_REGISTRY_STATUS.DISPOSED,
  ]),

  [COMMAND_REGISTRY_STATUS.READY]: Object.freeze([
    COMMAND_REGISTRY_STATUS.CREATED,
    COMMAND_REGISTRY_STATUS.SEALED,
    COMMAND_REGISTRY_STATUS.DISPOSED,
  ]),

  [COMMAND_REGISTRY_STATUS.SEALED]: Object.freeze([
    COMMAND_REGISTRY_STATUS.DISPOSED,
  ]),

  [COMMAND_REGISTRY_STATUS.DISPOSED]: Object.freeze([]),
});

/* ==========================================================================
 * 03. Registration sources
 * ========================================================================== */

export const COMMAND_REGISTRATION_SOURCE = Object.freeze({
  BUILT_IN: "built-in",
  APPLICATION: "application",
  DIAGNOSTICS: "diagnostics",
});

export const COMMAND_REGISTRATION_STATUS = Object.freeze({
  REGISTERED: "registered",
  DISABLED: "disabled",
});

/* ==========================================================================
 * 04. Command availability
 * ========================================================================== */

export const COMMAND_AVAILABILITY_STATUS = Object.freeze({
  AVAILABLE: "available",
  BLOCKED: "blocked",
  DISABLED: "disabled",
  UNREGISTERED: "unregistered",
  UNSUPPORTED: "unsupported",
  REGISTRY_DISPOSED: "registry-disposed",
});

export const COMMAND_AVAILABILITY_REASON = Object.freeze({
  REGISTERED: "REGISTERED",
  UNKNOWN_COMMAND: "UNKNOWN_COMMAND",
  COMMAND_NOT_REGISTERED: "COMMAND_NOT_REGISTERED",
  REGISTRATION_DISABLED: "REGISTRATION_DISABLED",
  CAPABILITY_UNAVAILABLE: "CAPABILITY_UNAVAILABLE",
  EXECUTION_DISABLED: "EXECUTION_DISABLED",
  REGISTRY_DISPOSED: "REGISTRY_DISPOSED",
  INVALID_DESCRIPTOR: "INVALID_DESCRIPTOR",
  INVALID_CONTEXT: "INVALID_CONTEXT",
});

/* ==========================================================================
 * 05. Registry error codes
 * ========================================================================== */

export const COMMAND_REGISTRY_ERROR_CODE = Object.freeze({
  INVALID_OPTIONS: "INVALID_OPTIONS",
  INVALID_REGISTRATION: "INVALID_REGISTRATION",
  INVALID_DEFINITION: "INVALID_DEFINITION",
  INVALID_QUERY: "INVALID_QUERY",
  INVALID_BATCH: "INVALID_BATCH",
  INVALID_SNAPSHOT: "INVALID_SNAPSHOT",
  INVALID_LIFECYCLE_TRANSITION: "INVALID_LIFECYCLE_TRANSITION",

  UNKNOWN_COMMAND: "UNKNOWN_COMMAND",
  COMMAND_NOT_REGISTERED: "COMMAND_NOT_REGISTERED",
  DUPLICATE_COMMAND: "DUPLICATE_COMMAND",
  DUPLICATE_REGISTRATION_ID: "DUPLICATE_REGISTRATION_ID",

  REGISTRY_CAPACITY_EXCEEDED: "REGISTRY_CAPACITY_EXCEEDED",

  REGISTRY_SEALED: "REGISTRY_SEALED",
  REGISTRY_DISPOSED: "REGISTRY_DISPOSED",

  PROTECTED_REGISTRATION: "PROTECTED_REGISTRATION",
  CONTRACT_VERSION_MISMATCH: "CONTRACT_VERSION_MISMATCH",
  DEFINITION_MISMATCH: "DEFINITION_MISMATCH",
  EXECUTION_DISABLED: "EXECUTION_DISABLED",
  NON_SERIALIZABLE_DATA: "NON_SERIALIZABLE_DATA",

  INITIALIZATION_FAILED: "INITIALIZATION_FAILED",
  INTERNAL_ERROR: "INTERNAL_ERROR",
});

/* ==========================================================================
 * 06. Diagnostic constants
 * ========================================================================== */

export const COMMAND_REGISTRY_DIAGNOSTIC_STATUS = Object.freeze({
  PASSED: "passed",
  FAILED: "failed",
  WARNING: "warning",
  UNVERIFIED: "unverified",
});

export const COMMAND_REGISTRY_DIAGNOSTIC_CATEGORY = Object.freeze({
  CONFIGURATION: "configuration",
  DEFINITIONS: "definitions",
  REGISTRATION: "registration",
  INDEXING: "indexing",
  CAPABILITIES: "capabilities",
  AVAILABILITY: "availability",
  SNAPSHOTS: "snapshots",
  LIFECYCLE: "lifecycle",
  COMPATIBILITY: "compatibility",
  RESTRICTIONS: "restrictions",
  INTEGRATION: "integration",
});

/* ==========================================================================
 * 07. Registry defaults
 * ========================================================================== */

export const COMMAND_REGISTRY_DEFAULTS = Object.freeze({
  maximumRegistrations: Object.keys(COMMAND_DEFINITIONS).length,

  maximumBatchSize: Object.keys(COMMAND_DEFINITIONS).length,

  maximumLabelLength: 128,
  maximumDescriptionLength: 2048,
  maximumTags: 32,

  maximumTagLength: COMMAND_TYPES_DEFAULTS.maximumIdentifierLength,

  defaultSource: COMMAND_REGISTRATION_SOURCE.APPLICATION,

  autoRegisterBuiltIns: true,
  sealAfterInitialization: true,

  allowUnknownCommands: false,
  allowDefinitionOverrides: false,
  allowDuplicateRegistrations: false,
  allowBuiltInRemoval: false,
  allowExecution: false,
});

const EMPTY_OBJECT = Object.freeze({});
const EMPTY_ARRAY = Object.freeze([]);

const KNOWN_CATEGORIES = Object.freeze(Object.values(COMMAND_CATEGORY));

const KNOWN_COMMAND_TYPES = Object.freeze(Object.keys(COMMAND_DEFINITIONS));

const KNOWN_REGISTRY_STATUSES = Object.freeze(
  Object.values(COMMAND_REGISTRY_STATUS),
);

const KNOWN_REGISTRATION_SOURCES = Object.freeze(
  Object.values(COMMAND_REGISTRATION_SOURCE),
);

const KNOWN_CAPABILITIES = Object.freeze(Object.values(COMMAND_CAPABILITY));

const KNOWN_REGISTRY_ERRORS = Object.freeze(
  Object.values(COMMAND_REGISTRY_ERROR_CODE),
);

const REGISTRATION_INPUT_FIELDS = Object.freeze([
  "registrationId",
  "type",
  "source",
  "enabled",
  "label",
  "description",
  "tags",
  "registeredAt",
]);

const REGISTRY_OPTION_FIELDS = Object.freeze([
  "registryId",
  "maximumRegistrations",
  "maximumBatchSize",
  "autoRegisterBuiltIns",
  "sealAfterInitialization",
]);

/* ==========================================================================
 * 08. Result helpers
 * ========================================================================== */

function createRegistryIssue(code, path, message) {
  return Object.freeze({
    code,
    path,
    message,
  });
}

function createRegistryValidationResult(
  issues = EMPTY_ARRAY,
  details = EMPTY_OBJECT,
) {
  return Object.freeze({
    valid: issues.length === 0,
    issueCount: issues.length,
    issues: Object.freeze([...issues]),
    ...details,
  });
}

export function createCommandRegistryError(code, message, details = null) {
  const safeCode = KNOWN_REGISTRY_ERRORS.includes(code)
    ? code
    : COMMAND_REGISTRY_ERROR_CODE.INTERNAL_ERROR;

  const safeMessage =
    typeof message === "string" && message.trim().length > 0
      ? message.slice(0, COMMAND_REGISTRY_DEFAULTS.maximumDescriptionLength)
      : "Command registry operation failed.";

  return Object.freeze({
    code: safeCode,
    message: safeMessage,

    details: createImmutableCommandValue(details),

    commandError: createCommandError({
      code:
        safeCode === COMMAND_REGISTRY_ERROR_CODE.EXECUTION_DISABLED
          ? COMMAND_ERROR_CODE.EXECUTION_DISABLED
          : COMMAND_ERROR_CODE.INVALID_DEFINITION,

      message: safeMessage,
    }),

    executionEnabled: false,
  });
}

function registrySuccess(value) {
  return Object.freeze({
    ok: true,
    value,
    error: null,
    executionEnabled: false,
  });
}

function registryFailure(code, message, details = null) {
  return Object.freeze({
    ok: false,
    value: null,

    error: createCommandRegistryError(code, message, details),

    executionEnabled: false,
  });
}

function registryValidationFailure(code, message, validation) {
  return registryFailure(code, message, {
    issues: validation.issues,
  });
}

/* ==========================================================================
 * 09. Safe input preparation
 * ========================================================================== */

function prepareRegistryInput(input, errorCode) {
  const validation = validateCommandSerializablePayload(input);

  if (!validation.valid) {
    return registryValidationFailure(
      errorCode,
      "Input contains unsupported or oversized data.",
      validation,
    );
  }

  if (!isCommandPlainObject(input)) {
    return registryFailure(errorCode, "Input must be a plain object.");
  }

  const value = createImmutableCommandValue(input);

  if (value === null) {
    return registryFailure(
      errorCode,
      "Unable to create an immutable input snapshot.",
    );
  }

  return registrySuccess(value);
}

function hasUnknownFields(value, allowedFields) {
  return Object.keys(value).some((key) => !allowedFields.includes(key));
}

function isOptionalBoolean(value) {
  return value === undefined || typeof value === "boolean";
}

function isBoundedPositiveInteger(value, maximum) {
  return Number.isSafeInteger(value) && value > 0 && value <= maximum;
}

function isValidTimestamp(value) {
  if (value === null) {
    return true;
  }

  if (typeof value !== "string" || value.length > 35) {
    return false;
  }

  const timestamp = Date.parse(value);

  if (!Number.isFinite(timestamp)) {
    return false;
  }

  try {
    return new Date(timestamp).toISOString() === value;
  } catch {
    return false;
  }
}

function isValidRegistryText(value, maximumLength, allowEmpty = false) {
  return (
    typeof value === "string" &&
    value.length <= maximumLength &&
    (allowEmpty || value.trim().length > 0)
  );
}

function compareStrings(first, second) {
  if (first === second) {
    return 0;
  }

  return first < second ? -1 : 1;
}

/* ==========================================================================
 * 10. Registry lifecycle validation
 * ========================================================================== */

export function isKnownCommandRegistryStatus(status) {
  return KNOWN_REGISTRY_STATUSES.includes(status);
}

export function isCommandRegistryTransitionAllowed(currentStatus, nextStatus) {
  if (
    !isKnownCommandRegistryStatus(currentStatus) ||
    !isKnownCommandRegistryStatus(nextStatus)
  ) {
    return false;
  }

  return COMMAND_REGISTRY_STATUS_TRANSITIONS[currentStatus].includes(
    nextStatus,
  );
}

/* ==========================================================================
 * 11. Registry configuration
 * ========================================================================== */

export function normalizeCommandRegistryOptions(options = EMPTY_OBJECT) {
  const prepared = prepareRegistryInput(
    options,
    COMMAND_REGISTRY_ERROR_CODE.INVALID_OPTIONS,
  );

  if (!prepared.ok) {
    return prepared;
  }

  if (hasUnknownFields(prepared.value, REGISTRY_OPTION_FIELDS)) {
    return registryFailure(
      COMMAND_REGISTRY_ERROR_CODE.INVALID_OPTIONS,
      "Unknown or unsupported registry option.",
    );
  }

  const {
    registryId = "jewelcad-command-registry",

    maximumRegistrations = COMMAND_REGISTRY_DEFAULTS.maximumRegistrations,

    maximumBatchSize = COMMAND_REGISTRY_DEFAULTS.maximumBatchSize,

    autoRegisterBuiltIns = COMMAND_REGISTRY_DEFAULTS.autoRegisterBuiltIns,

    sealAfterInitialization = COMMAND_REGISTRY_DEFAULTS.sealAfterInitialization,
  } = prepared.value;

  if (
    !isCommandIdentifier(registryId) ||
    !isBoundedPositiveInteger(
      maximumRegistrations,
      COMMAND_REGISTRY_DEFAULTS.maximumRegistrations,
    ) ||
    !isBoundedPositiveInteger(
      maximumBatchSize,
      COMMAND_REGISTRY_DEFAULTS.maximumBatchSize,
    ) ||
    !isOptionalBoolean(autoRegisterBuiltIns) ||
    !isOptionalBoolean(sealAfterInitialization)
  ) {
    return registryFailure(
      COMMAND_REGISTRY_ERROR_CODE.INVALID_OPTIONS,
      "Invalid registry configuration.",
    );
  }

  if (
    autoRegisterBuiltIns &&
    (maximumRegistrations < KNOWN_COMMAND_TYPES.length ||
      maximumBatchSize < KNOWN_COMMAND_TYPES.length)
  ) {
    return registryFailure(
      COMMAND_REGISTRY_ERROR_CODE.INVALID_OPTIONS,
      "Registry capacity cannot accommodate the built-in catalog.",
    );
  }

  return registrySuccess(
    Object.freeze({
      registryId,
      maximumRegistrations,
      maximumBatchSize,
      autoRegisterBuiltIns,
      sealAfterInitialization,

      allowUnknownCommands: false,
      allowDefinitionOverrides: false,
      allowDuplicateRegistrations: false,
      allowBuiltInRemoval: false,
      allowExecution: false,
    }),
  );
}

/* ==========================================================================
 * 12. Registration tags
 * ========================================================================== */

export function validateCommandRegistrationTags(tags) {
  const serializable = validateCommandSerializablePayload(tags);

  if (!serializable.valid) {
    return serializable;
  }

  const issues = [];

  if (
    !Array.isArray(tags) ||
    tags.length > COMMAND_REGISTRY_DEFAULTS.maximumTags
  ) {
    return createRegistryValidationResult([
      createRegistryIssue(
        COMMAND_REGISTRY_ERROR_CODE.INVALID_REGISTRATION,
        "$.tags",
        "Invalid registration tag collection.",
      ),
    ]);
  }

  const normalized = new Set();

  tags.forEach((tag, index) => {
    if (
      !isCommandIdentifier(tag) ||
      tag.length > COMMAND_REGISTRY_DEFAULTS.maximumTagLength
    ) {
      issues.push(
        createRegistryIssue(
          COMMAND_REGISTRY_ERROR_CODE.INVALID_REGISTRATION,
          `$.tags[${index}]`,
          "Invalid registration tag.",
        ),
      );

      return;
    }

    const key = tag.toLowerCase();

    if (normalized.has(key)) {
      issues.push(
        createRegistryIssue(
          COMMAND_REGISTRY_ERROR_CODE.INVALID_REGISTRATION,
          `$.tags[${index}]`,
          "Duplicate registration tag.",
        ),
      );
    }

    normalized.add(key);
  });

  return createRegistryValidationResult(issues);
}

/* ==========================================================================
 * 13. Canonical definition compatibility
 *
 * commandTypes.js remains the authoritative command catalog.
 * Arbitrary command definitions cannot be registered.
 * ========================================================================== */

function canonicalizeSerializableValue(value) {
  if (value === null || typeof value !== "object") {
    return value;
  }

  if (Array.isArray(value)) {
    return value.map(canonicalizeSerializableValue);
  }

  return Object.fromEntries(
    Object.keys(value)
      .sort(compareStrings)
      .map((key) => [key, canonicalizeSerializableValue(value[key])]),
  );
}

function areSerializableValuesEqual(first, second) {
  const firstValidation = validateCommandSerializablePayload(first);

  const secondValidation = validateCommandSerializablePayload(second);

  if (!firstValidation.valid || !secondValidation.valid) {
    return false;
  }

  try {
    return (
      JSON.stringify(canonicalizeSerializableValue(first)) ===
      JSON.stringify(canonicalizeSerializableValue(second))
    );
  } catch {
    return false;
  }
}

export function validateRegistryCommandDefinition(definition) {
  const prepared = prepareRegistryInput(
    definition,
    COMMAND_REGISTRY_ERROR_CODE.INVALID_DEFINITION,
  );

  if (!prepared.ok) {
    return createRegistryValidationResult([
      createRegistryIssue(
        COMMAND_REGISTRY_ERROR_CODE.INVALID_DEFINITION,
        "$",
        prepared.error.message,
      ),
    ]);
  }

  const value = prepared.value;
  const issues = [];

  const canonicalDefinition = getCommandDefinition(value.type);

  if (!canonicalDefinition) {
    return createRegistryValidationResult([
      createRegistryIssue(
        COMMAND_REGISTRY_ERROR_CODE.UNKNOWN_COMMAND,
        "$.type",
        "Command is not part of the canonical catalog.",
      ),
    ]);
  }

  if (value.contractVersion !== COMMAND_CONTRACT_VERSION) {
    issues.push(
      createRegistryIssue(
        COMMAND_REGISTRY_ERROR_CODE.CONTRACT_VERSION_MISMATCH,
        "$.contractVersion",
        "Unsupported command contract version.",
      ),
    );
  }

  if (
    value.executionEnabled !== false ||
    value.executionMode !== COMMAND_EXECUTION_MODE.CONTRACT_ONLY
  ) {
    issues.push(
      createRegistryIssue(
        COMMAND_REGISTRY_ERROR_CODE.EXECUTION_DISABLED,
        "$.executionEnabled",
        "Executable definitions are not permitted.",
      ),
    );
  }

  if (!areSerializableValuesEqual(value, canonicalDefinition)) {
    issues.push(
      createRegistryIssue(
        COMMAND_REGISTRY_ERROR_CODE.DEFINITION_MISMATCH,
        "$",
        "Definition does not match the canonical command contract.",
      ),
    );
  }

  return createRegistryValidationResult(issues, {
    type: canonicalDefinition.type,
    category: canonicalDefinition.category,
    contractVersion: COMMAND_CONTRACT_VERSION,
    executionEnabled: false,
  });
}

/* ==========================================================================
 * 14. Safe registration factory
 * ========================================================================== */

export function createCommandRegistration(input) {
  const prepared = prepareRegistryInput(
    input,
    COMMAND_REGISTRY_ERROR_CODE.INVALID_REGISTRATION,
  );

  if (!prepared.ok) {
    return prepared;
  }

  if (hasUnknownFields(prepared.value, REGISTRATION_INPUT_FIELDS)) {
    return registryFailure(
      COMMAND_REGISTRY_ERROR_CODE.INVALID_REGISTRATION,
      "Unknown registration field.",
    );
  }

  const {
    type,

    registrationId = typeof type === "string" ? `registration:${type}` : null,

    source = COMMAND_REGISTRY_DEFAULTS.defaultSource,

    enabled = true,
    label = null,
    description = null,
    tags = EMPTY_ARRAY,
    registeredAt = null,
  } = prepared.value;

  const definition = getCommandDefinition(type);

  if (!definition) {
    return registryFailure(
      COMMAND_REGISTRY_ERROR_CODE.UNKNOWN_COMMAND,
      "Cannot register an unknown command.",
    );
  }

  if (
    !isCommandIdentifier(registrationId) ||
    !KNOWN_REGISTRATION_SOURCES.includes(source) ||
    typeof enabled !== "boolean" ||
    !isValidTimestamp(registeredAt)
  ) {
    return registryFailure(
      COMMAND_REGISTRY_ERROR_CODE.INVALID_REGISTRATION,
      "Invalid command registration metadata.",
    );
  }

  const resolvedLabel = label === null ? definition.label : label;

  const resolvedDescription =
    description === null ? definition.description : description;

  if (
    !isValidRegistryText(
      resolvedLabel,
      COMMAND_REGISTRY_DEFAULTS.maximumLabelLength,
    ) ||
    !isValidRegistryText(
      resolvedDescription,
      COMMAND_REGISTRY_DEFAULTS.maximumDescriptionLength,
      true,
    )
  ) {
    return registryFailure(
      COMMAND_REGISTRY_ERROR_CODE.INVALID_REGISTRATION,
      "Invalid registration label or description.",
    );
  }

  const tagsValidation = validateCommandRegistrationTags(tags);

  if (!tagsValidation.valid) {
    return registryValidationFailure(
      COMMAND_REGISTRY_ERROR_CODE.INVALID_REGISTRATION,
      "Registration tags are invalid.",
      tagsValidation,
    );
  }

  const registration = createImmutableCommandValue({
    registrationId,
    type,
    category: definition.category,

    contractVersion: COMMAND_CONTRACT_VERSION,

    label: resolvedLabel.trim(),
    description: resolvedDescription.trim(),

    source,
    enabled,

    status: enabled
      ? COMMAND_REGISTRATION_STATUS.REGISTERED
      : COMMAND_REGISTRATION_STATUS.DISABLED,

    tags: tags.map((tag) => tag.toLowerCase()),

    registeredAt,

    protected: source === COMMAND_REGISTRATION_SOURCE.BUILT_IN,

    definition,

    requiredCapabilities: definition.requiredCapabilities,

    executionMode: COMMAND_EXECUTION_MODE.CONTRACT_ONLY,

    executionEnabled: false,
  });

  if (!registration) {
    return registryFailure(
      COMMAND_REGISTRY_ERROR_CODE.NON_SERIALIZABLE_DATA,
      "Unable to create immutable command registration.",
    );
  }

  return registrySuccess(registration);
}

/* ==========================================================================
 * 15. Built-in registration factory
 * ========================================================================== */

export function createBuiltInCommandRegistrations() {
  const definitions = validateCommandDefinitions();

  if (!definitions.valid) {
    return registryValidationFailure(
      COMMAND_REGISTRY_ERROR_CODE.INVALID_DEFINITION,
      "Canonical command catalog validation failed.",
      definitions,
    );
  }

  const registrations = [];

  for (const type of KNOWN_COMMAND_TYPES) {
    const result = createCommandRegistration({
      registrationId: `builtin:${type}`,
      type,

      source: COMMAND_REGISTRATION_SOURCE.BUILT_IN,

      enabled: true,
    });

    if (!result.ok) {
      return result;
    }

    registrations.push(result.value);
  }

  return registrySuccess(Object.freeze(registrations));
}

/* ==========================================================================
 * 16. Registration validation
 * ========================================================================== */

export function validateCommandRegistration(registration) {
  const prepared = prepareRegistryInput(
    registration,
    COMMAND_REGISTRY_ERROR_CODE.INVALID_REGISTRATION,
  );

  if (!prepared.ok) {
    return createRegistryValidationResult([
      createRegistryIssue(
        COMMAND_REGISTRY_ERROR_CODE.INVALID_REGISTRATION,
        "$",
        prepared.error.message,
      ),
    ]);
  }

  const value = prepared.value;

  const canonical = createCommandRegistration({
    registrationId: value.registrationId,
    type: value.type,
    source: value.source,
    enabled: value.enabled,
    label: value.label,
    description: value.description,
    tags: value.tags,
    registeredAt: value.registeredAt,
  });

  if (!canonical.ok) {
    return createRegistryValidationResult([
      createRegistryIssue(
        COMMAND_REGISTRY_ERROR_CODE.INVALID_REGISTRATION,
        "$",
        canonical.error.message,
      ),
    ]);
  }

  const issues = [];

  if (!areSerializableValuesEqual(value, canonical.value)) {
    issues.push(
      createRegistryIssue(
        COMMAND_REGISTRY_ERROR_CODE.INVALID_REGISTRATION,
        "$",
        "Registration does not match its canonical contract.",
      ),
    );
  }

  const definitionValidation = validateRegistryCommandDefinition(
    value.definition,
  );

  if (!definitionValidation.valid) {
    issues.push(
      ...definitionValidation.issues.map((issue) =>
        createRegistryIssue(
          issue.code,
          `$.definition${issue.path.slice(1)}`,
          issue.message,
        ),
      ),
    );
  }

  return createRegistryValidationResult(issues);
}

/* ==========================================================================
 * 17. Capability availability
 *
 * Registration availability is not execution permission.
 * ========================================================================== */

export function evaluateRegisteredCommandCapabilities(
  registration,
  capabilities = EMPTY_OBJECT,
) {
  const validation = validateCommandRegistration(registration);

  if (!validation.valid) {
    return Object.freeze({
      valid: false,
      capabilitiesSatisfied: false,
      executable: false,

      required: EMPTY_ARRAY,
      missing: EMPTY_ARRAY,
      restricted: EMPTY_ARRAY,
      missingNonExecutionCapabilities: EMPTY_ARRAY,

      executionEnabled: false,
    });
  }

  const normalized = normalizeCommandCapabilities(capabilities);

  const requirements = validateCommandCapabilityRequirements(
    registration.type,
    normalized,
  );

  const missingNonExecutionCapabilities = requirements.missing.filter(
    (capability) => capability !== COMMAND_CAPABILITY.COMMAND_EXECUTION,
  );

  return Object.freeze({
    valid: true,

    capabilitiesSatisfied: requirements.valid,

    nonExecutionCapabilitiesSatisfied:
      missingNonExecutionCapabilities.length === 0,

    required: requirements.required,
    missing: requirements.missing,
    restricted: requirements.restricted,

    missingNonExecutionCapabilities: Object.freeze(
      missingNonExecutionCapabilities,
    ),

    executable: false,
    executionEnabled: false,
  });
}

/* ==========================================================================
 * 18. Command availability evaluator
 * ========================================================================== */

export function evaluateCommandRegistrationAvailability(
  registration,
  capabilities = EMPTY_OBJECT,
) {
  const validation = validateCommandRegistration(registration);

  if (!validation.valid) {
    return Object.freeze({
      type: null,
      registered: false,
      enabled: false,
      contractAvailable: false,
      executable: false,

      status: COMMAND_AVAILABILITY_STATUS.UNSUPPORTED,

      reasons: Object.freeze([
        COMMAND_AVAILABILITY_REASON.INVALID_DESCRIPTOR,
        COMMAND_AVAILABILITY_REASON.EXECUTION_DISABLED,
      ]),

      executionEnabled: false,
    });
  }

  const capabilityReport = evaluateRegisteredCommandCapabilities(
    registration,
    capabilities,
  );

  const reasons = [
    COMMAND_AVAILABILITY_REASON.REGISTERED,
    COMMAND_AVAILABILITY_REASON.EXECUTION_DISABLED,
  ];

  if (!registration.enabled) {
    reasons.push(COMMAND_AVAILABILITY_REASON.REGISTRATION_DISABLED);
  }

  if (!capabilityReport.nonExecutionCapabilitiesSatisfied) {
    reasons.push(COMMAND_AVAILABILITY_REASON.CAPABILITY_UNAVAILABLE);
  }

  return Object.freeze({
    type: registration.type,
    category: registration.category,

    registered: true,
    enabled: registration.enabled,

    contractAvailable: registration.enabled,

    status: registration.enabled
      ? COMMAND_AVAILABILITY_STATUS.BLOCKED
      : COMMAND_AVAILABILITY_STATUS.DISABLED,

    capabilityRequirements: capabilityReport,

    reasons: Object.freeze(reasons),

    executable: false,
    executionEnabled: false,
  });
}

/* ==========================================================================
 * 19. Query normalization
 * ========================================================================== */

export function normalizeCommandRegistryQuery(query = EMPTY_OBJECT) {
  const prepared = prepareRegistryInput(
    query,
    COMMAND_REGISTRY_ERROR_CODE.INVALID_QUERY,
  );

  if (!prepared.ok) {
    return prepared;
  }

  const allowedFields = [
    "category",
    "source",
    "enabled",
    "undoable",
    "destructive",
    "transactional",
    "requiredCapability",
    "search",
    "tag",
  ];

  if (hasUnknownFields(prepared.value, allowedFields)) {
    return registryFailure(
      COMMAND_REGISTRY_ERROR_CODE.INVALID_QUERY,
      "Unknown command registry query field.",
    );
  }

  const {
    category = null,
    source = null,
    enabled = null,
    undoable = null,
    destructive = null,
    transactional = null,
    requiredCapability = null,
    search = "",
    tag = null,
  } = prepared.value;

  if (
    (category !== null && !isKnownCommandCategory(category)) ||
    (source !== null && !KNOWN_REGISTRATION_SOURCES.includes(source)) ||
    (requiredCapability !== null &&
      !KNOWN_CAPABILITIES.includes(requiredCapability)) ||
    [enabled, undoable, destructive, transactional].some(
      (value) => value !== null && typeof value !== "boolean",
    ) ||
    typeof search !== "string" ||
    search.length > 256 ||
    (tag !== null && !isCommandIdentifier(tag))
  ) {
    return registryFailure(
      COMMAND_REGISTRY_ERROR_CODE.INVALID_QUERY,
      "Invalid command registry query.",
    );
  }

  return registrySuccess(
    Object.freeze({
      category,
      source,
      enabled,
      undoable,
      destructive,
      transactional,
      requiredCapability,

      search: search.trim().toLowerCase(),

      tag: tag === null ? null : tag.toLowerCase(),
    }),
  );
}

/* ==========================================================================
 * 20. Registration query matching
 * ========================================================================== */

function matchesNormalizedQuery(registration, query) {
  if (query.category !== null && registration.category !== query.category) {
    return false;
  }

  if (query.source !== null && registration.source !== query.source) {
    return false;
  }

  if (query.enabled !== null && registration.enabled !== query.enabled) {
    return false;
  }

  if (
    query.undoable !== null &&
    registration.definition.undoable !== query.undoable
  ) {
    return false;
  }

  if (
    query.destructive !== null &&
    registration.definition.destructive !== query.destructive
  ) {
    return false;
  }

  if (
    query.transactional !== null &&
    registration.definition.transactional !== query.transactional
  ) {
    return false;
  }

  if (
    query.requiredCapability !== null &&
    !registration.requiredCapabilities.includes(query.requiredCapability)
  ) {
    return false;
  }

  if (query.tag !== null && !registration.tags.includes(query.tag)) {
    return false;
  }

  if (query.search.length > 0) {
    const searchable = [
      registration.type,
      registration.category,
      registration.label,
      registration.description,
      ...registration.tags,
    ]
      .join(" ")
      .toLowerCase();

    const keywords = query.search.split(/\s+/);

    if (!keywords.every((keyword) => searchable.includes(keyword))) {
      return false;
    }
  }

  return true;
}

/* ==========================================================================
 * 21. Category indexing
 * ========================================================================== */

function createEmptyCategoryIndex() {
  return new Map(KNOWN_CATEGORIES.map((category) => [category, new Set()]));
}

function buildRegistryIndexes(registrations) {
  const byRegistrationId = new Map();
  const byCategory = createEmptyCategoryIndex();

  for (const registration of registrations.values()) {
    byRegistrationId.set(registration.registrationId, registration.type);

    byCategory.get(registration.category).add(registration.type);
  }

  return {
    byRegistrationId,
    byCategory,
  };
}

function createCategoryIndexSnapshot(categoryIndex) {
  return Object.freeze(
    Object.fromEntries(
      KNOWN_CATEGORIES.map((category) => [
        category,

        Object.freeze(
          Array.from(categoryIndex.get(category) ?? EMPTY_ARRAY).sort(
            compareStrings,
          ),
        ),
      ]),
    ),
  );
}

/* ==========================================================================
 * 22. Registry statistics
 * ========================================================================== */

function calculateRegistryStatistics(registrations, maximumRegistrations) {
  const entries = Array.from(registrations.values());

  const enabled = entries.filter((registration) => registration.enabled).length;

  const builtIn = entries.filter(
    (registration) =>
      registration.source === COMMAND_REGISTRATION_SOURCE.BUILT_IN,
  ).length;

  const undoable = entries.filter(
    (registration) => registration.definition.undoable,
  ).length;

  const destructive = entries.filter(
    (registration) => registration.definition.destructive,
  ).length;

  const transactional = entries.filter(
    (registration) => registration.definition.transactional,
  ).length;

  const categories = Object.freeze(
    Object.fromEntries(
      KNOWN_CATEGORIES.map((category) => [
        category,

        entries.filter((registration) => registration.category === category)
          .length,
      ]),
    ),
  );

  return Object.freeze({
    total: entries.length,
    enabled,
    disabled: entries.length - enabled,

    builtIn,
    custom: entries.length - builtIn,

    undoable,
    destructive,
    transactional,

    executable: 0,

    maximumRegistrations,

    remainingCapacity: maximumRegistrations - entries.length,

    categories,

    executionEnabled: false,
  });
}

/* ==========================================================================
 * 23. Registry instance factory
 *
 * Internal Maps are private closure state.
 * Consumers receive immutable registrations and snapshots.
 * ========================================================================== */

export function createCommandRegistry(options = EMPTY_OBJECT) {
  const normalizedOptions = normalizeCommandRegistryOptions(options);

  if (!normalizedOptions.ok) {
    return normalizedOptions;
  }

  const config = normalizedOptions.value;

  let registrations = new Map();

  let indexes = buildRegistryIndexes(registrations);

  let status = COMMAND_REGISTRY_STATUS.CREATED;

  let revision = 0;

  let cachedSnapshot = null;

  /* ------------------------------------------------------------------------
   * Internal lifecycle guards
   * ---------------------------------------------------------------------- */

  function isDisposed() {
    return status === COMMAND_REGISTRY_STATUS.DISPOSED;
  }

  function isSealed() {
    return status === COMMAND_REGISTRY_STATUS.SEALED;
  }

  function ensureReadable() {
    if (isDisposed()) {
      return registryFailure(
        COMMAND_REGISTRY_ERROR_CODE.REGISTRY_DISPOSED,
        "Command registry has been disposed.",
      );
    }

    return null;
  }

  function ensureMutable() {
    const readable = ensureReadable();

    if (readable) {
      return readable;
    }

    if (isSealed()) {
      return registryFailure(
        COMMAND_REGISTRY_ERROR_CODE.REGISTRY_SEALED,
        "Command registry is sealed.",
      );
    }

    return null;
  }

  function invalidateSnapshot() {
    revision += 1;
    cachedSnapshot = null;
  }

  function commitRegistrations(nextRegistrations, nextStatus) {
    const nextIndexes = buildRegistryIndexes(nextRegistrations);

    registrations = nextRegistrations;
    indexes = nextIndexes;
    status = nextStatus;

    invalidateSnapshot();
  }

  /* ------------------------------------------------------------------------
   * Registration batch validation
   * ---------------------------------------------------------------------- */

  function validateRegistrationBatch(entries, trustedBuiltIns = false) {
    const serializable = validateCommandSerializablePayload(entries);

    if (!serializable.valid) {
      return registryValidationFailure(
        COMMAND_REGISTRY_ERROR_CODE.INVALID_BATCH,
        "Invalid registration batch.",
        serializable,
      );
    }

    if (
      !Array.isArray(entries) ||
      entries.length === 0 ||
      entries.length > config.maximumBatchSize
    ) {
      return registryFailure(
        COMMAND_REGISTRY_ERROR_CODE.INVALID_BATCH,
        "Registration batch exceeds the permitted size.",
      );
    }

    if (registrations.size + entries.length > config.maximumRegistrations) {
      return registryFailure(
        COMMAND_REGISTRY_ERROR_CODE.REGISTRY_CAPACITY_EXCEEDED,
        "Registry capacity exceeded.",
      );
    }

    const prepared = [];
    const batchTypes = new Set();
    const batchIdentifiers = new Set();

    for (const input of entries) {
      const result = trustedBuiltIns
        ? registrySuccess(input)
        : createCommandRegistration(input);

      if (!result.ok) {
        return result;
      }

      const registration = result.value;

      if (
        !trustedBuiltIns &&
        registration.source === COMMAND_REGISTRATION_SOURCE.BUILT_IN
      ) {
        return registryFailure(
          COMMAND_REGISTRY_ERROR_CODE.PROTECTED_REGISTRATION,
          "Built-in registration is reserved for registry initialization.",
        );
      }

      if (
        registrations.has(registration.type) ||
        batchTypes.has(registration.type)
      ) {
        return registryFailure(
          COMMAND_REGISTRY_ERROR_CODE.DUPLICATE_COMMAND,
          `Command already registered: ${registration.type}.`,
        );
      }

      if (
        indexes.byRegistrationId.has(registration.registrationId) ||
        batchIdentifiers.has(registration.registrationId)
      ) {
        return registryFailure(
          COMMAND_REGISTRY_ERROR_CODE.DUPLICATE_REGISTRATION_ID,
          "Duplicate command registration identifier.",
        );
      }

      batchTypes.add(registration.type);

      batchIdentifiers.add(registration.registrationId);

      prepared.push(registration);
    }

    return registrySuccess(Object.freeze(prepared));
  }

  /* ------------------------------------------------------------------------
   * Atomic batch registration
   * ---------------------------------------------------------------------- */

  function registerBatchInternal(entries, trustedBuiltIns = false) {
    const blocked = ensureMutable();

    if (blocked) {
      return blocked;
    }

    const prepared = validateRegistrationBatch(entries, trustedBuiltIns);

    if (!prepared.ok) {
      return prepared;
    }

    const nextRegistrations = new Map(registrations);

    for (const registration of prepared.value) {
      nextRegistrations.set(registration.type, registration);
    }

    commitRegistrations(nextRegistrations, COMMAND_REGISTRY_STATUS.READY);

    return registrySuccess(
      Object.freeze({
        operation: COMMAND_REGISTRY_OPERATION.REGISTER_BATCH,

        registeredCount: prepared.value.length,

        registrations: prepared.value,

        revision,

        atomic: true,
        executionEnabled: false,
      }),
    );
  }

  /* ------------------------------------------------------------------------
   * Public registration
   * ---------------------------------------------------------------------- */

  function register(input) {
    const result = registerBatchInternal([input]);

    if (!result.ok) {
      return result;
    }

    return registrySuccess(result.value.registrations[0]);
  }

  function registerBatch(entries) {
    return registerBatchInternal(entries);
  }

  /* ------------------------------------------------------------------------
   * Built-in initialization
   * ---------------------------------------------------------------------- */

  function initializeBuiltIns() {
    const blocked = ensureMutable();

    if (blocked) {
      return blocked;
    }

    const result = createBuiltInCommandRegistrations();

    if (!result.ok) {
      return result;
    }

    const missing = [];

    for (const registration of result.value) {
      const existing = registrations.get(registration.type);

      if (!existing) {
        missing.push(registration);
        continue;
      }

      if (existing.source !== COMMAND_REGISTRATION_SOURCE.BUILT_IN) {
        return registryFailure(
          COMMAND_REGISTRY_ERROR_CODE.DUPLICATE_COMMAND,
          `Built-in initialization conflicts with ${registration.type}.`,
        );
      }
    }

    if (missing.length === 0) {
      return registrySuccess(
        Object.freeze({
          initialized: true,
          changed: false,
          registeredCount: 0,
          revision,
        }),
      );
    }

    const registered = registerBatchInternal(missing, true);

    if (!registered.ok) {
      return registered;
    }

    return registrySuccess(
      Object.freeze({
        initialized: true,
        changed: true,

        registeredCount: registered.value.registeredCount,

        revision,
      }),
    );
  }

  /* ------------------------------------------------------------------------
   * Unregister non-protected commands
   * ---------------------------------------------------------------------- */

  function unregister(type) {
    const blocked = ensureMutable();

    if (blocked) {
      return blocked;
    }

    if (!isKnownCommandType(type)) {
      return registryFailure(
        COMMAND_REGISTRY_ERROR_CODE.UNKNOWN_COMMAND,
        "Unknown command type.",
      );
    }

    const registration = registrations.get(type);

    if (!registration) {
      return registryFailure(
        COMMAND_REGISTRY_ERROR_CODE.COMMAND_NOT_REGISTERED,
        "Command is not registered.",
      );
    }

    if (registration.protected) {
      return registryFailure(
        COMMAND_REGISTRY_ERROR_CODE.PROTECTED_REGISTRATION,
        "Built-in command registrations cannot be removed.",
      );
    }

    const nextRegistrations = new Map(registrations);

    nextRegistrations.delete(type);

    commitRegistrations(
      nextRegistrations,

      nextRegistrations.size === 0
        ? COMMAND_REGISTRY_STATUS.CREATED
        : COMMAND_REGISTRY_STATUS.READY,
    );

    return registrySuccess(registration);
  }

  /* ------------------------------------------------------------------------
   * Command lookup
   * ---------------------------------------------------------------------- */

  function has(type) {
    return !isDisposed() && isKnownCommandType(type) && registrations.has(type);
  }

  function get(type) {
    if (isDisposed() || !isKnownCommandType(type)) {
      return null;
    }

    return registrations.get(type) ?? null;
  }

  function getByRegistrationId(registrationId) {
    if (isDisposed() || !isCommandIdentifier(registrationId)) {
      return null;
    }

    const type = indexes.byRegistrationId.get(registrationId);

    return type ? get(type) : null;
  }

  function getDefinition(type) {
    return get(type)?.definition ?? null;
  }

  function getPayloadContract(type) {
    return getDefinition(type)?.payloadContract ?? null;
  }

  function getAll() {
    if (isDisposed()) {
      return EMPTY_ARRAY;
    }

    return Object.freeze(Array.from(registrations.values()));
  }

  function getTypes() {
    if (isDisposed()) {
      return EMPTY_ARRAY;
    }

    return Object.freeze(Array.from(registrations.keys()).sort(compareStrings));
  }

  function getCategories() {
    if (isDisposed()) {
      return EMPTY_ARRAY;
    }

    return Object.freeze(
      KNOWN_CATEGORIES.filter(
        (category) => indexes.byCategory.get(category).size > 0,
      ),
    );
  }

  function getByCategory(category) {
    if (isDisposed() || !isKnownCommandCategory(category)) {
      return EMPTY_ARRAY;
    }

    const types = indexes.byCategory.get(category);

    return Object.freeze(
      Array.from(types).map((type) => registrations.get(type)),
    );
  }

  /* ------------------------------------------------------------------------
   * Registry query
   * ---------------------------------------------------------------------- */

  function query(input = EMPTY_OBJECT) {
    const blocked = ensureReadable();

    if (blocked) {
      return blocked;
    }

    const normalized = normalizeCommandRegistryQuery(input);

    if (!normalized.ok) {
      return normalized;
    }

    const candidates =
      normalized.value.category === null
        ? getAll()
        : getByCategory(normalized.value.category);

    const results = candidates.filter((registration) =>
      matchesNormalizedQuery(registration, normalized.value),
    );

    return registrySuccess(Object.freeze(results));
  }

  function getByCapability(capability) {
    if (isDisposed() || !KNOWN_CAPABILITIES.includes(capability)) {
      return EMPTY_ARRAY;
    }

    return Object.freeze(
      getAll().filter((registration) =>
        registration.requiredCapabilities.includes(capability),
      ),
    );
  }

  function getUndoableCommands() {
    return Object.freeze(
      getAll().filter((registration) => registration.definition.undoable),
    );
  }

  function getDestructiveCommands() {
    return Object.freeze(
      getAll().filter((registration) => registration.definition.destructive),
    );
  }

  function getTransactionalCommands() {
    return Object.freeze(
      getAll().filter((registration) => registration.definition.transactional),
    );
  }

  /* ------------------------------------------------------------------------
   * Command availability
   * ---------------------------------------------------------------------- */

  function getAvailability(type, capabilities = EMPTY_OBJECT) {
    if (isDisposed()) {
      return Object.freeze({
        type: isKnownCommandType(type) ? type : null,

        registered: false,
        enabled: false,
        contractAvailable: false,

        status: COMMAND_AVAILABILITY_STATUS.REGISTRY_DISPOSED,

        reasons: Object.freeze([
          COMMAND_AVAILABILITY_REASON.REGISTRY_DISPOSED,
          COMMAND_AVAILABILITY_REASON.EXECUTION_DISABLED,
        ]),

        executable: false,
        executionEnabled: false,
      });
    }

    if (!isKnownCommandType(type)) {
      return Object.freeze({
        type: null,
        registered: false,
        enabled: false,
        contractAvailable: false,

        status: COMMAND_AVAILABILITY_STATUS.UNSUPPORTED,

        reasons: Object.freeze([
          COMMAND_AVAILABILITY_REASON.UNKNOWN_COMMAND,
          COMMAND_AVAILABILITY_REASON.EXECUTION_DISABLED,
        ]),

        executable: false,
        executionEnabled: false,
      });
    }

    const registration = get(type);

    if (!registration) {
      return Object.freeze({
        type,
        registered: false,
        enabled: false,
        contractAvailable: false,

        status: COMMAND_AVAILABILITY_STATUS.UNREGISTERED,

        reasons: Object.freeze([
          COMMAND_AVAILABILITY_REASON.COMMAND_NOT_REGISTERED,
          COMMAND_AVAILABILITY_REASON.EXECUTION_DISABLED,
        ]),

        executable: false,
        executionEnabled: false,
      });
    }

    return evaluateCommandRegistrationAvailability(registration, capabilities);
  }

  function getAvailabilityReport(capabilities = EMPTY_OBJECT) {
    const normalized = normalizeCommandCapabilities(capabilities);

    const entries = getTypes().map((type) => getAvailability(type, normalized));

    return Object.freeze({
      registryId: config.registryId,
      revision,
      status,

      total: entries.length,

      contractAvailable: entries.filter((entry) => entry.contractAvailable)
        .length,

      blocked: entries.filter(
        (entry) => entry.status === COMMAND_AVAILABILITY_STATUS.BLOCKED,
      ).length,

      disabled: entries.filter(
        (entry) => entry.status === COMMAND_AVAILABILITY_STATUS.DISABLED,
      ).length,

      executable: 0,

      entries: Object.freeze(entries),

      executionEnabled: false,
    });
  }

  function filterByCapabilities(
    capabilities = EMPTY_OBJECT,
    filterOptions = EMPTY_OBJECT,
  ) {
    const blocked = ensureReadable();

    if (blocked) {
      return blocked;
    }

    const prepared = prepareRegistryInput(
      filterOptions,
      COMMAND_REGISTRY_ERROR_CODE.INVALID_QUERY,
    );

    if (!prepared.ok) {
      return prepared;
    }

    const allowedFields = ["includeDisabled", "ignoreExecutionRequirement"];

    if (hasUnknownFields(prepared.value, allowedFields)) {
      return registryFailure(
        COMMAND_REGISTRY_ERROR_CODE.INVALID_QUERY,
        "Unknown capability filter option.",
      );
    }

    const { includeDisabled = false, ignoreExecutionRequirement = false } =
      prepared.value;

    if (
      typeof includeDisabled !== "boolean" ||
      typeof ignoreExecutionRequirement !== "boolean"
    ) {
      return registryFailure(
        COMMAND_REGISTRY_ERROR_CODE.INVALID_QUERY,
        "Invalid capability filter option.",
      );
    }

    const normalized = normalizeCommandCapabilities(capabilities);

    const matches = getAll().filter((registration) => {
      if (!includeDisabled && !registration.enabled) {
        return false;
      }

      const report = evaluateRegisteredCommandCapabilities(
        registration,
        normalized,
      );

      return ignoreExecutionRequirement
        ? report.nonExecutionCapabilitiesSatisfied
        : report.capabilitiesSatisfied;
    });

    return registrySuccess(Object.freeze(matches));
  }

  function getExecutableCommands() {
    return EMPTY_ARRAY;
  }

  /* ------------------------------------------------------------------------
   * Descriptor compatibility
   * ---------------------------------------------------------------------- */

  function validateDescriptorCompatibility(descriptor) {
    const blocked = ensureReadable();

    if (blocked) {
      return createRegistryValidationResult([
        createRegistryIssue(blocked.error.code, "$", blocked.error.message),
      ]);
    }

    const validation = validateCommandDescriptor(descriptor);

    if (!validation.valid) {
      return validation;
    }

    const registration = get(descriptor.type);

    if (!registration) {
      return createRegistryValidationResult([
        createRegistryIssue(
          COMMAND_REGISTRY_ERROR_CODE.COMMAND_NOT_REGISTERED,
          "$.type",
          "Descriptor command is not registered.",
        ),
      ]);
    }

    const issues = [];

    if (descriptor.contractVersion !== registration.contractVersion) {
      issues.push(
        createRegistryIssue(
          COMMAND_REGISTRY_ERROR_CODE.CONTRACT_VERSION_MISMATCH,
          "$.contractVersion",
          "Descriptor contract version does not match the registration.",
        ),
      );
    }

    if (descriptor.category !== registration.category) {
      issues.push(
        createRegistryIssue(
          COMMAND_REGISTRY_ERROR_CODE.DEFINITION_MISMATCH,
          "$.category",
          "Descriptor category does not match the registration.",
        ),
      );
    }

    if (!registration.enabled) {
      issues.push(
        createRegistryIssue(
          COMMAND_REGISTRY_ERROR_CODE.INVALID_REGISTRATION,
          "$.type",
          "Command registration is disabled.",
        ),
      );
    }

    if (
      descriptor.executionEnabled !== false ||
      descriptor.executionMode !== COMMAND_EXECUTION_MODE.CONTRACT_ONLY
    ) {
      issues.push(
        createRegistryIssue(
          COMMAND_REGISTRY_ERROR_CODE.EXECUTION_DISABLED,
          "$.executionEnabled",
          "Executable command descriptors are not permitted.",
        ),
      );
    }

    return createRegistryValidationResult(issues, {
      registered: true,
      registrationId: registration.registrationId,

      type: registration.type,

      executable: false,
      executionEnabled: false,
    });
  }

  function createDescriptor(input) {
    const blocked = ensureReadable();

    if (blocked) {
      return blocked;
    }

    const result = createCommandDescriptor(input);

    if (!result.ok) {
      return result;
    }

    const compatibility = validateDescriptorCompatibility(result.value);

    if (!compatibility.valid) {
      return registryValidationFailure(
        COMMAND_REGISTRY_ERROR_CODE.INVALID_REGISTRATION,
        "Command descriptor is incompatible with the registry.",
        compatibility,
      );
    }

    return registrySuccess(result.value);
  }

  function evaluateExecutionReadiness(descriptor, context = EMPTY_OBJECT) {
    const compatibility = validateDescriptorCompatibility(descriptor);

    if (!compatibility.valid) {
      return Object.freeze({
        valid: false,
        compatible: false,
        ready: false,
        executable: false,

        reasons: Object.freeze([
          COMMAND_AVAILABILITY_REASON.INVALID_DESCRIPTOR,
          COMMAND_AVAILABILITY_REASON.EXECUTION_DISABLED,
        ]),

        compatibility,

        executionEnabled: false,
      });
    }

    const readiness = evaluateCommandExecutionReadiness(descriptor, context);

    return Object.freeze({
      valid: readiness.valid,
      compatible: true,

      ready: false,
      executable: false,

      reasons: Object.freeze([
        ...new Set([
          ...readiness.reasons,
          COMMAND_AVAILABILITY_REASON.EXECUTION_DISABLED,
        ]),
      ]),

      compatibility,

      commandReadiness: readiness,

      executionEnabled: false,
    });
  }

  /* ------------------------------------------------------------------------
   * Registry statistics and immutable snapshots
   * ---------------------------------------------------------------------- */

  function getStatistics() {
    return calculateRegistryStatistics(
      registrations,
      config.maximumRegistrations,
    );
  }

  function getCategoryIndex() {
    return createCategoryIndexSnapshot(indexes.byCategory);
  }

  function getSnapshot() {
    if (cachedSnapshot !== null) {
      return cachedSnapshot;
    }

    const entries = getAll();

    cachedSnapshot = Object.freeze({
      registryId: config.registryId,

      version: COMMAND_REGISTRY_VERSION,

      contractVersion: COMMAND_CONTRACT_VERSION,

      revision,
      status,

      sealed: isSealed(),
      disposed: isDisposed(),

      registrations: entries,

      types: getTypes(),
      categories: getCategories(),

      categoryIndex: getCategoryIndex(),

      statistics: getStatistics(),

      configuration: config,

      executionEnabled: false,

      phase4TechnicalAcceptance: "pending",
      deferredPhase3Steps: 5,
    });

    return cachedSnapshot;
  }

  /* ------------------------------------------------------------------------
   * Registry integrity
   * ---------------------------------------------------------------------- */

  function validateIntegrity() {
    const issues = [];

    if (registrations.size > config.maximumRegistrations) {
      issues.push(
        createRegistryIssue(
          COMMAND_REGISTRY_ERROR_CODE.REGISTRY_CAPACITY_EXCEEDED,
          "$.registrations",
          "Registry capacity exceeded.",
        ),
      );
    }

    if (indexes.byRegistrationId.size !== registrations.size) {
      issues.push(
        createRegistryIssue(
          COMMAND_REGISTRY_ERROR_CODE.INVALID_SNAPSHOT,
          "$.registrationIndex",
          "Registration identifier index is inconsistent.",
        ),
      );
    }

    const indexedTypes = new Set();

    for (const [category, types] of indexes.byCategory) {
      if (!isKnownCommandCategory(category)) {
        issues.push(
          createRegistryIssue(
            COMMAND_REGISTRY_ERROR_CODE.INVALID_SNAPSHOT,
            "$.categoryIndex",
            "Unknown indexed category.",
          ),
        );
      }

      for (const type of types) {
        const registration = registrations.get(type);

        if (
          !registration ||
          registration.category !== category ||
          indexedTypes.has(type)
        ) {
          issues.push(
            createRegistryIssue(
              COMMAND_REGISTRY_ERROR_CODE.INVALID_SNAPSHOT,
              `$.categoryIndex.${category}`,
              "Invalid or duplicate indexed command.",
            ),
          );
        }

        indexedTypes.add(type);
      }
    }

    if (indexedTypes.size !== registrations.size) {
      issues.push(
        createRegistryIssue(
          COMMAND_REGISTRY_ERROR_CODE.INVALID_SNAPSHOT,
          "$.categoryIndex",
          "Category index does not cover every registration.",
        ),
      );
    }

    for (const [type, registration] of registrations) {
      const validation = validateCommandRegistration(registration);

      if (
        !validation.valid ||
        registration.type !== type ||
        indexes.byRegistrationId.get(registration.registrationId) !== type ||
        !Object.isFrozen(registration) ||
        !Object.isFrozen(registration.definition)
      ) {
        issues.push(
          createRegistryIssue(
            COMMAND_REGISTRY_ERROR_CODE.INVALID_REGISTRATION,
            `$.registrations.${type}`,
            "Registration integrity validation failed.",
          ),
        );
      }
    }

    if (isDisposed() && registrations.size !== 0) {
      issues.push(
        createRegistryIssue(
          COMMAND_REGISTRY_ERROR_CODE.INVALID_SNAPSHOT,
          "$.registrations",
          "Disposed registry retains registrations.",
        ),
      );
    }

    return createRegistryValidationResult(issues, {
      totalRegistrations: registrations.size,

      indexedCommands: indexedTypes.size,

      revision,
      status,

      executionEnabled: false,
    });
  }

  /* ------------------------------------------------------------------------
   * Reset registry
   *
   * Protected built-in registrations are retained.
   * ---------------------------------------------------------------------- */

  function reset() {
    const blocked = ensureMutable();

    if (blocked) {
      return blocked;
    }

    const nextRegistrations = new Map(
      Array.from(registrations.entries()).filter(
        ([, registration]) => registration.protected,
      ),
    );

    const removedCount = registrations.size - nextRegistrations.size;

    if (removedCount === 0) {
      return registrySuccess(
        Object.freeze({
          changed: false,
          removedCount: 0,
          revision,
        }),
      );
    }

    commitRegistrations(
      nextRegistrations,

      nextRegistrations.size === 0
        ? COMMAND_REGISTRY_STATUS.CREATED
        : COMMAND_REGISTRY_STATUS.READY,
    );

    return registrySuccess(
      Object.freeze({
        changed: true,
        removedCount,
        revision,
      }),
    );
  }

  /* ------------------------------------------------------------------------
   * Seal registry
   * ---------------------------------------------------------------------- */

  function seal() {
    const blocked = ensureReadable();

    if (blocked) {
      return blocked;
    }

    if (isSealed()) {
      return registrySuccess(
        Object.freeze({
          sealed: true,
          changed: false,
          revision,
        }),
      );
    }

    if (
      !isCommandRegistryTransitionAllowed(
        status,
        COMMAND_REGISTRY_STATUS.SEALED,
      )
    ) {
      return registryFailure(
        COMMAND_REGISTRY_ERROR_CODE.INVALID_LIFECYCLE_TRANSITION,
        "Registry cannot be sealed from its current status.",
      );
    }

    const integrity = validateIntegrity();

    if (!integrity.valid) {
      return registryValidationFailure(
        COMMAND_REGISTRY_ERROR_CODE.INVALID_SNAPSHOT,
        "Registry integrity validation failed.",
        integrity,
      );
    }

    status = COMMAND_REGISTRY_STATUS.SEALED;

    invalidateSnapshot();

    return registrySuccess(
      Object.freeze({
        sealed: true,
        changed: true,
        revision,
      }),
    );
  }

  /* ------------------------------------------------------------------------
   * Dispose registry
   * ---------------------------------------------------------------------- */

  function dispose() {
    if (isDisposed()) {
      return registrySuccess(
        Object.freeze({
          disposed: true,
          changed: false,
          revision,
        }),
      );
    }

    const removedCount = registrations.size;

    commitRegistrations(new Map(), COMMAND_REGISTRY_STATUS.DISPOSED);

    return registrySuccess(
      Object.freeze({
        disposed: true,
        changed: true,
        removedCount,
        revision,
      }),
    );
  }

  /* ------------------------------------------------------------------------
   * Public registry interface
   * ---------------------------------------------------------------------- */

  const registry = Object.freeze({
    registryId: config.registryId,

    version: COMMAND_REGISTRY_VERSION,

    contractVersion: COMMAND_CONTRACT_VERSION,

    executionEnabled: false,

    register,
    registerBatch,
    unregister,
    initializeBuiltIns,

    has,
    get,
    getByRegistrationId,
    getDefinition,
    getPayloadContract,

    getAll,
    getTypes,
    getCategories,
    getByCategory,
    getByCapability,

    query,

    getUndoableCommands,
    getDestructiveCommands,
    getTransactionalCommands,

    getAvailability,
    getAvailabilityReport,
    filterByCapabilities,
    getExecutableCommands,

    validateDescriptorCompatibility,
    createDescriptor,
    evaluateExecutionReadiness,

    getStatistics,
    getCategoryIndex,
    getSnapshot,
    validateIntegrity,

    getSize: () => registrations.size,
    getRevision: () => revision,
    getStatus: () => status,
    getConfiguration: () => config,

    isSealed,
    isDisposed,

    reset,
    seal,
    dispose,
  });

  /* ------------------------------------------------------------------------
   * Initial configuration
   * ---------------------------------------------------------------------- */

  if (config.autoRegisterBuiltIns) {
    const initialized = initializeBuiltIns();

    if (!initialized.ok) {
      dispose();

      return registryFailure(
        COMMAND_REGISTRY_ERROR_CODE.INITIALIZATION_FAILED,
        "Built-in command initialization failed.",
        initialized.error,
      );
    }
  }

  if (config.sealAfterInitialization) {
    const sealed = seal();

    if (!sealed.ok) {
      dispose();
      return sealed;
    }
  }

  return registrySuccess(registry);
}

/* ==========================================================================
 * 24. Safe centralized registry
 *
 * The singleton is sealed.
 * Its disposal and mutation methods are not exposed.
 * ========================================================================== */

const defaultRegistryResult = createCommandRegistry({
  registryId: "jewelcad-central-command-registry",

  autoRegisterBuiltIns: true,
  sealAfterInitialization: true,
});

export const COMMAND_REGISTRY_INITIALIZATION = Object.freeze({
  initialized: defaultRegistryResult.ok,

  error: defaultRegistryResult.error,

  executionEnabled: false,
});

const internalDefaultRegistry = defaultRegistryResult.ok
  ? defaultRegistryResult.value
  : null;

function defaultRegistryUnavailable() {
  return registryFailure(
    COMMAND_REGISTRY_ERROR_CODE.INITIALIZATION_FAILED,
    "Centralized command registry is unavailable.",
  );
}

export const commandRegistry = Object.freeze({
  registryId: "jewelcad-central-command-registry",

  version: COMMAND_REGISTRY_VERSION,

  executionEnabled: false,

  has: (type) => internalDefaultRegistry?.has(type) ?? false,

  get: (type) => internalDefaultRegistry?.get(type) ?? null,

  getByRegistrationId: (id) =>
    internalDefaultRegistry?.getByRegistrationId(id) ?? null,

  getDefinition: (type) => internalDefaultRegistry?.getDefinition(type) ?? null,

  getPayloadContract: (type) =>
    internalDefaultRegistry?.getPayloadContract(type) ?? null,

  getAll: () => internalDefaultRegistry?.getAll() ?? EMPTY_ARRAY,

  getTypes: () => internalDefaultRegistry?.getTypes() ?? EMPTY_ARRAY,

  getCategories: () => internalDefaultRegistry?.getCategories() ?? EMPTY_ARRAY,

  getByCategory: (category) =>
    internalDefaultRegistry?.getByCategory(category) ?? EMPTY_ARRAY,

  getByCapability: (capability) =>
    internalDefaultRegistry?.getByCapability(capability) ?? EMPTY_ARRAY,

  getUndoableCommands: () =>
    internalDefaultRegistry?.getUndoableCommands() ?? EMPTY_ARRAY,

  getDestructiveCommands: () =>
    internalDefaultRegistry?.getDestructiveCommands() ?? EMPTY_ARRAY,

  getTransactionalCommands: () =>
    internalDefaultRegistry?.getTransactionalCommands() ?? EMPTY_ARRAY,

  query: (query) =>
    internalDefaultRegistry?.query(query) ?? defaultRegistryUnavailable(),

  getAvailability: (type, capabilities) =>
    internalDefaultRegistry?.getAvailability(type, capabilities) ?? null,

  getAvailabilityReport: (capabilities) =>
    internalDefaultRegistry?.getAvailabilityReport(capabilities) ?? null,

  filterByCapabilities: (capabilities, options) =>
    internalDefaultRegistry?.filterByCapabilities(capabilities, options) ??
    defaultRegistryUnavailable(),

  getExecutableCommands: () => EMPTY_ARRAY,

  validateDescriptorCompatibility: (descriptor) =>
    internalDefaultRegistry?.validateDescriptorCompatibility(descriptor) ??
    createRegistryValidationResult([
      createRegistryIssue(
        COMMAND_REGISTRY_ERROR_CODE.INITIALIZATION_FAILED,
        "$",
        "Centralized command registry is unavailable.",
      ),
    ]),

  createDescriptor: (input) =>
    internalDefaultRegistry?.createDescriptor(input) ??
    defaultRegistryUnavailable(),

  evaluateExecutionReadiness: (descriptor, context) =>
    internalDefaultRegistry?.evaluateExecutionReadiness(descriptor, context) ??
    Object.freeze({
      valid: false,
      compatible: false,
      ready: false,
      executable: false,
      executionEnabled: false,
    }),

  getStatistics: () => internalDefaultRegistry?.getStatistics() ?? null,

  getCategoryIndex: () =>
    internalDefaultRegistry?.getCategoryIndex() ?? EMPTY_OBJECT,

  getSnapshot: () => internalDefaultRegistry?.getSnapshot() ?? null,

  validateIntegrity: () =>
    internalDefaultRegistry?.validateIntegrity() ??
    createRegistryValidationResult([
      createRegistryIssue(
        COMMAND_REGISTRY_ERROR_CODE.INITIALIZATION_FAILED,
        "$",
        "Centralized command registry is unavailable.",
      ),
    ]),

  getSize: () => internalDefaultRegistry?.getSize() ?? 0,

  getRevision: () => internalDefaultRegistry?.getRevision() ?? 0,

  getStatus: () => internalDefaultRegistry?.getStatus() ?? null,

  isSealed: () => internalDefaultRegistry?.isSealed() ?? false,
});

/* ==========================================================================
 * 25. Centralized registry accessors
 * ========================================================================== */

export function getRegisteredCommand(type) {
  return commandRegistry.get(type);
}

export function hasRegisteredCommand(type) {
  return commandRegistry.has(type);
}

export function getRegisteredCommands() {
  return commandRegistry.getAll();
}

export function getRegisteredCommandTypes() {
  return commandRegistry.getTypes();
}

export function getRegisteredCommandsByCategory(category) {
  return commandRegistry.getByCategory(category);
}

export function getRegisteredCommandsByCapability(capability) {
  return commandRegistry.getByCapability(capability);
}

export function queryRegisteredCommands(query = EMPTY_OBJECT) {
  return commandRegistry.query(query);
}

export function getRegisteredCommandAvailability(
  type,
  capabilities = EMPTY_OBJECT,
) {
  return commandRegistry.getAvailability(type, capabilities);
}

export function getCommandRegistrySnapshot() {
  return commandRegistry.getSnapshot();
}

export function getCommandRegistryStatistics() {
  return commandRegistry.getStatistics();
}

export function createRegisteredCommandDescriptor(input) {
  return commandRegistry.createDescriptor(input);
}

export function validateRegisteredCommandDescriptor(descriptor) {
  return commandRegistry.validateDescriptorCompatibility(descriptor);
}

/* ==========================================================================
 * 26. Snapshot validation
 *
 * Snapshots are inspection data only.
 * Snapshot restoration and project persistence are disabled.
 * ========================================================================== */

export function validateCommandRegistrySnapshot(snapshot) {
  const prepared = prepareRegistryInput(
    snapshot,
    COMMAND_REGISTRY_ERROR_CODE.INVALID_SNAPSHOT,
  );

  if (!prepared.ok) {
    return createRegistryValidationResult([
      createRegistryIssue(
        COMMAND_REGISTRY_ERROR_CODE.INVALID_SNAPSHOT,
        "$",
        prepared.error.message,
      ),
    ]);
  }

  const value = prepared.value;
  const issues = [];

  function addIssue(path, message) {
    issues.push(
      createRegistryIssue(
        COMMAND_REGISTRY_ERROR_CODE.INVALID_SNAPSHOT,
        path,
        message,
      ),
    );
  }

  if (
    !isCommandIdentifier(value.registryId) ||
    !Number.isSafeInteger(value.revision) ||
    value.revision < 0 ||
    !isKnownCommandRegistryStatus(value.status)
  ) {
    addIssue("$", "Invalid snapshot metadata.");
  }

  if (value.contractVersion !== COMMAND_CONTRACT_VERSION) {
    addIssue("$.contractVersion", "Unsupported snapshot contract version.");
  }

  if (value.executionEnabled !== false) {
    addIssue("$.executionEnabled", "Snapshot cannot enable command execution.");
  }

  if (
    !Array.isArray(value.registrations) ||
    !Array.isArray(value.types) ||
    !Array.isArray(value.categories) ||
    !isCommandPlainObject(value.categoryIndex) ||
    !isCommandPlainObject(value.statistics) ||
    !isCommandPlainObject(value.configuration)
  ) {
    addIssue("$", "Incomplete registry snapshot.");

    return createRegistryValidationResult(issues);
  }

  const expectedRegistrations = new Map();
  const registrationIds = new Set();

  value.registrations.forEach((registration, index) => {
    const validation = validateCommandRegistration(registration);

    if (!validation.valid) {
      addIssue(
        `$.registrations[${index}]`,
        "Invalid registration in snapshot.",
      );

      return;
    }

    if (
      expectedRegistrations.has(registration.type) ||
      registrationIds.has(registration.registrationId)
    ) {
      addIssue(
        `$.registrations[${index}]`,
        "Duplicate registration in snapshot.",
      );

      return;
    }

    expectedRegistrations.set(registration.type, registration);

    registrationIds.add(registration.registrationId);
  });

  const expectedIndexes = buildRegistryIndexes(expectedRegistrations);

  const expectedTypes = Array.from(expectedRegistrations.keys()).sort(
    compareStrings,
  );

  const expectedCategories = KNOWN_CATEGORIES.filter(
    (category) => expectedIndexes.byCategory.get(category).size > 0,
  );

  if (!areSerializableValuesEqual(value.types, expectedTypes)) {
    addIssue("$.types", "Snapshot command type index is inconsistent.");
  }

  if (!areSerializableValuesEqual(value.categories, expectedCategories)) {
    addIssue("$.categories", "Snapshot category collection is inconsistent.");
  }

  if (
    !areSerializableValuesEqual(
      value.categoryIndex,

      createCategoryIndexSnapshot(expectedIndexes.byCategory),
    )
  ) {
    addIssue("$.categoryIndex", "Snapshot category index is inconsistent.");
  }

  const capacity = value.configuration.maximumRegistrations;

  if (
    !isBoundedPositiveInteger(
      capacity,
      COMMAND_REGISTRY_DEFAULTS.maximumRegistrations,
    ) ||
    expectedRegistrations.size > capacity
  ) {
    addIssue(
      "$.configuration.maximumRegistrations",
      "Invalid snapshot capacity.",
    );
  } else {
    const expectedStatistics = calculateRegistryStatistics(
      expectedRegistrations,
      capacity,
    );

    if (!areSerializableValuesEqual(value.statistics, expectedStatistics)) {
      addIssue("$.statistics", "Snapshot statistics are inconsistent.");
    }
  }

  if (
    value.sealed !== (value.status === COMMAND_REGISTRY_STATUS.SEALED) ||
    value.disposed !== (value.status === COMMAND_REGISTRY_STATUS.DISPOSED)
  ) {
    addIssue("$.status", "Snapshot lifecycle flags are inconsistent.");
  }

  if (
    value.status === COMMAND_REGISTRY_STATUS.DISPOSED &&
    value.registrations.length > 0
  ) {
    addIssue("$.registrations", "Disposed snapshot contains registrations.");
  }

  if (
    value.status === COMMAND_REGISTRY_STATUS.CREATED &&
    value.registrations.length > 0
  ) {
    addIssue("$.status", "Created registry cannot contain registrations.");
  }

  if (
    value.status === COMMAND_REGISTRY_STATUS.READY &&
    value.registrations.length === 0
  ) {
    addIssue("$.status", "Ready registry must contain registrations.");
  }

  if (
    value.configuration.allowExecution !== false ||
    value.phase4TechnicalAcceptance !== "pending" ||
    value.deferredPhase3Steps !== 5
  ) {
    addIssue("$", "Snapshot violates current development restrictions.");
  }

  return createRegistryValidationResult(issues, {
    totalRegistrations: expectedRegistrations.size,

    executionEnabled: false,
    restorationEnabled: false,
  });
}

/* ==========================================================================
 * 27. Snapshot serialization
 * ========================================================================== */

export function serializeCommandRegistrySnapshot(snapshot, pretty = true) {
  const validation = validateCommandRegistrySnapshot(snapshot);

  if (!validation.valid) {
    return registryValidationFailure(
      COMMAND_REGISTRY_ERROR_CODE.INVALID_SNAPSHOT,
      "Cannot serialize an invalid registry snapshot.",
      validation,
    );
  }

  try {
    return registrySuccess(JSON.stringify(snapshot, null, pretty ? 2 : 0));
  } catch {
    return registryFailure(
      COMMAND_REGISTRY_ERROR_CODE.NON_SERIALIZABLE_DATA,
      "Registry snapshot serialization failed.",
    );
  }
}

/* ==========================================================================
 * 28. Registry snapshot comparison
 * ========================================================================== */

export function compareCommandRegistrySnapshots(
  previousSnapshot,
  nextSnapshot,
) {
  const previousValidation = validateCommandRegistrySnapshot(previousSnapshot);

  const nextValidation = validateCommandRegistrySnapshot(nextSnapshot);

  if (!previousValidation.valid || !nextValidation.valid) {
    return registryFailure(
      COMMAND_REGISTRY_ERROR_CODE.INVALID_SNAPSHOT,
      "Both snapshots must be valid.",
    );
  }

  if (previousSnapshot.registryId !== nextSnapshot.registryId) {
    return registryFailure(
      COMMAND_REGISTRY_ERROR_CODE.INVALID_SNAPSHOT,
      "Snapshots belong to different registry identifiers.",
    );
  }

  const previous = new Map(
    previousSnapshot.registrations.map((registration) => [
      registration.type,
      registration,
    ]),
  );

  const next = new Map(
    nextSnapshot.registrations.map((registration) => [
      registration.type,
      registration,
    ]),
  );

  const added = [];
  const removed = [];
  const changed = [];
  const unchanged = [];

  for (const [type, registration] of next) {
    if (!previous.has(type)) {
      added.push(type);
    } else if (!areSerializableValuesEqual(previous.get(type), registration)) {
      changed.push(type);
    } else {
      unchanged.push(type);
    }
  }

  for (const type of previous.keys()) {
    if (!next.has(type)) {
      removed.push(type);
    }
  }

  return registrySuccess(
    Object.freeze({
      registryId: previousSnapshot.registryId,

      previousRevision: previousSnapshot.revision,

      nextRevision: nextSnapshot.revision,

      added: Object.freeze(added),
      removed: Object.freeze(removed),
      changed: Object.freeze(changed),
      unchanged: Object.freeze(unchanged),

      lifecycleChanged: previousSnapshot.status !== nextSnapshot.status,

      executionEnabled: false,
    }),
  );
}

/* ==========================================================================
 * 29. Upstream compatibility diagnostics
 *
 * Direct namespace inspection does not establish semantic compatibility.
 * ========================================================================== */

export function inspectCommandRegistryDependencies() {
  const upstream = inspectCommandDependencyContracts();

  const namespaces = Object.freeze([
    Object.freeze({
      module: "basicToolsConfig.js",

      availableExports: Object.freeze(
        Object.keys(basicToolsConfig).sort(compareStrings),
      ),
    }),

    Object.freeze({
      module: "basicToolsConstants.js",

      availableExports: Object.freeze(
        Object.keys(basicToolsConstants).sort(compareStrings),
      ),
    }),

    Object.freeze({
      module: "basicToolsUtils.js",

      availableExports: Object.freeze(
        Object.keys(basicToolsUtils).sort(compareStrings),
      ),
    }),
  ]);

  const commandDefinitions = validateCommandDefinitions();

  return Object.freeze({
    commandTypesVersion: COMMAND_TYPES_VERSION,

    contractVersion: COMMAND_CONTRACT_VERSION,

    commandDefinitionsValid: commandDefinitions.valid,

    canonicalCommandCount: KNOWN_COMMAND_TYPES.length,

    namespaces,

    upstream,

    directCommandTypesReuse: true,

    upstreamSemanticCompatibilityVerified: false,

    upstreamUtilitiesExecuted: false,

    status: commandDefinitions.valid ? "unverified" : "failed",
  });
}

/* ==========================================================================
 * 30. Registry restriction diagnostics
 * ========================================================================== */

export function inspectCommandRegistryRestrictions() {
  const allCapabilities = Object.fromEntries(
    KNOWN_CAPABILITIES.map((capability) => [capability, true]),
  );

  const normalized = normalizeCommandCapabilities(allCapabilities);

  const restrictedCapabilitiesDisabled = RESTRICTED_COMMAND_CAPABILITIES.every(
    (capability) => normalized[capability] === false,
  );

  const registrations = commandRegistry.getAll();

  const availability = commandRegistry.getAvailabilityReport(allCapabilities);

  const upstream = inspectCommandRestrictions();

  const allRegistrationsDisabledForExecution = registrations.every(
    (registration) =>
      registration.executionEnabled === false &&
      registration.definition.executionEnabled === false,
  );

  return Object.freeze({
    valid:
      COMMAND_REGISTRY_INITIALIZATION.initialized &&
      registrations.length === KNOWN_COMMAND_TYPES.length &&
      COMMAND_EXECUTION_ENABLED === false &&
      COMMAND_REGISTRY_EXECUTION_ENABLED === false &&
      restrictedCapabilitiesDisabled &&
      allRegistrationsDisabledForExecution &&
      availability?.executable === 0 &&
      upstream.valid,

    restrictedCapabilitiesDisabled,

    allRegistrationsDisabledForExecution,

    executableCommands: commandRegistry.getExecutableCommands().length,

    commandExecutionEnabled: false,

    exactCadModellingEnabled: false,
    geometryWorkerExecutionEnabled: false,
    geometryImportEnabled: false,
    geometryExportEnabled: false,

    projectPersistenceEnabled: false,
    projectIntegrationEnabled: false,
    backendIntegrationEnabled: false,

    workspaceStateModified: false,

    phase4TechnicalAcceptance: "pending",
    deferredPhase3Steps: 5,

    applicationWideRestrictionsVerified: false,
  });
}

/* ==========================================================================
 * 31. Diagnostic helpers
 * ========================================================================== */

function createRegistryDiagnosticCheck({
  id,
  category,
  status,
  message,
  details = null,
}) {
  return Object.freeze({
    id,
    category,
    status,

    passed: status === COMMAND_REGISTRY_DIAGNOSTIC_STATUS.PASSED,

    message,

    details: createImmutableCommandValue(details),
  });
}

function summarizeRegistryDiagnostics(checks) {
  const count = (status) =>
    checks.filter((check) => check.status === status).length;

  const passed = count("passed");
  const failed = count("failed");
  const warnings = count("warning");
  const unverified = count("unverified");

  return Object.freeze({
    total: checks.length,
    passed,
    failed,
    warnings,
    unverified,

    fullyVerified: checks.length > 0 && passed === checks.length,

    passPercentage:
      checks.length === 0
        ? 0
        : Number(((passed / checks.length) * 100).toFixed(2)),
  });
}

function createRegistryDiagnosticReport(checks, diagnosticType) {
  const summary = summarizeRegistryDiagnostics(checks);

  return Object.freeze({
    version: COMMAND_REGISTRY_VERSION,
    phase: COMMAND_REGISTRY_PHASE,
    diagnosticType,

    status:
      summary.failed > 0
        ? "failed"
        : summary.warnings > 0
          ? "warning"
          : summary.unverified > 0
            ? "unverified"
            : "passed",

    passed: summary.fullyVerified,

    summary,

    checks: Object.freeze([...checks]),

    executionEnabled: false,
    workspaceStateModified: false,
    integrationVerified: false,

    phase4TechnicalAcceptance: "pending",
    deferredPhase3Steps: 5,
  });
}

/* ==========================================================================
 * 32. Complete registry diagnostics
 * ========================================================================== */

export function runCommandRegistryDiagnostics() {
  const checks = [];

  function add(id, category, valid, message, details = null) {
    checks.push(
      createRegistryDiagnosticCheck({
        id,
        category,

        status: valid ? "passed" : "failed",

        message,
        details,
      }),
    );
  }

  add(
    "registry.initialization",
    COMMAND_REGISTRY_DIAGNOSTIC_CATEGORY.CONFIGURATION,
    COMMAND_REGISTRY_INITIALIZATION.initialized,
    "Centralized registry initialization.",
    COMMAND_REGISTRY_INITIALIZATION,
  );

  const definitions = validateCommandDefinitions();

  add(
    "registry.definitions",
    COMMAND_REGISTRY_DIAGNOSTIC_CATEGORY.DEFINITIONS,
    definitions.valid,
    "Canonical command catalog validation.",
    definitions,
  );

  add(
    "registry.registration-count",
    COMMAND_REGISTRY_DIAGNOSTIC_CATEGORY.REGISTRATION,

    commandRegistry.getSize() === KNOWN_COMMAND_TYPES.length,

    "All canonical commands are registered.",

    {
      expected: KNOWN_COMMAND_TYPES.length,

      actual: commandRegistry.getSize(),
    },
  );

  const integrity = commandRegistry.validateIntegrity();

  add(
    "registry.integrity",
    COMMAND_REGISTRY_DIAGNOSTIC_CATEGORY.INDEXING,
    integrity.valid,
    "Registration and category index integrity.",
    integrity,
  );

  add(
    "registry.sealed",
    COMMAND_REGISTRY_DIAGNOSTIC_CATEGORY.LIFECYCLE,
    commandRegistry.isSealed(),
    "Centralized registry is sealed.",
  );

  const snapshot = commandRegistry.getSnapshot();

  const snapshotValidation = validateCommandRegistrySnapshot(snapshot);

  add(
    "registry.snapshot",
    COMMAND_REGISTRY_DIAGNOSTIC_CATEGORY.SNAPSHOTS,
    snapshotValidation.valid,
    "Registry snapshot validation.",
    snapshotValidation,
  );

  const restrictions = inspectCommandRegistryRestrictions();

  add(
    "registry.restrictions",
    COMMAND_REGISTRY_DIAGNOSTIC_CATEGORY.RESTRICTIONS,
    restrictions.valid,
    "Command execution restrictions remain enforced.",
    restrictions,
  );

  const dependencies = inspectCommandRegistryDependencies();

  checks.push(
    createRegistryDiagnosticCheck({
      id: "registry.upstream-compatibility",

      category: COMMAND_REGISTRY_DIAGNOSTIC_CATEGORY.COMPATIBILITY,

      status: dependencies.status,

      message: "Upstream semantic compatibility requires source verification.",

      details: dependencies,
    }),
  );

  checks.push(
    createRegistryDiagnosticCheck({
      id: "registry.workspace-integration",

      category: COMMAND_REGISTRY_DIAGNOSTIC_CATEGORY.INTEGRATION,

      status: "unverified",

      message: "Live workspace integration has not been verified.",
    }),
  );

  checks.push(
    createRegistryDiagnosticCheck({
      id: "registry.phase4-acceptance",

      category: COMMAND_REGISTRY_DIAGNOSTIC_CATEGORY.INTEGRATION,

      status: "unverified",

      message: "Phase 4 technical acceptance remains pending.",
    }),
  );

  checks.push(
    createRegistryDiagnosticCheck({
      id: "registry.phase3-deferred",

      category: COMMAND_REGISTRY_DIAGNOSTIC_CATEGORY.INTEGRATION,

      status: "unverified",

      message:
        "Five Phase 3 steps remain deferred; their exact identities require verification.",
    }),
  );

  return createRegistryDiagnosticReport(
    checks,
    "command-registry-compatibility",
  );
}

/* ==========================================================================
 * 33. Isolated fixture helpers
 * ========================================================================== */

function createIsolatedRegistry(options = EMPTY_OBJECT) {
  const result = createCommandRegistry({
    registryId: "isolated-command-registry",

    autoRegisterBuiltIns: false,
    sealAfterInitialization: false,

    ...options,
  });

  if (!result.ok) {
    throw new Error(result.error.message);
  }

  return result.value;
}

function createLineRegistrationInput(overrides = EMPTY_OBJECT) {
  return {
    registrationId: "fixture:sketch.line",

    type: COMMAND_TYPE.SKETCH_LINE,

    source: COMMAND_REGISTRATION_SOURCE.DIAGNOSTICS,

    enabled: true,

    tags: ["sketch", "primitive"],

    ...overrides,
  };
}

function createLineDescriptorInput() {
  return {
    id: "fixture-command-line-001",

    type: COMMAND_TYPE.SKETCH_LINE,

    payload: {
      planeId: "plane-xz",
      start: [0, 0],
      end: [10, 5],
    },
  };
}

function createAllCapabilitiesFixture() {
  return Object.fromEntries(
    KNOWN_CAPABILITIES.map((capability) => [capability, true]),
  );
}

/* ==========================================================================
 * 34. Isolated self-check runner
 *
 * All mutable registry checks use isolated instances.
 * The centralized registry is never modified.
 * ========================================================================== */

export function runCommandRegistrySelfChecks() {
  const checks = [];

  const centralRevisionBefore = commandRegistry.getRevision();

  const centralSnapshotBefore = commandRegistry.getSnapshot();

  function check(id, category, callback) {
    try {
      const passed = callback() === true;

      checks.push(
        createRegistryDiagnosticCheck({
          id,
          category,

          status: passed ? "passed" : "failed",

          message: passed
            ? "Isolated registry check passed."
            : "Isolated registry check failed.",
        }),
      );
    } catch (error) {
      checks.push(
        createRegistryDiagnosticCheck({
          id,
          category,

          status: "failed",

          message:
            error instanceof Error
              ? error.message
              : "Unexpected registry self-check error.",
        }),
      );
    }
  }

  const category = COMMAND_REGISTRY_DIAGNOSTIC_CATEGORY;

  /* Configuration checks */

  check(
    "config.defaults",
    category.CONFIGURATION,
    () => normalizeCommandRegistryOptions().ok,
  );

  check(
    "config.invalid-capacity",
    category.CONFIGURATION,
    () =>
      !normalizeCommandRegistryOptions({
        maximumRegistrations: -1,
      }).ok,
  );

  check(
    "config.execution-override-rejected",
    category.CONFIGURATION,
    () =>
      !normalizeCommandRegistryOptions({
        allowExecution: true,
      }).ok,
  );

  check(
    "config.insufficient-built-in-capacity",
    category.CONFIGURATION,
    () =>
      !normalizeCommandRegistryOptions({
        maximumRegistrations: 1,
      }).ok,
  );

  /* Canonical definitions */

  check(
    "definitions.canonical",
    category.DEFINITIONS,
    () =>
      validateRegistryCommandDefinition(
        COMMAND_DEFINITIONS[COMMAND_TYPE.SKETCH_LINE],
      ).valid,
  );

  check(
    "definitions.override-rejected",
    category.DEFINITIONS,
    () =>
      !validateRegistryCommandDefinition({
        ...COMMAND_DEFINITIONS[COMMAND_TYPE.SKETCH_LINE],

        undoable: false,
      }).valid,
  );

  check(
    "definitions.execution-rejected",
    category.DEFINITIONS,
    () =>
      !validateRegistryCommandDefinition({
        ...COMMAND_DEFINITIONS[COMMAND_TYPE.SKETCH_LINE],

        executionEnabled: true,
      }).valid,
  );

  /* Registration factories */

  check(
    "registration.factory",
    category.REGISTRATION,
    () => createCommandRegistration(createLineRegistrationInput()).ok,
  );

  check(
    "registration.unknown-command",
    category.REGISTRATION,
    () =>
      !createCommandRegistration({
        type: "unknown.command",
      }).ok,
  );

  check("registration.immutable", category.REGISTRATION, () => {
    const result = createCommandRegistration(createLineRegistrationInput());

    return (
      result.ok &&
      Object.isFrozen(result.value) &&
      Object.isFrozen(result.value.tags) &&
      Object.isFrozen(result.value.definition)
    );
  });

  check(
    "registration.duplicate-tags",
    category.REGISTRATION,
    () =>
      !createCommandRegistration(
        createLineRegistrationInput({
          tags: ["Sketch", "sketch"],
        }),
      ).ok,
  );

  check(
    "registration.invalid-identifier",
    category.REGISTRATION,
    () =>
      !createCommandRegistration(
        createLineRegistrationInput({
          registrationId: "__proto__",
        }),
      ).ok,
  );

  check(
    "registration.handler-rejected",
    category.REGISTRATION,
    () =>
      !createCommandRegistration({
        ...createLineRegistrationInput(),
        handler: () => true,
      }).ok,
  );

  check(
    "registration.execution-field-rejected",
    category.REGISTRATION,
    () =>
      !createCommandRegistration({
        ...createLineRegistrationInput(),
        executionEnabled: true,
      }).ok,
  );

  check("registration.canonical-validation", category.REGISTRATION, () => {
    const result = createCommandRegistration(createLineRegistrationInput());

    return result.ok && validateCommandRegistration(result.value).valid;
  });

  /* Registry registration */

  check("registry.empty-instance", category.REGISTRATION, () => {
    const registry = createIsolatedRegistry();

    return (
      registry.getSize() === 0 &&
      registry.getStatus() === COMMAND_REGISTRY_STATUS.CREATED
    );
  });

  check("registry.single-registration", category.REGISTRATION, () => {
    const registry = createIsolatedRegistry();

    const result = registry.register(createLineRegistrationInput());

    return (
      result.ok &&
      registry.getSize() === 1 &&
      registry.has(COMMAND_TYPE.SKETCH_LINE)
    );
  });

  check("registry.duplicate-type", category.REGISTRATION, () => {
    const registry = createIsolatedRegistry();

    registry.register(createLineRegistrationInput());

    const revision = registry.getRevision();

    const duplicate = registry.register(
      createLineRegistrationInput({
        registrationId: "duplicate:line",
      }),
    );

    return (
      !duplicate.ok &&
      duplicate.error.code === COMMAND_REGISTRY_ERROR_CODE.DUPLICATE_COMMAND &&
      registry.getRevision() === revision &&
      registry.getSize() === 1
    );
  });

  check("registry.duplicate-registration-id", category.REGISTRATION, () => {
    const registry = createIsolatedRegistry();

    registry.register(createLineRegistrationInput());

    const duplicate = registry.register({
      type: COMMAND_TYPE.SKETCH_CIRCLE,

      registrationId: "fixture:sketch.line",
    });

    return (
      !duplicate.ok &&
      duplicate.error.code ===
        COMMAND_REGISTRY_ERROR_CODE.DUPLICATE_REGISTRATION_ID
    );
  });

  check("registry.batch-registration", category.REGISTRATION, () => {
    const registry = createIsolatedRegistry();

    const result = registry.registerBatch([
      createLineRegistrationInput(),

      {
        type: COMMAND_TYPE.SKETCH_CIRCLE,
      },
    ]);

    return (
      result.ok &&
      result.value.registeredCount === 2 &&
      registry.getSize() === 2
    );
  });

  check("registry.atomic-batch-rejection", category.REGISTRATION, () => {
    const registry = createIsolatedRegistry();

    const result = registry.registerBatch([
      createLineRegistrationInput(),

      {
        type: "invalid.command",
      },
    ]);

    return (
      !result.ok && registry.getSize() === 0 && registry.getRevision() === 0
    );
  });

  check("registry.batch-duplicate-rejection", category.REGISTRATION, () => {
    const registry = createIsolatedRegistry();

    const result = registry.registerBatch([
      createLineRegistrationInput(),

      createLineRegistrationInput(),
    ]);

    return !result.ok && registry.getSize() === 0;
  });

  check("registry.capacity", category.REGISTRATION, () => {
    const registry = createIsolatedRegistry({
      maximumRegistrations: 1,
    });

    registry.register(createLineRegistrationInput());

    const result = registry.register({
      type: COMMAND_TYPE.SKETCH_CIRCLE,
    });

    return (
      !result.ok &&
      result.error.code ===
        COMMAND_REGISTRY_ERROR_CODE.REGISTRY_CAPACITY_EXCEEDED
    );
  });

  check("registry.protected-source", category.REGISTRATION, () => {
    const registry = createIsolatedRegistry();

    return !registry.register({
      type: COMMAND_TYPE.SKETCH_LINE,

      source: COMMAND_REGISTRATION_SOURCE.BUILT_IN,
    }).ok;
  });

  /* Built-in registration */

  check("built-ins.complete", category.REGISTRATION, () => {
    const result = createBuiltInCommandRegistrations();

    return result.ok && result.value.length === KNOWN_COMMAND_TYPES.length;
  });

  check("built-ins.initialization", category.REGISTRATION, () => {
    const registry = createIsolatedRegistry();

    const result = registry.initializeBuiltIns();

    return result.ok && registry.getSize() === KNOWN_COMMAND_TYPES.length;
  });

  check("built-ins.idempotent", category.REGISTRATION, () => {
    const registry = createIsolatedRegistry();

    registry.initializeBuiltIns();

    const revision = registry.getRevision();

    const result = registry.initializeBuiltIns();

    return (
      result.ok && !result.value.changed && registry.getRevision() === revision
    );
  });

  check("built-ins.protected-removal", category.REGISTRATION, () => {
    const registry = createIsolatedRegistry();

    registry.initializeBuiltIns();

    const result = registry.unregister(COMMAND_TYPE.SKETCH_LINE);

    return (
      !result.ok &&
      result.error.code === COMMAND_REGISTRY_ERROR_CODE.PROTECTED_REGISTRATION
    );
  });

  /* Lookup and indexing */

  check(
    "lookup.by-type",
    category.INDEXING,
    () =>
      commandRegistry.get(COMMAND_TYPE.SKETCH_LINE)?.type ===
      COMMAND_TYPE.SKETCH_LINE,
  );

  check(
    "lookup.unknown-type",
    category.INDEXING,
    () => commandRegistry.get("unknown.command") === null,
  );

  check(
    "lookup.by-registration-id",
    category.INDEXING,
    () =>
      commandRegistry.getByRegistrationId("builtin:sketch.line")?.type ===
      COMMAND_TYPE.SKETCH_LINE,
  );

  check(
    "lookup.sketch-category",
    category.INDEXING,
    () => commandRegistry.getByCategory(COMMAND_CATEGORY.SKETCH).length === 6,
  );

  check(
    "lookup.transform-category",
    category.INDEXING,
    () =>
      commandRegistry.getByCategory(COMMAND_CATEGORY.TRANSFORM).length === 4,
  );

  check(
    "lookup.invalid-category",
    category.INDEXING,
    () => commandRegistry.getByCategory("unknown-category").length === 0,
  );

  check(
    "lookup.payload-contract",
    category.INDEXING,
    () =>
      commandRegistry.getPayloadContract(COMMAND_TYPE.SKETCH_LINE)?.fields
        ?.start !== undefined,
  );

  check("lookup.category-index-immutable", category.INDEXING, () => {
    const index = commandRegistry.getCategoryIndex();

    return (
      Object.isFrozen(index) && Object.isFrozen(index[COMMAND_CATEGORY.SKETCH])
    );
  });

  check(
    "lookup.integrity",
    category.INDEXING,
    () => commandRegistry.validateIntegrity().valid,
  );

  /* Query checks */

  check("query.category", category.INDEXING, () => {
    const result = commandRegistry.query({
      category: COMMAND_CATEGORY.SKETCH,
    });

    return result.ok && result.value.length === 6;
  });

  check("query.search", category.INDEXING, () => {
    const result = commandRegistry.query({
      search: "circle",
    });

    return (
      result.ok &&
      result.value.some(
        (registration) => registration.type === COMMAND_TYPE.SKETCH_CIRCLE,
      )
    );
  });

  check(
    "query.invalid-field",
    category.INDEXING,
    () =>
      !commandRegistry.query({
        unsupported: true,
      }).ok,
  );

  check("query.destructive", category.INDEXING, () => {
    const result = commandRegistry.query({
      destructive: true,
    });

    return (
      result.ok &&
      result.value.some(
        (registration) => registration.type === COMMAND_TYPE.OBJECT_DELETE,
      )
    );
  });

  /* Capabilities */

  check(
    "capabilities.required-index",
    category.CAPABILITIES,
    () =>
      commandRegistry.getByCapability(COMMAND_CAPABILITY.SKETCH_TOOLS)
        .length === 6,
  );

  check("capabilities.execution-disabled", category.CAPABILITIES, () => {
    const result = commandRegistry.filterByCapabilities(
      createAllCapabilitiesFixture(),
    );

    return result.ok && result.value.length === 0;
  });

  check("capabilities.contract-filter", category.CAPABILITIES, () => {
    const result = commandRegistry.filterByCapabilities(
      createAllCapabilitiesFixture(),

      {
        ignoreExecutionRequirement: true,
      },
    );

    return result.ok && result.value.length === KNOWN_COMMAND_TYPES.length;
  });

  check("capabilities.missing-tool-capability", category.CAPABILITIES, () => {
    const result = commandRegistry.filterByCapabilities(
      {
        basicTools: true,
        sketchTools: true,
      },

      {
        ignoreExecutionRequirement: true,
      },
    );

    return (
      result.ok &&
      result.value.length > 0 &&
      result.value.every((registration) =>
        registration.requiredCapabilities.every((capability) =>
          [
            COMMAND_CAPABILITY.BASIC_TOOLS,
            COMMAND_CAPABILITY.SKETCH_TOOLS,
            COMMAND_CAPABILITY.COMMAND_EXECUTION,
          ].includes(capability),
        ),
      )
    );
  });

  /* Availability */

  check("availability.registered-blocked", category.AVAILABILITY, () => {
    const availability = commandRegistry.getAvailability(
      COMMAND_TYPE.SKETCH_LINE,
    );

    return (
      availability.registered &&
      availability.contractAvailable &&
      availability.status === COMMAND_AVAILABILITY_STATUS.BLOCKED &&
      !availability.executable
    );
  });

  check("availability.unregistered", category.AVAILABILITY, () => {
    const registry = createIsolatedRegistry();

    return (
      registry.getAvailability(COMMAND_TYPE.SKETCH_LINE).status ===
      COMMAND_AVAILABILITY_STATUS.UNREGISTERED
    );
  });

  check("availability.disabled-registration", category.AVAILABILITY, () => {
    const registry = createIsolatedRegistry();

    registry.register(
      createLineRegistrationInput({
        enabled: false,
      }),
    );

    const availability = registry.getAvailability(COMMAND_TYPE.SKETCH_LINE);

    return (
      availability.status === COMMAND_AVAILABILITY_STATUS.DISABLED &&
      !availability.contractAvailable &&
      !availability.executable
    );
  });

  check(
    "availability.unknown-command",
    category.AVAILABILITY,
    () =>
      commandRegistry.getAvailability("unknown.command").status ===
      COMMAND_AVAILABILITY_STATUS.UNSUPPORTED,
  );

  check(
    "availability.no-executable-commands",
    category.AVAILABILITY,
    () => commandRegistry.getExecutableCommands().length === 0,
  );

  /* Descriptor compatibility */

  check("descriptor.valid", category.COMPATIBILITY, () => {
    const result = commandRegistry.createDescriptor(
      createLineDescriptorInput(),
    );

    return (
      result.ok &&
      commandRegistry.validateDescriptorCompatibility(result.value).valid
    );
  });

  check("descriptor.unregistered", category.COMPATIBILITY, () => {
    const registry = createIsolatedRegistry();

    const result = registry.createDescriptor(createLineDescriptorInput());

    return !result.ok;
  });

  check("descriptor.disabled", category.COMPATIBILITY, () => {
    const registry = createIsolatedRegistry();

    registry.register(
      createLineRegistrationInput({
        enabled: false,
      }),
    );

    return !registry.createDescriptor(createLineDescriptorInput()).ok;
  });

  check("descriptor.invalid-version", category.COMPATIBILITY, () => {
    const result = commandRegistry.createDescriptor(
      createLineDescriptorInput(),
    );

    return !commandRegistry.validateDescriptorCompatibility({
      ...result.value,
      contractVersion: 999,
    }).valid;
  });

  check("descriptor.execution-disabled", category.RESTRICTIONS, () => {
    const result = commandRegistry.createDescriptor(
      createLineDescriptorInput(),
    );

    const readiness = commandRegistry.evaluateExecutionReadiness(
      result.value,

      {
        workspaceId: "workspace-fixture",

        capabilities: createAllCapabilitiesFixture(),
      },
    );

    return readiness.compatible && !readiness.ready && !readiness.executable;
  });

  /* Snapshots */

  check(
    "snapshot.valid",
    category.SNAPSHOTS,
    () => validateCommandRegistrySnapshot(commandRegistry.getSnapshot()).valid,
  );

  check("snapshot.immutable", category.SNAPSHOTS, () => {
    const snapshot = commandRegistry.getSnapshot();

    return (
      Object.isFrozen(snapshot) &&
      Object.isFrozen(snapshot.registrations) &&
      Object.isFrozen(snapshot.categoryIndex)
    );
  });

  check(
    "snapshot.cached-reference",
    category.SNAPSHOTS,
    () => commandRegistry.getSnapshot() === commandRegistry.getSnapshot(),
  );

  check("snapshot.revision-invalidation", category.SNAPSHOTS, () => {
    const registry = createIsolatedRegistry();

    const previous = registry.getSnapshot();

    registry.register(createLineRegistrationInput());

    const next = registry.getSnapshot();

    return (
      previous !== next &&
      next.revision > previous.revision &&
      previous.registrations.length === 0 &&
      next.registrations.length === 1
    );
  });

  check("snapshot.tampered-statistics", category.SNAPSHOTS, () => {
    const snapshot = commandRegistry.getSnapshot();

    return !validateCommandRegistrySnapshot({
      ...snapshot,

      statistics: {
        ...snapshot.statistics,
        total: 999,
      },
    }).valid;
  });

  check("snapshot.serialization", category.SNAPSHOTS, () => {
    const result = serializeCommandRegistrySnapshot(
      commandRegistry.getSnapshot(),
    );

    return (
      result.ok &&
      validateCommandRegistrySnapshot(JSON.parse(result.value)).valid
    );
  });

  check("snapshot.comparison", category.SNAPSHOTS, () => {
    const registry = createIsolatedRegistry();

    const previous = registry.getSnapshot();

    registry.register(createLineRegistrationInput());

    const result = compareCommandRegistrySnapshots(
      previous,
      registry.getSnapshot(),
    );

    return (
      result.ok &&
      result.value.added.includes(COMMAND_TYPE.SKETCH_LINE) &&
      result.value.removed.length === 0
    );
  });

  /* Lifecycle */

  check("lifecycle.valid-transition", category.LIFECYCLE, () =>
    isCommandRegistryTransitionAllowed(
      COMMAND_REGISTRY_STATUS.CREATED,
      COMMAND_REGISTRY_STATUS.READY,
    ),
  );

  check(
    "lifecycle.invalid-transition",
    category.LIFECYCLE,
    () =>
      !isCommandRegistryTransitionAllowed(
        COMMAND_REGISTRY_STATUS.DISPOSED,
        COMMAND_REGISTRY_STATUS.READY,
      ),
  );

  check("lifecycle.unregister", category.LIFECYCLE, () => {
    const registry = createIsolatedRegistry();

    registry.register(createLineRegistrationInput());

    const result = registry.unregister(COMMAND_TYPE.SKETCH_LINE);

    return (
      result.ok &&
      registry.getSize() === 0 &&
      registry.getStatus() === COMMAND_REGISTRY_STATUS.CREATED
    );
  });

  check("lifecycle.reset", category.LIFECYCLE, () => {
    const registry = createIsolatedRegistry();

    registry.register(createLineRegistrationInput());

    const result = registry.reset();

    return result.ok && registry.getSize() === 0;
  });

  check("lifecycle.reset-preserves-built-ins", category.LIFECYCLE, () => {
    const registry = createIsolatedRegistry();

    registry.initializeBuiltIns();

    const result = registry.reset();

    return result.ok && registry.getSize() === KNOWN_COMMAND_TYPES.length;
  });

  check("lifecycle.seal", category.LIFECYCLE, () => {
    const registry = createIsolatedRegistry();

    const result = registry.seal();

    return result.ok && registry.isSealed();
  });

  check("lifecycle.sealed-mutation", category.LIFECYCLE, () => {
    const registry = createIsolatedRegistry();

    registry.seal();

    const result = registry.register(createLineRegistrationInput());

    return (
      !result.ok &&
      result.error.code === COMMAND_REGISTRY_ERROR_CODE.REGISTRY_SEALED
    );
  });

  check("lifecycle.dispose", category.LIFECYCLE, () => {
    const registry = createIsolatedRegistry();

    registry.register(createLineRegistrationInput());

    const result = registry.dispose();

    return (
      result.ok &&
      registry.isDisposed() &&
      registry.getSize() === 0 &&
      registry.validateIntegrity().valid
    );
  });

  check("lifecycle.dispose-idempotent", category.LIFECYCLE, () => {
    const registry = createIsolatedRegistry();

    registry.dispose();

    const revision = registry.getRevision();

    const result = registry.dispose();

    return (
      result.ok && !result.value.changed && registry.getRevision() === revision
    );
  });

  check("lifecycle.disposed-registration", category.LIFECYCLE, () => {
    const registry = createIsolatedRegistry();

    registry.dispose();

    const result = registry.register(createLineRegistrationInput());

    return (
      !result.ok &&
      result.error.code === COMMAND_REGISTRY_ERROR_CODE.REGISTRY_DISPOSED
    );
  });

  /* Centralized registry restrictions */

  check("centralized.sealed", category.RESTRICTIONS, () =>
    commandRegistry.isSealed(),
  );

  check(
    "centralized.mutators-not-exposed",
    category.RESTRICTIONS,
    () =>
      typeof commandRegistry.register === "undefined" &&
      typeof commandRegistry.dispose === "undefined" &&
      typeof commandRegistry.reset === "undefined",
  );

  check(
    "centralized.restrictions",
    category.RESTRICTIONS,
    () => inspectCommandRegistryRestrictions().valid,
  );

  check(
    "centralized.unchanged",
    category.RESTRICTIONS,
    () =>
      commandRegistry.getRevision() === centralRevisionBefore &&
      commandRegistry.getSnapshot() === centralSnapshotBefore,
  );

  return createRegistryDiagnosticReport(
    checks,
    "isolated-command-registry-self-checks",
  );
}

/* ==========================================================================
 * 35. Diagnostic filtering
 * ========================================================================== */

export function filterCommandRegistryDiagnostics(
  report,
  filters = EMPTY_OBJECT,
) {
  if (!Array.isArray(report?.checks) || !isCommandPlainObject(filters)) {
    return EMPTY_ARRAY;
  }

  const { category = null, status = null } = filters;

  return Object.freeze(
    report.checks.filter(
      (check) =>
        (category === null || check.category === category) &&
        (status === null || check.status === status),
    ),
  );
}

export function groupCommandRegistryDiagnostics(report) {
  if (!Array.isArray(report?.checks)) {
    return EMPTY_OBJECT;
  }

  const groups = {};

  for (const category of Object.values(COMMAND_REGISTRY_DIAGNOSTIC_CATEGORY)) {
    groups[category] = Object.freeze(
      report.checks.filter((check) => check.category === category),
    );
  }

  return Object.freeze(groups);
}

/* ==========================================================================
 * 36. Diagnostic report formatting
 * ========================================================================== */

export function createCommandRegistryDiagnosticRows(report) {
  if (!Array.isArray(report?.checks)) {
    return EMPTY_ARRAY;
  }

  return Object.freeze(
    report.checks.map((check) =>
      Object.freeze({
        id: check.id,
        category: check.category,
        status: check.status,
        message: check.message,
      }),
    ),
  );
}

export function serializeCommandRegistryDiagnosticReport(
  report,
  pretty = true,
) {
  const validation = validateCommandSerializablePayload(report);

  if (!validation.valid) {
    return null;
  }

  try {
    return JSON.stringify(report, null, pretty ? 2 : 0);
  } catch {
    return null;
  }
}

export function printCommandRegistryDiagnosticReport(report, logger = console) {
  if (!report || typeof logger?.log !== "function") {
    return false;
  }

  logger.log("JewelCAD Studio — Command Registry Diagnostics");

  logger.log("Version:", COMMAND_REGISTRY_VERSION);

  logger.log("Phase:", COMMAND_REGISTRY_PHASE);

  logger.log("Summary:", report.summary ?? EMPTY_OBJECT);

  if (typeof logger.table === "function") {
    logger.table(createCommandRegistryDiagnosticRows(report));
  }

  return true;
}

/* ==========================================================================
 * 37. Centralized registry service
 * ========================================================================== */

export const commandRegistryService = Object.freeze({
  version: COMMAND_REGISTRY_VERSION,

  phase: COMMAND_REGISTRY_PHASE,

  metadata: COMMAND_REGISTRY_METADATA,

  defaults: COMMAND_REGISTRY_DEFAULTS,

  initialization: COMMAND_REGISTRY_INITIALIZATION,

  executionEnabled: false,

  statuses: COMMAND_REGISTRY_STATUS,

  operations: COMMAND_REGISTRY_OPERATION,

  registrationSources: COMMAND_REGISTRATION_SOURCE,

  registrationStatuses: COMMAND_REGISTRATION_STATUS,

  availabilityStatuses: COMMAND_AVAILABILITY_STATUS,

  availabilityReasons: COMMAND_AVAILABILITY_REASON,

  errors: COMMAND_REGISTRY_ERROR_CODE,

  diagnosticStatuses: COMMAND_REGISTRY_DIAGNOSTIC_STATUS,

  diagnosticCategories: COMMAND_REGISTRY_DIAGNOSTIC_CATEGORY,

  registry: commandRegistry,

  createRegistry: createCommandRegistry,

  createError: createCommandRegistryError,

  normalizeOptions: normalizeCommandRegistryOptions,

  isTransitionAllowed: isCommandRegistryTransitionAllowed,

  createRegistration: createCommandRegistration,

  createBuiltInRegistrations: createBuiltInCommandRegistrations,

  validateRegistration: validateCommandRegistration,

  validateRegistrationTags: validateCommandRegistrationTags,

  validateDefinition: validateRegistryCommandDefinition,

  evaluateCapabilities: evaluateRegisteredCommandCapabilities,

  evaluateAvailability: evaluateCommandRegistrationAvailability,

  normalizeQuery: normalizeCommandRegistryQuery,

  has: hasRegisteredCommand,

  get: getRegisteredCommand,

  getAll: getRegisteredCommands,

  getTypes: getRegisteredCommandTypes,

  getByCategory: getRegisteredCommandsByCategory,

  getByCapability: getRegisteredCommandsByCapability,

  query: queryRegisteredCommands,

  getAvailability: getRegisteredCommandAvailability,

  getSnapshot: getCommandRegistrySnapshot,

  getStatistics: getCommandRegistryStatistics,

  createDescriptor: createRegisteredCommandDescriptor,

  validateDescriptor: validateRegisteredCommandDescriptor,

  validateSnapshot: validateCommandRegistrySnapshot,

  serializeSnapshot: serializeCommandRegistrySnapshot,

  compareSnapshots: compareCommandRegistrySnapshots,

  inspectDependencies: inspectCommandRegistryDependencies,

  inspectRestrictions: inspectCommandRegistryRestrictions,

  runDiagnostics: runCommandRegistryDiagnostics,

  runSelfChecks: runCommandRegistrySelfChecks,

  filterDiagnostics: filterCommandRegistryDiagnostics,

  groupDiagnostics: groupCommandRegistryDiagnostics,

  createDiagnosticRows: createCommandRegistryDiagnosticRows,

  serializeDiagnosticReport: serializeCommandRegistryDiagnosticReport,

  printDiagnosticReport: printCommandRegistryDiagnosticReport,
});

export default commandRegistryService;

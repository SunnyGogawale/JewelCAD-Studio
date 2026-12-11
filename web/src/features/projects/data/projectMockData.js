/**
 * JewelCAD Studio
 * Phase 3 — Step 3.2.1
 *
 * Centralized Project Mock Data
 *
 * Responsibilities:
 * - Immutable jewellery project fixtures.
 * - Isolated mock identities and references.
 * - Read-only mock data access.
 * - Revision and lifecycle metadata.
 * - Dashboard-compatible project summaries.
 * - Explicit integration contracts.
 *
 * Restrictions:
 * - No real customer or project information.
 * - No repository mutations.
 * - No authentication or permission bypass.
 * - No verified CAD geometry.
 * - No manufacturing certification.
 *
 * Step 3.1.3 remains deferred.
 * Fixture fields are provisional until schema verification.
 */

import * as applicationConfiguration from "../../../config/appConfig.js";

import * as measurementUnits from "../../../constants/units.js";

import * as projectConstants from "../constants/projectConstants.js";

import * as projectConfiguration from "../config/projectConfig.js";

import * as projectValidation from "../utils/projectValidation.js";

import * as projectUtils from "../utils/projectUtils.js";

import * as projectPermissions from "../utils/projectPermissions.js";

/* =========================================================
 * 1. Mock data version
 * ======================================================= */

export const PROJECT_MOCK_DATA_VERSION = "1.0.0";

export const PROJECT_MOCK_DATA_SCHEMA_VERSION = 1;

/* =========================================================
 * 2. Mock fixture metadata
 *
 * These identifiers belong exclusively to the fixture
 * namespace. They are not production database identifiers.
 * ======================================================= */

export const PROJECT_MOCK_SOURCE = "mock";

export const PROJECT_MOCK_NAMESPACE = "jewelcad-demo";

export const PROJECT_MOCK_DATASET_ID = "jewelcad-demo-projects-v1";

export const PROJECT_MOCK_REFERENCE_DATE = "2026-12-10T12:00:00.000Z";

export const PROJECT_MOCK_PREFIXES = Object.freeze({
  project: "demo-project-",

  user: "demo-user-",

  material: "demo-material-",

  gemstone: "demo-gemstone-",

  revision: "demo-revision-",

  workspace: "demo-workspace-",

  geometry: "demo-geometry-",

  recovery: "demo-recovery-",

  activity: "demo-activity-",
});

/* =========================================================
 * 3. Mock data access policies
 *
 * Fixture metadata is not an authorization policy.
 * Actual UI access requires verified permission adapters.
 * ======================================================= */

export const PROJECT_MOCK_DATA_POLICY = Object.freeze({
  readOnly: true,

  immutable: true,

  persistent: false,

  allowCreate: false,

  allowUpdate: false,

  allowDelete: false,

  allowArchive: false,

  allowRestore: false,

  allowDuplicate: false,

  allowImport: false,

  allowExport: false,

  allowProductionExport: false,

  allowManufacturing: false,

  allowRealRepositoryTransfer: false,

  allowAutomaticRepositoryFallback: false,

  allowAnonymousRepositoryAccess: false,

  requireVerifiedPermissions: true,

  requireVerifiedSchema: true,

  geometryVerified: false,

  manufacturingCertified: false,
});

/* =========================================================
 * 4. Error codes
 * ======================================================= */

export const PROJECT_MOCK_ERROR_CODES = Object.freeze({
  INVALID_INPUT: "PROJECT_MOCK_INVALID_INPUT",

  INVALID_IDENTIFIER: "PROJECT_MOCK_INVALID_IDENTIFIER",

  INVALID_RECORD: "PROJECT_MOCK_INVALID_RECORD",

  INVALID_REFERENCE: "PROJECT_MOCK_INVALID_REFERENCE",

  INVALID_REVISION: "PROJECT_MOCK_INVALID_REVISION",

  INVALID_TIMESTAMP: "PROJECT_MOCK_INVALID_TIMESTAMP",

  DUPLICATE_IDENTIFIER: "PROJECT_MOCK_DUPLICATE_IDENTIFIER",

  MOCK_DISABLED: "PROJECT_MOCK_DISABLED",

  MOCK_NOT_FOUND: "PROJECT_MOCK_NOT_FOUND",

  SOURCE_CONFLICT: "PROJECT_MOCK_SOURCE_CONFLICT",

  READ_ONLY: "PROJECT_MOCK_READ_ONLY",

  ACCESS_DENIED: "PROJECT_MOCK_ACCESS_DENIED",

  SCHEMA_UNAVAILABLE: "PROJECT_MOCK_SCHEMA_UNAVAILABLE",

  CONTRACT_UNAVAILABLE: "PROJECT_MOCK_CONTRACT_UNAVAILABLE",

  VALIDATION_FAILED: "PROJECT_MOCK_VALIDATION_FAILED",

  INTEGRATION_FAILED: "PROJECT_MOCK_INTEGRATION_FAILED",
});

const ERROR_CODES = PROJECT_MOCK_ERROR_CODES;

/* =========================================================
 * 5. Error messages
 * ======================================================= */

export const PROJECT_MOCK_ERROR_MESSAGES = Object.freeze({
  [ERROR_CODES.INVALID_INPUT]: "Invalid mock project request.",

  [ERROR_CODES.INVALID_IDENTIFIER]: "Invalid mock project identifier.",

  [ERROR_CODES.INVALID_RECORD]: "The mock project record is invalid.",

  [ERROR_CODES.INVALID_REFERENCE]: "A mock project reference is invalid.",

  [ERROR_CODES.INVALID_REVISION]: "The mock project revision is invalid.",

  [ERROR_CODES.INVALID_TIMESTAMP]: "The mock project timestamp is invalid.",

  [ERROR_CODES.DUPLICATE_IDENTIFIER]:
    "Duplicate mock identifiers were detected.",

  [ERROR_CODES.MOCK_DISABLED]: "Mock project data is disabled.",

  [ERROR_CODES.MOCK_NOT_FOUND]: "The requested mock project was not found.",

  [ERROR_CODES.SOURCE_CONFLICT]:
    "Mock and real project data cannot be combined.",

  [ERROR_CODES.READ_ONLY]: "The mock project dataset is read-only.",

  [ERROR_CODES.ACCESS_DENIED]: "Access to mock project records is denied.",

  [ERROR_CODES.SCHEMA_UNAVAILABLE]:
    "The verified project schema is unavailable.",

  [ERROR_CODES.CONTRACT_UNAVAILABLE]:
    "A required mock project integration is unavailable.",

  [ERROR_CODES.VALIDATION_FAILED]: "Mock project validation failed.",

  [ERROR_CODES.INTEGRATION_FAILED]: "Mock project integration failed.",
});

/* =========================================================
 * 6. Mock data error class
 * ======================================================= */

export class ProjectMockDataError extends Error {
  constructor(code = ERROR_CODES.INVALID_INPUT, message) {
    super(
      message ??
        PROJECT_MOCK_ERROR_MESSAGES[code] ??
        "Mock project operation failed.",
    );

    this.name = "ProjectMockDataError";

    this.code = code;
  }
}

/* =========================================================
 * 7. Internal object utilities
 * ======================================================= */

const BLOCKED_KEYS = new Set(["__proto__", "constructor", "prototype"]);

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

function hasOwn(object, key) {
  return Object.prototype.hasOwnProperty.call(object, key);
}

function isPromiseLike(value) {
  return (
    value !== null && value !== undefined && typeof value.then === "function"
  );
}

/* =========================================================
 * 8. Immutable fixture helper
 *
 * Internal helper for fixture construction only.
 * General project transformations remain the
 * responsibility of projectUtils.js.
 * ======================================================= */

function freezeFixture(value, visited = new WeakSet()) {
  if (value === null || typeof value !== "object" || visited.has(value)) {
    return value;
  }

  visited.add(value);

  for (const child of Object.values(value)) {
    freezeFixture(child, visited);
  }

  return Object.freeze(value);
}

/* =========================================================
 * 9. Safe fixture cloning
 *
 * Only JSON-compatible fixture data is supported.
 * No class instances, functions or cyclic objects.
 * ======================================================= */

function cloneFixture(value, ancestors = new WeakSet()) {
  if (
    value === null ||
    typeof value === "string" ||
    typeof value === "boolean"
  ) {
    return value;
  }

  if (typeof value === "number") {
    if (!Number.isFinite(value)) {
      throw new ProjectMockDataError(ERROR_CODES.INVALID_RECORD);
    }

    return value;
  }

  if (typeof value !== "object" || ancestors.has(value)) {
    throw new ProjectMockDataError(ERROR_CODES.INVALID_RECORD);
  }

  ancestors.add(value);

  try {
    if (Array.isArray(value)) {
      return value.map((item) => cloneFixture(item, ancestors));
    }

    if (!isPlainObject(value)) {
      throw new ProjectMockDataError(ERROR_CODES.INVALID_RECORD);
    }

    const result = {};

    for (const key of Object.keys(value)) {
      if (BLOCKED_KEYS.has(key)) {
        throw new ProjectMockDataError(ERROR_CODES.INVALID_RECORD);
      }

      const descriptor = Object.getOwnPropertyDescriptor(value, key);

      if (!descriptor || !hasOwn(descriptor, "value")) {
        throw new ProjectMockDataError(ERROR_CODES.INVALID_RECORD);
      }

      result[key] = cloneFixture(descriptor.value, ancestors);
    }

    return result;
  } finally {
    ancestors.delete(value);
  }
}

function immutableClone(value) {
  return freezeFixture(cloneFixture(value));
}

/* =========================================================
 * 10. Mock identifier utilities
 * ======================================================= */

export function isMockIdentifier(identifier, entity) {
  if (
    typeof identifier !== "string" ||
    !hasOwn(PROJECT_MOCK_PREFIXES, entity)
  ) {
    return false;
  }

  const prefix = PROJECT_MOCK_PREFIXES[entity];

  if (!identifier.startsWith(prefix)) {
    return false;
  }

  const suffix = identifier.slice(prefix.length);

  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(suffix);
}

export function isMockProjectIdentifier(identifier) {
  return isMockIdentifier(identifier, "project");
}

export function isMockUserIdentifier(identifier) {
  return isMockIdentifier(identifier, "user");
}

export function isMockMaterialIdentifier(identifier) {
  return isMockIdentifier(identifier, "material");
}

export function isMockGemstoneIdentifier(identifier) {
  return isMockIdentifier(identifier, "gemstone");
}

export function isMockRevisionIdentifier(identifier) {
  return isMockIdentifier(identifier, "revision");
}

/* =========================================================
 * 11. Mock source metadata
 * ======================================================= */

function createMockSourceMetadata() {
  return {
    isMock: true,

    dataSource: PROJECT_MOCK_SOURCE,

    namespace: PROJECT_MOCK_NAMESPACE,

    datasetId: PROJECT_MOCK_DATASET_ID,

    fixtureSchemaVersion: PROJECT_MOCK_DATA_SCHEMA_VERSION,

    readOnly: true,

    persistent: false,

    transferableToRealRepository: false,
  };
}

export function hasMockSourceMetadata(record) {
  return (
    isPlainObject(record) &&
    record.isMock === true &&
    record.dataSource === PROJECT_MOCK_SOURCE &&
    record.namespace === PROJECT_MOCK_NAMESPACE &&
    record.datasetId === PROJECT_MOCK_DATASET_ID &&
    record.readOnly === true &&
    record.persistent === false &&
    record.transferableToRealRepository === false
  );
}

/* =========================================================
 * 12. Isolated mock identities
 *
 * displayRole is descriptive fixture text.
 *
 * These records are not authenticated identities
 * and must not be supplied as trusted login sessions.
 * ======================================================= */

const MOCK_IDENTITIES = freezeFixture([
  {
    ...createMockSourceMetadata(),

    id: "demo-user-001",

    name: "Demo Designer",

    displayName: "Demo Designer",

    displayRole: "Designer",

    email: "designer@example.invalid",

    authenticated: false,

    identityVerified: false,

    roleMappingVerified: false,

    roles: [],

    permissions: [],

    avatar: null,
  },

  {
    ...createMockSourceMetadata(),

    id: "demo-user-002",

    name: "Demo Studio Owner",

    displayName: "Demo Studio Owner",

    displayRole: "Studio Owner",

    email: "owner@example.invalid",

    authenticated: false,

    identityVerified: false,

    roleMappingVerified: false,

    roles: [],

    permissions: [],

    avatar: null,
  },

  {
    ...createMockSourceMetadata(),

    id: "demo-user-003",

    name: "Demo Reviewer",

    displayName: "Demo Reviewer",

    displayRole: "Reviewer",

    email: "reviewer@example.invalid",

    authenticated: false,

    identityVerified: false,

    roleMappingVerified: false,

    roles: [],

    permissions: [],

    avatar: null,
  },
]);

/* =========================================================
 * 13. Mock material references
 *
 * Reference values are illustrative.
 * Density values are not verified alloy specifications.
 * ======================================================= */

const MOCK_MATERIALS = freezeFixture([
  {
    ...createMockSourceMetadata(),

    id: "demo-material-001",

    code: "DEMO-GOLD-18K-YELLOW",

    name: "18K Yellow Gold",

    family: "gold",

    purityLabel: "18K",

    nominalPurity: 0.75,

    displayColor: "#D4AF37",

    density: null,

    densityUnit: null,

    densityVerified: false,

    manufacturingApproved: false,
  },

  {
    ...createMockSourceMetadata(),

    id: "demo-material-002",

    code: "DEMO-GOLD-18K-WHITE",

    name: "18K White Gold",

    family: "gold",

    purityLabel: "18K",

    nominalPurity: 0.75,

    displayColor: "#E5E4E2",

    density: null,

    densityUnit: null,

    densityVerified: false,

    manufacturingApproved: false,
  },

  {
    ...createMockSourceMetadata(),

    id: "demo-material-003",

    code: "DEMO-GOLD-18K-ROSE",

    name: "18K Rose Gold",

    family: "gold",

    purityLabel: "18K",

    nominalPurity: 0.75,

    displayColor: "#B76E79",

    density: null,

    densityUnit: null,

    densityVerified: false,

    manufacturingApproved: false,
  },

  {
    ...createMockSourceMetadata(),

    id: "demo-material-004",

    code: "DEMO-PLATINUM-950",

    name: "Platinum",

    family: "platinum",

    purityLabel: "Pt950",

    nominalPurity: 0.95,

    displayColor: "#D9D9E3",

    density: null,

    densityUnit: null,

    densityVerified: false,

    manufacturingApproved: false,
  },

  {
    ...createMockSourceMetadata(),

    id: "demo-material-005",

    code: "DEMO-GOLD-22K-YELLOW",

    name: "22K Yellow Gold",

    family: "gold",

    purityLabel: "22K",

    nominalPurity: 22 / 24,

    displayColor: "#E6B422",

    density: null,

    densityUnit: null,

    densityVerified: false,

    manufacturingApproved: false,
  },
]);

/* =========================================================
 * 14. Mock gemstone references
 *
 * Dimensions are illustrative fixture values in mm.
 * No exact gemstone geometry or grading is supplied.
 * ======================================================= */

const MOCK_GEMSTONES = freezeFixture([
  {
    ...createMockSourceMetadata(),

    id: "demo-gemstone-001",

    name: "Round Brilliant",

    gemstoneType: "diamond",

    shape: "round",

    cut: "brilliant",

    dimensions: {
      length: 6.5,
      width: 6.5,
      depth: 4,
      unit: "mm",
    },

    caratWeight: null,

    geometryVerified: false,

    gradingVerified: false,

    certification: null,
  },

  {
    ...createMockSourceMetadata(),

    id: "demo-gemstone-002",

    name: "Round Accent Diamond",

    gemstoneType: "diamond",

    shape: "round",

    cut: "brilliant",

    dimensions: {
      length: 1.5,
      width: 1.5,
      depth: 0.9,
      unit: "mm",
    },

    caratWeight: null,

    geometryVerified: false,

    gradingVerified: false,

    certification: null,
  },

  {
    ...createMockSourceMetadata(),

    id: "demo-gemstone-003",

    name: "Emerald Cut",

    gemstoneType: "emerald",

    shape: "rectangular",

    cut: "emerald",

    dimensions: {
      length: 8,
      width: 6,
      depth: 4,
      unit: "mm",
    },

    caratWeight: null,

    geometryVerified: false,

    gradingVerified: false,

    certification: null,
  },

  {
    ...createMockSourceMetadata(),

    id: "demo-gemstone-004",

    name: "Pear Diamond",

    gemstoneType: "diamond",

    shape: "pear",

    cut: "brilliant",

    dimensions: {
      length: 9,
      width: 6,
      depth: 3.8,
      unit: "mm",
    },

    caratWeight: null,

    geometryVerified: false,

    gradingVerified: false,

    certification: null,
  },

  {
    ...createMockSourceMetadata(),

    id: "demo-gemstone-005",

    name: "Oval Ruby",

    gemstoneType: "ruby",

    shape: "oval",

    cut: "mixed",

    dimensions: {
      length: 7,
      width: 5,
      depth: 3.5,
      unit: "mm",
    },

    caratWeight: null,

    geometryVerified: false,

    gradingVerified: false,

    certification: null,
  },

  {
    ...createMockSourceMetadata(),

    id: "demo-gemstone-006",

    name: "Round Tennis Diamond",

    gemstoneType: "diamond",

    shape: "round",

    cut: "brilliant",

    dimensions: {
      length: 3,
      width: 3,
      depth: 1.8,
      unit: "mm",
    },

    caratWeight: null,

    geometryVerified: false,

    gradingVerified: false,

    certification: null,
  },
]);

/* =========================================================
 * 15. Fixture reference indexes
 *
 * Private indexes prevent external modification.
 * ======================================================= */

function createFixtureIndex(records) {
  const index = new Map();

  for (const record of records) {
    if (!isNonEmptyString(record.id) || index.has(record.id)) {
      throw new ProjectMockDataError(ERROR_CODES.DUPLICATE_IDENTIFIER);
    }

    index.set(record.id, record);
  }

  return index;
}

const identityIndex = createFixtureIndex(MOCK_IDENTITIES);

const materialIndex = createFixtureIndex(MOCK_MATERIALS);

const gemstoneIndex = createFixtureIndex(MOCK_GEMSTONES);

/* =========================================================
 * 16. Material reference construction
 * ======================================================= */

function createMaterialReference(materialId) {
  const material = materialIndex.get(materialId);

  if (!material) {
    throw new ProjectMockDataError(ERROR_CODES.INVALID_REFERENCE);
  }

  return {
    id: material.id,

    code: material.code,

    name: material.name,

    family: material.family,

    purityLabel: material.purityLabel,

    isMock: true,

    dataSource: PROJECT_MOCK_SOURCE,

    namespace: PROJECT_MOCK_NAMESPACE,

    verified: false,
  };
}

/* =========================================================
 * 17. Gemstone reference construction
 * ======================================================= */

function createGemstoneReference({ gemstoneId, quantity, placementLabel }) {
  const gemstone = gemstoneIndex.get(gemstoneId);

  if (!gemstone || !Number.isSafeInteger(quantity) || quantity < 1) {
    throw new ProjectMockDataError(ERROR_CODES.INVALID_REFERENCE);
  }

  return {
    id: gemstone.id,

    name: gemstone.name,

    gemstoneType: gemstone.gemstoneType,

    shape: gemstone.shape,

    quantity,

    placementLabel,

    dimensions: cloneFixture(gemstone.dimensions),

    caratWeight: null,

    isMock: true,

    dataSource: PROJECT_MOCK_SOURCE,

    namespace: PROJECT_MOCK_NAMESPACE,

    geometryVerified: false,
  };
}

/* =========================================================
 * 18. Ownership metadata
 *
 * Mock ownership does not establish access rights.
 * ======================================================= */

function createOwnershipMetadata({ ownerId, createdBy, updatedBy }) {
  const owner = identityIndex.get(ownerId);

  if (
    !owner ||
    !identityIndex.has(createdBy) ||
    !identityIndex.has(updatedBy)
  ) {
    throw new ProjectMockDataError(ERROR_CODES.INVALID_REFERENCE);
  }

  return {
    ownerId,

    ownerName: owner.displayName,

    createdBy,

    updatedBy,

    organizationId: null,

    tenantId: null,

    collaborators: [],

    ownershipVerified: false,

    accessVerified: false,

    permissionGrants: [],

    isMock: true,

    dataSource: PROJECT_MOCK_SOURCE,
  };
}

/* =========================================================
 * 19. Fixture measurement metadata
 *
 * mm and rad are provisional fixture units based
 * on the PRD. Central units.js compatibility must
 * be verified before schema/repository integration.
 * ======================================================= */

function createMeasurementMetadata(dimensions) {
  return {
    lengthUnit: "mm",

    angleUnit: "rad",

    massUnit: "g",

    gemstoneWeightUnit: "ct",

    dimensions: {
      ...dimensions,

      unit: "mm",

      illustrative: true,

      measuredFromGeometry: false,
    },

    estimatedWeight: null,

    calculatedWeight: null,

    totalGemstoneWeight: null,

    volume: null,

    surfaceArea: null,

    canonicalUnitsVerified: false,

    measurementVerified: false,
  };
}

/* =========================================================
 * 20. CAD workspace metadata
 *
 * No actual CAD workspace or scene is created.
 * ======================================================= */

function createWorkspaceMetadata(projectId) {
  const suffix = projectId.slice(PROJECT_MOCK_PREFIXES.project.length);

  return {
    ...createMockSourceMetadata(),

    id: `demo-workspace-${suffix}`,

    projectId,

    available: false,

    initialized: false,

    editable: false,

    workspaceReady: false,

    viewportReady: false,

    kernelReady: false,

    workerReady: false,

    activeDocumentId: null,

    activeRevisionId: null,

    documentVersion: null,

    sceneObjectCount: 0,

    layerCount: 0,

    featureCount: 0,

    selectedObjectIds: [],

    camera: null,

    scene: null,

    featureGraph: null,

    geometryArtifactId: null,

    thumbnail: null,

    thumbnailUrl: null,

    previewAvailable: false,

    lastOpenedAt: null,

    lastSavedAt: null,
  };
}

/* =========================================================
 * 21. Geometry metadata
 *
 * No exact B-rep, tessellated mesh or manufacturing
 * geometry is included in the fixture.
 * ======================================================= */

function createGeometryMetadata(projectId) {
  const suffix = projectId.slice(PROJECT_MOCK_PREFIXES.project.length);

  return {
    ...createMockSourceMetadata(),

    id: `demo-geometry-${suffix}`,

    projectId,

    revisionId: null,

    representation: null,

    kernel: null,

    kernelVersion: null,

    artifactId: null,

    checksum: null,

    mesh: null,

    brep: null,

    vertexCount: null,

    triangleCount: null,

    solidCount: null,

    shellCount: null,

    faceCount: null,

    edgeCount: null,

    volume: null,

    surfaceArea: null,

    boundingBox: null,

    exactGeometryAvailable: false,

    tessellationAvailable: false,

    geometryVerified: false,

    watertight: null,

    manifold: null,

    validSolid: null,

    selfIntersectionsDetected: null,

    tolerance: null,

    validatedAt: null,

    validationReportId: null,
  };
}

/* =========================================================
 * 22. Manufacturing metadata
 *
 * A sample approved project is not a certified
 * manufacturing-ready project.
 * ======================================================= */

function createManufacturingMetadata() {
  return {
    validationStatus: null,

    validationPerformed: false,

    validationPassed: false,

    manufacturingCertified: false,

    productionReady: false,

    productionExportAllowed: false,

    validatedRevisionId: null,

    validationReportId: null,

    validationDate: null,

    validatedBy: null,

    minimumWallThickness: null,

    minimumProngThickness: null,

    gemstoneClearance: null,

    castingAllowance: null,

    shrinkageAllowance: null,

    manufacturingTolerance: null,

    warnings: [],

    errors: [],

    requiredChecks: {
      exactGeometry: false,

      solidIntegrity: false,

      wallThickness: false,

      gemstoneFit: false,

      materialSpecification: false,

      revisionApproval: false,
    },

    isMock: true,

    dataSource: PROJECT_MOCK_SOURCE,
  };
}

/* =========================================================
 * 23. Recovery and autosave metadata
 * ======================================================= */

function createRecoveryMetadata() {
  return {
    available: false,

    enabled: false,

    hasRecoveryData: false,

    hasUnsavedChanges: false,

    recoveryId: null,

    recoveryRevisionId: null,

    recoveredAt: null,

    lastRecoveryAt: null,

    storageKey: null,

    checksum: null,

    autosave: {
      enabled: false,

      available: false,

      intervalMs: null,

      pending: false,

      lastSavedAt: null,

      lastError: null,
    },

    isMock: true,

    dataSource: PROJECT_MOCK_SOURCE,
  };
}

/* =========================================================
 * 24. Revision fixture construction
 *
 * All mock revisions are read-only.
 * Approved fixture revisions additionally carry
 * explicit approval and lifecycle lock metadata.
 * ======================================================= */

function createRevision({
  projectId,

  number,

  status,

  createdAt,

  createdBy,

  description,

  approvedAt = null,

  approvedBy = null,
}) {
  const suffix = projectId.slice(PROJECT_MOCK_PREFIXES.project.length);

  const approved = status === "approved";

  const revisionId = `demo-revision-${suffix}-${String(number).padStart(3, "0")}`;

  const previousRevisionId =
    number > 1
      ? `demo-revision-${suffix}-${String(number - 1).padStart(3, "0")}`
      : null;

  return {
    ...createMockSourceMetadata(),

    id: revisionId,

    projectId,

    revisionNumber: number,

    revisionLabel: `R${number}`,

    version: number,

    previousRevisionId,

    status,

    description,

    createdAt,

    updatedAt: approvedAt ?? createdAt,

    createdBy,

    approved,

    immutable: true,

    lifecycleLocked:
      approved || status === "in-review" || status === "archived",

    editable: false,

    approval: {
      approved,

      approvedAt,

      approvedBy,

      simulated: approved,

      authorizationVerified: false,

      manufacturingCertified: false,
    },

    geometryArtifactId: null,

    validationReportId: null,

    geometryVerified: false,

    productionReady: false,
  };
}

/* =========================================================
 * 25. Project fixture definitions
 *
 * Existing Dashboard.jsx identifiers are retained.
 *
 * Category, type and lifecycle labels are fixture
 * values, not newly defined application enums.
 *
 * The centralized constants and Zod schema remain
 * authoritative after integration verification.
 * ======================================================= */

const PROJECT_FIXTURE_DEFINITIONS = freezeFixture([
  /* -------------------------------------------------------
   * 001 — Classic Solitaire Ring
   * ----------------------------------------------------- */

  {
    id: "demo-project-001",

    name: "Classic Solitaire Ring",

    description:
      "A classic solitaire engagement ring featuring a round brilliant center stone and a refined yellow gold band.",

    category: "ring",

    type: "solitaire-ring",

    status: "draft",

    materialId: "demo-material-001",

    gemstones: [
      {
        gemstoneId: "demo-gemstone-001",

        quantity: 1,

        placementLabel: "Center stone",
      },
    ],

    ownerId: "demo-user-001",

    createdBy: "demo-user-001",

    updatedBy: "demo-user-001",

    createdAt: "2026-12-01T09:00:00.000Z",

    updatedAt: "2026-12-10T09:30:00.000Z",

    tags: ["solitaire", "engagement", "diamond", "yellow gold"],

    dimensions: {
      innerDiameter: 17.3,

      bandWidth: 2.2,

      bandThickness: 1.8,
    },

    revisions: [
      {
        number: 1,

        status: "draft",

        createdAt: "2026-12-01T09:00:00.000Z",

        createdBy: "demo-user-001",

        description: "Initial solitaire ring concept.",
      },
    ],
  },

  /* -------------------------------------------------------
   * 002 — Diamond Halo Ring
   * ----------------------------------------------------- */

  {
    id: "demo-project-002",

    name: "Diamond Halo Ring",

    description:
      "A white gold halo ring with a round center diamond surrounded by decorative accent stones.",

    category: "ring",

    type: "halo-ring",

    status: "in-progress",

    materialId: "demo-material-002",

    gemstones: [
      {
        gemstoneId: "demo-gemstone-001",

        quantity: 1,

        placementLabel: "Center stone",
      },

      {
        gemstoneId: "demo-gemstone-002",

        quantity: 16,

        placementLabel: "Halo accent stones",
      },
    ],

    ownerId: "demo-user-001",

    createdBy: "demo-user-001",

    updatedBy: "demo-user-001",

    createdAt: "2026-12-02T10:00:00.000Z",

    updatedAt: "2026-12-09T11:30:00.000Z",

    tags: ["halo", "diamond", "white gold", "engagement"],

    dimensions: {
      innerDiameter: 17.8,

      bandWidth: 2.4,

      bandThickness: 1.9,
    },

    revisions: [
      {
        number: 1,

        status: "draft",

        createdAt: "2026-12-02T10:00:00.000Z",

        createdBy: "demo-user-001",

        description: "Initial halo design concept.",
      },

      {
        number: 2,

        status: "in-progress",

        createdAt: "2026-12-09T11:30:00.000Z",

        createdBy: "demo-user-001",

        description: "Updated decorative halo arrangement.",
      },
    ],
  },

  /* -------------------------------------------------------
   * 003 — Emerald Drop Earrings
   * ----------------------------------------------------- */

  {
    id: "demo-project-003",

    name: "Emerald Drop Earrings",

    description:
      "A pair of elegant drop earrings featuring emerald-cut gemstones and decorative diamond accents.",

    category: "earring",

    type: "drop-earring",

    status: "in-review",

    materialId: "demo-material-001",

    gemstones: [
      {
        gemstoneId: "demo-gemstone-003",

        quantity: 2,

        placementLabel: "Main drop stones",
      },

      {
        gemstoneId: "demo-gemstone-002",

        quantity: 12,

        placementLabel: "Decorative accents",
      },
    ],

    ownerId: "demo-user-002",

    createdBy: "demo-user-001",

    updatedBy: "demo-user-003",

    createdAt: "2026-12-03T08:45:00.000Z",

    updatedAt: "2026-12-08T14:15:00.000Z",

    tags: ["emerald", "drop earrings", "diamond", "pair"],

    dimensions: {
      length: 28,

      width: 9,

      depth: 5,
    },

    revisions: [
      {
        number: 1,

        status: "draft",

        createdAt: "2026-12-03T08:45:00.000Z",

        createdBy: "demo-user-001",

        description: "Initial earring concept.",
      },

      {
        number: 2,

        status: "in-progress",

        createdAt: "2026-12-05T10:15:00.000Z",

        createdBy: "demo-user-001",

        description: "Updated gemstone arrangement.",
      },

      {
        number: 3,

        status: "in-review",

        createdAt: "2026-12-08T14:15:00.000Z",

        createdBy: "demo-user-003",

        description: "Illustrative design review revision.",
      },
    ],
  },

  /* -------------------------------------------------------
   * 004 — Pear Diamond Pendant
   * ----------------------------------------------------- */

  {
    id: "demo-project-004",

    name: "Pear Diamond Pendant",

    description:
      "A platinum pendant featuring a pear-shaped diamond with a minimal decorative setting.",

    category: "pendant",

    type: "solitaire-pendant",

    status: "approved",

    materialId: "demo-material-004",

    gemstones: [
      {
        gemstoneId: "demo-gemstone-004",

        quantity: 1,

        placementLabel: "Main pendant stone",
      },
    ],

    ownerId: "demo-user-002",

    createdBy: "demo-user-001",

    updatedBy: "demo-user-003",

    createdAt: "2026-12-04T09:00:00.000Z",

    updatedAt: "2026-12-07T15:00:00.000Z",

    tags: ["pear", "diamond", "platinum", "pendant"],

    dimensions: {
      length: 18,

      width: 8,

      depth: 5,
    },

    revisions: [
      {
        number: 1,

        status: "draft",

        createdAt: "2026-12-04T09:00:00.000Z",

        createdBy: "demo-user-001",

        description: "Initial pendant concept.",
      },

      {
        number: 2,

        status: "approved",

        createdAt: "2026-12-06T11:00:00.000Z",

        createdBy: "demo-user-001",

        approvedAt: "2026-12-07T15:00:00.000Z",

        approvedBy: "demo-user-003",

        description:
          "Simulated approved design revision. Not manufacturing certified.",
      },
    ],
  },

  /* -------------------------------------------------------
   * 005 — Royal Gemstone Necklace
   * ----------------------------------------------------- */

  {
    id: "demo-project-005",

    name: "Royal Gemstone Necklace",

    description:
      "A decorative rose gold necklace concept with oval ruby gemstones and diamond accents.",

    category: "necklace",

    type: "gemstone-necklace",

    status: "draft",

    materialId: "demo-material-003",

    gemstones: [
      {
        gemstoneId: "demo-gemstone-005",

        quantity: 7,

        placementLabel: "Primary necklace stones",
      },

      {
        gemstoneId: "demo-gemstone-002",

        quantity: 28,

        placementLabel: "Decorative accents",
      },
    ],

    ownerId: "demo-user-001",

    createdBy: "demo-user-001",

    updatedBy: "demo-user-001",

    createdAt: "2026-12-05T09:30:00.000Z",

    updatedAt: "2026-12-06T12:30:00.000Z",

    tags: ["royal", "ruby", "rose gold", "necklace"],

    dimensions: {
      length: 450,

      decorativeWidth: 12,

      depth: 4.5,
    },

    revisions: [
      {
        number: 1,

        status: "draft",

        createdAt: "2026-12-05T09:30:00.000Z",

        createdBy: "demo-user-001",

        description: "Initial necklace concept.",
      },
    ],
  },

  /* -------------------------------------------------------
   * 006 — Diamond Tennis Bracelet
   * ----------------------------------------------------- */

  {
    id: "demo-project-006",

    name: "Diamond Tennis Bracelet",

    description:
      "A white gold tennis bracelet concept with a continuous arrangement of round diamond references.",

    category: "bracelet",

    type: "tennis-bracelet",

    status: "in-progress",

    materialId: "demo-material-002",

    gemstones: [
      {
        gemstoneId: "demo-gemstone-006",

        quantity: 40,

        placementLabel: "Bracelet stone arrangement",
      },
    ],

    ownerId: "demo-user-002",

    createdBy: "demo-user-001",

    updatedBy: "demo-user-001",

    createdAt: "2026-12-02T13:00:00.000Z",

    updatedAt: "2026-12-05T16:00:00.000Z",

    tags: ["tennis bracelet", "diamond", "white gold", "classic"],

    dimensions: {
      length: 180,

      width: 4,

      depth: 3,
    },

    revisions: [
      {
        number: 1,

        status: "draft",

        createdAt: "2026-12-02T13:00:00.000Z",

        createdBy: "demo-user-001",

        description: "Initial bracelet concept.",
      },

      {
        number: 2,

        status: "in-progress",

        createdAt: "2026-12-05T16:00:00.000Z",

        createdBy: "demo-user-001",

        description: "Updated gemstone distribution.",
      },
    ],
  },

  /* -------------------------------------------------------
   * 007 — Traditional Gold Bangle
   * ----------------------------------------------------- */

  {
    id: "demo-project-007",

    name: "Traditional Gold Bangle",

    description:
      "A traditional yellow gold bangle concept with a simple decorative profile.",

    category: "bangle",

    type: "traditional-bangle",

    status: "archived",

    materialId: "demo-material-005",

    gemstones: [],

    ownerId: "demo-user-002",

    createdBy: "demo-user-001",

    updatedBy: "demo-user-002",

    createdAt: "2026-12-01T11:00:00.000Z",

    updatedAt: "2026-12-04T10:00:00.000Z",

    archivedAt: "2026-12-04T10:00:00.000Z",

    archivedBy: "demo-user-002",

    previousStatus: "draft",

    tags: ["traditional", "yellow gold", "bangle", "classic"],

    dimensions: {
      innerDiameter: 60,

      width: 8,

      thickness: 2.5,
    },

    revisions: [
      {
        number: 1,

        status: "draft",

        createdAt: "2026-12-01T11:00:00.000Z",

        createdBy: "demo-user-001",

        description: "Initial traditional bangle concept.",
      },
    ],
  },
]);

/* =========================================================
 * 26. Project fixture construction
 * ======================================================= */

function createProjectFixture(definition) {
  const material = createMaterialReference(definition.materialId);

  const gemstoneReferences = definition.gemstones.map(createGemstoneReference);

  const revisions = definition.revisions.map((revision) =>
    createRevision({
      ...revision,

      projectId: definition.id,
    }),
  );

  const currentRevision = revisions[revisions.length - 1];

  const ownership = createOwnershipMetadata({
    ownerId: definition.ownerId,

    createdBy: definition.createdBy,

    updatedBy: definition.updatedBy,
  });

  const gemstoneQuantity = gemstoneReferences.reduce(
    (total, gemstone) => total + gemstone.quantity,

    0,
  );

  const approvedRevisionIds = revisions
    .filter((revision) => revision.approved)
    .map((revision) => revision.id);

  return {
    ...createMockSourceMetadata(),

    id: definition.id,

    projectId: definition.id,

    name: definition.name,

    description: definition.description,

    category: definition.category,

    type: definition.type,

    status: definition.status,

    tags: [...definition.tags],

    createdAt: definition.createdAt,

    updatedAt: definition.updatedAt,

    createdBy: definition.createdBy,

    updatedBy: definition.updatedBy,

    ownerId: definition.ownerId,

    ownerName: ownership.ownerName,

    ownership,

    materialId: material.id,

    material: material.name,

    materialReference: material,

    gemstone: gemstoneReferences[0]?.name ?? null,

    gemstoneIds: gemstoneReferences.map((reference) => reference.id),

    gemstoneReferences,

    gemstoneQuantity,

    revision: currentRevision.revisionLabel,

    revisionId: currentRevision.id,

    revisionNumber: currentRevision.revisionNumber,

    version: currentRevision.version,

    currentRevisionId: currentRevision.id,

    currentRevision,

    revisions,

    revisionCount: revisions.length,

    approvedRevisionIds,

    approved: currentRevision.approved,

    immutable: true,

    editable: false,

    lifecycle: {
      status: definition.status,

      previousStatus: definition.previousStatus ?? null,

      archived: definition.status === "archived",

      archivedAt: definition.archivedAt ?? null,

      archivedBy: definition.archivedBy ?? null,

      approved: currentRevision.approved,

      approvedAt: currentRevision.approval.approvedAt,

      approvedBy: currentRevision.approval.approvedBy,

      transitionVerified: false,

      historyVerified: false,
    },

    measurements: createMeasurementMetadata(definition.dimensions),

    workspace: createWorkspaceMetadata(definition.id),

    geometry: createGeometryMetadata(definition.id),

    manufacturing: createManufacturingMetadata(),

    recovery: createRecoveryMetadata(),

    costing: {
      currency: null,

      materialCost: null,

      gemstoneCost: null,

      manufacturingCost: null,

      estimatedCost: null,

      calculationVerified: false,
    },

    thumbnail: null,

    thumbnailUrl: null,

    attachments: [],

    exportHistory: [],

    capabilities: {
      view: false,

      edit: false,

      duplicate: false,

      delete: false,

      archive: false,

      restore: false,

      openWorkspace: false,

      createRevision: false,

      export: false,

      productionExport: false,
    },

    schemaVerified: false,

    permissionVerified: false,

    repositoryVerified: false,

    manufacturingCertified: false,

    productionReady: false,
  };
}

/* =========================================================
 * 27. Centralized immutable project dataset
 * ======================================================= */

const MOCK_PROJECTS = freezeFixture(
  PROJECT_FIXTURE_DEFINITIONS.map(createProjectFixture),
);

const projectIndex = createFixtureIndex(MOCK_PROJECTS);

/* =========================================================
 * 28. Revision index
 * ======================================================= */

const revisionIndex = createFixtureIndex(
  MOCK_PROJECTS.flatMap((project) => project.revisions),
);

/* =========================================================
 * 29. Fixture category index
 *
 * Derived from actual fixture records.
 * No separate category business rules are defined.
 * ======================================================= */

const MOCK_CATEGORIES = freezeFixture([
  ...new Set(MOCK_PROJECTS.map((project) => project.category)),
]);

const categoryIndex = new Map(
  MOCK_CATEGORIES.map((category) => [
    category,

    freezeFixture(
      MOCK_PROJECTS.filter((project) => project.category === category),
    ),
  ]),
);

/* =========================================================
 * 30. Mock application configuration
 * ======================================================= */

function getApplicationConfig() {
  return applicationConfiguration.default ?? null;
}

export function isProjectMockDataEnabled() {
  return getApplicationConfig()?.features?.mockData === true;
}

/* =========================================================
 * 31. Fixture timestamp validation
 * ======================================================= */

function isValidFixtureTimestamp(value) {
  if (typeof value !== "string") {
    return false;
  }

  const date = new Date(value);

  return Number.isFinite(date.getTime()) && date.toISOString() === value;
}

/* =========================================================
 * 32. Fixture structural validation
 *
 * This is fixture integrity validation only.
 *
 * It does not replace project.schema.js or
 * projectValidation.js.
 * ======================================================= */

function createFixtureIssue(code, path, message) {
  return {
    code,

    path,

    message,
  };
}

export function validateMockProjectFixture(project) {
  const issues = [];

  function addIssue(code, path, message) {
    issues.push(createFixtureIssue(code, path, message));
  }

  if (!isPlainObject(project)) {
    return freezeFixture({
      valid: false,

      schemaVerified: false,

      issues: [
        createFixtureIssue(
          ERROR_CODES.INVALID_RECORD,

          "",

          "Expected a mock project object.",
        ),
      ],
    });
  }

  if (
    !isMockProjectIdentifier(project.id) ||
    project.projectId !== project.id
  ) {
    addIssue(
      ERROR_CODES.INVALID_IDENTIFIER,

      "id",

      "Invalid mock project identifier.",
    );
  }

  if (!hasMockSourceMetadata(project)) {
    addIssue(
      ERROR_CODES.SOURCE_CONFLICT,

      "dataSource",

      "Invalid mock source metadata.",
    );
  }

  for (const field of ["name", "category", "type", "status"]) {
    if (!isNonEmptyString(project[field])) {
      addIssue(
        ERROR_CODES.INVALID_RECORD,

        field,

        `Missing fixture field: ${field}.`,
      );
    }
  }

  if (
    !isValidFixtureTimestamp(project.createdAt) ||
    !isValidFixtureTimestamp(project.updatedAt) ||
    Date.parse(project.updatedAt) < Date.parse(project.createdAt)
  ) {
    addIssue(
      ERROR_CODES.INVALID_TIMESTAMP,

      "updatedAt",

      "Invalid project timestamp sequence.",
    );
  }

  if (
    !identityIndex.has(project.ownerId) ||
    !identityIndex.has(project.createdBy) ||
    !identityIndex.has(project.updatedBy) ||
    project.ownership?.ownerId !== project.ownerId ||
    project.ownership?.ownershipVerified !== false ||
    project.ownership?.accessVerified !== false
  ) {
    addIssue(
      ERROR_CODES.INVALID_REFERENCE,

      "ownership",

      "Invalid mock ownership metadata.",
    );
  }

  if (
    !materialIndex.has(project.materialId) ||
    project.materialReference?.id !== project.materialId ||
    project.materialReference?.dataSource !== PROJECT_MOCK_SOURCE
  ) {
    addIssue(
      ERROR_CODES.INVALID_REFERENCE,

      "materialId",

      "Invalid mock material reference.",
    );
  }

  if (!Array.isArray(project.gemstoneReferences)) {
    addIssue(
      ERROR_CODES.INVALID_REFERENCE,

      "gemstoneReferences",

      "Gemstone references must be an array.",
    );
  } else {
    let quantity = 0;

    for (const [index, gemstone] of project.gemstoneReferences.entries()) {
      if (
        !isPlainObject(gemstone) ||
        !gemstoneIndex.has(gemstone.id) ||
        gemstone.isMock !== true ||
        gemstone.dataSource !== PROJECT_MOCK_SOURCE ||
        !Number.isSafeInteger(gemstone.quantity) ||
        gemstone.quantity < 1
      ) {
        addIssue(
          ERROR_CODES.INVALID_REFERENCE,

          `gemstoneReferences.${index}`,

          "Invalid mock gemstone reference.",
        );

        continue;
      }

      quantity += gemstone.quantity;
    }

    if (quantity !== project.gemstoneQuantity) {
      addIssue(
        ERROR_CODES.INVALID_RECORD,

        "gemstoneQuantity",

        "Gemstone quantity does not match its references.",
      );
    }
  }

  if (!Array.isArray(project.revisions) || project.revisions.length === 0) {
    addIssue(
      ERROR_CODES.INVALID_REVISION,

      "revisions",

      "At least one fixture revision is required.",
    );
  } else {
    const identifiers = new Set();

    let previousRevision = null;

    for (const [index, revision] of project.revisions.entries()) {
      const path = `revisions.${index}`;

      if (
        !isPlainObject(revision) ||
        !isMockRevisionIdentifier(revision.id) ||
        revision.projectId !== project.id ||
        !hasMockSourceMetadata(revision)
      ) {
        addIssue(
          ERROR_CODES.INVALID_REVISION,

          path,

          "Invalid mock revision.",
        );

        continue;
      }

      if (identifiers.has(revision.id)) {
        addIssue(
          ERROR_CODES.DUPLICATE_IDENTIFIER,

          `${path}.id`,

          "Duplicate revision identifier.",
        );
      }

      identifiers.add(revision.id);

      if (
        revision.revisionNumber !== index + 1 ||
        revision.previousRevisionId !== (previousRevision?.id ?? null)
      ) {
        addIssue(
          ERROR_CODES.INVALID_REVISION,

          path,

          "Invalid revision sequence.",
        );
      }

      if (revision.immutable !== true || revision.editable !== false) {
        addIssue(
          ERROR_CODES.READ_ONLY,

          path,

          "Mock revisions must remain immutable.",
        );
      }

      if (
        !isValidFixtureTimestamp(revision.createdAt) ||
        !isValidFixtureTimestamp(revision.updatedAt) ||
        Date.parse(revision.createdAt) < Date.parse(project.createdAt) ||
        Date.parse(revision.updatedAt) > Date.parse(project.updatedAt) ||
        Date.parse(revision.updatedAt) < Date.parse(revision.createdAt) ||
        (previousRevision !== null &&
          Date.parse(revision.createdAt) <
            Date.parse(previousRevision.createdAt))
      ) {
        addIssue(
          ERROR_CODES.INVALID_TIMESTAMP,

          path,

          "Invalid revision timestamps.",
        );
      }

      if (!identityIndex.has(revision.createdBy)) {
        addIssue(
          ERROR_CODES.INVALID_REFERENCE,

          `${path}.createdBy`,

          "Unknown mock revision author.",
        );
      }

      if (revision.approved === true) {
        if (
          revision.status !== "approved" ||
          revision.lifecycleLocked !== true ||
          revision.approval?.simulated !== true ||
          revision.approval?.authorizationVerified !== false ||
          !identityIndex.has(revision.approval?.approvedBy) ||
          !isValidFixtureTimestamp(revision.approval?.approvedAt) ||
          Date.parse(revision.approval.approvedAt) <
            Date.parse(revision.createdAt) ||
          Date.parse(revision.approval.approvedAt) >
            Date.parse(project.updatedAt)
        ) {
          addIssue(
            ERROR_CODES.INVALID_REVISION,

            `${path}.approval`,

            "Invalid simulated revision approval.",
          );
        }
      }

      if (revision.status === "approved" && revision.approved !== true) {
        addIssue(
          ERROR_CODES.INVALID_REVISION,

          `${path}.approved`,

          "Approved fixture revision metadata is inconsistent.",
        );
      }

      if (
        revision.geometryVerified !== false ||
        revision.productionReady !== false
      ) {
        addIssue(
          ERROR_CODES.INVALID_REVISION,

          path,

          "Mock revisions cannot claim production readiness.",
        );
      }

      previousRevision = revision;
    }

    const latest = project.revisions[project.revisions.length - 1];

    if (
      project.currentRevisionId !== latest?.id ||
      project.revisionId !== latest?.id ||
      project.currentRevision?.id !== latest?.id ||
      project.revisionNumber !== latest?.revisionNumber ||
      project.revisionCount !== project.revisions.length
    ) {
      addIssue(
        ERROR_CODES.INVALID_REVISION,

        "currentRevisionId",

        "Current revision metadata is inconsistent.",
      );
    }
  }

  if (
    project.immutable !== true ||
    project.editable !== false ||
    project.readOnly !== true
  ) {
    addIssue(
      ERROR_CODES.READ_ONLY,

      "editable",

      "Mock projects must remain read-only.",
    );
  }

  if (
    project.status === "approved" &&
    (project.currentRevision?.approved !== true ||
      project.currentRevision?.immutable !== true)
  ) {
    addIssue(
      ERROR_CODES.INVALID_REVISION,

      "currentRevision",

      "Approved projects require an immutable approved revision.",
    );
  }

  if (
    project.status === "archived" &&
    (project.lifecycle?.archived !== true ||
      !isValidFixtureTimestamp(project.lifecycle?.archivedAt) ||
      !identityIndex.has(project.lifecycle?.archivedBy))
  ) {
    addIssue(
      ERROR_CODES.INVALID_RECORD,

      "lifecycle",

      "Invalid archived fixture metadata.",
    );
  }

  if (
    project.workspace?.available !== false ||
    project.workspace?.editable !== false ||
    project.workspace?.kernelReady !== false ||
    project.geometry?.geometryVerified !== false ||
    project.geometry?.exactGeometryAvailable !== false ||
    project.manufacturing?.manufacturingCertified !== false ||
    project.manufacturing?.productionReady !== false ||
    project.manufacturing?.productionExportAllowed !== false ||
    project.productionReady !== false
  ) {
    addIssue(
      ERROR_CODES.INVALID_RECORD,

      "geometry",

      "Mock fixtures cannot enable CAD or manufacturing capabilities.",
    );
  }

  if (
    project.recovery?.available !== false ||
    project.recovery?.autosave?.enabled !== false
  ) {
    addIssue(
      ERROR_CODES.INVALID_RECORD,

      "recovery",

      "Mock recovery and autosave must remain disabled.",
    );
  }

  if (
    project.permissionVerified !== false ||
    project.schemaVerified !== false ||
    project.repositoryVerified !== false ||
    !isPlainObject(project.capabilities) ||
    Object.values(project.capabilities).some((value) => value !== false)
  ) {
    addIssue(
      ERROR_CODES.INVALID_RECORD,

      "capabilities",

      "Fixture records cannot establish verified permissions or capabilities.",
    );
  }

  return freezeFixture({
    valid: issues.length === 0,

    schemaVerified: false,

    issues,
  });
}

/* =========================================================
 * 33. Complete dataset integrity validation
 * ======================================================= */

export function validateMockProjectDataset() {
  const issues = [];

  const identifiers = new Set();

  for (const project of MOCK_PROJECTS) {
    if (identifiers.has(project.id)) {
      issues.push(
        createFixtureIssue(
          ERROR_CODES.DUPLICATE_IDENTIFIER,

          project.id,

          "Duplicate mock project identifier.",
        ),
      );
    }

    identifiers.add(project.id);

    const result = validateMockProjectFixture(project);

    for (const issue of result.issues) {
      issues.push({
        ...issue,

        projectId: project.id,
      });
    }
  }

  return freezeFixture({
    valid: issues.length === 0,

    datasetId: PROJECT_MOCK_DATASET_ID,

    totalProjects: MOCK_PROJECTS.length,

    totalRevisions: revisionIndex.size,

    totalCategories: MOCK_CATEGORIES.length,

    totalMaterials: MOCK_MATERIALS.length,

    totalGemstones: MOCK_GEMSTONES.length,

    totalIdentities: MOCK_IDENTITIES.length,

    structuralValidationOnly: true,

    schemaVerified: false,

    issues,
  });
}

/* =========================================================
 * 34. Fixture integrity assertion
 * ======================================================= */

function assertMockDatasetIntegrity() {
  const result = validateMockProjectDataset();

  if (!result.valid) {
    throw new ProjectMockDataError(ERROR_CODES.VALIDATION_FAILED);
  }

  return result;
}

/* =========================================================
 * 35. Mock source isolation
 *
 * Source markers identify fixture records.
 * They are not cryptographic proof of provenance.
 * ======================================================= */

export function isMockProjectRecord(record) {
  return (
    isPlainObject(record) &&
    isMockProjectIdentifier(record.id) &&
    hasMockSourceMetadata(record)
  );
}

export function assertMockProjectRecord(record) {
  if (!isMockProjectRecord(record)) {
    throw new ProjectMockDataError(ERROR_CODES.SOURCE_CONFLICT);
  }

  return record;
}

export function isMockProjectCollection(records) {
  return Array.isArray(records) && records.every(isMockProjectRecord);
}

export function assertMockProjectCollection(records) {
  if (!isMockProjectCollection(records)) {
    throw new ProjectMockDataError(ERROR_CODES.SOURCE_CONFLICT);
  }

  return records;
}

/* =========================================================
 * 36. Fixture clone helpers
 *
 * Returned clones remain deeply frozen.
 * No editable project payload is produced.
 * ======================================================= */

export function cloneMockProject(record) {
  assertMockProjectRecord(record);

  const validation = validateMockProjectFixture(record);

  if (!validation.valid) {
    throw new ProjectMockDataError(ERROR_CODES.INVALID_RECORD);
  }

  return immutableClone(record);
}

export function cloneMockProjects(records) {
  assertMockProjectCollection(records);

  return Object.freeze(records.map(cloneMockProject));
}

/* =========================================================
 * 37. Source module integration
 *
 * Namespace imports avoid guessing unavailable
 * named export signatures.
 * ======================================================= */

export function getProjectMockSourceModules() {
  return Object.freeze({
    appConfig: getApplicationConfig(),

    units: measurementUnits,

    constants: projectConstants,

    configuration: projectConfiguration,

    validation: projectValidation,

    utilities: projectUtils,

    permissions: projectPermissions,
  });
}

/* =========================================================
 * 38. Explicit integration adapters
 *
 * New adapter contracts for this module only.
 *
 * Adapters must delegate to verified centralized
 * configuration, validation and permission functions.
 * ======================================================= */

export const PROJECT_MOCK_ADAPTER_KEYS = Object.freeze([
  "verifyConfiguration",

  "verifyRepository",

  "verifyIdentity",

  "verifySchema",

  "validateProject",

  "validateQuery",

  "evaluateReadPermission",

  "queryProjects",

  "calculateStatistics",
]);

export function createProjectMockAdapters(adapters = {}) {
  if (!isPlainObject(adapters)) {
    throw new ProjectMockDataError(ERROR_CODES.INVALID_INPUT);
  }

  const result = Object.create(null);

  for (const [name, handler] of Object.entries(adapters)) {
    if (
      !PROJECT_MOCK_ADAPTER_KEYS.includes(name) ||
      typeof handler !== "function"
    ) {
      throw new ProjectMockDataError(
        ERROR_CODES.CONTRACT_UNAVAILABLE,

        `Invalid mock data adapter: ${name}.`,
      );
    }

    result[name] = handler;
  }

  return Object.freeze(result);
}

export const EMPTY_PROJECT_MOCK_ADAPTERS = createProjectMockAdapters();

/* =========================================================
 * 39. Adapter execution
 *
 * Repository fixture adapters are synchronous.
 * Async and malformed results fail closed.
 * ======================================================= */

function executeAdapter(adapters, name, context) {
  const handler = adapters?.[name];

  if (typeof handler !== "function") {
    throw new ProjectMockDataError(
      ERROR_CODES.CONTRACT_UNAVAILABLE,

      `Required adapter unavailable: ${name}.`,
    );
  }

  try {
    const result = handler(context);

    if (isPromiseLike(result)) {
      Promise.resolve(result).catch(() => {});

      throw new ProjectMockDataError(
        ERROR_CODES.CONTRACT_UNAVAILABLE,

        `Async adapter unsupported: ${name}.`,
      );
    }

    return result;
  } catch (error) {
    if (error instanceof ProjectMockDataError) {
      throw error;
    }

    throw new ProjectMockDataError(
      ERROR_CODES.INTEGRATION_FAILED,

      `Mock integration failed: ${name}.`,
    );
  }
}

/* =========================================================
 * 40. Verified adapter result
 *
 * Truthy values alone cannot enable fixture access.
 * ======================================================= */

function isVerifiedAllowedDecision(result) {
  return (
    isPlainObject(result) && result.verified === true && result.allowed === true
  );
}

function requireVerifiedAdapter(adapters, name, context, errorCode) {
  const result = executeAdapter(adapters, name, context);

  if (!isVerifiedAllowedDecision(result)) {
    throw new ProjectMockDataError(errorCode);
  }

  return result;
}

/* =========================================================
 * 41. Mock access context
 *
 * identity must come from a trusted application
 * integration, not MOCK_IDENTITIES.
 * ======================================================= */

function createAccessContext({
  identity = null,

  repositorySource = PROJECT_MOCK_SOURCE,
} = {}) {
  return {
    identity,

    repositorySource,

    datasetId: PROJECT_MOCK_DATASET_ID,

    readOnly: true,

    sources: getProjectMockSourceModules(),
  };
}

/* =========================================================
 * 42. Verify mock repository access
 *
 * No adapter is configured automatically.
 * Default access therefore remains denied.
 * ======================================================= */

function assertMockRepositoryAccess(options, adapters) {
  if (!isProjectMockDataEnabled()) {
    throw new ProjectMockDataError(ERROR_CODES.MOCK_DISABLED);
  }

  const context = createAccessContext(options);

  if (context.repositorySource !== PROJECT_MOCK_SOURCE) {
    throw new ProjectMockDataError(ERROR_CODES.SOURCE_CONFLICT);
  }

  if (context.identity === null || context.identity === undefined) {
    throw new ProjectMockDataError(ERROR_CODES.ACCESS_DENIED);
  }

  requireVerifiedAdapter(
    adapters,

    "verifyConfiguration",

    context,

    ERROR_CODES.CONTRACT_UNAVAILABLE,
  );

  const repository = requireVerifiedAdapter(
    adapters,

    "verifyRepository",

    context,

    ERROR_CODES.ACCESS_DENIED,
  );

  if (
    repository.source !== PROJECT_MOCK_SOURCE ||
    repository.readOnly !== true ||
    repository.writable !== false
  ) {
    throw new ProjectMockDataError(ERROR_CODES.SOURCE_CONFLICT);
  }

  requireVerifiedAdapter(
    adapters,

    "verifyIdentity",

    context,

    ERROR_CODES.ACCESS_DENIED,
  );

  requireVerifiedAdapter(
    adapters,

    "verifySchema",

    context,

    ERROR_CODES.SCHEMA_UNAVAILABLE,
  );

  assertMockDatasetIntegrity();

  return context;
}

/* =========================================================
 * 43. Per-project read permission
 *
 * Delegates to projectPermissions.js through an
 * explicitly verified integration adapter.
 *
 * A permission result must be frontend-only.
 * ======================================================= */

function canReadFixture(project, context, adapters) {
  const result = executeAdapter(
    adapters,

    "evaluateReadPermission",

    {
      ...context,

      project: immutableClone(project),
    },
  );

  return (
    isVerifiedAllowedDecision(result) &&
    result.frontendOnly === true &&
    result.backendAuthorized === false
  );
}

/* =========================================================
 * 44. Centralized schema validation integration
 *
 * No project schema is recreated in this module.
 * ======================================================= */

function assertVerifiedProjectSchema(project, context, adapters) {
  const result = executeAdapter(
    adapters,

    "validateProject",

    {
      ...context,

      project: immutableClone(project),
    },
  );

  if (
    !isPlainObject(result) ||
    result.verified !== true ||
    result.valid !== true
  ) {
    throw new ProjectMockDataError(ERROR_CODES.VALIDATION_FAILED);
  }

  /*
   * The original immutable fixture remains the
   * source record. Schema output is not allowed
   * to silently replace or mutate its metadata.
   */

  return true;
}

/* =========================================================
 * 45. Authorized fixture collection
 *
 * Permission filtering occurs before query,
 * statistics or dashboard transformations.
 * ======================================================= */

function getAuthorizedFixtures(context, adapters) {
  const records = [];

  for (const project of MOCK_PROJECTS) {
    if (!canReadFixture(project, context, adapters)) {
      continue;
    }

    assertVerifiedProjectSchema(project, context, adapters);

    records.push(project);
  }

  return records;
}

/* =========================================================
 * 46. Dashboard projection
 *
 * Preserves the previously used dashboard fields.
 * Does not return workspace or revision internals.
 * ======================================================= */

function createDashboardProjectSummary(project) {
  return freezeFixture({
    id: project.id,

    name: project.name,

    description: project.description,

    category: project.category,

    type: project.type,

    status: project.status,

    material: project.material,

    gemstone: project.gemstone,

    revision: project.revision,

    createdAt: project.createdAt,

    updatedAt: project.updatedAt,

    isMock: true,

    dataSource: PROJECT_MOCK_SOURCE,

    namespace: PROJECT_MOCK_NAMESPACE,

    datasetId: PROJECT_MOCK_DATASET_ID,

    readOnly: true,

    editable: false,

    thumbnailUrl: null,

    productionReady: false,
  });
}

/* =========================================================
 * 47. Explicit development preview
 *
 * These records are public synthetic UI fixtures.
 * This function is not repository access and must
 * not be used as a fallback for denied permissions.
 *
 * Only dashboard summary fields are exposed.
 * ======================================================= */

export function getProjectMockDesignPreview() {
  if (!isProjectMockDataEnabled()) {
    return freezeFixture({
      available: false,

      source: PROJECT_MOCK_SOURCE,

      previewOnly: true,

      repositoryAuthorized: false,

      records: [],
    });
  }

  assertMockDatasetIntegrity();

  return freezeFixture({
    available: true,

    source: PROJECT_MOCK_SOURCE,

    datasetId: PROJECT_MOCK_DATASET_ID,

    previewOnly: true,

    syntheticData: true,

    readOnly: true,

    repositoryAuthorized: false,

    permissionVerified: false,

    schemaVerified: false,

    actionsEnabled: false,

    records: MOCK_PROJECTS.map(createDashboardProjectSummary),
  });
}

/* =========================================================
 * 48. Fixture preview metadata
 *
 * Metadata only. Does not expose identity records
 * or grant access to the mock repository.
 * ======================================================= */

export function getProjectMockDatasetMetadata() {
  return freezeFixture({
    version: PROJECT_MOCK_DATA_VERSION,

    fixtureSchemaVersion: PROJECT_MOCK_DATA_SCHEMA_VERSION,

    datasetId: PROJECT_MOCK_DATASET_ID,

    namespace: PROJECT_MOCK_NAMESPACE,

    source: PROJECT_MOCK_SOURCE,

    referenceDate: PROJECT_MOCK_REFERENCE_DATE,

    enabled: isProjectMockDataEnabled(),

    synthetic: true,

    readOnly: true,

    persistent: false,

    totalProjects: MOCK_PROJECTS.length,

    totalCategories: MOCK_CATEGORIES.length,

    totalRevisions: revisionIndex.size,

    totalMaterials: MOCK_MATERIALS.length,

    totalGemstones: MOCK_GEMSTONES.length,

    totalIdentities: MOCK_IDENTITIES.length,

    categories: [...MOCK_CATEGORIES],

    schemaVerified: false,

    productionReady: false,
  });
}

/* =========================================================
 * 49. Query adapter result validation
 *
 * Search, filtering, sorting and pagination are
 * delegated to projectUtils.js and projectValidation.js.
 *
 * Adapter output cannot introduce new records or
 * replace immutable fixture fields.
 * ======================================================= */

function validateQueryAdapterResult(result, authorizedRecords) {
  if (
    !isPlainObject(result) ||
    result.verified !== true ||
    !Array.isArray(result.projectIds) ||
    !Number.isSafeInteger(result.total) ||
    result.total < 0 ||
    result.total > authorizedRecords.length ||
    !Number.isSafeInteger(result.page) ||
    result.page < 0 ||
    !Number.isSafeInteger(result.pageSize) ||
    result.pageSize < 1 ||
    result.projectIds.length > result.pageSize ||
    result.projectIds.length > result.total
  ) {
    throw new ProjectMockDataError(
      ERROR_CODES.INVALID_RECORD,

      "Invalid centralized project query result.",
    );
  }

  const allowedIndex = createFixtureIndex(authorizedRecords);

  const seen = new Set();

  const records = [];

  for (const identifier of result.projectIds) {
    if (
      !isMockProjectIdentifier(identifier) ||
      !allowedIndex.has(identifier) ||
      seen.has(identifier)
    ) {
      throw new ProjectMockDataError(ERROR_CODES.SOURCE_CONFLICT);
    }

    seen.add(identifier);

    records.push(allowedIndex.get(identifier));
  }

  return {
    records,

    total: result.total,

    page: result.page,

    pageSize: result.pageSize,
  };
}

/* =========================================================
 * 50. Mock query execution
 *
 * New adapter query contract:
 *
 * validateQuery:
 * {
 *   verified: true,
 *   valid: true,
 *   query: normalizedQuery
 * }
 *
 * queryProjects:
 * {
 *   verified: true,
 *   projectIds: [],
 *   total: number,
 *   page: number,
 *   pageSize: number
 * }
 *
 * Pagination semantics must be adapted to the
 * centralized project configuration.
 * ======================================================= */

function executeMockProjectQuery(records, query, context, adapters) {
  if (!isPlainObject(query)) {
    throw new ProjectMockDataError(ERROR_CODES.INVALID_INPUT);
  }

  const validation = executeAdapter(
    adapters,

    "validateQuery",

    {
      ...context,

      query: immutableClone(query),
    },
  );

  if (
    !isPlainObject(validation) ||
    validation.verified !== true ||
    validation.valid !== true ||
    !isPlainObject(validation.query)
  ) {
    throw new ProjectMockDataError(ERROR_CODES.VALIDATION_FAILED);
  }

  const result = executeAdapter(
    adapters,

    "queryProjects",

    {
      ...context,

      records: immutableClone(records),

      query: immutableClone(validation.query),
    },
  );

  return validateQueryAdapterResult(result, records);
}

/* =========================================================
 * 51. Read-only mutation rejection
 * ======================================================= */

export function rejectMockProjectMutation() {
  throw new ProjectMockDataError(ERROR_CODES.READ_ONLY);
}

/* =========================================================
 * 52. Prevent fixture transfer
 *
 * Real repository creation must use an independently
 * validated real project payload.
 *
 * This module never converts mock records into
 * production records.
 * ======================================================= */

export function rejectMockProjectTransfer() {
  throw new ProjectMockDataError(
    ERROR_CODES.SOURCE_CONFLICT,

    "Mock fixture transfer to a real repository is prohibited.",
  );
}

/* =========================================================
 * 53. Adapter diagnostics
 * ======================================================= */

export function inspectProjectMockAdapters(
  adapters = EMPTY_PROJECT_MOCK_ADAPTERS,
) {
  const entries = PROJECT_MOCK_ADAPTER_KEYS.map((name) => ({
    name,

    configured: typeof adapters?.[name] === "function",
  }));

  return freezeFixture({
    total: entries.length,

    configured: entries.filter((entry) => entry.configured).length,

    missing: entries
      .filter((entry) => !entry.configured)
      .map((entry) => entry.name),

    entries,

    behaviorVerified: false,
  });
}

/* =========================================================
 * 54. Centralized contract diagnostics
 *
 * Export names are inspected without invoking
 * unverified function signatures.
 * ======================================================= */

export function inspectProjectMockContracts() {
  const sources = getProjectMockSourceModules();

  const exportNames = {};

  for (const [name, source] of Object.entries(sources)) {
    exportNames[name] =
      source && typeof source === "object" ? Object.keys(source) : [];
  }

  const centralizedSource = projectConstants.PROJECT_DATA_SOURCES?.MOCK;

  const centralizedPrefix = projectConstants.PROJECT_MOCK_CONFIG?.idPrefix;

  return freezeFixture({
    exports: exportNames,

    mockFeatureEnabled: isProjectMockDataEnabled(),

    centralizedMockSourceAvailable: typeof centralizedSource === "string",

    centralizedMockSourceMatches: centralizedSource === PROJECT_MOCK_SOURCE,

    centralizedMockPrefixAvailable: typeof centralizedPrefix === "string",

    centralizedMockPrefixMatches:
      centralizedPrefix === PROJECT_MOCK_PREFIXES.project,

    centralizedCategoryContractAvailable:
      typeof projectConstants.isProjectCategory === "function",

    centralizedTypeContractAvailable:
      typeof projectConstants.isProjectTypeAllowed === "function",

    centralizedStatusContractAvailable:
      typeof projectConstants.isProjectStatus === "function",

    centralizedPermissionEvaluatorAvailable:
      typeof projectPermissions.evaluateProjectActionPermission === "function",

    centralizedRepositoryResolverAvailable:
      typeof projectConfiguration.resolveProjectRepository === "function",

    exactSignaturesVerified: false,

    canonicalUnitsVerified: false,

    schemaVerified: false,

    dashboardIntegrationVerified: false,
  });
}

/* =========================================================
 * 55. Integration blockers
 * ======================================================= */

export const PROJECT_MOCK_INTEGRATION_BLOCKERS = freezeFixture([
  {
    id: "project-schema",

    severity: "blocking",

    path: "web/src/schemas/project.schema.js",

    message:
      "Step 3.1.3 remains deferred. Fixture fields and schema compatibility require verification.",
  },

  {
    id: "project-category-type",

    severity: "blocking",

    path: "web/src/features/projects/constants/projectConstants.js",

    message:
      "Fixture category, jewellery type and lifecycle values must be checked against centralized constants.",
  },

  {
    id: "project-configuration",

    severity: "blocking",

    path: "web/src/features/projects/config/projectConfig.js",

    message:
      "Mock repository configuration, source markers and read-only policies require verified integration.",
  },

  {
    id: "project-validation",

    severity: "blocking",

    path: "web/src/features/projects/utils/projectValidation.js",

    message:
      "Centralized project and query validation adapters are not configured.",
  },

  {
    id: "project-utilities",

    severity: "blocking",

    path: "web/src/features/projects/utils/projectUtils.js",

    message:
      "Search, filtering, sorting, pagination and statistics signatures require verified adapters.",
  },

  {
    id: "project-permissions",

    severity: "blocking",

    path: "web/src/features/projects/utils/projectPermissions.js",

    message:
      "Trusted identity, role mapping and project read permission adapters remain unavailable.",
  },

  {
    id: "measurement-units",

    severity: "verification",

    path: "web/src/constants/units.js",

    message:
      "Fixture units must be reconciled with centralized measurement unit contracts.",
  },

  {
    id: "dashboard-consolidation",

    severity: "verification",

    path: "web/src/pages/dashboard/Dashboard.jsx",

    message:
      "Existing dashboard mock records remain unchanged. Dashboard migration to the centralized fixture source is pending.",
  },

  {
    id: "activity-data",

    severity: "pending",

    path: "web/src/features/projects/data/projectActivityMockData.js",

    message:
      "Centralized mock activity fixtures will be implemented in Step 3.2.2.",
  },

  {
    id: "repository-implementation",

    severity: "pending",

    path: "web/src/features/projects/repositories/mockProjectRepository.js",

    message:
      "Read-only mock repository integration will be implemented in Step 3.2.4.",
  },

  {
    id: "geometry-validation",

    severity: "blocking",

    path: null,

    message:
      "No verified CAD geometry, exact B-rep or manufacturing validation is included.",
  },

  {
    id: "runtime-verification",

    severity: "verification",

    path: null,

    message:
      "Local syntax, lint, build and runtime verification remain pending.",
  },
]);

/* =========================================================
 * 56. Mock data diagnostics
 * ======================================================= */

export function getProjectMockDataDiagnostics({
  adapters = EMPTY_PROJECT_MOCK_ADAPTERS,
} = {}) {
  const integrity = validateMockProjectDataset();

  const contracts = inspectProjectMockContracts();

  const adapterDiagnostics = inspectProjectMockAdapters(adapters);

  return freezeFixture({
    version: PROJECT_MOCK_DATA_VERSION,

    dataset: getProjectMockDatasetMetadata(),

    policy: PROJECT_MOCK_DATA_POLICY,

    integrity,

    contracts,

    adapters: adapterDiagnostics,

    capabilities: {
      immutableFixtures: true,

      isolatedMockIdentifiers: true,

      jewelleryCategoryFixtures: true,

      materialReferences: true,

      gemstoneReferences: true,

      ownershipMetadata: true,

      revisionHistory: true,

      approvedRevisionProtection: true,

      lifecycleMetadata: true,

      workspaceMetadata: true,

      geometryMetadata: true,

      manufacturingMetadata: true,

      recoveryMetadata: true,

      dashboardProjection: true,

      readOnlyDataAccess: true,

      permissionAdapterSupport: true,

      schemaAdapterSupport: true,

      queryAdapterSupport: true,

      statisticsAdapterSupport: true,
    },

    verification: {
      fixtureIntegrityPassed: integrity.valid,

      schemaVerified: false,

      permissionIntegrationVerified: false,

      repositoryIntegrationVerified: false,

      queryIntegrationVerified: false,

      statisticsIntegrationVerified: false,

      centralizedUnitsVerified: false,

      dashboardIntegrationVerified: false,

      geometryVerified: false,

      manufacturingCertified: false,

      lintVerified: false,

      buildVerified: false,

      runtimeVerified: false,
    },

    blockers: PROJECT_MOCK_INTEGRATION_BLOCKERS,

    blockingIssueCount: PROJECT_MOCK_INTEGRATION_BLOCKERS.filter(
      (blocker) => blocker.severity === "blocking",
    ).length,

    readOnly: true,

    repositoryReady: false,

    productionReady: false,

    backendImplemented: false,

    additionalDependencies: false,

    automatedTestsDeferred: true,
  });
}

/* =========================================================
 * 57. Configurable mock data service
 *
 * This is a fixture access layer, not the upcoming
 * projectRepository.js or mockProjectRepository.js.
 *
 * No mutable repository state is introduced.
 * ======================================================= */

export function createProjectMockDataService({ adapters = {} } = {}) {
  const configuredAdapters = createProjectMockAdapters(adapters);

  function getContext(options = {}) {
    return assertMockRepositoryAccess(
      options,

      configuredAdapters,
    );
  }

  function getAuthorizedRecords(options = {}) {
    const context = getContext(options);

    return {
      context,

      records: getAuthorizedFixtures(
        context,

        configuredAdapters,
      ),
    };
  }

  function getProjects(options = {}) {
    const { records } = getAuthorizedRecords(options);

    return cloneMockProjects(records);
  }

  function getProjectById(projectId, options = {}) {
    const context = getContext(options);

    if (!isMockProjectIdentifier(projectId)) {
      throw new ProjectMockDataError(ERROR_CODES.INVALID_IDENTIFIER);
    }

    const project = projectIndex.get(projectId);

    /*
     * Missing and inaccessible records return
     * the same not-found result.
     */

    if (!project || !canReadFixture(project, context, configuredAdapters)) {
      throw new ProjectMockDataError(ERROR_CODES.MOCK_NOT_FOUND);
    }

    assertVerifiedProjectSchema(
      project,

      context,

      configuredAdapters,
    );

    return cloneMockProject(project);
  }

  function hasProject(projectId, options = {}) {
    try {
      getProjectById(projectId, options);

      return true;
    } catch {
      return false;
    }
  }

  function getProjectsByCategory(category, options = {}) {
    const context = getContext(options);

    if (!isNonEmptyString(category) || !categoryIndex.has(category)) {
      return Object.freeze([]);
    }

    const records = categoryIndex.get(category);

    const authorized = [];

    for (const project of records) {
      if (!canReadFixture(project, context, configuredAdapters)) {
        continue;
      }

      assertVerifiedProjectSchema(project, context, configuredAdapters);

      authorized.push(project);
    }

    return cloneMockProjects(authorized);
  }

  function getProjectRevisions(projectId, options = {}) {
    const project = getProjectById(projectId, options);

    return immutableClone(project.revisions);
  }

  function getProjectRevision(projectId, revisionId, options = {}) {
    const project = getProjectById(projectId, options);

    if (!isMockRevisionIdentifier(revisionId)) {
      throw new ProjectMockDataError(ERROR_CODES.INVALID_IDENTIFIER);
    }

    const revision = revisionIndex.get(revisionId);

    if (!revision || revision.projectId !== project.id) {
      throw new ProjectMockDataError(ERROR_CODES.MOCK_NOT_FOUND);
    }

    return immutableClone(revision);
  }

  function getCurrentRevision(projectId, options = {}) {
    const project = getProjectById(projectId, options);

    return immutableClone(project.currentRevision);
  }

  function getProjectMaterials(projectId, options = {}) {
    const project = getProjectById(projectId, options);

    const material = materialIndex.get(project.materialId);

    return immutableClone(material ? [material] : []);
  }

  function getProjectGemstones(projectId, options = {}) {
    const project = getProjectById(projectId, options);

    return immutableClone(project.gemstoneReferences);
  }

  function getProjectOwner(projectId, options = {}) {
    const project = getProjectById(projectId, options);

    const owner = identityIndex.get(project.ownerId);

    if (!owner) {
      throw new ProjectMockDataError(ERROR_CODES.INVALID_REFERENCE);
    }

    /*
     * Return descriptive ownership information
     * without creating an authentication identity.
     */

    return freezeFixture({
      id: owner.id,

      displayName: owner.displayName,

      displayRole: owner.displayRole,

      isMock: true,

      dataSource: PROJECT_MOCK_SOURCE,

      authenticated: false,

      identityVerified: false,

      permissions: [],
    });
  }

  function getDashboardProjects(options = {}) {
    const { records } = getAuthorizedRecords(options);

    return Object.freeze(records.map(createDashboardProjectSummary));
  }

  function queryProjects(query = {}, options = {}) {
    const { context, records } = getAuthorizedRecords(options);

    const result = executeMockProjectQuery(
      records,

      query,

      context,

      configuredAdapters,
    );

    return freezeFixture({
      records: cloneMockProjects(result.records),

      total: result.total,

      page: result.page,

      pageSize: result.pageSize,

      source: PROJECT_MOCK_SOURCE,

      datasetId: PROJECT_MOCK_DATASET_ID,

      readOnly: true,

      backendAuthorized: false,
    });
  }

  function getStatistics(options = {}) {
    const { context, records } = getAuthorizedRecords(options);

    const result = executeAdapter(
      configuredAdapters,

      "calculateStatistics",

      {
        ...context,

        records: immutableClone(records),
      },
    );

    if (
      !isPlainObject(result) ||
      result.verified !== true ||
      !isPlainObject(result.statistics)
    ) {
      throw new ProjectMockDataError(ERROR_CODES.VALIDATION_FAILED);
    }

    return freezeFixture({
      statistics: cloneFixture(result.statistics),

      source: PROJECT_MOCK_SOURCE,

      datasetId: PROJECT_MOCK_DATASET_ID,

      authorizedRecordCount: records.length,

      readOnly: true,

      backendAuthorized: false,
    });
  }

  function getAvailableCategories(options = {}) {
    const { records } = getAuthorizedRecords(options);

    return Object.freeze([
      ...new Set(records.map((project) => project.category)),
    ]);
  }

  function getProjectCount(options = {}) {
    return getAuthorizedRecords(options).records.length;
  }

  return Object.freeze({
    version: PROJECT_MOCK_DATA_VERSION,

    source: PROJECT_MOCK_SOURCE,

    datasetId: PROJECT_MOCK_DATASET_ID,

    policy: PROJECT_MOCK_DATA_POLICY,

    adapters: configuredAdapters,

    isEnabled: isProjectMockDataEnabled,

    getMetadata: getProjectMockDatasetMetadata,

    getDesignPreview: getProjectMockDesignPreview,

    validateFixture: validateMockProjectFixture,

    validateDataset: validateMockProjectDataset,

    getProjects,

    getProjectById,

    hasProject,

    getProjectsByCategory,

    getProjectRevisions,

    getProjectRevision,

    getCurrentRevision,

    getProjectMaterials,

    getProjectGemstones,

    getProjectOwner,

    getDashboardProjects,

    queryProjects,

    getStatistics,

    getAvailableCategories,

    getProjectCount,

    createProject: rejectMockProjectMutation,

    updateProject: rejectMockProjectMutation,

    deleteProject: rejectMockProjectMutation,

    duplicateProject: rejectMockProjectMutation,

    archiveProject: rejectMockProjectMutation,

    restoreProject: rejectMockProjectMutation,

    createRevision: rejectMockProjectMutation,

    updateRevision: rejectMockProjectMutation,

    deleteRevision: rejectMockProjectMutation,

    restoreRevision: rejectMockProjectMutation,

    saveWorkspace: rejectMockProjectMutation,

    saveRecovery: rejectMockProjectMutation,

    importProject: rejectMockProjectMutation,

    exportProject: rejectMockProjectMutation,

    transferToRealRepository: rejectMockProjectTransfer,

    getDiagnostics: () =>
      getProjectMockDataDiagnostics({
        adapters: configuredAdapters,
      }),
  });
}

/* =========================================================
 * 58. Default mock data service
 *
 * No verified adapters are configured automatically.
 * Repository access remains denied.
 * ======================================================= */

export const projectMockDataService = createProjectMockDataService();

/* =========================================================
 * 59. Public read helpers
 * ======================================================= */

export function getMockProjects(options = {}) {
  return projectMockDataService.getProjects(options);
}

export function getMockProjectById(projectId, options = {}) {
  return projectMockDataService.getProjectById(projectId, options);
}

export function getMockProjectsByCategory(category, options = {}) {
  return projectMockDataService.getProjectsByCategory(category, options);
}

export function getMockProjectRevisions(projectId, options = {}) {
  return projectMockDataService.getProjectRevisions(projectId, options);
}

export function getMockProjectRevision(projectId, revisionId, options = {}) {
  return projectMockDataService.getProjectRevision(
    projectId,
    revisionId,
    options,
  );
}

export function getMockDashboardProjects(options = {}) {
  return projectMockDataService.getDashboardProjects(options);
}

export function queryMockProjects(query = {}, options = {}) {
  return projectMockDataService.queryProjects(query, options);
}

export function getMockProjectStatistics(options = {}) {
  return projectMockDataService.getStatistics(options);
}

/* =========================================================
 * 60. Default export
 * ======================================================= */

export default projectMockDataService;

/* =========================================================
 * 61. Implementation limitations and decisions
 *
 * 01. Seven synthetic project fixtures are included.
 *
 * 02. Existing Dashboard.jsx project identifiers
 *     demo-project-001 through demo-project-007
 *     are preserved.
 *
 * 03. Six jewellery categories are represented.
 *
 * 04. Jewellery type identifiers, detailed fixture
 *     fields, dates and references are provisional
 *     fixture decisions, not verified schema values.
 *
 * 05. Material colors are illustrative material
 *     appearance metadata, not application theme colors.
 *
 * 06. No application theme is recreated.
 *
 * 07. All project records, references and revisions
 *     are deeply frozen.
 *
 * 08. Approved fixture revisions remain immutable.
 *
 * 09. Simulated approval is not real authorization
 *     or manufacturing approval.
 *
 * 10. Mock identities have no authentication,
 *     verified roles or granted permissions.
 *
 * 11. No production database identifiers are used.
 *
 * 12. Mock fixture source markers are not proof of
 *     provenance or security credentials.
 *
 * 13. Default repository access remains denied.
 *
 * 14. A separate public synthetic design preview
 *     supports UI-first development. It exposes only
 *     summary records and cannot authorize actions.
 *
 * 15. Design preview must never be used as an
 *     automatic fallback after permission denial.
 *
 * 16. The actual project repository is not implemented.
 *
 * 17. No mock-to-real conversion is supported.
 *
 * 18. Search, filtering, sorting, pagination and
 *     statistics require centralized utility adapters.
 *
 * 19. No duplicate application lifecycle transition
 *     table or role mapping is introduced.
 *
 * 20. Fixture structural validation does not replace
 *     the existing Zod project schema.
 *
 * 21. Step 3.1.3 remains deferred.
 *
 * 22. Existing source contracts were not fully
 *     recovered. Namespace imports and explicit
 *     adapters are used to avoid guessing signatures.
 *
 * 23. Adapter presence does not prove correctness.
 *
 * 24. Query result identifiers are restricted to
 *     authorized fixture records.
 *
 * 25. Actual query semantics depend on verified
 *     centralized query adapters.
 *
 * 26. No exact CAD geometry is included.
 *
 * 27. No geometry-derived dimensions, weight,
 *     volume or manufacturing results are claimed.
 *
 * 28. No recovery or autosave persistence is enabled.
 *
 * 29. Existing Dashboard.jsx fixtures remain unchanged
 *     until the dedicated dashboard integration step.
 *
 * 30. No previous source files are modified.
 *
 * 31. No additional npm dependencies.
 *
 * 32. No backend implementation.
 *
 * 33. No test or spec files.
 *
 * 34. Verification commands have not been executed
 *     against the user's local application.
 * ======================================================= */

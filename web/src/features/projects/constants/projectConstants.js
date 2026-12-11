/**
 * JewelCAD Studio
 * Phase 3 — Step 3.1.1
 *
 * File:
 * web/src/features/projects/constants/projectConstants.js
 *
 * Centralized Project Management Constants
 *
 * Responsibilities:
 * - Project categories and types
 * - Project lifecycle configuration
 * - Project status transitions
 * - Project creation defaults
 * - Material and gemstone references
 * - Revision and versioning configuration
 * - Validation constraints
 * - Search, filtering, sorting and pagination
 * - Project permissions and actions
 * - CAD workspace references
 * - Mock repository configuration
 *
 * Architecture:
 *
 * Existing application constants remain authoritative.
 * Project-specific constants extend the application
 * configuration without modifying existing modules.
 *
 * Exact Phase 1 schema, role and route exports could
 * not be independently retrieved.
 *
 * Namespace imports avoid guessing named exports.
 * Explicit contract adapters are provided for subsequent
 * project configuration and validation modules.
 *
 * Proposed project lifecycle values, validation limits
 * and permission mappings require reconciliation with
 * the existing centralized project schema.
 *
 * No backend implementation.
 * No additional dependencies.
 * No test or spec files.
 */

import appConfig from "../../../config/appConfig.js";

import * as applicationRoutes from "../../../constants/routes.js";

import * as applicationRoles from "../../../constants/roles.js";

import * as applicationUnits from "../../../constants/units.js";

import * as applicationCadConstants from "../../../constants/cadConstants.js";

/* =========================================================
 * 1. Constants version
 * ======================================================= */

export const PROJECT_CONSTANTS_VERSION = "1.0.0";

export const PROJECT_MODULE_NAME = "Project Management";

export const PROJECT_MODULE_ID = "projects";

/* =========================================================
 * 2. Immutable configuration utility
 *
 * Intended for plain configuration objects and arrays.
 * Do not use for mutable application state, class
 * instances, Map, Set or external module objects.
 * ======================================================= */

export function freezeProjectConstants(value, visited = new WeakSet()) {
  if (value === null || typeof value !== "object") {
    return value;
  }

  if (visited.has(value)) {
    return value;
  }

  const prototype = Object.getPrototypeOf(value);

  const isPlainObject = prototype === Object.prototype || prototype === null;

  if (!Array.isArray(value) && !isPlainObject) {
    return value;
  }

  visited.add(value);

  Object.values(value).forEach((child) => {
    freezeProjectConstants(child, visited);
  });

  return Object.freeze(value);
}

/* =========================================================
 * 3. Project categories
 *
 * Compatible with the category identifiers introduced
 * in the Phase 2 Dashboard UI.
 * ======================================================= */

export const PROJECT_CATEGORIES = freezeProjectConstants({
  RING: "ring",

  EARRING: "earring",

  PENDANT: "pendant",

  NECKLACE: "necklace",

  BRACELET: "bracelet",

  BANGLE: "bangle",

  CUSTOM: "custom",
});

export const PROJECT_CATEGORY_VALUES = freezeProjectConstants(
  Object.values(PROJECT_CATEGORIES),
);

export const PROJECT_CATEGORY_METADATA = freezeProjectConstants({
  [PROJECT_CATEGORIES.RING]: {
    label: "Rings",

    singularLabel: "Ring",

    description: "Engagement, wedding, solitaire and decorative rings.",

    iconKey: "ring",

    displayOrder: 10,

    feature: "ringDesigner",
  },

  [PROJECT_CATEGORIES.EARRING]: {
    label: "Earrings",

    singularLabel: "Earring",

    description: "Stud, hoop, drop and chandelier earrings.",

    iconKey: "earring",

    displayOrder: 20,

    feature: "cadWorkspace",
  },

  [PROJECT_CATEGORIES.PENDANT]: {
    label: "Pendants",

    singularLabel: "Pendant",

    description: "Gemstone, solitaire and ornamental pendants.",

    iconKey: "pendant",

    displayOrder: 30,

    feature: "cadWorkspace",
  },

  [PROJECT_CATEGORIES.NECKLACE]: {
    label: "Necklaces",

    singularLabel: "Necklace",

    description: "Chain, gemstone and decorative necklaces.",

    iconKey: "necklace",

    displayOrder: 40,

    feature: "cadWorkspace",
  },

  [PROJECT_CATEGORIES.BRACELET]: {
    label: "Bracelets",

    singularLabel: "Bracelet",

    description: "Link, tennis and gemstone bracelets.",

    iconKey: "bracelet",

    displayOrder: 50,

    feature: "cadWorkspace",
  },

  [PROJECT_CATEGORIES.BANGLE]: {
    label: "Bangles",

    singularLabel: "Bangle",

    description: "Traditional, contemporary and gemstone bangles.",

    iconKey: "bangle",

    displayOrder: 60,

    feature: "cadWorkspace",
  },

  [PROJECT_CATEGORIES.CUSTOM]: {
    label: "Custom jewellery",

    singularLabel: "Custom design",

    description: "General-purpose jewellery design projects.",

    iconKey: "diamond",

    displayOrder: 70,

    feature: "cadWorkspace",
  },
});

export const PROJECT_CATEGORY_OPTIONS = freezeProjectConstants(
  PROJECT_CATEGORY_VALUES.map((value) => ({
    value,

    label: PROJECT_CATEGORY_METADATA[value].label,

    description: PROJECT_CATEGORY_METADATA[value].description,

    iconKey: PROJECT_CATEGORY_METADATA[value].iconKey,

    displayOrder: PROJECT_CATEGORY_METADATA[value].displayOrder,
  })),
);

/* =========================================================
 * 4. Jewellery design types
 *
 * Category represents the jewellery family.
 * Design type represents a specific design within it.
 *
 * These are proposed project UI classifications,
 * not CAD geometry operation identifiers.
 * ======================================================= */

export const PROJECT_TYPES = freezeProjectConstants({
  SOLITAIRE_RING: "solitaire-ring",

  HALO_RING: "halo-ring",

  ENGAGEMENT_RING: "engagement-ring",

  WEDDING_RING: "wedding-ring",

  ETERNITY_RING: "eternity-ring",

  SIGNET_RING: "signet-ring",

  THREE_STONE_RING: "three-stone-ring",

  CUSTOM_RING: "custom-ring",

  STUD_EARRING: "stud-earring",

  HOOP_EARRING: "hoop-earring",

  DROP_EARRING: "drop-earring",

  CHANDELIER_EARRING: "chandelier-earring",

  CUSTOM_EARRING: "custom-earring",

  SOLITAIRE_PENDANT: "solitaire-pendant",

  HALO_PENDANT: "halo-pendant",

  GEMSTONE_PENDANT: "gemstone-pendant",

  CUSTOM_PENDANT: "custom-pendant",

  CHAIN_NECKLACE: "chain-necklace",

  GEMSTONE_NECKLACE: "gemstone-necklace",

  STATEMENT_NECKLACE: "statement-necklace",

  CUSTOM_NECKLACE: "custom-necklace",

  TENNIS_BRACELET: "tennis-bracelet",

  LINK_BRACELET: "link-bracelet",

  CHARM_BRACELET: "charm-bracelet",

  CUSTOM_BRACELET: "custom-bracelet",

  CLASSIC_BANGLE: "classic-bangle",

  OPEN_BANGLE: "open-bangle",

  GEMSTONE_BANGLE: "gemstone-bangle",

  CUSTOM_BANGLE: "custom-bangle",

  CUSTOM_DESIGN: "custom-design",
});

export const PROJECT_TYPE_VALUES = freezeProjectConstants(
  Object.values(PROJECT_TYPES),
);

export const PROJECT_TYPES_BY_CATEGORY = freezeProjectConstants({
  [PROJECT_CATEGORIES.RING]: [
    PROJECT_TYPES.SOLITAIRE_RING,

    PROJECT_TYPES.HALO_RING,

    PROJECT_TYPES.ENGAGEMENT_RING,

    PROJECT_TYPES.WEDDING_RING,

    PROJECT_TYPES.ETERNITY_RING,

    PROJECT_TYPES.SIGNET_RING,

    PROJECT_TYPES.THREE_STONE_RING,

    PROJECT_TYPES.CUSTOM_RING,
  ],

  [PROJECT_CATEGORIES.EARRING]: [
    PROJECT_TYPES.STUD_EARRING,

    PROJECT_TYPES.HOOP_EARRING,

    PROJECT_TYPES.DROP_EARRING,

    PROJECT_TYPES.CHANDELIER_EARRING,

    PROJECT_TYPES.CUSTOM_EARRING,
  ],

  [PROJECT_CATEGORIES.PENDANT]: [
    PROJECT_TYPES.SOLITAIRE_PENDANT,

    PROJECT_TYPES.HALO_PENDANT,

    PROJECT_TYPES.GEMSTONE_PENDANT,

    PROJECT_TYPES.CUSTOM_PENDANT,
  ],

  [PROJECT_CATEGORIES.NECKLACE]: [
    PROJECT_TYPES.CHAIN_NECKLACE,

    PROJECT_TYPES.GEMSTONE_NECKLACE,

    PROJECT_TYPES.STATEMENT_NECKLACE,

    PROJECT_TYPES.CUSTOM_NECKLACE,
  ],

  [PROJECT_CATEGORIES.BRACELET]: [
    PROJECT_TYPES.TENNIS_BRACELET,

    PROJECT_TYPES.LINK_BRACELET,

    PROJECT_TYPES.CHARM_BRACELET,

    PROJECT_TYPES.CUSTOM_BRACELET,
  ],

  [PROJECT_CATEGORIES.BANGLE]: [
    PROJECT_TYPES.CLASSIC_BANGLE,

    PROJECT_TYPES.OPEN_BANGLE,

    PROJECT_TYPES.GEMSTONE_BANGLE,

    PROJECT_TYPES.CUSTOM_BANGLE,
  ],

  [PROJECT_CATEGORIES.CUSTOM]: [PROJECT_TYPES.CUSTOM_DESIGN],
});

export const PROJECT_DEFAULT_TYPE_BY_CATEGORY = freezeProjectConstants({
  [PROJECT_CATEGORIES.RING]: PROJECT_TYPES.SOLITAIRE_RING,

  [PROJECT_CATEGORIES.EARRING]: PROJECT_TYPES.STUD_EARRING,

  [PROJECT_CATEGORIES.PENDANT]: PROJECT_TYPES.SOLITAIRE_PENDANT,

  [PROJECT_CATEGORIES.NECKLACE]: PROJECT_TYPES.CHAIN_NECKLACE,

  [PROJECT_CATEGORIES.BRACELET]: PROJECT_TYPES.TENNIS_BRACELET,

  [PROJECT_CATEGORIES.BANGLE]: PROJECT_TYPES.CLASSIC_BANGLE,

  [PROJECT_CATEGORIES.CUSTOM]: PROJECT_TYPES.CUSTOM_DESIGN,
});

/* =========================================================
 * 5. Project creation sources
 * ======================================================= */

export const PROJECT_CREATION_SOURCES = freezeProjectConstants({
  BLANK: "blank",

  TEMPLATE: "template",

  IMPORT: "import",

  DUPLICATE: "duplicate",

  RECOVERY: "recovery",
});

export const PROJECT_CREATION_SOURCE_OPTIONS = freezeProjectConstants([
  {
    value: PROJECT_CREATION_SOURCES.BLANK,

    label: "Blank project",

    description: "Create a new jewellery design project.",

    feature: "projectManagement",
  },
  {
    value: PROJECT_CREATION_SOURCES.TEMPLATE,

    label: "From template",

    description: "Start from a predefined jewellery design.",

    feature: "projectManagement",
  },
  {
    value: PROJECT_CREATION_SOURCES.IMPORT,

    label: "Import CAD file",

    description: "Create a project from a supported CAD file.",

    feature: "cadImport",
  },
  {
    value: PROJECT_CREATION_SOURCES.DUPLICATE,

    label: "Duplicate project",

    description: "Create a separate copy of an existing project.",

    feature: "projectManagement",
  },
  {
    value: PROJECT_CREATION_SOURCES.RECOVERY,

    label: "Recover project",

    description: "Recover an available local project snapshot.",

    feature: "localRecovery",
  },
]);

/* =========================================================
 * 6. Project lifecycle statuses
 *
 * Dashboard-compatible proposed lifecycle values.
 *
 * Export is an independent operation and must not
 * overwrite the project approval status.
 *
 * Approved revisions must remain immutable.
 * ======================================================= */

export const PROJECT_STATUSES = freezeProjectConstants({
  DRAFT: "draft",

  IN_PROGRESS: "in-progress",

  IN_REVIEW: "in-review",

  APPROVED: "approved",

  REJECTED: "rejected",

  ARCHIVED: "archived",
});

export const PROJECT_STATUS_VALUES = freezeProjectConstants(
  Object.values(PROJECT_STATUSES),
);

export const PROJECT_STATUS_METADATA = freezeProjectConstants({
  [PROJECT_STATUSES.DRAFT]: {
    label: "Draft",

    description: "Project has been created but is not submitted for review.",

    color: "default",

    iconKey: "edit",

    editable: true,

    terminal: false,

    displayOrder: 10,
  },

  [PROJECT_STATUSES.IN_PROGRESS]: {
    label: "In progress",

    description: "Project is actively being designed.",

    color: "info",

    iconKey: "schedule",

    editable: true,

    terminal: false,

    displayOrder: 20,
  },

  [PROJECT_STATUSES.IN_REVIEW]: {
    label: "In review",

    description: "Project revision is awaiting review.",

    color: "warning",

    iconKey: "review",

    editable: false,

    terminal: false,

    displayOrder: 30,
  },

  [PROJECT_STATUSES.APPROVED]: {
    label: "Approved",

    description: "Project revision has received workflow approval.",

    color: "success",

    iconKey: "check-circle",

    editable: false,

    terminal: false,

    displayOrder: 40,
  },

  [PROJECT_STATUSES.REJECTED]: {
    label: "Rejected",

    description: "Project revision requires corrections before approval.",

    color: "error",

    iconKey: "cancel",

    editable: false,

    terminal: false,

    displayOrder: 50,
  },

  [PROJECT_STATUSES.ARCHIVED]: {
    label: "Archived",

    description: "Project is archived and excluded from active project views.",

    color: "default",

    iconKey: "archive",

    editable: false,

    terminal: false,

    displayOrder: 60,
  },
});

export const PROJECT_STATUS_OPTIONS = freezeProjectConstants(
  PROJECT_STATUS_VALUES.map((value) => ({
    value,

    label: PROJECT_STATUS_METADATA[value].label,

    color: PROJECT_STATUS_METADATA[value].color,

    description: PROJECT_STATUS_METADATA[value].description,
  })),
);

export const PROJECT_ACTIVE_STATUSES = freezeProjectConstants([
  PROJECT_STATUSES.DRAFT,

  PROJECT_STATUSES.IN_PROGRESS,

  PROJECT_STATUSES.IN_REVIEW,

  PROJECT_STATUSES.REJECTED,
]);

export const PROJECT_EDITABLE_STATUSES = freezeProjectConstants([
  PROJECT_STATUSES.DRAFT,

  PROJECT_STATUSES.IN_PROGRESS,
]);

export const PROJECT_LOCKED_STATUSES = freezeProjectConstants([
  PROJECT_STATUSES.IN_REVIEW,

  PROJECT_STATUSES.APPROVED,

  PROJECT_STATUSES.REJECTED,

  PROJECT_STATUSES.ARCHIVED,
]);

/* =========================================================
 * 7. Project actions
 * ======================================================= */

export const PROJECT_ACTIONS = freezeProjectConstants({
  CREATE: "create",

  VIEW: "view",

  OPEN_WORKSPACE: "open-workspace",

  EDIT: "edit",

  SAVE: "save",

  RENAME: "rename",

  DUPLICATE: "duplicate",

  START_DESIGN: "start-design",

  SUBMIT_REVIEW: "submit-review",

  WITHDRAW_REVIEW: "withdraw-review",

  APPROVE: "approve",

  REJECT: "reject",

  REVISE: "revise",

  CREATE_REVISION: "create-revision",

  VIEW_HISTORY: "view-history",

  RESTORE_REVISION: "restore-revision",

  ARCHIVE: "archive",

  RESTORE: "restore",

  DELETE: "delete",

  PERMANENT_DELETE: "permanent-delete",

  IMPORT: "import",

  EXPORT: "export",

  PRODUCTION_EXPORT: "production-export",

  SHARE: "share",

  DOWNLOAD: "download",

  REFRESH: "refresh",
});

export const PROJECT_ACTION_VALUES = freezeProjectConstants(
  Object.values(PROJECT_ACTIONS),
);

/* =========================================================
 * 8. Project permissions
 *
 * Project-specific capability identifiers.
 *
 * These are not replacements for roles.js or backend
 * authorization policies.
 *
 * Phase 3 UI permissions must never be treated as
 * sufficient authorization for backend operations.
 * ======================================================= */

export const PROJECT_PERMISSIONS = freezeProjectConstants({
  CREATE: "projects:create",

  READ: "projects:read",

  UPDATE: "projects:update",

  DELETE: "projects:delete",

  PERMANENT_DELETE: "projects:permanent-delete",

  DUPLICATE: "projects:duplicate",

  ARCHIVE: "projects:archive",

  RESTORE: "projects:restore",

  SUBMIT_REVIEW: "projects:submit-review",

  WITHDRAW_REVIEW: "projects:withdraw-review",

  APPROVE: "projects:approve",

  REJECT: "projects:reject",

  REVISE: "projects:revise",

  REVISION_READ: "projects:revision:read",

  REVISION_CREATE: "projects:revision:create",

  REVISION_RESTORE: "projects:revision:restore",

  WORKSPACE_ACCESS: "projects:workspace:access",

  IMPORT: "projects:import",

  EXPORT: "projects:export",

  PRODUCTION_EXPORT: "projects:production-export",

  SHARE: "projects:share",

  DOWNLOAD: "projects:download",
});

export const PROJECT_PERMISSION_VALUES = freezeProjectConstants(
  Object.values(PROJECT_PERMISSIONS),
);

/* =========================================================
 * 9. Project capability profiles
 *
 * These are project capability profiles, not actual
 * application role identifiers.
 *
 * Explicit mapping to roles.js must be implemented
 * after verifying the existing role contracts.
 *
 * No automatic role-to-profile mapping is performed.
 * Unknown or unmapped roles receive no permissions.
 * ======================================================= */

export const PROJECT_PERMISSION_PROFILES = freezeProjectConstants({
  OWNER_ADMIN: "owner-admin",

  DESIGNER: "designer",

  REVIEWER_MANUFACTURER: "reviewer-manufacturer",

  VIEWER: "viewer",
});

export const PROJECT_PROFILE_PERMISSIONS = freezeProjectConstants({
  [PROJECT_PERMISSION_PROFILES.OWNER_ADMIN]: [...PROJECT_PERMISSION_VALUES],

  [PROJECT_PERMISSION_PROFILES.DESIGNER]: [
    PROJECT_PERMISSIONS.CREATE,

    PROJECT_PERMISSIONS.READ,

    PROJECT_PERMISSIONS.UPDATE,

    PROJECT_PERMISSIONS.DUPLICATE,

    PROJECT_PERMISSIONS.SUBMIT_REVIEW,

    PROJECT_PERMISSIONS.WITHDRAW_REVIEW,

    PROJECT_PERMISSIONS.REVISE,

    PROJECT_PERMISSIONS.REVISION_READ,

    PROJECT_PERMISSIONS.REVISION_CREATE,

    PROJECT_PERMISSIONS.REVISION_RESTORE,

    PROJECT_PERMISSIONS.WORKSPACE_ACCESS,

    PROJECT_PERMISSIONS.IMPORT,

    PROJECT_PERMISSIONS.EXPORT,

    PROJECT_PERMISSIONS.DOWNLOAD,
  ],

  [PROJECT_PERMISSION_PROFILES.REVIEWER_MANUFACTURER]: [
    PROJECT_PERMISSIONS.READ,

    PROJECT_PERMISSIONS.APPROVE,

    PROJECT_PERMISSIONS.REJECT,

    PROJECT_PERMISSIONS.REVISION_READ,

    PROJECT_PERMISSIONS.EXPORT,

    PROJECT_PERMISSIONS.PRODUCTION_EXPORT,

    PROJECT_PERMISSIONS.DOWNLOAD,
  ],

  [PROJECT_PERMISSION_PROFILES.VIEWER]: [
    PROJECT_PERMISSIONS.READ,

    PROJECT_PERMISSIONS.REVISION_READ,
  ],
});

export const PROJECT_ROLE_MAPPING_DEFAULTS = freezeProjectConstants({
  roleMapping: {},

  unknownRolePolicy: "deny",

  missingPermissionPolicy: "deny",

  requireExplicitMapping: true,

  backendAuthorizationRequired: true,

  ownershipVerificationRequired: true,
});

/* =========================================================
 * 10. Project lifecycle transition rules
 *
 * Rules describe proposed business requirements.
 *
 * A valid transition does not mean that the action
 * is currently implemented or authorized.
 *
 * Review, approval and manufacturing operations
 * remain unavailable until their respective phases.
 * ======================================================= */

export const PROJECT_TRANSITION_REQUIREMENTS = freezeProjectConstants({
  PROJECT_ACCESS: "project-access",

  EDITABLE_REVISION: "editable-revision",

  SAVED_REVISION: "saved-revision",

  REVIEW_PERMISSION: "review-permission",

  REVIEW_COMMENT: "review-comment",

  VALIDATION_PASSED: "validation-passed",

  NEW_REVISION: "new-revision",

  PREVIOUS_STATUS: "previous-status",

  CONFIRMATION: "confirmation",

  AUDIT_RECORD: "audit-record",
});

export const PROJECT_STATUS_TRANSITIONS = freezeProjectConstants({
  [PROJECT_STATUSES.DRAFT]: [
    {
      to: PROJECT_STATUSES.IN_PROGRESS,

      action: PROJECT_ACTIONS.START_DESIGN,

      permission: PROJECT_PERMISSIONS.UPDATE,

      requirements: [
        PROJECT_TRANSITION_REQUIREMENTS.PROJECT_ACCESS,

        PROJECT_TRANSITION_REQUIREMENTS.EDITABLE_REVISION,
      ],
    },
    {
      to: PROJECT_STATUSES.ARCHIVED,

      action: PROJECT_ACTIONS.ARCHIVE,

      permission: PROJECT_PERMISSIONS.ARCHIVE,

      requirements: [
        PROJECT_TRANSITION_REQUIREMENTS.PROJECT_ACCESS,

        PROJECT_TRANSITION_REQUIREMENTS.CONFIRMATION,

        PROJECT_TRANSITION_REQUIREMENTS.AUDIT_RECORD,
      ],
    },
  ],

  [PROJECT_STATUSES.IN_PROGRESS]: [
    {
      to: PROJECT_STATUSES.IN_REVIEW,

      action: PROJECT_ACTIONS.SUBMIT_REVIEW,

      permission: PROJECT_PERMISSIONS.SUBMIT_REVIEW,

      requirements: [
        PROJECT_TRANSITION_REQUIREMENTS.PROJECT_ACCESS,

        PROJECT_TRANSITION_REQUIREMENTS.SAVED_REVISION,

        PROJECT_TRANSITION_REQUIREMENTS.VALIDATION_PASSED,

        PROJECT_TRANSITION_REQUIREMENTS.AUDIT_RECORD,
      ],
    },
    {
      to: PROJECT_STATUSES.ARCHIVED,

      action: PROJECT_ACTIONS.ARCHIVE,

      permission: PROJECT_PERMISSIONS.ARCHIVE,

      requirements: [
        PROJECT_TRANSITION_REQUIREMENTS.PROJECT_ACCESS,

        PROJECT_TRANSITION_REQUIREMENTS.CONFIRMATION,

        PROJECT_TRANSITION_REQUIREMENTS.AUDIT_RECORD,
      ],
    },
  ],

  [PROJECT_STATUSES.IN_REVIEW]: [
    {
      to: PROJECT_STATUSES.APPROVED,

      action: PROJECT_ACTIONS.APPROVE,

      permission: PROJECT_PERMISSIONS.APPROVE,

      requirements: [
        PROJECT_TRANSITION_REQUIREMENTS.PROJECT_ACCESS,

        PROJECT_TRANSITION_REQUIREMENTS.REVIEW_PERMISSION,

        PROJECT_TRANSITION_REQUIREMENTS.SAVED_REVISION,

        PROJECT_TRANSITION_REQUIREMENTS.VALIDATION_PASSED,

        PROJECT_TRANSITION_REQUIREMENTS.AUDIT_RECORD,
      ],
    },
    {
      to: PROJECT_STATUSES.REJECTED,

      action: PROJECT_ACTIONS.REJECT,

      permission: PROJECT_PERMISSIONS.REJECT,

      requirements: [
        PROJECT_TRANSITION_REQUIREMENTS.PROJECT_ACCESS,

        PROJECT_TRANSITION_REQUIREMENTS.REVIEW_PERMISSION,

        PROJECT_TRANSITION_REQUIREMENTS.REVIEW_COMMENT,

        PROJECT_TRANSITION_REQUIREMENTS.AUDIT_RECORD,
      ],
    },
    {
      to: PROJECT_STATUSES.IN_PROGRESS,

      action: PROJECT_ACTIONS.WITHDRAW_REVIEW,

      permission: PROJECT_PERMISSIONS.WITHDRAW_REVIEW,

      requirements: [
        PROJECT_TRANSITION_REQUIREMENTS.PROJECT_ACCESS,

        PROJECT_TRANSITION_REQUIREMENTS.NEW_REVISION,

        PROJECT_TRANSITION_REQUIREMENTS.AUDIT_RECORD,
      ],
    },
  ],

  [PROJECT_STATUSES.APPROVED]: [
    {
      to: PROJECT_STATUSES.IN_PROGRESS,

      action: PROJECT_ACTIONS.REVISE,

      permission: PROJECT_PERMISSIONS.REVISE,

      requirements: [
        PROJECT_TRANSITION_REQUIREMENTS.PROJECT_ACCESS,

        PROJECT_TRANSITION_REQUIREMENTS.NEW_REVISION,

        PROJECT_TRANSITION_REQUIREMENTS.AUDIT_RECORD,
      ],
    },
    {
      to: PROJECT_STATUSES.ARCHIVED,

      action: PROJECT_ACTIONS.ARCHIVE,

      permission: PROJECT_PERMISSIONS.ARCHIVE,

      requirements: [
        PROJECT_TRANSITION_REQUIREMENTS.PROJECT_ACCESS,

        PROJECT_TRANSITION_REQUIREMENTS.CONFIRMATION,

        PROJECT_TRANSITION_REQUIREMENTS.AUDIT_RECORD,
      ],
    },
  ],

  [PROJECT_STATUSES.REJECTED]: [
    {
      to: PROJECT_STATUSES.IN_PROGRESS,

      action: PROJECT_ACTIONS.REVISE,

      permission: PROJECT_PERMISSIONS.REVISE,

      requirements: [
        PROJECT_TRANSITION_REQUIREMENTS.PROJECT_ACCESS,

        PROJECT_TRANSITION_REQUIREMENTS.NEW_REVISION,

        PROJECT_TRANSITION_REQUIREMENTS.AUDIT_RECORD,
      ],
    },
    {
      to: PROJECT_STATUSES.ARCHIVED,

      action: PROJECT_ACTIONS.ARCHIVE,

      permission: PROJECT_PERMISSIONS.ARCHIVE,

      requirements: [
        PROJECT_TRANSITION_REQUIREMENTS.PROJECT_ACCESS,

        PROJECT_TRANSITION_REQUIREMENTS.CONFIRMATION,

        PROJECT_TRANSITION_REQUIREMENTS.AUDIT_RECORD,
      ],
    },
  ],

  /*
   * Archived projects use conditional restoration.
   * The original status must be preserved.
   *
   * Never automatically restore an approved project
   * as an editable draft.
   */

  [PROJECT_STATUSES.ARCHIVED]: [],
});

export const PROJECT_RESTORE_POLICY = freezeProjectConstants({
  action: PROJECT_ACTIONS.RESTORE,

  permission: PROJECT_PERMISSIONS.RESTORE,

  requirePreviousStatus: true,

  requireConfirmation: true,

  requireAuditRecord: true,

  preserveRevisionHistory: true,

  preserveApprovedRevision: true,

  allowFallbackStatus: false,

  allowedPreviousStatuses: [
    PROJECT_STATUSES.DRAFT,

    PROJECT_STATUSES.IN_PROGRESS,

    PROJECT_STATUSES.APPROVED,

    PROJECT_STATUSES.REJECTED,
  ],
});

/* =========================================================
 * 11. Project material references
 *
 * These values are UI reference categories.
 *
 * Actual material IDs, densities, compositions,
 * prices and manufacturing properties belong to
 * the future Material Master.
 *
 * No fabricated density or market price is supplied.
 * ======================================================= */

export const PROJECT_MATERIAL_FAMILIES = freezeProjectConstants({
  GOLD: "gold",

  SILVER: "silver",

  PLATINUM: "platinum",

  PALLADIUM: "palladium",

  CUSTOM: "custom",
});

export const PROJECT_MATERIAL_REFERENCES = freezeProjectConstants({
  GOLD_14K_YELLOW: "gold-14k-yellow",

  GOLD_14K_WHITE: "gold-14k-white",

  GOLD_14K_ROSE: "gold-14k-rose",

  GOLD_18K_YELLOW: "gold-18k-yellow",

  GOLD_18K_WHITE: "gold-18k-white",

  GOLD_18K_ROSE: "gold-18k-rose",

  GOLD_22K_YELLOW: "gold-22k-yellow",

  GOLD_24K_YELLOW: "gold-24k-yellow",

  SILVER_925: "silver-925",

  PLATINUM_950: "platinum-950",

  PALLADIUM_950: "palladium-950",

  CUSTOM: "custom-material",
});

export const PROJECT_MATERIAL_OPTIONS = freezeProjectConstants([
  {
    value: PROJECT_MATERIAL_REFERENCES.GOLD_14K_YELLOW,

    label: "14K Yellow Gold",

    family: PROJECT_MATERIAL_FAMILIES.GOLD,
  },
  {
    value: PROJECT_MATERIAL_REFERENCES.GOLD_14K_WHITE,

    label: "14K White Gold",

    family: PROJECT_MATERIAL_FAMILIES.GOLD,
  },
  {
    value: PROJECT_MATERIAL_REFERENCES.GOLD_14K_ROSE,

    label: "14K Rose Gold",

    family: PROJECT_MATERIAL_FAMILIES.GOLD,
  },
  {
    value: PROJECT_MATERIAL_REFERENCES.GOLD_18K_YELLOW,

    label: "18K Yellow Gold",

    family: PROJECT_MATERIAL_FAMILIES.GOLD,
  },
  {
    value: PROJECT_MATERIAL_REFERENCES.GOLD_18K_WHITE,

    label: "18K White Gold",

    family: PROJECT_MATERIAL_FAMILIES.GOLD,
  },
  {
    value: PROJECT_MATERIAL_REFERENCES.GOLD_18K_ROSE,

    label: "18K Rose Gold",

    family: PROJECT_MATERIAL_FAMILIES.GOLD,
  },
  {
    value: PROJECT_MATERIAL_REFERENCES.GOLD_22K_YELLOW,

    label: "22K Yellow Gold",

    family: PROJECT_MATERIAL_FAMILIES.GOLD,
  },
  {
    value: PROJECT_MATERIAL_REFERENCES.GOLD_24K_YELLOW,

    label: "24K Yellow Gold",

    family: PROJECT_MATERIAL_FAMILIES.GOLD,
  },
  {
    value: PROJECT_MATERIAL_REFERENCES.SILVER_925,

    label: "925 Sterling Silver",

    family: PROJECT_MATERIAL_FAMILIES.SILVER,
  },
  {
    value: PROJECT_MATERIAL_REFERENCES.PLATINUM_950,

    label: "950 Platinum",

    family: PROJECT_MATERIAL_FAMILIES.PLATINUM,
  },
  {
    value: PROJECT_MATERIAL_REFERENCES.PALLADIUM_950,

    label: "950 Palladium",

    family: PROJECT_MATERIAL_FAMILIES.PALLADIUM,
  },
  {
    value: PROJECT_MATERIAL_REFERENCES.CUSTOM,

    label: "Custom material",

    family: PROJECT_MATERIAL_FAMILIES.CUSTOM,
  },
]);

export const PROJECT_MATERIAL_REFERENCE_POLICY = freezeProjectConstants({
  allowUnassignedMaterial: true,

  referenceOnly: true,

  requireMaterialMasterForWeight: true,

  requireVerifiedDensityForWeight: true,

  requireVerifiedCompositionForManufacturing: true,

  requireCurrentPriceForCosting: true,

  defaultDensity: null,

  defaultPrice: null,
});

/* =========================================================
 * 12. Gemstone references
 * ======================================================= */

export const PROJECT_GEMSTONE_TYPES = freezeProjectConstants({
  NONE: "none",

  DIAMOND: "diamond",

  RUBY: "ruby",

  EMERALD: "emerald",

  SAPPHIRE: "sapphire",

  AMETHYST: "amethyst",

  TOPAZ: "topaz",

  AQUAMARINE: "aquamarine",

  GARNET: "garnet",

  OPAL: "opal",

  PEARL: "pearl",

  MOISSANITE: "moissanite",

  CUSTOM: "custom",
});

export const PROJECT_GEMSTONE_SHAPES = freezeProjectConstants({
  ROUND: "round",

  OVAL: "oval",

  PRINCESS: "princess",

  EMERALD: "emerald",

  CUSHION: "cushion",

  PEAR: "pear",

  MARQUISE: "marquise",

  RADIANT: "radiant",

  ASSCHER: "asscher",

  HEART: "heart",

  BAGUETTE: "baguette",

  TRILLION: "trillion",

  CABOCHON: "cabochon",

  CUSTOM: "custom",
});

export const PROJECT_GEMSTONE_ORIGINS = freezeProjectConstants({
  NATURAL: "natural",

  LAB_GROWN: "lab-grown",

  SYNTHETIC: "synthetic",

  UNKNOWN: "unknown",
});

export const PROJECT_GEMSTONE_REFERENCE_POLICY = freezeProjectConstants({
  allowNoGemstone: true,

  allowMultipleGemstones: true,

  referenceOnly: true,

  requireGemstoneLibraryForGeometry: true,

  requireVerifiedDimensionsForSettings: true,

  requireVerifiedWeightForCosting: true,

  defaultGemstoneId: null,

  defaultGemstoneWeight: null,

  defaultGemstoneDimensions: null,
});

/* =========================================================
 * 13. Jewellery setting references
 * ======================================================= */

export const PROJECT_SETTING_TYPES = freezeProjectConstants({
  NONE: "none",

  PRONG: "prong",

  BEZEL: "bezel",

  PAVE: "pave",

  CHANNEL: "channel",

  FLUSH: "flush",

  TENSION: "tension",

  BAR: "bar",

  HALO: "halo",

  CUSTOM: "custom",
});

export const PROJECT_SETTING_REFERENCE_POLICY = freezeProjectConstants({
  referenceOnly: true,

  defaultSettingId: null,

  defaultProngCount: null,

  requireGemstoneDimensions: true,

  requireGeometryValidation: true,

  manufacturingVerified: false,
});

/* =========================================================
 * 14. Project revision configuration
 *
 * Revision numbers are independent of schema versions.
 *
 * Approved and reviewed snapshots must not be
 * overwritten by later edits.
 * ======================================================= */

export const PROJECT_REVISION_TYPES = freezeProjectConstants({
  INITIAL: "initial",

  MANUAL: "manual",

  AUTOSAVE: "autosave",

  REVIEW: "review",

  APPROVAL: "approval",

  RESTORE: "restore",

  IMPORT: "import",

  RECOVERY: "recovery",
});

export const PROJECT_REVISION_STATUSES = freezeProjectConstants({
  WORKING: "working",

  SAVED: "saved",

  IN_REVIEW: "in-review",

  APPROVED: "approved",

  REJECTED: "rejected",

  SUPERSEDED: "superseded",
});

export const PROJECT_REVISION_CONFIG = freezeProjectConstants({
  initialRevisionNumber: 1,

  minimumRevisionNumber: 1,

  maximumRevisionNumber: Number.MAX_SAFE_INTEGER,

  revisionPrefix: "R",

  increment: 1,

  allowManualRevision: true,

  allowRevisionHistory: true,

  allowRevisionRestore: true,

  restoreCreatesNewRevision: true,

  approvedRevisionImmutable: true,

  submittedRevisionImmutable: true,

  rejectedRevisionImmutable: true,

  preserveParentRevision: true,

  preserveOriginalCreatedAt: true,

  preserveAuthorReference: true,

  preserveGeometryReference: true,

  preserveValidationReference: true,

  requireUniqueRevisionNumber: true,

  requireRevisionCommentForReview: true,

  requireRevisionCommentForRestore: true,

  requireServerConcurrencyControl: true,

  automaticRevisionDeletion: false,

  maximumRetainedRevisions: null,

  autosaveCreatesApprovedRevision: false,
});

/* =========================================================
 * 15. Project geometry and validation states
 * ======================================================= */

export const PROJECT_GEOMETRY_STATUSES = freezeProjectConstants({
  EMPTY: "empty",

  NOT_GENERATED: "not-generated",

  GENERATING: "generating",

  READY: "ready",

  INVALID: "invalid",

  FAILED: "failed",

  STALE: "stale",
});

export const PROJECT_VALIDATION_STATUSES = freezeProjectConstants({
  NOT_VALIDATED: "not-validated",

  PENDING: "pending",

  VALIDATING: "validating",

  PASSED: "passed",

  WARNING: "warning",

  FAILED: "failed",

  STALE: "stale",
});

export const PROJECT_EXPORT_STATUSES = freezeProjectConstants({
  NOT_REQUESTED: "not-requested",

  QUEUED: "queued",

  PROCESSING: "processing",

  COMPLETED: "completed",

  FAILED: "failed",

  CANCELLED: "cancelled",

  EXPIRED: "expired",
});

export const PROJECT_EXPORT_FORMATS = freezeProjectConstants({
  STEP: "step",

  STL: "stl",

  OBJ: "obj",

  GLTF: "gltf",

  GLB: "glb",
});

export const PROJECT_EXPORT_POLICY = freezeProjectConstants({
  requireExportFeature: true,

  requireExportPermission: true,

  requireSavedRevision: true,

  requireValidGeometry: true,

  requireApprovalForProductionExport: true,

  requireCurrentValidationForProductionExport: true,

  requireExactGeometryForStep: true,

  requireServerVerificationForProductionExport: true,

  allowMockProductionExport: false,

  allowUnverifiedManufacturingExport: false,

  productionExportChangesProjectStatus: false,
});

/* =========================================================
 * 16. Project validation constraints
 *
 * These are proposed UI constraints.
 *
 * Existing project.schema.js remains authoritative.
 * Project validation must reconcile these values
 * with the actual schema before enabling mutations.
 *
 * Geometry tolerances remain owned by cadConstants.js.
 * No independent CAD tolerances are defined here.
 * ======================================================= */

export const PROJECT_VALIDATION_LIMITS = freezeProjectConstants({
  name: {
    required: true,

    minimumLength: 2,

    maximumLength: 120,

    trim: true,
  },

  description: {
    required: false,

    maximumLength: 2000,

    trim: true,
  },

  projectCode: {
    required: false,

    maximumLength: 64,
  },

  tags: {
    maximumCount: 20,

    minimumLength: 1,

    maximumLength: 40,

    caseInsensitiveUnique: true,
  },

  notes: {
    maximumLength: 5000,
  },

  revisionComment: {
    minimumLength: 1,

    maximumLength: 1000,
  },

  reviewComment: {
    minimumLength: 1,

    maximumLength: 2000,
  },

  referenceId: {
    maximumLength: 128,
  },

  search: {
    maximumLength: 250,

    maximumKeywords: 25,
  },

  category: {
    required: true,

    allowedValues: PROJECT_CATEGORY_VALUES,
  },

  type: {
    required: true,

    allowedValues: PROJECT_TYPE_VALUES,

    requireCategoryMatch: true,
  },

  status: {
    required: true,

    allowedValues: PROJECT_STATUS_VALUES,
  },

  revision: {
    integer: true,

    minimum: 1,

    maximum: Number.MAX_SAFE_INTEGER,
  },
});

export const PROJECT_VALIDATION_MESSAGES = freezeProjectConstants({
  NAME_REQUIRED: "Project name is required.",

  NAME_TOO_SHORT: "Project name is too short.",

  NAME_TOO_LONG: "Project name exceeds the maximum length.",

  INVALID_CATEGORY: "Select a valid jewellery category.",

  INVALID_TYPE: "Select a valid jewellery design type.",

  CATEGORY_TYPE_MISMATCH:
    "The selected design type does not belong to the selected category.",

  INVALID_STATUS: "The project status is invalid.",

  INVALID_STATUS_TRANSITION: "This project status transition is not permitted.",

  INVALID_REVISION: "The project revision number is invalid.",

  PROJECT_LOCKED: "This project revision is locked and cannot be edited.",

  DESCRIPTION_TOO_LONG: "Project description exceeds the maximum length.",

  TOO_MANY_TAGS: "The maximum number of project tags has been exceeded.",

  DUPLICATE_TAG: "Duplicate project tags are not permitted.",

  MATERIAL_REQUIRED: "Select a valid material reference.",

  GEMSTONE_REQUIRED: "Select a valid gemstone reference.",

  REVIEW_COMMENT_REQUIRED: "A review comment is required.",

  REVISION_COMMENT_REQUIRED: "A revision comment is required.",

  PREVIOUS_STATUS_REQUIRED:
    "The previous project status is required for restoration.",

  PERMISSION_DENIED: "You do not have permission to perform this action.",

  FEATURE_UNAVAILABLE:
    "This feature is not available in the current development phase.",

  ROUTE_UNAVAILABLE: "The requested application route is unavailable.",

  SCHEMA_CONTRACT_UNVERIFIED:
    "The centralized project schema contract must be verified.",

  GEOMETRY_NOT_READY: "Project geometry is not ready.",

  VALIDATION_REQUIRED: "Project validation must be completed.",

  APPROVAL_REQUIRED: "An approved project revision is required.",

  MOCK_OPERATION_UNAVAILABLE:
    "This operation is unavailable for demonstration projects.",
});

/* =========================================================
 * 17. Project search configuration
 * ======================================================= */

export const PROJECT_SEARCH_CONFIG = freezeProjectConstants({
  enabled: true,

  defaultValue: "",

  debounceMs: 350,

  minimumLength: 1,

  maximumLength: PROJECT_VALIDATION_LIMITS.search.maximumLength,

  maximumKeywords: PROJECT_VALIDATION_LIMITS.search.maximumKeywords,

  caseSensitive: false,

  ignoreDiacritics: true,

  trim: true,

  keywordMatchMode: "all",

  includeArchivedByDefault: false,

  fields: [
    "name",

    "projectCode",

    "description",

    "category",

    "type",

    "status",

    "material",

    "gemstone",

    "tags",
  ],
});

/* =========================================================
 * 18. Project sorting configuration
 * ======================================================= */

export const PROJECT_SORT_FIELDS = freezeProjectConstants({
  NAME: "name",

  CREATED_AT: "createdAt",

  UPDATED_AT: "updatedAt",

  CATEGORY: "category",

  STATUS: "status",

  REVISION: "revision",
});

export const PROJECT_SORT_DIRECTIONS = freezeProjectConstants({
  ASC: "asc",

  DESC: "desc",
});

export const PROJECT_SORT_OPTIONS = freezeProjectConstants([
  {
    value: "updated-desc",

    label: "Recently updated",

    field: PROJECT_SORT_FIELDS.UPDATED_AT,

    direction: PROJECT_SORT_DIRECTIONS.DESC,
  },
  {
    value: "updated-asc",

    label: "Oldest updated",

    field: PROJECT_SORT_FIELDS.UPDATED_AT,

    direction: PROJECT_SORT_DIRECTIONS.ASC,
  },
  {
    value: "created-desc",

    label: "Recently created",

    field: PROJECT_SORT_FIELDS.CREATED_AT,

    direction: PROJECT_SORT_DIRECTIONS.DESC,
  },
  {
    value: "created-asc",

    label: "Oldest created",

    field: PROJECT_SORT_FIELDS.CREATED_AT,

    direction: PROJECT_SORT_DIRECTIONS.ASC,
  },
  {
    value: "name-asc",

    label: "Name: A–Z",

    field: PROJECT_SORT_FIELDS.NAME,

    direction: PROJECT_SORT_DIRECTIONS.ASC,
  },
  {
    value: "name-desc",

    label: "Name: Z–A",

    field: PROJECT_SORT_FIELDS.NAME,

    direction: PROJECT_SORT_DIRECTIONS.DESC,
  },
  {
    value: "revision-desc",

    label: "Highest revision",

    field: PROJECT_SORT_FIELDS.REVISION,

    direction: PROJECT_SORT_DIRECTIONS.DESC,
  },
]);

export const PROJECT_DEFAULT_SORT = freezeProjectConstants({
  value: "updated-desc",

  field: PROJECT_SORT_FIELDS.UPDATED_AT,

  direction: PROJECT_SORT_DIRECTIONS.DESC,

  secondaryField: "id",

  secondaryDirection: "asc",
});

/* =========================================================
 * 19. Project filter configuration
 * ======================================================= */

export const PROJECT_FILTER_VALUES = freezeProjectConstants({
  ALL: "all",

  ACTIVE: "active",

  ARCHIVED: "archived",

  FAVORITES: "favorites",
});

export const PROJECT_FILTER_FIELDS = freezeProjectConstants({
  SEARCH: "search",

  CATEGORY: "category",

  TYPE: "type",

  STATUS: "status",

  MATERIAL: "material",

  GEMSTONE: "gemstone",

  ARCHIVED: "archived",

  FAVORITE: "favorite",

  CREATED_FROM: "createdFrom",

  CREATED_TO: "createdTo",

  UPDATED_FROM: "updatedFrom",

  UPDATED_TO: "updatedTo",
});

export const PROJECT_DEFAULT_FILTERS = freezeProjectConstants({
  search: "",

  category: PROJECT_FILTER_VALUES.ALL,

  type: PROJECT_FILTER_VALUES.ALL,

  status: PROJECT_FILTER_VALUES.ALL,

  material: PROJECT_FILTER_VALUES.ALL,

  gemstone: PROJECT_FILTER_VALUES.ALL,

  archived: PROJECT_FILTER_VALUES.ACTIVE,

  favorite: false,

  createdFrom: null,

  createdTo: null,

  updatedFrom: null,

  updatedTo: null,
});

export const PROJECT_ARCHIVE_FILTER_OPTIONS = freezeProjectConstants([
  {
    value: PROJECT_FILTER_VALUES.ACTIVE,

    label: "Non-archived projects",
  },
  {
    value: PROJECT_FILTER_VALUES.ARCHIVED,

    label: "Archived projects",
  },
  {
    value: PROJECT_FILTER_VALUES.ALL,

    label: "All projects",
  },
]);

/* =========================================================
 * 20. Project pagination
 *
 * Zero-based pagination is compatible with Material UI.
 *
 * API pagination conversion belongs to the future
 * repository or API adapter.
 * ======================================================= */

export const PROJECT_PAGINATION_CONFIG = freezeProjectConstants({
  defaultPage: 0,

  defaultPageSize: 12,

  pageSizeOptions: [6, 12, 24, 48, 96],

  minimumPageSize: 1,

  maximumPageSize: 100,

  pageIndexBase: 0,

  resetPageOnSearch: true,

  resetPageOnFilter: true,

  resetPageOnSort: true,

  resetPageOnPageSizeChange: true,

  correctPageAfterDeletion: true,

  preserveSelectionAcrossPages: false,
});

/* =========================================================
 * 21. Project display configuration
 * ======================================================= */

export const PROJECT_VIEW_MODES = freezeProjectConstants({
  GRID: "grid",

  LIST: "list",
});

export const PROJECT_VIEW_MODE_OPTIONS = freezeProjectConstants([
  {
    value: PROJECT_VIEW_MODES.GRID,

    label: "Grid view",

    iconKey: "grid-view",
  },
  {
    value: PROJECT_VIEW_MODES.LIST,

    label: "List view",

    iconKey: "view-list",
  },
]);

export const PROJECT_SELECTION_MODES = freezeProjectConstants({
  NONE: "none",

  SINGLE: "single",

  MULTIPLE: "multiple",
});

export const PROJECT_DISPLAY_CONFIG = freezeProjectConstants({
  defaultViewMode: PROJECT_VIEW_MODES.GRID,

  defaultSelectionMode: PROJECT_SELECTION_MODES.NONE,

  showSearch: true,

  showFilters: true,

  showSort: true,

  showViewSwitcher: true,

  showPagination: true,

  showProjectStatus: true,

  showProjectCategory: true,

  showMaterial: true,

  showGemstone: true,

  showRevision: true,

  showUpdatedAt: true,

  showProjectActions: true,

  showArchivedProjectsByDefault: false,

  dashboardRecentProjectLimit: 6,

  dashboardRecentActivityLimit: 5,

  useCentralizedTheme: true,

  useWorkspaceThemeTokens: true,

  respectReducedMotion: true,

  supportRtl: true,

  supportResponsiveLayout: true,
});

/* =========================================================
 * 22. Project feature references
 *
 * Existing appConfig.features values remain authoritative.
 *
 * Unknown or missing features are disabled.
 * ======================================================= */

export const PROJECT_FEATURES = freezeProjectConstants({
  MANAGEMENT: "projectManagement",

  WORKSPACE: "cadWorkspace",

  KERNEL: "cadKernel",

  RING_DESIGNER: "ringDesigner",

  GEMSTONE_LIBRARY: "gemstoneLibrary",

  SETTING_BUILDER: "settingBuilder",

  MANUFACTURING_VALIDATION: "manufacturingValidation",

  IMPORT: "cadImport",

  EXPORT: "cadExport",

  VERSIONING: "projectVersioning",

  COLLABORATION: "collaboration",

  AUTHENTICATION: "authentication",

  BACKEND_API: "backendApi",

  MOCK_DATA: "mockData",

  VIEWPORT: "viewport3D",

  GEOMETRY_WORKER: "geometryWorker",

  GEOMETRY_CACHE: "geometryCache",

  LOCAL_RECOVERY: "localRecovery",

  AUTOSAVE: "autosave",
});

export function isProjectFeatureEnabled(feature, config = appConfig) {
  if (typeof feature !== "string" || !feature) {
    return false;
  }

  return config?.features?.[feature] === true;
}

/* =========================================================
 * 23. Project implementation capabilities
 *
 * Separate feature flags from implemented capabilities.
 *
 * Enabling a feature flag must not automatically enable
 * an operation that has not been implemented.
 * ======================================================= */

export const PROJECT_IMPLEMENTATION_CAPABILITIES = freezeProjectConstants({
  listProjects: false,

  viewProject: false,

  createProject: false,

  editProject: false,

  duplicateProject: false,

  archiveProject: false,

  restoreProject: false,

  deleteProject: false,

  permanentlyDeleteProject: false,

  favoriteProject: false,

  openCadWorkspace: false,

  createRevision: false,

  viewRevisionHistory: false,

  restoreRevision: false,

  submitReview: false,

  withdrawReview: false,

  approveProject: false,

  rejectProject: false,

  reviseProject: false,

  importProject: false,

  exportProject: false,

  productionExport: false,

  shareProject: false,

  downloadProject: false,

  backendPersistence: false,

  exactGeometry: false,

  manufacturingValidation: false,
});

/* =========================================================
 * 24. Project action metadata
 *
 * iconKey values are semantic identifiers.
 *
 * UI components must map them through the existing
 * iconRegistry or a verified icon adapter.
 *
 * Colors use Material UI semantic palette names.
 * ======================================================= */

export const PROJECT_ACTION_METADATA = freezeProjectConstants({
  [PROJECT_ACTIONS.CREATE]: {
    label: "New project",

    iconKey: "add",

    permission: PROJECT_PERMISSIONS.CREATE,

    feature: PROJECT_FEATURES.MANAGEMENT,

    capability: "createProject",

    color: "primary",

    requiresConfirmation: false,
  },

  [PROJECT_ACTIONS.VIEW]: {
    label: "View details",

    iconKey: "visibility",

    permission: PROJECT_PERMISSIONS.READ,

    feature: PROJECT_FEATURES.MANAGEMENT,

    capability: "viewProject",

    color: "default",

    requiresConfirmation: false,
  },

  [PROJECT_ACTIONS.OPEN_WORKSPACE]: {
    label: "Open workspace",

    iconKey: "view-in-ar",

    permission: PROJECT_PERMISSIONS.WORKSPACE_ACCESS,

    feature: PROJECT_FEATURES.WORKSPACE,

    capability: "openCadWorkspace",

    color: "primary",

    requiresConfirmation: false,
  },

  [PROJECT_ACTIONS.EDIT]: {
    label: "Edit project",

    iconKey: "edit",

    permission: PROJECT_PERMISSIONS.UPDATE,

    feature: PROJECT_FEATURES.MANAGEMENT,

    capability: "editProject",

    color: "default",

    requiresConfirmation: false,
  },

  [PROJECT_ACTIONS.SAVE]: {
    label: "Save project",

    iconKey: "save",

    permission: PROJECT_PERMISSIONS.UPDATE,

    feature: PROJECT_FEATURES.MANAGEMENT,

    capability: "editProject",

    color: "primary",

    requiresConfirmation: false,
  },

  [PROJECT_ACTIONS.RENAME]: {
    label: "Rename project",

    iconKey: "edit",

    permission: PROJECT_PERMISSIONS.UPDATE,

    feature: PROJECT_FEATURES.MANAGEMENT,

    capability: "editProject",

    color: "default",

    requiresConfirmation: false,
  },

  [PROJECT_ACTIONS.DUPLICATE]: {
    label: "Duplicate project",

    iconKey: "content-copy",

    permission: PROJECT_PERMISSIONS.DUPLICATE,

    feature: PROJECT_FEATURES.MANAGEMENT,

    capability: "duplicateProject",

    color: "default",

    requiresConfirmation: false,
  },

  [PROJECT_ACTIONS.START_DESIGN]: {
    label: "Start design",

    iconKey: "edit",

    permission: PROJECT_PERMISSIONS.UPDATE,

    feature: PROJECT_FEATURES.MANAGEMENT,

    capability: "editProject",

    color: "primary",

    requiresConfirmation: false,
  },

  [PROJECT_ACTIONS.SUBMIT_REVIEW]: {
    label: "Submit for review",

    iconKey: "send",

    permission: PROJECT_PERMISSIONS.SUBMIT_REVIEW,

    feature: PROJECT_FEATURES.MANAGEMENT,

    capability: "submitReview",

    color: "primary",

    requiresConfirmation: true,
  },

  [PROJECT_ACTIONS.WITHDRAW_REVIEW]: {
    label: "Withdraw review",

    iconKey: "undo",

    permission: PROJECT_PERMISSIONS.WITHDRAW_REVIEW,

    feature: PROJECT_FEATURES.MANAGEMENT,

    capability: "withdrawReview",

    color: "warning",

    requiresConfirmation: true,
  },

  [PROJECT_ACTIONS.APPROVE]: {
    label: "Approve project",

    iconKey: "check-circle",

    permission: PROJECT_PERMISSIONS.APPROVE,

    feature: PROJECT_FEATURES.MANAGEMENT,

    capability: "approveProject",

    color: "success",

    requiresConfirmation: true,
  },

  [PROJECT_ACTIONS.REJECT]: {
    label: "Reject project",

    iconKey: "cancel",

    permission: PROJECT_PERMISSIONS.REJECT,

    feature: PROJECT_FEATURES.MANAGEMENT,

    capability: "rejectProject",

    color: "error",

    requiresConfirmation: true,

    requiresComment: true,
  },

  [PROJECT_ACTIONS.REVISE]: {
    label: "Create working revision",

    iconKey: "history",

    permission: PROJECT_PERMISSIONS.REVISE,

    feature: PROJECT_FEATURES.VERSIONING,

    capability: "reviseProject",

    color: "primary",

    requiresConfirmation: true,
  },

  [PROJECT_ACTIONS.CREATE_REVISION]: {
    label: "Create revision",

    iconKey: "layers",

    permission: PROJECT_PERMISSIONS.REVISION_CREATE,

    feature: PROJECT_FEATURES.VERSIONING,

    capability: "createRevision",

    color: "primary",

    requiresConfirmation: false,
  },

  [PROJECT_ACTIONS.VIEW_HISTORY]: {
    label: "Revision history",

    iconKey: "history",

    permission: PROJECT_PERMISSIONS.REVISION_READ,

    feature: PROJECT_FEATURES.VERSIONING,

    capability: "viewRevisionHistory",

    color: "default",

    requiresConfirmation: false,
  },

  [PROJECT_ACTIONS.RESTORE_REVISION]: {
    label: "Restore revision",

    iconKey: "restore",

    permission: PROJECT_PERMISSIONS.REVISION_RESTORE,

    feature: PROJECT_FEATURES.VERSIONING,

    capability: "restoreRevision",

    color: "warning",

    requiresConfirmation: true,

    requiresComment: true,
  },

  [PROJECT_ACTIONS.ARCHIVE]: {
    label: "Archive project",

    iconKey: "archive",

    permission: PROJECT_PERMISSIONS.ARCHIVE,

    feature: PROJECT_FEATURES.MANAGEMENT,

    capability: "archiveProject",

    color: "warning",

    requiresConfirmation: true,

    destructive: false,
  },

  [PROJECT_ACTIONS.RESTORE]: {
    label: "Restore project",

    iconKey: "restore",

    permission: PROJECT_PERMISSIONS.RESTORE,

    feature: PROJECT_FEATURES.MANAGEMENT,

    capability: "restoreProject",

    color: "primary",

    requiresConfirmation: true,
  },

  [PROJECT_ACTIONS.DELETE]: {
    label: "Delete project",

    iconKey: "delete",

    permission: PROJECT_PERMISSIONS.DELETE,

    feature: PROJECT_FEATURES.MANAGEMENT,

    capability: "deleteProject",

    color: "error",

    requiresConfirmation: true,

    destructive: true,
  },

  [PROJECT_ACTIONS.PERMANENT_DELETE]: {
    label: "Permanently delete project",

    iconKey: "delete-forever",

    permission: PROJECT_PERMISSIONS.PERMANENT_DELETE,

    feature: PROJECT_FEATURES.MANAGEMENT,

    capability: "permanentlyDeleteProject",

    color: "error",

    requiresConfirmation: true,

    requiresTypedConfirmation: true,

    destructive: true,
  },

  [PROJECT_ACTIONS.IMPORT]: {
    label: "Import design",

    iconKey: "file-upload",

    permission: PROJECT_PERMISSIONS.IMPORT,

    feature: PROJECT_FEATURES.IMPORT,

    capability: "importProject",

    color: "primary",

    requiresConfirmation: false,
  },

  [PROJECT_ACTIONS.EXPORT]: {
    label: "Export design",

    iconKey: "file-download",

    permission: PROJECT_PERMISSIONS.EXPORT,

    feature: PROJECT_FEATURES.EXPORT,

    capability: "exportProject",

    color: "default",

    requiresConfirmation: false,
  },

  [PROJECT_ACTIONS.PRODUCTION_EXPORT]: {
    label: "Production export",

    iconKey: "precision-manufacturing",

    permission: PROJECT_PERMISSIONS.PRODUCTION_EXPORT,

    feature: PROJECT_FEATURES.EXPORT,

    capability: "productionExport",

    color: "primary",

    requiresConfirmation: true,

    requiresApprovedRevision: true,

    requiresGeometryValidation: true,
  },

  [PROJECT_ACTIONS.SHARE]: {
    label: "Share project",

    iconKey: "share",

    permission: PROJECT_PERMISSIONS.SHARE,

    feature: PROJECT_FEATURES.COLLABORATION,

    capability: "shareProject",

    color: "default",

    requiresConfirmation: false,
  },

  [PROJECT_ACTIONS.DOWNLOAD]: {
    label: "Download file",

    iconKey: "download",

    permission: PROJECT_PERMISSIONS.DOWNLOAD,

    feature: PROJECT_FEATURES.EXPORT,

    capability: "downloadProject",

    color: "default",

    requiresConfirmation: false,
  },

  [PROJECT_ACTIONS.REFRESH]: {
    label: "Refresh projects",

    iconKey: "refresh",

    permission: PROJECT_PERMISSIONS.READ,

    feature: PROJECT_FEATURES.MANAGEMENT,

    capability: "listProjects",

    color: "default",

    requiresConfirmation: false,
  },
});

/* =========================================================
 * 25. Project actions by lifecycle status
 *
 * These lists are presentation candidates only.
 *
 * They must still be evaluated against:
 * - Feature flags
 * - Implemented capabilities
 * - Explicit permissions
 * - Project ownership/access
 * - Current revision state
 * - Registered routes
 * - Backend authorization
 * ======================================================= */

export const PROJECT_ACTIONS_BY_STATUS = freezeProjectConstants({
  [PROJECT_STATUSES.DRAFT]: [
    PROJECT_ACTIONS.VIEW,

    PROJECT_ACTIONS.OPEN_WORKSPACE,

    PROJECT_ACTIONS.EDIT,

    PROJECT_ACTIONS.RENAME,

    PROJECT_ACTIONS.DUPLICATE,

    PROJECT_ACTIONS.START_DESIGN,

    PROJECT_ACTIONS.CREATE_REVISION,

    PROJECT_ACTIONS.VIEW_HISTORY,

    PROJECT_ACTIONS.ARCHIVE,
  ],

  [PROJECT_STATUSES.IN_PROGRESS]: [
    PROJECT_ACTIONS.VIEW,

    PROJECT_ACTIONS.OPEN_WORKSPACE,

    PROJECT_ACTIONS.EDIT,

    PROJECT_ACTIONS.RENAME,

    PROJECT_ACTIONS.DUPLICATE,

    PROJECT_ACTIONS.CREATE_REVISION,

    PROJECT_ACTIONS.VIEW_HISTORY,

    PROJECT_ACTIONS.RESTORE_REVISION,

    PROJECT_ACTIONS.SUBMIT_REVIEW,

    PROJECT_ACTIONS.EXPORT,

    PROJECT_ACTIONS.ARCHIVE,
  ],

  [PROJECT_STATUSES.IN_REVIEW]: [
    PROJECT_ACTIONS.VIEW,

    PROJECT_ACTIONS.VIEW_HISTORY,

    PROJECT_ACTIONS.APPROVE,

    PROJECT_ACTIONS.REJECT,

    PROJECT_ACTIONS.WITHDRAW_REVIEW,
  ],

  [PROJECT_STATUSES.APPROVED]: [
    PROJECT_ACTIONS.VIEW,

    PROJECT_ACTIONS.DUPLICATE,

    PROJECT_ACTIONS.VIEW_HISTORY,

    PROJECT_ACTIONS.REVISE,

    PROJECT_ACTIONS.EXPORT,

    PROJECT_ACTIONS.PRODUCTION_EXPORT,

    PROJECT_ACTIONS.SHARE,

    PROJECT_ACTIONS.ARCHIVE,
  ],

  [PROJECT_STATUSES.REJECTED]: [
    PROJECT_ACTIONS.VIEW,

    PROJECT_ACTIONS.VIEW_HISTORY,

    PROJECT_ACTIONS.REVISE,

    PROJECT_ACTIONS.ARCHIVE,
  ],

  [PROJECT_STATUSES.ARCHIVED]: [
    PROJECT_ACTIONS.VIEW,

    PROJECT_ACTIONS.VIEW_HISTORY,

    PROJECT_ACTIONS.RESTORE,

    PROJECT_ACTIONS.DELETE,
  ],
});

/* =========================================================
 * 26. Project deletion policy
 *
 * Archive and delete are separate operations.
 *
 * Archived projects retain their revision history.
 * Permanent deletion is not implemented in Phase 3.1.1.
 * ======================================================= */

export const PROJECT_DELETION_POLICY = freezeProjectConstants({
  defaultDeletionMode: "soft-delete",

  requireArchivedProject: true,

  requireConfirmation: true,

  requirePermission: true,

  requireAuditRecord: true,

  preserveApprovedRevisions: true,

  preserveProductionExportHistory: true,

  allowPermanentDeletion: false,

  permanentDeletionRequiresTypedConfirmation: true,

  permanentDeletionRequiresServerAuthorization: true,

  automaticDeletionEnabled: false,

  retentionPeriodDays: null,
});

/* =========================================================
 * 27. Project route references
 *
 * These are semantic route keys, not registered URLs.
 *
 * Actual route paths must be resolved from routes.js
 * and the application's registered route manifest.
 *
 * No route is registered or enabled by this file.
 * ======================================================= */

export const PROJECT_ROUTE_KEYS = freezeProjectConstants({
  DASHBOARD: "dashboard",

  PROJECT_LIST: "project-list",

  PROJECT_CREATE: "project-create",

  PROJECT_DETAILS: "project-details",

  PROJECT_EDIT: "project-edit",

  PROJECT_HISTORY: "project-history",

  PROJECT_WORKSPACE: "project-workspace",

  PROJECT_IMPORT: "project-import",

  PROJECT_EXPORT: "project-export",
});

export const PROJECT_ROUTE_POLICY = freezeProjectConstants({
  requireRegisteredRoute: true,

  requireFeatureFlag: true,

  requireExplicitRouteMapping: true,

  allowUnknownRoutes: false,

  allowExternalNavigation: false,

  allowAutomaticRouteRegistration: false,
});

/* =========================================================
 * 28. CAD workspace references
 *
 * Canonical unit values are based on the established
 * Phase 1 conventions.
 *
 * These references must be verified against units.js.
 *
 * Geometry tolerances, model dimension limits and
 * kernel-specific settings remain centralized in
 * cadConstants.js.
 * ======================================================= */

export const PROJECT_CANONICAL_UNIT_REFERENCES = freezeProjectConstants({
  length: "mm",

  angle: "rad",

  area: "mm2",

  volume: "mm3",

  mass: "g",

  density: "g/cm3",

  gemstoneWeight: "ct",
});

export const PROJECT_WORKSPACE_MODES = freezeProjectConstants({
  DESIGN: "design",

  REVIEW: "review",

  READ_ONLY: "read-only",
});

export const PROJECT_WORKSPACE_CONFIG = freezeProjectConstants({
  defaultMode: PROJECT_WORKSPACE_MODES.DESIGN,

  canonicalUnits: PROJECT_CANONICAL_UNIT_REFERENCES,

  requireWorkspaceFeature: true,

  requireRegisteredRoute: true,

  requireProjectAccess: true,

  requireSavedProject: true,

  requireExactKernelForCadOperations: true,

  useCentralizedCadConstants: true,

  useCentralizedWorkspaceStore: true,

  useCentralizedWorkspaceTokens: true,

  useGeometryWorker: true,

  useFeatureGraph: true,

  preserveExactGeometryAuthority: true,

  previewMeshIsAuthoritative: false,

  allowEditingApprovedRevision: false,

  allowEditingSubmittedRevision: false,

  autoInitializeKernel: false,

  autoCreateGeometryWorker: false,

  geometryTolerance: null,

  maximumModelDimension: null,
});

/* =========================================================
 * 29. Project recovery and autosave policy
 *
 * Existing recoveryStore and workspaceStore remain
 * responsible for actual persistence and recovery.
 *
 * Do not introduce new storage keys or independent
 * autosave timers from this constants module.
 * ======================================================= */

export const PROJECT_RECOVERY_CONFIG = freezeProjectConstants({
  recoveryFeature: PROJECT_FEATURES.LOCAL_RECOVERY,

  autosaveFeature: PROJECT_FEATURES.AUTOSAVE,

  useExistingRecoveryStore: true,

  useExistingWorkspaceStore: true,

  useExistingStorageKeys: true,

  createIndependentAutosaveTimer: false,

  restoreCreatesWorkingRevision: true,

  overwriteApprovedRevision: false,

  requireProjectIdentityMatch: true,

  requireRevisionIdentityMatch: true,

  requireSchemaCompatibility: true,

  automaticallyDiscardRecovery: false,
});

/* =========================================================
 * 30. Project creation defaults
 *
 * These are project form defaults, not persisted
 * database records.
 *
 * IDs, ownership, timestamps and revision identities
 * must be assigned by the appropriate repository.
 *
 * The future projectConfig.js must adapt these values
 * to the existing project.schema.js contract.
 * ======================================================= */

export const PROJECT_CREATION_DEFAULTS = freezeProjectConstants({
  name: "",

  description: "",

  category: PROJECT_CATEGORIES.RING,

  type: PROJECT_TYPES.SOLITAIRE_RING,

  status: PROJECT_STATUSES.DRAFT,

  creationSource: PROJECT_CREATION_SOURCES.BLANK,

  materialId: null,

  materialReference: null,

  gemstoneId: null,

  gemstoneReference: null,

  settingId: null,

  settingReference: null,

  templateId: null,

  sourceProjectId: null,

  sourceRevisionId: null,

  tags: [],

  notes: "",

  favorite: false,

  revision: PROJECT_REVISION_CONFIG.initialRevisionNumber,
});

export const PROJECT_RECORD_DEFAULTS = freezeProjectConstants({
  id: null,

  projectCode: null,

  ownerId: null,

  createdBy: null,

  updatedBy: null,

  createdAt: null,

  updatedAt: null,

  archivedAt: null,

  archivedBy: null,

  previousStatus: null,

  deletedAt: null,

  deletedBy: null,

  currentRevisionId: null,

  approvedRevisionId: null,

  geometryReference: null,

  thumbnailReference: null,

  validationReference: null,

  geometryStatus: PROJECT_GEOMETRY_STATUSES.NOT_GENERATED,

  validationStatus: PROJECT_VALIDATION_STATUSES.NOT_VALIDATED,

  exportStatus: PROJECT_EXPORT_STATUSES.NOT_REQUESTED,

  isMock: false,
});

/* =========================================================
 * 31. Project data sources
 * ======================================================= */

export const PROJECT_DATA_SOURCES = freezeProjectConstants({
  MOCK: "mock",

  LOCAL: "local",

  API: "api",

  UNAVAILABLE: "unavailable",
});

export const PROJECT_REPOSITORY_MODES = freezeProjectConstants({
  READ_ONLY: "read-only",

  READ_WRITE: "read-write",

  DISABLED: "disabled",
});

/* =========================================================
 * 32. Mock project configuration
 *
 * Mock project records must never be mistaken for
 * real user projects.
 *
 * No mock repository is created by this module.
 *
 * Simulated latency is a development-only option.
 * ======================================================= */

export const PROJECT_MOCK_CONFIG = freezeProjectConstants({
  feature: PROJECT_FEATURES.MOCK_DATA,

  source: PROJECT_DATA_SOURCES.MOCK,

  initialRepositoryMode: PROJECT_REPOSITORY_MODES.READ_ONLY,

  idPrefix: "demo-project-",

  revisionIdPrefix: "demo-revision-",

  activityIdPrefix: "demo-activity-",

  materialIdPrefix: "demo-material-",

  gemstoneIdPrefix: "demo-gemstone-",

  requireMockIndicator: true,

  showMockDataNotice: true,

  allowInMemoryMutations: false,

  allowPersistentMutations: false,

  allowBackendRequests: false,

  allowAutomaticApiFallback: false,

  allowRealProjectMerge: false,

  allowMockApprovalAsRealApproval: false,

  allowProductionExport: false,

  allowRealGeometryClaims: false,

  simulateLatency: false,

  simulatedLatencyMs: 0,

  simulateErrors: false,

  simulatedErrorRate: 0,

  persistAcrossReloads: false,

  storageKey: null,
});

/* =========================================================
 * 33. Project repository configuration
 * ======================================================= */

export const PROJECT_REPOSITORY_CONFIG = freezeProjectConstants({
  defaultSource: PROJECT_DATA_SOURCES.UNAVAILABLE,

  requireExplicitRepository: true,

  preferVerifiedApiRepository: true,

  allowMockRepository: true,

  allowSilentMockFallback: false,

  allowMixingDataSources: false,

  useExistingApiClient: true,

  useExistingQueryClient: true,

  useExistingStorageService: true,

  createIndependentQueryClient: false,

  createIndependentApiClient: false,

  backendImplementationAvailable: false,

  apiEndpoints: null,

  queryKeys: null,

  persistenceEnabled: false,
});

/* =========================================================
 * 34. Project activity types
 * ======================================================= */

export const PROJECT_ACTIVITY_TYPES = freezeProjectConstants({
  CREATED: "project-created",

  UPDATED: "project-updated",

  RENAMED: "project-renamed",

  DUPLICATED: "project-duplicated",

  ARCHIVED: "project-archived",

  RESTORED: "project-restored",

  DELETED: "project-deleted",

  REVISION_CREATED: "revision-created",

  REVISION_RESTORED: "revision-restored",

  REVIEW_SUBMITTED: "review-submitted",

  REVIEW_WITHDRAWN: "review-withdrawn",

  APPROVED: "project-approved",

  REJECTED: "project-rejected",

  IMPORTED: "project-imported",

  EXPORTED: "project-exported",

  RECOVERED: "project-recovered",

  VALIDATED: "project-validated",
});

export const PROJECT_ACTIVITY_CONFIG = freezeProjectConstants({
  defaultLimit: 10,

  dashboardLimit: PROJECT_DISPLAY_CONFIG.dashboardRecentActivityLimit,

  defaultSort: PROJECT_SORT_DIRECTIONS.DESC,

  requireActorReference: true,

  requireProjectReference: true,

  requireTimestamp: true,

  requireDataSource: true,

  immutableAuditRecords: true,

  showMockIndicator: true,

  allowClientGeneratedAuthoritativeAudit: false,
});

/* =========================================================
 * 35. Project operation states
 * ======================================================= */

export const PROJECT_OPERATION_STATES = freezeProjectConstants({
  IDLE: "idle",

  LOADING: "loading",

  SUCCESS: "success",

  ERROR: "error",

  CANCELLED: "cancelled",
});

export const PROJECT_OPERATION_TYPES = freezeProjectConstants({
  FETCH_LIST: "fetch-list",

  FETCH_DETAILS: "fetch-details",

  FETCH_STATISTICS: "fetch-statistics",

  CREATE: "create",

  UPDATE: "update",

  DUPLICATE: "duplicate",

  ARCHIVE: "archive",

  RESTORE: "restore",

  DELETE: "delete",

  FETCH_HISTORY: "fetch-history",

  CREATE_REVISION: "create-revision",

  RESTORE_REVISION: "restore-revision",

  CHANGE_STATUS: "change-status",
});

/* =========================================================
 * 36. Project error codes
 * ======================================================= */

export const PROJECT_ERROR_CODES = freezeProjectConstants({
  UNKNOWN: "PROJECT_UNKNOWN_ERROR",

  NOT_FOUND: "PROJECT_NOT_FOUND",

  INVALID_ID: "PROJECT_INVALID_ID",

  INVALID_DATA: "PROJECT_INVALID_DATA",

  VALIDATION_FAILED: "PROJECT_VALIDATION_FAILED",

  PERMISSION_DENIED: "PROJECT_PERMISSION_DENIED",

  FEATURE_DISABLED: "PROJECT_FEATURE_DISABLED",

  CAPABILITY_UNAVAILABLE: "PROJECT_CAPABILITY_UNAVAILABLE",

  ROUTE_UNAVAILABLE: "PROJECT_ROUTE_UNAVAILABLE",

  INVALID_STATUS: "PROJECT_INVALID_STATUS",

  INVALID_TRANSITION: "PROJECT_INVALID_TRANSITION",

  PROJECT_LOCKED: "PROJECT_LOCKED",

  PROJECT_ARCHIVED: "PROJECT_ARCHIVED",

  DUPLICATE_NAME: "PROJECT_DUPLICATE_NAME",

  REVISION_NOT_FOUND: "PROJECT_REVISION_NOT_FOUND",

  REVISION_CONFLICT: "PROJECT_REVISION_CONFLICT",

  REVISION_LOCKED: "PROJECT_REVISION_LOCKED",

  GEOMETRY_NOT_READY: "PROJECT_GEOMETRY_NOT_READY",

  VALIDATION_REQUIRED: "PROJECT_VALIDATION_REQUIRED",

  APPROVAL_REQUIRED: "PROJECT_APPROVAL_REQUIRED",

  REPOSITORY_UNAVAILABLE: "PROJECT_REPOSITORY_UNAVAILABLE",

  MOCK_OPERATION_UNAVAILABLE: "PROJECT_MOCK_OPERATION_UNAVAILABLE",

  SCHEMA_CONTRACT_UNVERIFIED: "PROJECT_SCHEMA_CONTRACT_UNVERIFIED",

  OPERATION_CANCELLED: "PROJECT_OPERATION_CANCELLED",
});

/* =========================================================
 * 37. Project notification messages
 *
 * These are reusable message constants.
 *
 * NotificationProvider remains responsible for
 * displaying notifications.
 *
 * Success messages must only be displayed after
 * successful operation completion.
 * ======================================================= */

export const PROJECT_NOTIFICATION_MESSAGES = freezeProjectConstants({
  CREATE_SUCCESS: "Project created successfully.",

  CREATE_ERROR: "Unable to create the project.",

  UPDATE_SUCCESS: "Project updated successfully.",

  UPDATE_ERROR: "Unable to update the project.",

  DUPLICATE_SUCCESS: "Project duplicated successfully.",

  DUPLICATE_ERROR: "Unable to duplicate the project.",

  ARCHIVE_SUCCESS: "Project archived successfully.",

  ARCHIVE_ERROR: "Unable to archive the project.",

  RESTORE_SUCCESS: "Project restored successfully.",

  RESTORE_ERROR: "Unable to restore the project.",

  DELETE_SUCCESS: "Project deleted successfully.",

  DELETE_ERROR: "Unable to delete the project.",

  REVISION_CREATE_SUCCESS: "Project revision created successfully.",

  REVISION_CREATE_ERROR: "Unable to create the project revision.",

  REVISION_RESTORE_SUCCESS: "Project revision restored as a new revision.",

  REVISION_RESTORE_ERROR: "Unable to restore the project revision.",

  FETCH_ERROR: "Unable to load projects.",

  PERMISSION_DENIED: "You do not have permission to perform this action.",

  FEATURE_UNAVAILABLE:
    "This feature will be available in a later development phase.",

  MOCK_DATA_NOTICE: "You are viewing demonstration project data.",

  MOCK_CREATE_SUCCESS: "Demonstration project created in memory.",

  MOCK_UPDATE_SUCCESS: "Demonstration project updated in memory.",

  MOCK_CHANGES_NOT_PERSISTED:
    "Demonstration changes are not saved permanently.",
});

/* =========================================================
 * 38. Project confirmation configuration
 *
 * Semantic confirmation configuration.
 *
 * The future UI adapter must map these values to
 * the verified ConfirmDialog component contract.
 * ======================================================= */

export const PROJECT_CONFIRMATION_CONFIG = freezeProjectConstants({
  archive: {
    title: "Archive project?",

    description:
      "The project will be removed from active project views. Its revision history will be retained.",

    confirmLabel: "Archive project",

    cancelLabel: "Cancel",

    severity: "warning",

    destructive: false,
  },

  restore: {
    title: "Restore project?",

    description:
      "The project will be restored to its recorded previous status.",

    confirmLabel: "Restore project",

    cancelLabel: "Cancel",

    severity: "primary",

    destructive: false,
  },

  delete: {
    title: "Delete project?",

    description:
      "The archived project will be marked as deleted according to the project retention policy.",

    confirmLabel: "Delete project",

    cancelLabel: "Cancel",

    severity: "error",

    destructive: true,
  },

  permanentDelete: {
    title: "Permanently delete project?",

    description:
      "This operation may permanently remove project data and cannot be undone.",

    confirmLabel: "Permanently delete",

    cancelLabel: "Cancel",

    severity: "error",

    destructive: true,

    requiresTypedConfirmation: true,

    available: false,
  },

  discardChanges: {
    title: "Discard unsaved changes?",

    description: "Unsaved changes to this project form will be lost.",

    confirmLabel: "Discard changes",

    cancelLabel: "Continue editing",

    severity: "warning",

    destructive: true,
  },

  restoreRevision: {
    title: "Restore project revision?",

    description:
      "A new working revision will be created from the selected revision. Existing revision history will be preserved.",

    confirmLabel: "Restore revision",

    cancelLabel: "Cancel",

    severity: "warning",

    destructive: false,
  },
});

/* =========================================================
 * 39. Category utilities
 * ======================================================= */

export function isProjectCategory(value) {
  return typeof value === "string" && PROJECT_CATEGORY_VALUES.includes(value);
}

export function getProjectCategoryMetadata(category) {
  if (!isProjectCategory(category)) {
    return null;
  }

  return PROJECT_CATEGORY_METADATA[category];
}

export function getProjectCategoryLabel(category, fallback = "Uncategorized") {
  return getProjectCategoryMetadata(category)?.label ?? fallback;
}

export function getProjectCategoryOptions() {
  return PROJECT_CATEGORY_OPTIONS;
}

/* =========================================================
 * 40. Project type utilities
 * ======================================================= */

export function isProjectType(value) {
  return typeof value === "string" && PROJECT_TYPE_VALUES.includes(value);
}

export function getProjectTypesByCategory(category) {
  if (!isProjectCategory(category)) {
    return [];
  }

  return [...PROJECT_TYPES_BY_CATEGORY[category]];
}

export function isProjectTypeAllowed(category, type) {
  return (
    isProjectCategory(category) &&
    isProjectType(type) &&
    PROJECT_TYPES_BY_CATEGORY[category].includes(type)
  );
}

export function getDefaultProjectType(category) {
  if (!isProjectCategory(category)) {
    return null;
  }

  return PROJECT_DEFAULT_TYPE_BY_CATEGORY[category] ?? null;
}

export function formatProjectReferenceLabel(value, fallback = "Unknown") {
  if (typeof value !== "string" || !value.trim()) {
    return fallback;
  }

  return value
    .trim()
    .split(/[-_\s]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export function getProjectTypeOptions(category) {
  return getProjectTypesByCategory(category).map((value) => ({
    value,

    label: formatProjectReferenceLabel(value),
  }));
}

/* =========================================================
 * 41. Project status utilities
 * ======================================================= */

export function isProjectStatus(value) {
  return typeof value === "string" && PROJECT_STATUS_VALUES.includes(value);
}

export function getProjectStatusMetadata(status) {
  if (!isProjectStatus(status)) {
    return null;
  }

  return PROJECT_STATUS_METADATA[status];
}

export function getProjectStatusLabel(status, fallback = "Unknown") {
  return getProjectStatusMetadata(status)?.label ?? fallback;
}

export function getProjectStatusColor(status) {
  return getProjectStatusMetadata(status)?.color ?? "default";
}

export function isActiveProjectStatus(status) {
  return PROJECT_ACTIVE_STATUSES.includes(status);
}

export function isEditableProjectStatus(status) {
  return PROJECT_EDITABLE_STATUSES.includes(status);
}

export function isLockedProjectStatus(status) {
  /*
   * Unknown statuses fail closed.
   */

  return !isProjectStatus(status) || PROJECT_LOCKED_STATUSES.includes(status);
}

/* =========================================================
 * 42. Project transition utilities
 *
 * These helpers evaluate lifecycle rules only.
 *
 * They do not execute transitions or authorize users.
 * ======================================================= */

export function getProjectStatusTransitions(status) {
  if (!isProjectStatus(status)) {
    return [];
  }

  return [...PROJECT_STATUS_TRANSITIONS[status]];
}

export function getProjectStatusTransition(
  currentStatus,
  nextStatus,
  { previousStatus = null } = {},
) {
  if (
    !isProjectStatus(currentStatus) ||
    !isProjectStatus(nextStatus) ||
    currentStatus === nextStatus
  ) {
    return null;
  }

  if (currentStatus === PROJECT_STATUSES.ARCHIVED) {
    const validRestore =
      PROJECT_RESTORE_POLICY.allowedPreviousStatuses.includes(previousStatus) &&
      previousStatus === nextStatus;

    if (!validRestore) {
      return null;
    }

    return freezeProjectConstants({
      to: previousStatus,

      action: PROJECT_ACTIONS.RESTORE,

      permission: PROJECT_PERMISSIONS.RESTORE,

      requirements: [
        PROJECT_TRANSITION_REQUIREMENTS.PROJECT_ACCESS,

        PROJECT_TRANSITION_REQUIREMENTS.PREVIOUS_STATUS,

        PROJECT_TRANSITION_REQUIREMENTS.CONFIRMATION,

        PROJECT_TRANSITION_REQUIREMENTS.AUDIT_RECORD,
      ],
    });
  }

  return (
    PROJECT_STATUS_TRANSITIONS[currentStatus].find(
      (transition) => transition.to === nextStatus,
    ) ?? null
  );
}

export function isProjectStatusTransitionAllowed(
  currentStatus,
  nextStatus,
  options,
) {
  return Boolean(
    getProjectStatusTransition(
      currentStatus,

      nextStatus,

      options,
    ),
  );
}

export function getAllowedProjectStatuses(
  currentStatus,
  { previousStatus = null } = {},
) {
  if (currentStatus === PROJECT_STATUSES.ARCHIVED) {
    return PROJECT_RESTORE_POLICY.allowedPreviousStatuses.includes(
      previousStatus,
    )
      ? [previousStatus]
      : [];
  }

  return getProjectStatusTransitions(currentStatus).map(
    (transition) => transition.to,
  );
}

/* =========================================================
 * 43. Material reference utilities
 * ======================================================= */

export function getProjectMaterialOptions() {
  return PROJECT_MATERIAL_OPTIONS;
}

export function getProjectMaterialReference(reference) {
  return (
    PROJECT_MATERIAL_OPTIONS.find((material) => material.value === reference) ??
    null
  );
}

export function isProjectMaterialReference(reference) {
  return Boolean(getProjectMaterialReference(reference));
}

export function getProjectMaterialLabel(reference, fallback = "Not assigned") {
  return getProjectMaterialReference(reference)?.label ?? fallback;
}

export function getProjectMaterialsByFamily(family) {
  return PROJECT_MATERIAL_OPTIONS.filter(
    (material) => material.family === family,
  );
}

/* =========================================================
 * 44. Gemstone reference utilities
 * ======================================================= */

export function getProjectGemstoneTypeOptions() {
  return Object.values(PROJECT_GEMSTONE_TYPES).map((value) => ({
    value,

    label: formatProjectReferenceLabel(value),
  }));
}

export function getProjectGemstoneShapeOptions() {
  return Object.values(PROJECT_GEMSTONE_SHAPES).map((value) => ({
    value,

    label: formatProjectReferenceLabel(value),
  }));
}

export function isProjectGemstoneType(value) {
  return Object.values(PROJECT_GEMSTONE_TYPES).includes(value);
}

export function isProjectGemstoneShape(value) {
  return Object.values(PROJECT_GEMSTONE_SHAPES).includes(value);
}

/* =========================================================
 * 45. Revision utilities
 * ======================================================= */

export function isProjectRevisionNumber(revision) {
  return (
    Number.isSafeInteger(revision) &&
    revision >= PROJECT_REVISION_CONFIG.minimumRevisionNumber &&
    revision <= PROJECT_REVISION_CONFIG.maximumRevisionNumber
  );
}

export function formatProjectRevision(revision, fallback = "—") {
  if (!isProjectRevisionNumber(revision)) {
    return fallback;
  }

  return PROJECT_REVISION_CONFIG.revisionPrefix + revision;
}

export function getNextProjectRevisionNumber(currentRevision) {
  if (!isProjectRevisionNumber(currentRevision)) {
    return null;
  }

  const nextRevision = currentRevision + PROJECT_REVISION_CONFIG.increment;

  return isProjectRevisionNumber(nextRevision) ? nextRevision : null;
}

/* =========================================================
 * 46. Project permission utilities
 *
 * No role is automatically assigned a capability profile.
 *
 * Profile permissions are only one input to future
 * project authorization logic.
 * ======================================================= */

export function isProjectPermission(permission) {
  return (
    typeof permission === "string" &&
    PROJECT_PERMISSION_VALUES.includes(permission)
  );
}

export function isProjectPermissionProfile(profile) {
  return Object.values(PROJECT_PERMISSION_PROFILES).includes(profile);
}

export function getProjectProfilePermissions(profile) {
  if (!isProjectPermissionProfile(profile)) {
    return [];
  }

  return [...PROJECT_PROFILE_PERMISSIONS[profile]];
}

export function resolveProjectPermissionProfile(
  role,
  roleMapping = PROJECT_ROLE_MAPPING_DEFAULTS.roleMapping,
) {
  if (
    typeof role !== "string" ||
    !role ||
    !roleMapping ||
    typeof roleMapping !== "object" ||
    !Object.prototype.hasOwnProperty.call(
      roleMapping,

      role,
    )
  ) {
    return null;
  }

  const profile = roleMapping[role];

  return isProjectPermissionProfile(profile) ? profile : null;
}

export function hasProjectPermission(permissions, permission) {
  if (!Array.isArray(permissions) || !isProjectPermission(permission)) {
    return false;
  }

  return permissions.includes(permission);
}

/* =========================================================
 * 47. Project action utilities
 * ======================================================= */

export function isProjectAction(action) {
  return typeof action === "string" && PROJECT_ACTION_VALUES.includes(action);
}

export function getProjectActionMetadata(action) {
  if (!isProjectAction(action)) {
    return null;
  }

  return PROJECT_ACTION_METADATA[action] ?? null;
}

export function getProjectActionsByStatus(status) {
  if (!isProjectStatus(status)) {
    return [];
  }

  return [...PROJECT_ACTIONS_BY_STATUS[status]];
}

export function getProjectActionPermission(action) {
  return getProjectActionMetadata(action)?.permission ?? null;
}

export function isProjectActionDestructive(action) {
  return getProjectActionMetadata(action)?.destructive === true;
}

export function doesProjectActionRequireConfirmation(action) {
  return getProjectActionMetadata(action)?.requiresConfirmation === true;
}

/* =========================================================
 * 48. Project sorting utilities
 * ======================================================= */

export function getProjectSortOption(value) {
  return PROJECT_SORT_OPTIONS.find((option) => option.value === value) ?? null;
}

export function normalizeProjectSort(value) {
  const sortValue = typeof value === "string" ? value : value?.value;

  const option = getProjectSortOption(sortValue);

  return {
    ...PROJECT_DEFAULT_SORT,

    ...(option ?? {}),
  };
}

/* =========================================================
 * 49. Project pagination utilities
 * ======================================================= */

export function normalizeProjectPage(page) {
  if (!Number.isSafeInteger(page) || page < 0) {
    return PROJECT_PAGINATION_CONFIG.defaultPage;
  }

  return page;
}

export function normalizeProjectPageSize(pageSize) {
  if (
    !Number.isSafeInteger(pageSize) ||
    pageSize < PROJECT_PAGINATION_CONFIG.minimumPageSize ||
    pageSize > PROJECT_PAGINATION_CONFIG.maximumPageSize
  ) {
    return PROJECT_PAGINATION_CONFIG.defaultPageSize;
  }

  return pageSize;
}

export function createProjectPaginationDefaults() {
  return {
    page: PROJECT_PAGINATION_CONFIG.defaultPage,

    pageSize: PROJECT_PAGINATION_CONFIG.defaultPageSize,
  };
}

/* =========================================================
 * 50. Mutable form default factories
 *
 * Immutable constants must not be directly mutated
 * by form components or state management stores.
 *
 * These factories create independent form values.
 * ======================================================= */

export function createProjectFormDefaults({
  category = PROJECT_CREATION_DEFAULTS.category,
} = {}) {
  const resolvedCategory = isProjectCategory(category)
    ? category
    : PROJECT_CREATION_DEFAULTS.category;

  return {
    ...PROJECT_CREATION_DEFAULTS,

    category: resolvedCategory,

    type: getDefaultProjectType(resolvedCategory),

    tags: [],
  };
}

export function createProjectFilterDefaults() {
  return {
    ...PROJECT_DEFAULT_FILTERS,
  };
}

export function createProjectRecordDefaults() {
  return {
    ...PROJECT_RECORD_DEFAULTS,
  };
}

export function createProjectListDefaults() {
  return {
    filters: createProjectFilterDefaults(),

    sort: {
      ...PROJECT_DEFAULT_SORT,
    },

    pagination: createProjectPaginationDefaults(),

    viewMode: PROJECT_DISPLAY_CONFIG.defaultViewMode,

    selectionMode: PROJECT_DISPLAY_CONFIG.defaultSelectionMode,

    selectedIds: [],
  };
}

/* =========================================================
 * 51. Existing application contract adapters
 *
 * Exact named exports are not assumed.
 *
 * The caller must provide an explicitly verified export
 * name from the relevant existing module.
 *
 * No external module objects are modified or frozen.
 * ======================================================= */

const PROJECT_APPLICATION_CONTRACT_MODULES = Object.freeze({
  routes: applicationRoutes,

  roles: applicationRoles,

  units: applicationUnits,

  cad: applicationCadConstants,
});

export function getProjectApplicationContractExports(contract) {
  if (
    typeof contract !== "string" ||
    !Object.prototype.hasOwnProperty.call(
      PROJECT_APPLICATION_CONTRACT_MODULES,

      contract,
    )
  ) {
    return [];
  }

  return Object.keys(PROJECT_APPLICATION_CONTRACT_MODULES[contract]).sort();
}

export function resolveProjectApplicationContract(contract, exportName) {
  if (
    typeof contract !== "string" ||
    typeof exportName !== "string" ||
    !exportName ||
    !Object.prototype.hasOwnProperty.call(
      PROJECT_APPLICATION_CONTRACT_MODULES,

      contract,
    )
  ) {
    return undefined;
  }

  const module = PROJECT_APPLICATION_CONTRACT_MODULES[contract];

  if (
    !Object.prototype.hasOwnProperty.call(
      module,

      exportName,
    )
  ) {
    return undefined;
  }

  return module[exportName];
}

/* =========================================================
 * 52. Project constants configuration validation
 *
 * Internal consistency checks only.
 *
 * Does not validate compatibility with the existing
 * Zod project schema or backend authorization model.
 * ======================================================= */

export function validateProjectConstants() {
  const errors = [];

  const addError = (code, details) => {
    errors.push({
      code,

      ...details,
    });
  };

  /*
   * Validate unique category values.
   */

  if (
    new Set(PROJECT_CATEGORY_VALUES).size !== PROJECT_CATEGORY_VALUES.length
  ) {
    addError(
      "DUPLICATE_PROJECT_CATEGORY",

      {},
    );
  }

  /*
   * Validate unique project type values.
   */

  if (new Set(PROJECT_TYPE_VALUES).size !== PROJECT_TYPE_VALUES.length) {
    addError(
      "DUPLICATE_PROJECT_TYPE",

      {},
    );
  }

  /*
   * Validate category metadata and type mappings.
   */

  const assignedTypes = new Set();

  PROJECT_CATEGORY_VALUES.forEach((category) => {
    if (!PROJECT_CATEGORY_METADATA[category]) {
      addError(
        "MISSING_CATEGORY_METADATA",

        {
          category,
        },
      );
    }

    const types = PROJECT_TYPES_BY_CATEGORY[category] ?? [];

    if (!types.length) {
      addError(
        "MISSING_CATEGORY_TYPES",

        {
          category,
        },
      );
    }

    types.forEach((type) => {
      if (!isProjectType(type)) {
        addError(
          "INVALID_CATEGORY_TYPE",

          {
            category,

            type,
          },
        );
      }

      if (assignedTypes.has(type)) {
        addError(
          "DUPLICATE_TYPE_ASSIGNMENT",

          {
            category,

            type,
          },
        );
      }

      assignedTypes.add(type);
    });

    const defaultType = getDefaultProjectType(category);

    if (
      !isProjectTypeAllowed(
        category,

        defaultType,
      )
    ) {
      addError(
        "INVALID_DEFAULT_PROJECT_TYPE",

        {
          category,

          type: defaultType,
        },
      );
    }
  });

  PROJECT_TYPE_VALUES.forEach((type) => {
    if (!assignedTypes.has(type)) {
      addError(
        "UNASSIGNED_PROJECT_TYPE",

        {
          type,
        },
      );
    }
  });

  /*
   * Validate status metadata.
   */

  PROJECT_STATUS_VALUES.forEach((status) => {
    if (!PROJECT_STATUS_METADATA[status]) {
      addError(
        "MISSING_STATUS_METADATA",

        {
          status,
        },
      );
    }

    if (!Array.isArray(PROJECT_STATUS_TRANSITIONS[status])) {
      addError(
        "MISSING_STATUS_TRANSITIONS",

        {
          status,
        },
      );
    }
  });

  /*
   * Validate lifecycle transitions.
   */

  const validRequirements = Object.values(PROJECT_TRANSITION_REQUIREMENTS);

  Object.entries(PROJECT_STATUS_TRANSITIONS).forEach(([from, transitions]) => {
    transitions.forEach((transition) => {
      if (!isProjectStatus(transition.to) || from === transition.to) {
        addError(
          "INVALID_STATUS_TRANSITION",

          {
            from,

            to: transition.to,
          },
        );
      }

      if (!isProjectAction(transition.action)) {
        addError(
          "INVALID_TRANSITION_ACTION",

          {
            from,

            action: transition.action,
          },
        );
      }

      if (!isProjectPermission(transition.permission)) {
        addError(
          "INVALID_TRANSITION_PERMISSION",

          {
            from,

            permission: transition.permission,
          },
        );
      }

      if (
        getProjectActionPermission(transition.action) !== transition.permission
      ) {
        addError(
          "TRANSITION_PERMISSION_MISMATCH",

          {
            from,

            action: transition.action,
          },
        );
      }

      transition.requirements.forEach((requirement) => {
        if (!validRequirements.includes(requirement)) {
          addError(
            "INVALID_TRANSITION_REQUIREMENT",

            {
              from,

              requirement,
            },
          );
        }
      });
    });
  });

  /*
   * Validate action metadata.
   */

  PROJECT_ACTION_VALUES.forEach((action) => {
    const metadata = getProjectActionMetadata(action);

    if (!metadata) {
      addError(
        "MISSING_ACTION_METADATA",

        {
          action,
        },
      );

      return;
    }

    if (!isProjectPermission(metadata.permission)) {
      addError(
        "INVALID_ACTION_PERMISSION",

        {
          action,
        },
      );
    }

    if (!Object.values(PROJECT_FEATURES).includes(metadata.feature)) {
      addError(
        "INVALID_ACTION_FEATURE",

        {
          action,
        },
      );
    }

    if (
      !Object.prototype.hasOwnProperty.call(
        PROJECT_IMPLEMENTATION_CAPABILITIES,

        metadata.capability,
      )
    ) {
      addError(
        "INVALID_ACTION_CAPABILITY",

        {
          action,

          capability: metadata.capability,
        },
      );
    }

    if (
      metadata.destructive === true &&
      metadata.requiresConfirmation !== true
    ) {
      addError(
        "UNCONFIRMED_DESTRUCTIVE_ACTION",

        {
          action,
        },
      );
    }
  });

  /*
   * Validate action candidates by status.
   */

  Object.entries(PROJECT_ACTIONS_BY_STATUS).forEach(([status, actions]) => {
    if (!isProjectStatus(status)) {
      addError(
        "INVALID_ACTION_STATUS",

        {
          status,
        },
      );
    }

    actions.forEach((action) => {
      if (!isProjectAction(action)) {
        addError(
          "UNKNOWN_STATUS_ACTION",

          {
            status,

            action,
          },
        );
      }
    });
  });

  /*
   * Validate permission profiles.
   */

  Object.entries(PROJECT_PROFILE_PERMISSIONS).forEach(
    ([profile, permissions]) => {
      if (!isProjectPermissionProfile(profile)) {
        addError(
          "INVALID_PERMISSION_PROFILE",

          {
            profile,
          },
        );
      }

      permissions.forEach((permission) => {
        if (!isProjectPermission(permission)) {
          addError(
            "UNKNOWN_PROFILE_PERMISSION",

            {
              profile,

              permission,
            },
          );
        }
      });
    },
  );

  /*
   * Validate default creation configuration.
   */

  if (
    !isProjectTypeAllowed(
      PROJECT_CREATION_DEFAULTS.category,

      PROJECT_CREATION_DEFAULTS.type,
    )
  ) {
    addError(
      "INVALID_PROJECT_CREATION_DEFAULTS",

      {},
    );
  }

  if (PROJECT_CREATION_DEFAULTS.status !== PROJECT_STATUSES.DRAFT) {
    addError(
      "INVALID_INITIAL_PROJECT_STATUS",

      {},
    );
  }

  if (!isProjectRevisionNumber(PROJECT_CREATION_DEFAULTS.revision)) {
    addError(
      "INVALID_INITIAL_REVISION",

      {},
    );
  }

  /*
   * Validate pagination defaults.
   */

  if (
    !PROJECT_PAGINATION_CONFIG.pageSizeOptions.includes(
      PROJECT_PAGINATION_CONFIG.defaultPageSize,
    )
  ) {
    addError(
      "INVALID_DEFAULT_PAGE_SIZE",

      {},
    );
  }

  /*
   * Validate revision protection.
   */

  if (
    PROJECT_REVISION_CONFIG.approvedRevisionImmutable !== true ||
    PROJECT_REVISION_CONFIG.restoreCreatesNewRevision !== true
  ) {
    addError(
      "INVALID_REVISION_PROTECTION",

      {},
    );
  }

  /*
   * Validate mock safety.
   */

  if (
    PROJECT_MOCK_CONFIG.allowProductionExport ||
    PROJECT_MOCK_CONFIG.allowBackendRequests ||
    PROJECT_MOCK_CONFIG.allowRealProjectMerge
  ) {
    addError(
      "UNSAFE_MOCK_CONFIGURATION",

      {},
    );
  }

  return {
    valid: errors.length === 0,

    errors,

    checks: {
      categoryCount: PROJECT_CATEGORY_VALUES.length,

      typeCount: PROJECT_TYPE_VALUES.length,

      statusCount: PROJECT_STATUS_VALUES.length,

      actionCount: PROJECT_ACTION_VALUES.length,

      permissionCount: PROJECT_PERMISSION_VALUES.length,
    },
  };
}

/* =========================================================
 * 53. Project constants diagnostics
 * ======================================================= */

export function getProjectConstantsDiagnostics() {
  const configuration = validateProjectConstants();

  return {
    module: PROJECT_MODULE_NAME,

    version: PROJECT_CONSTANTS_VERSION,

    configuration,

    applicationContracts: {
      routes: getProjectApplicationContractExports("routes"),

      roles: getProjectApplicationContractExports("roles"),

      units: getProjectApplicationContractExports("units"),

      cad: getProjectApplicationContractExports("cad"),
    },

    features: Object.fromEntries(
      Object.entries(PROJECT_FEATURES).map(([key, feature]) => [
        key,

        isProjectFeatureEnabled(feature),
      ]),
    ),

    implementationCapabilities: {
      ...PROJECT_IMPLEMENTATION_CAPABILITIES,
    },

    policies: {
      approvedRevisionImmutable:
        PROJECT_REVISION_CONFIG.approvedRevisionImmutable,

      restoreCreatesNewRevision:
        PROJECT_REVISION_CONFIG.restoreCreatesNewRevision,

      requireRegisteredRoute: PROJECT_ROUTE_POLICY.requireRegisteredRoute,

      unknownRolePolicy: PROJECT_ROLE_MAPPING_DEFAULTS.unknownRolePolicy,

      mockProductionExport: PROJECT_MOCK_CONFIG.allowProductionExport,

      backendPersistence: PROJECT_REPOSITORY_CONFIG.persistenceEnabled,
    },

    verification: {
      existingSchemaContractVerified: false,

      existingRoleMappingVerified: false,

      existingRouteMappingVerified: false,

      existingUnitExportsVerified: false,

      existingCadExportsVerified: false,

      iconRegistryMappingVerified: false,

      statusChipMappingVerified: false,

      lifecyclePolicyApproved: false,

      validationLimitsApproved: false,

      productionBuildVerified: false,

      runtimeVerified: false,

      backendImplemented: false,

      exactGeometryVerified: false,

      manufacturingCertified: false,

      additionalDependencies: false,

      automatedTestingDeferred: true,
    },
  };
}

/* =========================================================
 * 54. Centralized project constants object
 * ======================================================= */

export const PROJECT_CONSTANTS = freezeProjectConstants({
  version: PROJECT_CONSTANTS_VERSION,

  moduleId: PROJECT_MODULE_ID,

  moduleName: PROJECT_MODULE_NAME,

  categories: PROJECT_CATEGORIES,

  categoryMetadata: PROJECT_CATEGORY_METADATA,

  categoryOptions: PROJECT_CATEGORY_OPTIONS,

  types: PROJECT_TYPES,

  typesByCategory: PROJECT_TYPES_BY_CATEGORY,

  defaultTypes: PROJECT_DEFAULT_TYPE_BY_CATEGORY,

  creationSources: PROJECT_CREATION_SOURCES,

  statuses: PROJECT_STATUSES,

  statusMetadata: PROJECT_STATUS_METADATA,

  statusOptions: PROJECT_STATUS_OPTIONS,

  statusTransitions: PROJECT_STATUS_TRANSITIONS,

  activeStatuses: PROJECT_ACTIVE_STATUSES,

  editableStatuses: PROJECT_EDITABLE_STATUSES,

  lockedStatuses: PROJECT_LOCKED_STATUSES,

  restorePolicy: PROJECT_RESTORE_POLICY,

  actions: PROJECT_ACTIONS,

  actionMetadata: PROJECT_ACTION_METADATA,

  actionsByStatus: PROJECT_ACTIONS_BY_STATUS,

  permissions: PROJECT_PERMISSIONS,

  permissionProfiles: PROJECT_PERMISSION_PROFILES,

  profilePermissions: PROJECT_PROFILE_PERMISSIONS,

  roleMappingDefaults: PROJECT_ROLE_MAPPING_DEFAULTS,

  materialFamilies: PROJECT_MATERIAL_FAMILIES,

  materialReferences: PROJECT_MATERIAL_REFERENCES,

  materialOptions: PROJECT_MATERIAL_OPTIONS,

  materialPolicy: PROJECT_MATERIAL_REFERENCE_POLICY,

  gemstoneTypes: PROJECT_GEMSTONE_TYPES,

  gemstoneShapes: PROJECT_GEMSTONE_SHAPES,

  gemstoneOrigins: PROJECT_GEMSTONE_ORIGINS,

  gemstonePolicy: PROJECT_GEMSTONE_REFERENCE_POLICY,

  settingTypes: PROJECT_SETTING_TYPES,

  settingPolicy: PROJECT_SETTING_REFERENCE_POLICY,

  revisionTypes: PROJECT_REVISION_TYPES,

  revisionStatuses: PROJECT_REVISION_STATUSES,

  revisionConfig: PROJECT_REVISION_CONFIG,

  geometryStatuses: PROJECT_GEOMETRY_STATUSES,

  validationStatuses: PROJECT_VALIDATION_STATUSES,

  exportStatuses: PROJECT_EXPORT_STATUSES,

  exportFormats: PROJECT_EXPORT_FORMATS,

  exportPolicy: PROJECT_EXPORT_POLICY,

  validationLimits: PROJECT_VALIDATION_LIMITS,

  validationMessages: PROJECT_VALIDATION_MESSAGES,

  search: PROJECT_SEARCH_CONFIG,

  sortOptions: PROJECT_SORT_OPTIONS,

  defaultSort: PROJECT_DEFAULT_SORT,

  filterFields: PROJECT_FILTER_FIELDS,

  defaultFilters: PROJECT_DEFAULT_FILTERS,

  pagination: PROJECT_PAGINATION_CONFIG,

  viewModes: PROJECT_VIEW_MODES,

  display: PROJECT_DISPLAY_CONFIG,

  features: PROJECT_FEATURES,

  implementationCapabilities: PROJECT_IMPLEMENTATION_CAPABILITIES,

  deletionPolicy: PROJECT_DELETION_POLICY,

  routeKeys: PROJECT_ROUTE_KEYS,

  routePolicy: PROJECT_ROUTE_POLICY,

  workspace: PROJECT_WORKSPACE_CONFIG,

  recovery: PROJECT_RECOVERY_CONFIG,

  creationDefaults: PROJECT_CREATION_DEFAULTS,

  recordDefaults: PROJECT_RECORD_DEFAULTS,

  dataSources: PROJECT_DATA_SOURCES,

  repositoryModes: PROJECT_REPOSITORY_MODES,

  mock: PROJECT_MOCK_CONFIG,

  repository: PROJECT_REPOSITORY_CONFIG,

  activityTypes: PROJECT_ACTIVITY_TYPES,

  activity: PROJECT_ACTIVITY_CONFIG,

  operationStates: PROJECT_OPERATION_STATES,

  operationTypes: PROJECT_OPERATION_TYPES,

  errorCodes: PROJECT_ERROR_CODES,

  notificationMessages: PROJECT_NOTIFICATION_MESSAGES,

  confirmations: PROJECT_CONFIRMATION_CONFIG,
});

/* =========================================================
 * 55. Project constants service
 * ======================================================= */

export const projectConstantsService = Object.freeze({
  version: PROJECT_CONSTANTS_VERSION,

  constants: PROJECT_CONSTANTS,

  isFeatureEnabled: isProjectFeatureEnabled,

  isCategory: isProjectCategory,

  getCategoryMetadata: getProjectCategoryMetadata,

  getCategoryLabel: getProjectCategoryLabel,

  getCategoryOptions: getProjectCategoryOptions,

  isType: isProjectType,

  getTypesByCategory: getProjectTypesByCategory,

  isTypeAllowed: isProjectTypeAllowed,

  getDefaultType: getDefaultProjectType,

  getTypeOptions: getProjectTypeOptions,

  isStatus: isProjectStatus,

  getStatusMetadata: getProjectStatusMetadata,

  getStatusLabel: getProjectStatusLabel,

  getStatusColor: getProjectStatusColor,

  isActiveStatus: isActiveProjectStatus,

  isEditableStatus: isEditableProjectStatus,

  isLockedStatus: isLockedProjectStatus,

  getStatusTransitions: getProjectStatusTransitions,

  getStatusTransition: getProjectStatusTransition,

  isStatusTransitionAllowed: isProjectStatusTransitionAllowed,

  getAllowedStatuses: getAllowedProjectStatuses,

  getMaterialOptions: getProjectMaterialOptions,

  getMaterialReference: getProjectMaterialReference,

  getMaterialLabel: getProjectMaterialLabel,

  getMaterialsByFamily: getProjectMaterialsByFamily,

  getGemstoneTypeOptions: getProjectGemstoneTypeOptions,

  getGemstoneShapeOptions: getProjectGemstoneShapeOptions,

  isRevisionNumber: isProjectRevisionNumber,

  formatRevision: formatProjectRevision,

  getNextRevisionNumber: getNextProjectRevisionNumber,

  isPermission: isProjectPermission,

  getProfilePermissions: getProjectProfilePermissions,

  resolvePermissionProfile: resolveProjectPermissionProfile,

  hasPermission: hasProjectPermission,

  isAction: isProjectAction,

  getActionMetadata: getProjectActionMetadata,

  getActionsByStatus: getProjectActionsByStatus,

  getActionPermission: getProjectActionPermission,

  isActionDestructive: isProjectActionDestructive,

  requiresConfirmation: doesProjectActionRequireConfirmation,

  normalizeSort: normalizeProjectSort,

  normalizePage: normalizeProjectPage,

  normalizePageSize: normalizeProjectPageSize,

  createFormDefaults: createProjectFormDefaults,

  createFilterDefaults: createProjectFilterDefaults,

  createRecordDefaults: createProjectRecordDefaults,

  createPaginationDefaults: createProjectPaginationDefaults,

  createListDefaults: createProjectListDefaults,

  getApplicationContractExports: getProjectApplicationContractExports,

  resolveApplicationContract: resolveProjectApplicationContract,

  validate: validateProjectConstants,

  getDiagnostics: getProjectConstantsDiagnostics,
});

/* =========================================================
 * 56. Default export
 * ======================================================= */

export default PROJECT_CONSTANTS;

/* =========================================================
 * 57. Implementation decisions and limitations
 *
 * 1. Existing application constants are imported through
 *    namespace imports without guessed named exports.
 *
 * 2. The exact existing project.schema.js contract was
 *    unavailable. This module does not replace or
 *    independently enforce that schema.
 *
 * 3. Project lifecycle values follow the Phase 2
 *    dashboard convention and proposed PRD workflow.
 *    Existing schema compatibility requires verification.
 *
 * 4. Project-specific validation limits, material
 *    references, pagination defaults and lifecycle
 *    transition rules are proposed configuration.
 *
 * 5. Permission profiles are not application roles.
 *    Explicit mapping to roles.js is required.
 *
 * 6. Permission helpers do not perform authorization.
 *    Project ownership and server-side authorization
 *    must be enforced separately.
 *
 * 7. All implementation capabilities initially remain
 *    disabled. Future modules must explicitly enable
 *    implemented and verified capabilities.
 *
 * 8. Approved and submitted revisions are immutable.
 *    Revision restoration creates a new revision.
 *
 * 9. Material and gemstone references do not provide
 *    actual densities, weights, prices or geometry.
 *
 * 10. Geometry tolerances and dimension limits remain
 *     owned by the existing centralized CAD constants.
 *
 * 11. Canonical unit references follow Phase 1 conventions
 *     but require comparison with actual units.js exports.
 *
 * 12. Route keys are semantic identifiers, not registered
 *     route paths. No navigation is enabled here.
 *
 * 13. Mock repositories are initially read-only.
 *     Future UI development may explicitly enable
 *     isolated in-memory demonstration mutations.
 *
 * 14. No mock data is written to the backend or merged
 *     with actual project records.
 *
 * 15. Material UI colors and icon keys are semantic
 *     references. Exact iconRegistry and StatusChip
 *     mappings require local verification.
 *
 * 16. No new API client, QueryClient, Redux store,
 *     workspace store, storage keys or workers.
 *
 * 17. No existing Phase 1 or Phase 2 files are modified.
 *
 * 18. No additional dependencies.
 *
 * 19. All test and spec files remain deferred.
 *
 * 20. Local import, schema compatibility, lint and
 *     production build verification remain pending.
 * ======================================================= */

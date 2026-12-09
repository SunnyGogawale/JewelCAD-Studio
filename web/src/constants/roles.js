import { ROUTES } from './routes.js';

// ============================================================
// JEWELCAD STUDIO
// Phase 1 - Step 1.3.2
// Centralized Roles, Permissions and Authorization
// ============================================================

// ============================================================
// 01. IMMUTABILITY UTILITY
// ============================================================

function deepFreeze(value) {
  if (value === null || typeof value !== 'object' || Object.isFrozen(value)) {
    return value;
  }

  for (const nestedValue of Object.values(value)) {
    deepFreeze(nestedValue);
  }

  return Object.freeze(value);
}

// ============================================================
// 02. APPLICATION ROLES
// ============================================================

export const ROLES = Object.freeze({
  OWNER_ADMIN: 'owner_admin',

  DESIGNER: 'designer',

  REVIEWER_MANUFACTURER: 'reviewer_manufacturer',

  VIEWER: 'viewer',
});

export const DEFAULT_ROLE = ROLES.VIEWER;

export const ROLE_VALUES = Object.freeze(Object.values(ROLES));

// ============================================================
// 03. ROLE HIERARCHY
// ============================================================

// Hierarchy represents administrative rank only.
// Permissions must never be inferred from rank.

export const ROLE_HIERARCHY = Object.freeze({
  [ROLES.OWNER_ADMIN]: 100,

  [ROLES.DESIGNER]: 70,

  [ROLES.REVIEWER_MANUFACTURER]: 70,

  [ROLES.VIEWER]: 10,
});

// ============================================================
// 04. ROLE LABELS
// ============================================================

export const ROLE_LABELS = Object.freeze({
  [ROLES.OWNER_ADMIN]: 'Owner / Admin',

  [ROLES.DESIGNER]: 'Designer',

  [ROLES.REVIEWER_MANUFACTURER]: 'Reviewer / Manufacturer',

  [ROLES.VIEWER]: 'Viewer',
});

// ============================================================
// 05. ROLE DESCRIPTIONS
// ============================================================

export const ROLE_DESCRIPTIONS = Object.freeze({
  [ROLES.OWNER_ADMIN]:
    'Manages organization users, projects, libraries, manufacturing profiles and application settings.',

  [ROLES.DESIGNER]:
    'Creates and modifies jewellery CAD designs, manages assigned projects and submits revisions for review.',

  [ROLES.REVIEWER_MANUFACTURER]:
    'Reviews assigned designs, performs manufacturing validation, approves revisions and prepares production exports.',

  [ROLES.VIEWER]:
    'Provides read-only access to authorized projects, designs and approved information.',
});

// ============================================================
// 06. ROLE DISPLAY CONFIGURATION
// ============================================================

export const ROLE_METADATA = deepFreeze({
  [ROLES.OWNER_ADMIN]: {
    label: ROLE_LABELS[ROLES.OWNER_ADMIN],

    description: ROLE_DESCRIPTIONS[ROLES.OWNER_ADMIN],

    color: '#8B5CF6',

    muiColor: 'secondary',

    priority: 100,

    defaultRoute: ROUTES.ADMIN.DASHBOARD,

    assignable: true,
  },

  [ROLES.DESIGNER]: {
    label: ROLE_LABELS[ROLES.DESIGNER],

    description: ROLE_DESCRIPTIONS[ROLES.DESIGNER],

    color: '#0D9488',

    muiColor: 'primary',

    priority: 70,

    defaultRoute: ROUTES.DASHBOARD.ROOT,

    assignable: true,
  },

  [ROLES.REVIEWER_MANUFACTURER]: {
    label: ROLE_LABELS[ROLES.REVIEWER_MANUFACTURER],

    description: ROLE_DESCRIPTIONS[ROLES.REVIEWER_MANUFACTURER],

    color: '#F59E0B',

    muiColor: 'warning',

    priority: 70,

    defaultRoute: ROUTES.DASHBOARD.ROOT,

    assignable: true,
  },

  [ROLES.VIEWER]: {
    label: ROLE_LABELS[ROLES.VIEWER],

    description: ROLE_DESCRIPTIONS[ROLES.VIEWER],

    color: '#64748B',

    muiColor: 'default',

    priority: 10,

    defaultRoute: ROUTES.DASHBOARD.ROOT,

    assignable: true,
  },
});

// ============================================================
// 07. ACCOUNT STATUS
// ============================================================

export const USER_STATUS = Object.freeze({
  ACTIVE: 'active',

  INACTIVE: 'inactive',

  INVITED: 'invited',

  SUSPENDED: 'suspended',

  LOCKED: 'locked',

  ARCHIVED: 'archived',
});

// ============================================================
// 08. PROJECT ACCESS TYPES
// ============================================================

export const PROJECT_ACCESS = Object.freeze({
  OWNER: 'owner',

  EDITOR: 'editor',

  REVIEWER: 'reviewer',

  VIEWER: 'viewer',

  NONE: 'none',
});

// ============================================================
// 09. PROJECT STATUS
// ============================================================

export const PROJECT_STATUS = Object.freeze({
  DRAFT: 'draft',

  IN_REVIEW: 'in_review',

  APPROVED: 'approved',

  REJECTED: 'rejected',

  PRODUCTION_EXPORTED: 'production_exported',

  ARCHIVED: 'archived',
});

// ============================================================
// 10. REVISION STATUS
// ============================================================

export const REVISION_STATUS = Object.freeze({
  DRAFT: 'draft',

  IN_REVIEW: 'in_review',

  APPROVED: 'approved',

  REJECTED: 'rejected',

  SUPERSEDED: 'superseded',

  ARCHIVED: 'archived',
});

// ============================================================
// 11. MANUFACTURING VALIDATION STATUS
// ============================================================

export const VALIDATION_STATUS = Object.freeze({
  PENDING: 'pending',

  RUNNING: 'running',

  PASSED: 'passed',

  WARNING: 'warning',

  FAILED: 'failed',

  UNAVAILABLE: 'unavailable',
});

// ============================================================
// 12. PERMISSION CONSTANTS
// ============================================================

export const PERMISSIONS = deepFreeze({
  // ----------------------------------------------------------
  // 12.01. Dashboard
  // ----------------------------------------------------------

  DASHBOARD: {
    VIEW: 'dashboard:view',

    VIEW_ANALYTICS: 'dashboard:view_analytics',

    VIEW_ORGANIZATION: 'dashboard:view_organization',
  },

  // ----------------------------------------------------------
  // 12.02. Project Management
  // ----------------------------------------------------------

  PROJECTS: {
    VIEW: 'projects:view',

    VIEW_ALL: 'projects:view_all',

    CREATE: 'projects:create',

    EDIT: 'projects:edit',

    EDIT_ALL: 'projects:edit_all',

    DUPLICATE: 'projects:duplicate',

    DELETE: 'projects:delete',

    PERMANENT_DELETE: 'projects:permanent_delete',

    ARCHIVE: 'projects:archive',

    RESTORE: 'projects:restore',

    SHARE: 'projects:share',

    MANAGE_COLLABORATORS: 'projects:manage_collaborators',

    TRANSFER_OWNERSHIP: 'projects:transfer_ownership',

    VIEW_ACTIVITY: 'projects:view_activity',
  },

  // ----------------------------------------------------------
  // 12.03. Project Revisions
  // ----------------------------------------------------------

  REVISIONS: {
    VIEW: 'revisions:view',

    CREATE: 'revisions:create',

    EDIT: 'revisions:edit',

    COMPARE: 'revisions:compare',

    RESTORE: 'revisions:restore',

    DELETE: 'revisions:delete',

    SUBMIT_REVIEW: 'revisions:submit_review',

    WITHDRAW_REVIEW: 'revisions:withdraw_review',
  },

  // ----------------------------------------------------------
  // 12.04. CAD Workspace
  // ----------------------------------------------------------

  WORKSPACE: {
    VIEW: 'workspace:view',

    OPEN: 'workspace:open',

    EDIT: 'workspace:edit',

    SAVE: 'workspace:save',

    AUTOSAVE: 'workspace:autosave',

    RECOVER: 'workspace:recover',

    MANAGE_LAYERS: 'workspace:manage_layers',

    MANAGE_OBJECTS: 'workspace:manage_objects',

    MANAGE_PROPERTIES: 'workspace:manage_properties',

    UNDO_REDO: 'workspace:undo_redo',

    MANAGE_FEATURE_GRAPH: 'workspace:manage_feature_graph',
  },

  // ----------------------------------------------------------
  // 12.05. CAD Modelling
  // ----------------------------------------------------------

  CAD: {
    VIEW_GEOMETRY: 'cad:view_geometry',

    CREATE_GEOMETRY: 'cad:create_geometry',

    EDIT_GEOMETRY: 'cad:edit_geometry',

    DELETE_GEOMETRY: 'cad:delete_geometry',

    TRANSFORM: 'cad:transform',

    DUPLICATE: 'cad:duplicate',

    MIRROR: 'cad:mirror',

    ARRAY: 'cad:array',

    SKETCH: 'cad:sketch',

    CURVES: 'cad:curves',

    EXTRUDE: 'cad:extrude',

    REVOLVE: 'cad:revolve',

    SWEEP: 'cad:sweep',

    LOFT: 'cad:loft',

    FILLET: 'cad:fillet',

    CHAMFER: 'cad:chamfer',

    BOOLEAN_UNION: 'cad:boolean_union',

    BOOLEAN_SUBTRACT: 'cad:boolean_subtract',

    BOOLEAN_INTERSECT: 'cad:boolean_intersect',

    PARAMETRIC_EDIT: 'cad:parametric_edit',

    CONSTRAINTS: 'cad:constraints',

    ENGRAVING: 'cad:engraving',

    REGENERATE: 'cad:regenerate',

    TESSELLATE: 'cad:tessellate',
  },

  // ----------------------------------------------------------
  // 12.06. Jewellery Designers
  // ----------------------------------------------------------

  JEWELLERY: {
    VIEW: 'jewellery:view',

    CREATE: 'jewellery:create',

    EDIT: 'jewellery:edit',

    DELETE: 'jewellery:delete',

    DESIGN_RING: 'jewellery:design_ring',

    DESIGN_EARRING: 'jewellery:design_earring',

    DESIGN_PENDANT: 'jewellery:design_pendant',

    DESIGN_NECKLACE: 'jewellery:design_necklace',

    DESIGN_BRACELET: 'jewellery:design_bracelet',

    DESIGN_BANGLE: 'jewellery:design_bangle',

    CUSTOM_DESIGN: 'jewellery:custom_design',
  },

  // ----------------------------------------------------------
  // 12.07. Gemstone Library
  // ----------------------------------------------------------

  GEMSTONES: {
    VIEW: 'gemstones:view',

    USE: 'gemstones:use',

    CREATE: 'gemstones:create',

    EDIT: 'gemstones:edit',

    DELETE: 'gemstones:delete',

    IMPORT: 'gemstones:import',

    MANAGE_LIBRARY: 'gemstones:manage_library',

    MANAGE_OPTICAL_PROPERTIES: 'gemstones:manage_optical_properties',
  },

  // ----------------------------------------------------------
  // 12.08. Jewellery Setting Builder
  // ----------------------------------------------------------

  SETTINGS_BUILDER: {
    VIEW: 'settings_builder:view',

    CREATE: 'settings_builder:create',

    EDIT: 'settings_builder:edit',

    DELETE: 'settings_builder:delete',

    CREATE_PRONG: 'settings_builder:create_prong',

    CREATE_BEZEL: 'settings_builder:create_bezel',

    CREATE_PAVE: 'settings_builder:create_pave',

    CREATE_CHANNEL: 'settings_builder:create_channel',

    CREATE_FLUSH: 'settings_builder:create_flush',

    CREATE_TENSION: 'settings_builder:create_tension',

    CREATE_HALO: 'settings_builder:create_halo',
  },

  // ----------------------------------------------------------
  // 12.09. Component Library
  // ----------------------------------------------------------

  LIBRARY: {
    VIEW: 'library:view',

    USE: 'library:use',

    CREATE: 'library:create',

    EDIT: 'library:edit',

    DELETE: 'library:delete',

    IMPORT: 'library:import',

    PUBLISH: 'library:publish',

    MANAGE: 'library:manage',
  },

  // ----------------------------------------------------------
  // 12.10. Templates
  // ----------------------------------------------------------

  TEMPLATES: {
    VIEW: 'templates:view',

    USE: 'templates:use',

    CREATE: 'templates:create',

    EDIT: 'templates:edit',

    DELETE: 'templates:delete',

    IMPORT: 'templates:import',

    PUBLISH: 'templates:publish',

    MANAGE: 'templates:manage',
  },

  // ----------------------------------------------------------
  // 12.11. Material Master
  // ----------------------------------------------------------

  MATERIALS: {
    VIEW: 'materials:view',

    USE: 'materials:use',

    CREATE: 'materials:create',

    EDIT: 'materials:edit',

    DELETE: 'materials:delete',

    MANAGE_DENSITIES: 'materials:manage_densities',

    VIEW_PRICING: 'materials:view_pricing',

    MANAGE_PRICING: 'materials:manage_pricing',

    MANAGE_ALLOYS: 'materials:manage_alloys',

    VERIFY_PROPERTIES: 'materials:verify_properties',
  },

  // ----------------------------------------------------------
  // 12.12. Measurement
  // ----------------------------------------------------------

  MEASUREMENT: {
    VIEW: 'measurement:view',

    DISTANCE: 'measurement:distance',

    ANGLE: 'measurement:angle',

    AREA: 'measurement:area',

    VOLUME: 'measurement:volume',

    RING_SIZE: 'measurement:ring_size',

    DIMENSIONS: 'measurement:dimensions',

    SAVE: 'measurement:save',

    EXPORT: 'measurement:export',
  },

  // ----------------------------------------------------------
  // 12.13. Manufacturing
  // ----------------------------------------------------------

  MANUFACTURING: {
    VIEW: 'manufacturing:view',

    VALIDATE: 'manufacturing:validate',

    VIEW_VALIDATION_RESULTS: 'manufacturing:view_validation_results',

    VALIDATE_SOLID: 'manufacturing:validate_solid',

    VALIDATE_WALL_THICKNESS: 'manufacturing:validate_wall_thickness',

    VALIDATE_PRONGS: 'manufacturing:validate_prongs',

    VALIDATE_GEMSTONE_CLEARANCE: 'manufacturing:validate_gemstone_clearance',

    VALIDATE_MESH: 'manufacturing:validate_mesh',

    VALIDATE_PRINTABILITY: 'manufacturing:validate_printability',

    VIEW_PROFILES: 'manufacturing:view_profiles',

    CREATE_PROFILE: 'manufacturing:create_profile',

    EDIT_PROFILE: 'manufacturing:edit_profile',

    DELETE_PROFILE: 'manufacturing:delete_profile',

    VERIFY_PROFILE: 'manufacturing:verify_profile',

    MANAGE_TOLERANCES: 'manufacturing:manage_tolerances',

    VIEW_PRODUCTION_QUEUE: 'manufacturing:view_production_queue',

    CREATE_PRODUCTION_JOB: 'manufacturing:create_production_job',

    CANCEL_PRODUCTION_JOB: 'manufacturing:cancel_production_job',

    MANAGE_PRODUCTION: 'manufacturing:manage_production',
  },

  // ----------------------------------------------------------
  // 12.14. Review and Approval
  // ----------------------------------------------------------

  APPROVALS: {
    VIEW: 'approvals:view',

    REVIEW: 'approvals:review',

    COMMENT: 'approvals:comment',

    REQUEST_CHANGES: 'approvals:request_changes',

    APPROVE: 'approvals:approve',

    REJECT: 'approvals:reject',

    VIEW_HISTORY: 'approvals:view_history',
  },

  // ----------------------------------------------------------
  // 12.15. Weight Calculator
  // ----------------------------------------------------------

  WEIGHT: {
    VIEW: 'weight:view',

    CALCULATE: 'weight:calculate',

    CALCULATE_METAL: 'weight:calculate_metal',

    CALCULATE_GEMSTONE: 'weight:calculate_gemstone',

    SAVE: 'weight:save',

    EXPORT: 'weight:export',
  },

  // ----------------------------------------------------------
  // 12.16. Cost Calculator
  // ----------------------------------------------------------

  COSTING: {
    VIEW: 'costing:view',

    CALCULATE: 'costing:calculate',

    VIEW_RATES: 'costing:view_rates',

    SAVE: 'costing:save',

    EXPORT: 'costing:export',

    MANAGE_RATES: 'costing:manage_rates',

    MANAGE_TAXES: 'costing:manage_taxes',

    MANAGE_MAKING_CHARGES: 'costing:manage_making_charges',
  },

  // ----------------------------------------------------------
  // 12.17. Rendering Studio
  // ----------------------------------------------------------

  RENDERING: {
    VIEW: 'rendering:view',

    PREVIEW: 'rendering:preview',

    CREATE: 'rendering:create',

    EDIT: 'rendering:edit',

    DELETE: 'rendering:delete',

    EXPORT_IMAGE: 'rendering:export_image',

    MANAGE_PRESETS: 'rendering:manage_presets',

    MANAGE_ENVIRONMENTS: 'rendering:manage_environments',

    MANAGE_QUEUE: 'rendering:manage_queue',
  },

  // ----------------------------------------------------------
  // 12.18. CAD Import
  // ----------------------------------------------------------

  IMPORT: {
    VIEW: 'import:view',

    CREATE: 'import:create',

    STEP: 'import:step',

    STL: 'import:stl',

    BREP: 'import:brep',

    OBJ: 'import:obj',

    GLB: 'import:glb',

    GLTF: 'import:gltf',

    VIEW_HISTORY: 'import:view_history',

    CANCEL: 'import:cancel',
  },

  // ----------------------------------------------------------
  // 12.19. CAD Export
  // ----------------------------------------------------------

  EXPORT: {
    VIEW: 'export:view',

    CREATE: 'export:create',

    STEP: 'export:step',

    STL: 'export:stl',

    BREP: 'export:brep',

    OBJ: 'export:obj',

    GLB: 'export:glb',

    PREVIEW: 'export:preview',

    PRODUCTION: 'export:production',

    DOWNLOAD: 'export:download',

    VIEW_HISTORY: 'export:view_history',

    CANCEL: 'export:cancel',
  },

  // ----------------------------------------------------------
  // 12.20. Reports
  // ----------------------------------------------------------

  REPORTS: {
    VIEW: 'reports:view',

    VIEW_PROJECTS: 'reports:view_projects',

    VIEW_MATERIALS: 'reports:view_materials',

    VIEW_WEIGHT: 'reports:view_weight',

    VIEW_COST: 'reports:view_cost',

    VIEW_MANUFACTURING: 'reports:view_manufacturing',

    VIEW_PRODUCTION: 'reports:view_production',

    VIEW_USER_ACTIVITY: 'reports:view_user_activity',

    EXPORT_PDF: 'reports:export_pdf',

    EXPORT_EXCEL: 'reports:export_excel',

    EXPORT_CSV: 'reports:export_csv',

    VIEW_ORGANIZATION: 'reports:view_organization',
  },

  // ----------------------------------------------------------
  // 12.21. User Management
  // ----------------------------------------------------------

  USERS: {
    VIEW: 'users:view',

    CREATE: 'users:create',

    EDIT: 'users:edit',

    INVITE: 'users:invite',

    ACTIVATE: 'users:activate',

    DEACTIVATE: 'users:deactivate',

    SUSPEND: 'users:suspend',

    DELETE: 'users:delete',

    ASSIGN_ROLE: 'users:assign_role',

    RESET_PASSWORD: 'users:reset_password',

    VIEW_ACTIVITY: 'users:view_activity',

    REVOKE_SESSIONS: 'users:revoke_sessions',
  },

  // ----------------------------------------------------------
  // 12.22. Role Management
  // ----------------------------------------------------------

  ROLES: {
    VIEW: 'roles:view',

    ASSIGN: 'roles:assign',

    VIEW_PERMISSIONS: 'roles:view_permissions',
  },

  // ----------------------------------------------------------
  // 12.23. Application Settings
  // ----------------------------------------------------------

  SETTINGS: {
    VIEW: 'settings:view',

    UPDATE_PERSONAL: 'settings:update_personal',

    UPDATE_THEME: 'settings:update_theme',

    UPDATE_UNITS: 'settings:update_units',

    UPDATE_VIEWPORT: 'settings:update_viewport',

    UPDATE_SHORTCUTS: 'settings:update_shortcuts',

    UPDATE_AUTOSAVE: 'settings:update_autosave',

    UPDATE_ORGANIZATION: 'settings:update_organization',

    UPDATE_SECURITY: 'settings:update_security',

    MANAGE_FEATURE_FLAGS: 'settings:manage_feature_flags',
  },

  // ----------------------------------------------------------
  // 12.24. Administration
  // ----------------------------------------------------------

  ADMIN: {
    ACCESS: 'admin:access',

    VIEW_DASHBOARD: 'admin:view_dashboard',

    VIEW_SYSTEM_HEALTH: 'admin:view_system_health',

    VIEW_AUDIT_LOGS: 'admin:view_audit_logs',

    VIEW_SYSTEM_LOGS: 'admin:view_system_logs',

    MANAGE_STORAGE: 'admin:manage_storage',

    MANAGE_BACKUP: 'admin:manage_backup',

    MANAGE_RESTORE: 'admin:manage_restore',

    MANAGE_LICENSES: 'admin:manage_licenses',

    MANAGE_CONFIGURATION: 'admin:manage_configuration',

    MANAGE_JOBS: 'admin:manage_jobs',
  },

  // ----------------------------------------------------------
  // 12.25. User Profile
  // ----------------------------------------------------------

  PROFILE: {
    VIEW: 'profile:view',

    EDIT: 'profile:edit',

    CHANGE_PASSWORD: 'profile:change_password',

    MANAGE_SESSIONS: 'profile:manage_sessions',

    MANAGE_PREFERENCES: 'profile:manage_preferences',
  },

  // ----------------------------------------------------------
  // 12.26. Notifications
  // ----------------------------------------------------------

  NOTIFICATIONS: {
    VIEW: 'notifications:view',

    MARK_READ: 'notifications:mark_read',

    MANAGE_PREFERENCES: 'notifications:manage_preferences',

    SEND: 'notifications:send',
  },

  // ----------------------------------------------------------
  // 12.27. AI Assistant
  // ----------------------------------------------------------

  AI: {
    VIEW: 'ai:view',

    USE: 'ai:use',

    GENERATE_DESIGN: 'ai:generate_design',

    OPTIMIZE_DESIGN: 'ai:optimize_design',

    VIEW_HISTORY: 'ai:view_history',

    MANAGE_CONFIGURATION: 'ai:manage_configuration',
  },

  // ----------------------------------------------------------
  // 12.28. Development Tools
  // ----------------------------------------------------------

  DEV: {
    ACCESS: 'dev:access',

    VIEW_KERNEL: 'dev:view_kernel',

    VIEW_WASM: 'dev:view_wasm',

    VIEW_WORKER: 'dev:view_worker',

    VIEW_PERFORMANCE: 'dev:view_performance',

    VIEW_CONFIGURATION: 'dev:view_configuration',

    VIEW_CACHE: 'dev:view_cache',
  },
});

// ============================================================
// 13. PERMISSION COLLECTION UTILITIES
// ============================================================

function collectPermissions(value) {
  if (typeof value === 'string') {
    return [value];
  }

  if (value === null || typeof value !== 'object') {
    return [];
  }

  return Object.values(value).flatMap(collectPermissions);
}

function uniquePermissions(permissions) {
  return Object.freeze([...new Set(permissions)]);
}

export const ALL_PERMISSIONS = uniquePermissions(collectPermissions(PERMISSIONS));

const permissionRegistry = new Set(ALL_PERMISSIONS);

// ============================================================
// 14. MODULE-LEVEL PERMISSIONS
// ============================================================

export const MODULE_PERMISSIONS = deepFreeze(
  Object.fromEntries(
    Object.entries(PERMISSIONS).map(([moduleName, modulePermissions]) => [
      moduleName,

      collectPermissions(modulePermissions),
    ]),
  ),
);

// ============================================================
// 15. COMMON ACCOUNT PERMISSIONS
// ============================================================

export const COMMON_PERMISSIONS = uniquePermissions([
  PERMISSIONS.DASHBOARD.VIEW,

  ...MODULE_PERMISSIONS.PROFILE,

  PERMISSIONS.NOTIFICATIONS.VIEW,

  PERMISSIONS.NOTIFICATIONS.MARK_READ,

  PERMISSIONS.NOTIFICATIONS.MANAGE_PREFERENCES,

  PERMISSIONS.SETTINGS.VIEW,

  PERMISSIONS.SETTINGS.UPDATE_PERSONAL,

  PERMISSIONS.SETTINGS.UPDATE_THEME,

  PERMISSIONS.SETTINGS.UPDATE_UNITS,

  PERMISSIONS.SETTINGS.UPDATE_VIEWPORT,

  PERMISSIONS.SETTINGS.UPDATE_SHORTCUTS,
]);

// ============================================================
// 16. VIEWER PERMISSIONS
// ============================================================

export const VIEWER_PERMISSIONS = uniquePermissions([
  ...COMMON_PERMISSIONS,

  PERMISSIONS.PROJECTS.VIEW,

  PERMISSIONS.REVISIONS.VIEW,

  PERMISSIONS.WORKSPACE.VIEW,

  PERMISSIONS.WORKSPACE.OPEN,

  PERMISSIONS.CAD.VIEW_GEOMETRY,

  PERMISSIONS.JEWELLERY.VIEW,

  PERMISSIONS.GEMSTONES.VIEW,

  PERMISSIONS.SETTINGS_BUILDER.VIEW,

  PERMISSIONS.LIBRARY.VIEW,

  PERMISSIONS.TEMPLATES.VIEW,

  PERMISSIONS.MATERIALS.VIEW,

  PERMISSIONS.MEASUREMENT.VIEW,

  PERMISSIONS.RENDERING.VIEW,

  PERMISSIONS.MANUFACTURING.VIEW,

  PERMISSIONS.MANUFACTURING.VIEW_VALIDATION_RESULTS,

  PERMISSIONS.APPROVALS.VIEW,

  PERMISSIONS.WEIGHT.VIEW,
]);

// ============================================================
// 17. DESIGNER PERMISSIONS
// ============================================================

export const DESIGNER_PERMISSIONS = uniquePermissions([
  ...VIEWER_PERMISSIONS,

  PERMISSIONS.DASHBOARD.VIEW_ANALYTICS,

  PERMISSIONS.PROJECTS.CREATE,

  PERMISSIONS.PROJECTS.EDIT,

  PERMISSIONS.PROJECTS.DUPLICATE,

  PERMISSIONS.PROJECTS.DELETE,

  PERMISSIONS.PROJECTS.ARCHIVE,

  PERMISSIONS.PROJECTS.RESTORE,

  PERMISSIONS.PROJECTS.SHARE,

  PERMISSIONS.PROJECTS.MANAGE_COLLABORATORS,

  PERMISSIONS.PROJECTS.VIEW_ACTIVITY,

  ...MODULE_PERMISSIONS.REVISIONS,

  ...MODULE_PERMISSIONS.WORKSPACE,

  ...MODULE_PERMISSIONS.CAD,

  ...MODULE_PERMISSIONS.JEWELLERY,

  PERMISSIONS.GEMSTONES.USE,

  ...MODULE_PERMISSIONS.SETTINGS_BUILDER,

  PERMISSIONS.LIBRARY.USE,

  PERMISSIONS.TEMPLATES.USE,

  PERMISSIONS.MATERIALS.USE,

  PERMISSIONS.MATERIALS.VIEW_PRICING,

  ...MODULE_PERMISSIONS.MEASUREMENT,

  PERMISSIONS.MANUFACTURING.VALIDATE,

  PERMISSIONS.MANUFACTURING.VALIDATE_SOLID,

  PERMISSIONS.MANUFACTURING.VALIDATE_WALL_THICKNESS,

  PERMISSIONS.MANUFACTURING.VALIDATE_PRONGS,

  PERMISSIONS.MANUFACTURING.VALIDATE_GEMSTONE_CLEARANCE,

  PERMISSIONS.MANUFACTURING.VALIDATE_MESH,

  PERMISSIONS.MANUFACTURING.VALIDATE_PRINTABILITY,

  PERMISSIONS.MANUFACTURING.VIEW_PROFILES,

  PERMISSIONS.APPROVALS.COMMENT,

  PERMISSIONS.APPROVALS.VIEW_HISTORY,

  ...MODULE_PERMISSIONS.WEIGHT,

  PERMISSIONS.COSTING.VIEW,

  PERMISSIONS.COSTING.CALCULATE,

  PERMISSIONS.COSTING.VIEW_RATES,

  PERMISSIONS.COSTING.SAVE,

  PERMISSIONS.COSTING.EXPORT,

  PERMISSIONS.RENDERING.PREVIEW,

  PERMISSIONS.RENDERING.CREATE,

  PERMISSIONS.RENDERING.EDIT,

  PERMISSIONS.RENDERING.DELETE,

  PERMISSIONS.RENDERING.EXPORT_IMAGE,

  ...MODULE_PERMISSIONS.IMPORT,

  PERMISSIONS.EXPORT.VIEW,

  PERMISSIONS.EXPORT.CREATE,

  PERMISSIONS.EXPORT.PREVIEW,

  PERMISSIONS.EXPORT.OBJ,

  PERMISSIONS.EXPORT.GLB,

  PERMISSIONS.EXPORT.DOWNLOAD,

  PERMISSIONS.EXPORT.VIEW_HISTORY,

  PERMISSIONS.EXPORT.CANCEL,

  PERMISSIONS.REPORTS.VIEW,

  PERMISSIONS.REPORTS.VIEW_PROJECTS,

  PERMISSIONS.REPORTS.VIEW_WEIGHT,

  PERMISSIONS.REPORTS.VIEW_COST,

  PERMISSIONS.REPORTS.VIEW_MANUFACTURING,

  PERMISSIONS.REPORTS.EXPORT_PDF,

  PERMISSIONS.REPORTS.EXPORT_EXCEL,

  PERMISSIONS.SETTINGS.UPDATE_AUTOSAVE,

  PERMISSIONS.AI.VIEW,

  PERMISSIONS.AI.USE,

  PERMISSIONS.AI.GENERATE_DESIGN,

  PERMISSIONS.AI.OPTIMIZE_DESIGN,

  PERMISSIONS.AI.VIEW_HISTORY,
]);

// ============================================================
// 18. REVIEWER / MANUFACTURER PERMISSIONS
// ============================================================

export const REVIEWER_MANUFACTURER_PERMISSIONS = uniquePermissions([
  ...VIEWER_PERMISSIONS,

  PERMISSIONS.DASHBOARD.VIEW_ANALYTICS,

  PERMISSIONS.PROJECTS.VIEW_ACTIVITY,

  PERMISSIONS.REVISIONS.COMPARE,

  PERMISSIONS.MEASUREMENT.DISTANCE,

  PERMISSIONS.MEASUREMENT.ANGLE,

  PERMISSIONS.MEASUREMENT.AREA,

  PERMISSIONS.MEASUREMENT.VOLUME,

  PERMISSIONS.MEASUREMENT.DIMENSIONS,

  PERMISSIONS.MEASUREMENT.RING_SIZE,

  PERMISSIONS.MEASUREMENT.EXPORT,

  PERMISSIONS.MANUFACTURING.VALIDATE,

  PERMISSIONS.MANUFACTURING.VALIDATE_SOLID,

  PERMISSIONS.MANUFACTURING.VALIDATE_WALL_THICKNESS,

  PERMISSIONS.MANUFACTURING.VALIDATE_PRONGS,

  PERMISSIONS.MANUFACTURING.VALIDATE_GEMSTONE_CLEARANCE,

  PERMISSIONS.MANUFACTURING.VALIDATE_MESH,

  PERMISSIONS.MANUFACTURING.VALIDATE_PRINTABILITY,

  PERMISSIONS.MANUFACTURING.VIEW_PROFILES,

  PERMISSIONS.MANUFACTURING.VIEW_PRODUCTION_QUEUE,

  PERMISSIONS.MANUFACTURING.CREATE_PRODUCTION_JOB,

  PERMISSIONS.MANUFACTURING.CANCEL_PRODUCTION_JOB,

  ...MODULE_PERMISSIONS.APPROVALS,

  ...MODULE_PERMISSIONS.WEIGHT,

  PERMISSIONS.COSTING.VIEW,

  PERMISSIONS.COSTING.CALCULATE,

  PERMISSIONS.COSTING.VIEW_RATES,

  PERMISSIONS.COSTING.EXPORT,

  PERMISSIONS.MATERIALS.VIEW_PRICING,

  PERMISSIONS.RENDERING.PREVIEW,

  ...MODULE_PERMISSIONS.EXPORT,

  PERMISSIONS.REPORTS.VIEW,

  PERMISSIONS.REPORTS.VIEW_PROJECTS,

  PERMISSIONS.REPORTS.VIEW_MATERIALS,

  PERMISSIONS.REPORTS.VIEW_WEIGHT,

  PERMISSIONS.REPORTS.VIEW_COST,

  PERMISSIONS.REPORTS.VIEW_MANUFACTURING,

  PERMISSIONS.REPORTS.VIEW_PRODUCTION,

  PERMISSIONS.REPORTS.EXPORT_PDF,

  PERMISSIONS.REPORTS.EXPORT_EXCEL,

  PERMISSIONS.REPORTS.EXPORT_CSV,
]);

// ============================================================
// 19. OWNER / ADMIN PERMISSIONS
// ============================================================

export const OWNER_ADMIN_PERMISSIONS = uniquePermissions(
  ALL_PERMISSIONS.filter((permission) => !permission.startsWith('dev:')),
);

// ============================================================
// 20. ROLE-PERMISSION MAPPING
// ============================================================

export const ROLE_PERMISSIONS = deepFreeze({
  [ROLES.OWNER_ADMIN]: OWNER_ADMIN_PERMISSIONS,

  [ROLES.DESIGNER]: DESIGNER_PERMISSIONS,

  [ROLES.REVIEWER_MANUFACTURER]: REVIEWER_MANUFACTURER_PERMISSIONS,

  [ROLES.VIEWER]: VIEWER_PERMISSIONS,
});

// ============================================================
// 21. PROJECT ACCESS PERMISSIONS
// ============================================================

export const PROJECT_ACCESS_PERMISSIONS = deepFreeze({
  [PROJECT_ACCESS.OWNER]: {
    view: true,

    edit: true,

    delete: true,

    archive: true,

    share: true,

    manageCollaborators: true,

    transferOwnership: true,

    review: true,

    export: true,
  },

  [PROJECT_ACCESS.EDITOR]: {
    view: true,

    edit: true,

    delete: false,

    archive: false,

    share: false,

    manageCollaborators: false,

    transferOwnership: false,

    review: false,

    export: true,
  },

  [PROJECT_ACCESS.REVIEWER]: {
    view: true,

    edit: false,

    delete: false,

    archive: false,

    share: false,

    manageCollaborators: false,

    transferOwnership: false,

    review: true,

    export: true,
  },

  [PROJECT_ACCESS.VIEWER]: {
    view: true,

    edit: false,

    delete: false,

    archive: false,

    share: false,

    manageCollaborators: false,

    transferOwnership: false,

    review: false,

    export: false,
  },

  [PROJECT_ACCESS.NONE]: {
    view: false,

    edit: false,

    delete: false,

    archive: false,

    share: false,

    manageCollaborators: false,

    transferOwnership: false,

    review: false,

    export: false,
  },
});

// ============================================================
// 22. PROJECT OWNERSHIP RULES
// ============================================================

export const PROJECT_OWNERSHIP_RULES = deepFreeze({
  requireOrganizationMatch: true,

  requireAuthenticatedUser: true,

  requireActiveUser: true,

  privateByDefault: true,

  allowOwnerEdit: true,

  allowAssignedEditorEdit: true,

  allowReviewerGeometryEdit: false,

  allowViewerGeometryEdit: false,

  allowOrganizationAdminAccess: true,

  allowCrossOrganizationAccess: false,

  allowPublicAccess: false,

  approvedRevisionImmutable: true,

  reviewRevisionImmutable: true,

  archivedProjectReadOnly: true,

  requireNewRevisionAfterApproval: true,

  requireOwnerForOwnershipTransfer: true,

  requireBackendAuthorization: true,
});

// ============================================================
// 23. MANUFACTURING APPROVAL RULES
// ============================================================

export const APPROVAL_RULES = deepFreeze({
  allowedRoles: [ROLES.OWNER_ADMIN, ROLES.REVIEWER_MANUFACTURER],

  requireReviewStatus: true,

  requireValidGeometry: true,

  requireVerifiedManufacturingProfile: true,

  requirePassedValidation: true,

  requireRevisionChecksum: true,

  requireServerVerifiedValidation: true,

  allowSelfApproval: false,

  allowApprovalOfFailedValidation: false,

  allowApprovalOfWarningValidation: false,

  allowApprovalWithoutReviewerAssignment: false,

  allowApprovedRevisionModification: false,

  requireApprovalAuditLog: true,
});

// ============================================================
// 24. IMPORT AND EXPORT FORMAT PERMISSIONS
// ============================================================

export const IMPORT_FORMAT_PERMISSIONS = Object.freeze({
  step: PERMISSIONS.IMPORT.STEP,

  stp: PERMISSIONS.IMPORT.STEP,

  stl: PERMISSIONS.IMPORT.STL,

  brep: PERMISSIONS.IMPORT.BREP,

  obj: PERMISSIONS.IMPORT.OBJ,

  glb: PERMISSIONS.IMPORT.GLB,

  gltf: PERMISSIONS.IMPORT.GLTF,
});

export const EXPORT_FORMAT_PERMISSIONS = Object.freeze({
  step: PERMISSIONS.EXPORT.STEP,

  stp: PERMISSIONS.EXPORT.STEP,

  stl: PERMISSIONS.EXPORT.STL,

  brep: PERMISSIONS.EXPORT.BREP,

  obj: PERMISSIONS.EXPORT.OBJ,

  glb: PERMISSIONS.EXPORT.GLB,
});

export const EXPORT_PURPOSE = Object.freeze({
  PREVIEW: 'preview',

  PRODUCTION: 'production',
});

export const EXPORT_RULES = deepFreeze({
  previewFormats: ['obj', 'glb'],

  productionFormats: ['step', 'stl', 'brep'],

  requireProjectAccess: true,

  requireRevision: true,

  requireVerifiedFormatCapability: true,

  requireApprovedProductionRevision: true,

  requirePassedManufacturingValidation: true,

  requireVerifiedManufacturingProfile: true,

  requireMatchingRevisionChecksum: true,

  requireServerAuthorization: true,

  allowViewerCadExport: false,

  allowDesignerProductionExport: false,
});

// ============================================================
// 25. ROLE VALIDATION HELPERS
// ============================================================

export function isValidRole(role) {
  return typeof role === 'string' && ROLE_VALUES.includes(role);
}

export function isValidPermission(permission) {
  return typeof permission === 'string' && permissionRegistry.has(permission);
}

export function isValidProjectAccess(access) {
  return typeof access === 'string' && Object.hasOwn(PROJECT_ACCESS_PERMISSIONS, access);
}

// ============================================================
// 26. USER IDENTITY HELPERS
// ============================================================

function normalizeIdentifier(value) {
  if (typeof value === 'string' && value.trim() !== '') {
    return value.trim();
  }

  if (typeof value === 'number' && Number.isSafeInteger(value)) {
    return String(value);
  }

  return null;
}

export function getUserId(user) {
  return normalizeIdentifier(user?.id ?? user?._id);
}

export function getOrganizationId(entity) {
  return normalizeIdentifier(entity?.organizationId);
}

export function identifiersMatch(first, second) {
  const firstId = normalizeIdentifier(first);

  const secondId = normalizeIdentifier(second);

  return firstId !== null && secondId !== null && firstId === secondId;
}

// ============================================================
// 27. USER STATUS HELPERS
// ============================================================

export function isActiveUser(user) {
  return (
    user !== null &&
    typeof user === 'object' &&
    getUserId(user) !== null &&
    user.status === USER_STATUS.ACTIVE &&
    isValidRole(user.role)
  );
}

export function isSameOrganization(user, resource) {
  const userOrganizationId = getOrganizationId(user);

  const resourceOrganizationId = getOrganizationId(resource);

  return identifiersMatch(userOrganizationId, resourceOrganizationId);
}

// ============================================================
// 28. ROLE IDENTIFICATION HELPERS
// ============================================================

export function isOwnerAdmin(role) {
  return role === ROLES.OWNER_ADMIN;
}

export function isDesigner(role) {
  return role === ROLES.DESIGNER;
}

export function isReviewerManufacturer(role) {
  return role === ROLES.REVIEWER_MANUFACTURER;
}

export function isViewer(role) {
  return role === ROLES.VIEWER;
}

export function getRoleLabel(role, fallback = 'Unknown Role') {
  return isValidRole(role) ? ROLE_LABELS[role] : fallback;
}

export function getRoleDescription(role) {
  return isValidRole(role) ? ROLE_DESCRIPTIONS[role] : null;
}

export function getRoleMetadata(role) {
  return isValidRole(role) ? ROLE_METADATA[role] : null;
}

export function getRolePriority(role) {
  return isValidRole(role) ? ROLE_HIERARCHY[role] : -1;
}

export function getRoleDefaultRoute(role) {
  return isValidRole(role) ? ROLE_METADATA[role].defaultRoute : ROUTES.AUTH.LOGIN;
}

// ============================================================
// 29. ROLE HIERARCHY HELPERS
// ============================================================

export function hasHigherRole(firstRole, secondRole) {
  if (!isValidRole(firstRole) || !isValidRole(secondRole)) {
    return false;
  }

  return ROLE_HIERARCHY[firstRole] > ROLE_HIERARCHY[secondRole];
}

export function hasEqualOrHigherRole(firstRole, secondRole) {
  if (!isValidRole(firstRole) || !isValidRole(secondRole)) {
    return false;
  }

  return ROLE_HIERARCHY[firstRole] >= ROLE_HIERARCHY[secondRole];
}

// ============================================================
// 30. ROLE PERMISSION ACCESSORS
// ============================================================

const EMPTY_PERMISSIONS = Object.freeze([]);

export function getRolePermissions(role) {
  if (!isValidRole(role)) {
    return EMPTY_PERMISSIONS;
  }

  return ROLE_PERMISSIONS[role];
}

export function getModulePermissions(moduleName) {
  if (typeof moduleName !== 'string') {
    return EMPTY_PERMISSIONS;
  }

  const normalizedModule = moduleName.trim().toUpperCase();

  if (!Object.hasOwn(MODULE_PERMISSIONS, normalizedModule)) {
    return EMPTY_PERMISSIONS;
  }

  return MODULE_PERMISSIONS[normalizedModule];
}

// ============================================================
// 31. PERMISSION CHECKING HELPERS
// ============================================================

export function hasPermission(role, permission) {
  if (!isValidRole(role) || !isValidPermission(permission)) {
    return false;
  }

  return getRolePermissions(role).includes(permission);
}

export function hasAnyPermission(role, permissions = []) {
  if (!isValidRole(role) || !Array.isArray(permissions) || permissions.length === 0) {
    return false;
  }

  return permissions.some((permission) => hasPermission(role, permission));
}

export function hasAllPermissions(role, permissions = []) {
  if (!isValidRole(role) || !Array.isArray(permissions) || permissions.length === 0) {
    return false;
  }

  return permissions.every((permission) => hasPermission(role, permission));
}

export function hasModuleAccess(role, moduleName) {
  return hasAnyPermission(
    role,

    getModulePermissions(moduleName),
  );
}

// ============================================================
// 32. USER AUTHORIZATION HELPERS
// ============================================================

export function canUser(user, permission) {
  return isActiveUser(user) && hasPermission(user.role, permission);
}

export function canUserAny(user, permissions = []) {
  return isActiveUser(user) && hasAnyPermission(user.role, permissions);
}

export function canUserAll(user, permissions = []) {
  return isActiveUser(user) && hasAllPermissions(user.role, permissions);
}

export function canAccessModule(user, moduleName) {
  return isActiveUser(user) && hasModuleAccess(user.role, moduleName);
}

// ============================================================
// 33. PROJECT OWNERSHIP HELPERS
// ============================================================

export function isProjectOwner(user, project) {
  if (!isActiveUser(user) || !project || !isSameOrganization(user, project)) {
    return false;
  }

  return identifiersMatch(
    getUserId(user),

    project.ownerId,
  );
}

export function getProjectCollaborator(user, project) {
  if (
    !isActiveUser(user) ||
    !project ||
    !isSameOrganization(user, project) ||
    !Array.isArray(project.collaborators)
  ) {
    return null;
  }

  return (
    project.collaborators.find(
      (collaborator) =>
        collaborator?.status === USER_STATUS.ACTIVE &&
        isValidProjectAccess(collaborator.access) &&
        identifiersMatch(
          collaborator.userId,

          getUserId(user),
        ),
    ) ?? null
  );
}

export function getProjectAccess(user, project) {
  if (!isActiveUser(user) || !project || !isSameOrganization(user, project)) {
    return PROJECT_ACCESS.NONE;
  }

  if (isProjectOwner(user, project)) {
    return PROJECT_ACCESS.OWNER;
  }

  const collaborator = getProjectCollaborator(user, project);

  return collaborator?.access ?? PROJECT_ACCESS.NONE;
}

// ============================================================
// 34. ORGANIZATION ADMIN ACCESS
// ============================================================

function hasOrganizationAdminAccess(user, project) {
  return (
    isActiveUser(user) &&
    isOwnerAdmin(user.role) &&
    isSameOrganization(user, project) &&
    PROJECT_OWNERSHIP_RULES.allowOrganizationAdminAccess
  );
}

// ============================================================
// 35. PROJECT ACCESS CAPABILITIES
// ============================================================

function hasProjectCapability(user, project, capability) {
  if (!isActiveUser(user) || !project || !isSameOrganization(user, project)) {
    return false;
  }

  const access = getProjectAccess(user, project);

  const capabilities = PROJECT_ACCESS_PERMISSIONS[access];

  if (!Object.hasOwn(capabilities, capability)) {
    return false;
  }

  return capabilities[capability] === true;
}

// ============================================================
// 36. PROJECT READ-ONLY STATUS
// ============================================================

export function isProjectArchived(project) {
  return project?.status === PROJECT_STATUS.ARCHIVED;
}

export function isProjectReadOnly(project) {
  if (!project) {
    return true;
  }

  return ![PROJECT_STATUS.DRAFT, PROJECT_STATUS.REJECTED].includes(project.status);
}

export function isRevisionReadOnly(revision) {
  if (!revision) {
    return true;
  }

  return ![REVISION_STATUS.DRAFT, REVISION_STATUS.REJECTED].includes(revision.status);
}

// ============================================================
// 37. PROJECT AUTHORIZATION HELPERS
// ============================================================

export function canCreateProject(user) {
  return canUser(user, PERMISSIONS.PROJECTS.CREATE) && getOrganizationId(user) !== null;
}

export function canViewProject(user, project) {
  if (!canUser(user, PERMISSIONS.PROJECTS.VIEW) || !project || !isSameOrganization(user, project)) {
    return false;
  }

  if (hasOrganizationAdminAccess(user, project) && canUser(user, PERMISSIONS.PROJECTS.VIEW_ALL)) {
    return true;
  }

  return hasProjectCapability(
    user,

    project,

    'view',
  );
}

export function canEditProject(user, project) {
  if (
    !canViewProject(user, project) ||
    !canUser(user, PERMISSIONS.PROJECTS.EDIT) ||
    isProjectReadOnly(project)
  ) {
    return false;
  }

  if (hasOrganizationAdminAccess(user, project) && canUser(user, PERMISSIONS.PROJECTS.EDIT_ALL)) {
    return true;
  }

  return hasProjectCapability(
    user,

    project,

    'edit',
  );
}

export function canDuplicateProject(user, project) {
  return (
    canViewProject(user, project) &&
    canUser(user, PERMISSIONS.PROJECTS.DUPLICATE) &&
    canCreateProject(user)
  );
}

export function canDeleteProject(user, project) {
  if (
    !canViewProject(user, project) ||
    !canUser(user, PERMISSIONS.PROJECTS.DELETE) ||
    isProjectReadOnly(project)
  ) {
    return false;
  }

  return isProjectOwner(user, project) || hasOrganizationAdminAccess(user, project);
}

export function canPermanentlyDeleteProject(user, project) {
  return (
    canViewProject(user, project) &&
    canUser(
      user,

      PERMISSIONS.PROJECTS.PERMANENT_DELETE,
    ) &&
    hasOrganizationAdminAccess(user, project) &&
    isProjectArchived(project) &&
    project.retentionExpired === true &&
    project.hasProductionHistory === false &&
    project.legalHold === false
  );
}

export function canArchiveProject(user, project) {
  if (
    !canViewProject(user, project) ||
    !canUser(user, PERMISSIONS.PROJECTS.ARCHIVE) ||
    ![
      PROJECT_STATUS.DRAFT,

      PROJECT_STATUS.REJECTED,

      PROJECT_STATUS.APPROVED,

      PROJECT_STATUS.PRODUCTION_EXPORTED,
    ].includes(project.status)
  ) {
    return false;
  }

  return isProjectOwner(user, project) || hasOrganizationAdminAccess(user, project);
}

export function canRestoreProject(user, project) {
  if (
    !canViewProject(user, project) ||
    !canUser(user, PERMISSIONS.PROJECTS.RESTORE) ||
    !isProjectArchived(project)
  ) {
    return false;
  }

  return isProjectOwner(user, project) || hasOrganizationAdminAccess(user, project);
}

export function canShareProject(user, project) {
  if (
    !canViewProject(user, project) ||
    !canUser(user, PERMISSIONS.PROJECTS.SHARE) ||
    isProjectArchived(project)
  ) {
    return false;
  }

  return isProjectOwner(user, project) || hasOrganizationAdminAccess(user, project);
}

export function canManageProjectCollaborators(user, project) {
  return (
    canShareProject(user, project) &&
    canUser(
      user,

      PERMISSIONS.PROJECTS.MANAGE_COLLABORATORS,
    )
  );
}

export function canTransferProjectOwnership(user, project, targetUser) {
  return (
    canViewProject(user, project) &&
    canUser(
      user,

      PERMISSIONS.PROJECTS.TRANSFER_OWNERSHIP,
    ) &&
    isProjectOwner(user, project) &&
    !isProjectArchived(project) &&
    isActiveUser(targetUser) &&
    isSameOrganization(user, targetUser) &&
    !identifiersMatch(
      getUserId(user),

      getUserId(targetUser),
    ) &&
    [ROLES.OWNER_ADMIN, ROLES.DESIGNER].includes(targetUser.role)
  );
}

// ============================================================
// 38. PROJECT REVISION ASSOCIATION
// ============================================================

export function belongsToProject(revision, project) {
  if (!revision || !project) {
    return false;
  }

  return (
    identifiersMatch(
      revision.projectId,

      project.id ?? project._id,
    ) &&
    identifiersMatch(
      revision.organizationId,

      project.organizationId,
    )
  );
}

// ============================================================
// 39. REVISION AUTHORIZATION HELPERS
// ============================================================

export function canViewRevision(user, project, revision) {
  return (
    canViewProject(user, project) &&
    canUser(user, PERMISSIONS.REVISIONS.VIEW) &&
    belongsToProject(revision, project)
  );
}

export function canCreateRevision(user, project) {
  if (
    !canViewProject(user, project) ||
    !canUser(user, PERMISSIONS.REVISIONS.CREATE) ||
    ![
      PROJECT_STATUS.DRAFT,

      PROJECT_STATUS.REJECTED,

      PROJECT_STATUS.APPROVED,

      PROJECT_STATUS.PRODUCTION_EXPORTED,
    ].includes(project.status)
  ) {
    return false;
  }

  return hasProjectCapability(user, project, 'edit') || hasOrganizationAdminAccess(user, project);
}

export function canEditRevision(user, project, revision) {
  return (
    canViewRevision(user, project, revision) &&
    canEditProject(user, project) &&
    canUser(user, PERMISSIONS.REVISIONS.EDIT) &&
    !isRevisionReadOnly(revision)
  );
}

export function canDeleteRevision(user, project, revision) {
  return (
    canEditRevision(user, project, revision) &&
    canUser(user, PERMISSIONS.REVISIONS.DELETE) &&
    revision.status === REVISION_STATUS.DRAFT &&
    revision.hasApprovalHistory === false &&
    revision.hasProductionHistory === false &&
    (isProjectOwner(user, project) || hasOrganizationAdminAccess(user, project))
  );
}

export function canCompareRevisions(user, project, firstRevision, secondRevision) {
  return (
    canUser(user, PERMISSIONS.REVISIONS.COMPARE) &&
    canViewRevision(user, project, firstRevision) &&
    canViewRevision(user, project, secondRevision)
  );
}

// ============================================================
// 40. CAD WORKSPACE AUTHORIZATION
// ============================================================

export function canOpenWorkspace(user, project, revision = null) {
  if (!canViewProject(user, project) || !canUser(user, PERMISSIONS.WORKSPACE.OPEN)) {
    return false;
  }

  return revision === null || canViewRevision(user, project, revision);
}

export function canEditWorkspace(user, project, revision) {
  return (
    canOpenWorkspace(user, project, revision) &&
    canEditRevision(user, project, revision) &&
    canUser(user, PERMISSIONS.WORKSPACE.EDIT)
  );
}

export function canSaveWorkspace(user, project, revision) {
  return canEditWorkspace(user, project, revision) && canUser(user, PERMISSIONS.WORKSPACE.SAVE);
}

export function canAutosaveWorkspace(user, project, revision) {
  return canSaveWorkspace(user, project, revision) && canUser(user, PERMISSIONS.WORKSPACE.AUTOSAVE);
}

export function canUseCadTool(user, project, revision, permission) {
  if (!MODULE_PERMISSIONS.CAD.includes(permission)) {
    return false;
  }

  if (permission === PERMISSIONS.CAD.VIEW_GEOMETRY) {
    return canOpenWorkspace(user, project, revision) && canUser(user, permission);
  }

  return canEditWorkspace(user, project, revision) && canUser(user, permission);
}

// ============================================================
// 41. CAD TOOL PERMISSION MAPPING
// ============================================================

export const CAD_TOOL_PERMISSIONS = Object.freeze({
  select: PERMISSIONS.CAD.VIEW_GEOMETRY,

  move: PERMISSIONS.CAD.TRANSFORM,

  rotate: PERMISSIONS.CAD.TRANSFORM,

  scale: PERMISSIONS.CAD.TRANSFORM,

  duplicate: PERMISSIONS.CAD.DUPLICATE,

  mirror: PERMISSIONS.CAD.MIRROR,

  array: PERMISSIONS.CAD.ARRAY,

  delete: PERMISSIONS.CAD.DELETE_GEOMETRY,

  box: PERMISSIONS.CAD.CREATE_GEOMETRY,

  sphere: PERMISSIONS.CAD.CREATE_GEOMETRY,

  cylinder: PERMISSIONS.CAD.CREATE_GEOMETRY,

  cone: PERMISSIONS.CAD.CREATE_GEOMETRY,

  torus: PERMISSIONS.CAD.CREATE_GEOMETRY,

  line: PERMISSIONS.CAD.SKETCH,

  circle: PERMISSIONS.CAD.SKETCH,

  rectangle: PERMISSIONS.CAD.SKETCH,

  arc: PERMISSIONS.CAD.CURVES,

  spline: PERMISSIONS.CAD.CURVES,

  extrude: PERMISSIONS.CAD.EXTRUDE,

  revolve: PERMISSIONS.CAD.REVOLVE,

  sweep: PERMISSIONS.CAD.SWEEP,

  loft: PERMISSIONS.CAD.LOFT,

  fillet: PERMISSIONS.CAD.FILLET,

  chamfer: PERMISSIONS.CAD.CHAMFER,

  union: PERMISSIONS.CAD.BOOLEAN_UNION,

  subtract: PERMISSIONS.CAD.BOOLEAN_SUBTRACT,

  intersect: PERMISSIONS.CAD.BOOLEAN_INTERSECT,

  parametricEdit: PERMISSIONS.CAD.PARAMETRIC_EDIT,

  constraints: PERMISSIONS.CAD.CONSTRAINTS,

  engraving: PERMISSIONS.CAD.ENGRAVING,

  regenerate: PERMISSIONS.CAD.REGENERATE,
});

export function canExecuteCadTool(user, project, revision, tool) {
  if (typeof tool !== 'string' || !Object.hasOwn(CAD_TOOL_PERMISSIONS, tool)) {
    return false;
  }

  return canUseCadTool(
    user,

    project,

    revision,

    CAD_TOOL_PERMISSIONS[tool],
  );
}

// ============================================================
// 42. REVIEW SUBMISSION AUTHORIZATION
// ============================================================

export function canSubmitRevisionForReview(user, project, revision) {
  return (
    canEditRevision(user, project, revision) &&
    canUser(
      user,

      PERMISSIONS.REVISIONS.SUBMIT_REVIEW,
    ) &&
    revision.status === REVISION_STATUS.DRAFT &&
    typeof revision.checksum === 'string' &&
    revision.checksum.trim() !== '' &&
    revision.geometryValid === true &&
    revision.hasUnsavedChanges === false
  );
}

export function canWithdrawRevisionReview(user, project, revision) {
  return (
    canViewRevision(user, project, revision) &&
    canUser(
      user,

      PERMISSIONS.REVISIONS.WITHDRAW_REVIEW,
    ) &&
    revision.status === REVISION_STATUS.IN_REVIEW &&
    (identifiersMatch(
      revision.submittedBy,

      getUserId(user),
    ) ||
      hasOrganizationAdminAccess(user, project))
  );
}

// ============================================================
// 43. MANUFACTURING VALIDATION AUTHORIZATION
// ============================================================

export function canValidateManufacturing(user, project, revision) {
  return (
    canViewRevision(user, project, revision) &&
    canUser(
      user,

      PERMISSIONS.MANUFACTURING.VALIDATE,
    ) &&
    !isProjectArchived(project) &&
    revision.status !== REVISION_STATUS.ARCHIVED
  );
}

// ============================================================
// 44. REVIEWER ASSIGNMENT
// ============================================================

export function isAssignedReviewer(user, project, revision) {
  if (!canViewRevision(user, project, revision) || !Array.isArray(revision.reviewerIds)) {
    return false;
  }

  return revision.reviewerIds.some((reviewerId) =>
    identifiersMatch(
      reviewerId,

      getUserId(user),
    ),
  );
}

// ============================================================
// 45. REVIEW AUTHORIZATION
// ============================================================

export function canReviewRevision(user, project, revision) {
  if (
    !canViewRevision(user, project, revision) ||
    !canUser(user, PERMISSIONS.APPROVALS.REVIEW) ||
    !APPROVAL_RULES.allowedRoles.includes(user.role) ||
    isProjectArchived(project) ||
    project.status !== PROJECT_STATUS.IN_REVIEW ||
    revision.status !== REVISION_STATUS.IN_REVIEW ||
    !isAssignedReviewer(user, project, revision)
  ) {
    return false;
  }

  return hasProjectCapability(user, project, 'review') || hasOrganizationAdminAccess(user, project);
}

// ============================================================
// 46. SELF-APPROVAL PREVENTION
// ============================================================

export function isRevisionContributor(user, revision) {
  const userId = getUserId(user);

  if (
    !userId ||
    !revision ||
    !normalizeIdentifier(revision.createdBy) ||
    !normalizeIdentifier(revision.submittedBy) ||
    !Array.isArray(revision.contributorIds)
  ) {
    // Missing contributor metadata fails closed.

    return true;
  }

  const contributorIds = [
    revision.createdBy,

    revision.updatedBy,

    revision.submittedBy,

    ...revision.contributorIds,
  ];

  return contributorIds.some((contributorId) => identifiersMatch(contributorId, userId));
}

// ============================================================
// 47. MANUFACTURING VALIDATION VERIFICATION
// ============================================================

export function hasPassedManufacturingValidation(project, revision, validation) {
  if (!project || !revision || !validation || !belongsToProject(revision, project)) {
    return false;
  }

  const revisionId = revision.id ?? revision._id;

  return (
    validation.status === VALIDATION_STATUS.PASSED &&
    validation.serverVerified === true &&
    validation.geometryValid === true &&
    validation.profileVerified === true &&
    validation.blockingIssueCount === 0 &&
    normalizeIdentifier(validation.id ?? validation._id) !== null &&
    normalizeIdentifier(validation.profileId) !== null &&
    normalizeIdentifier(validation.profileVersion) !== null &&
    identifiersMatch(
      validation.projectId,

      project.id ?? project._id,
    ) &&
    identifiersMatch(
      validation.organizationId,

      project.organizationId,
    ) &&
    identifiersMatch(
      validation.revisionId,

      revisionId,
    ) &&
    identifiersMatch(
      validation.profileId,

      revision.manufacturingProfileId,
    ) &&
    identifiersMatch(
      validation.profileVersion,

      revision.manufacturingProfileVersion,
    ) &&
    typeof revision.checksum === 'string' &&
    revision.checksum.trim() !== '' &&
    validation.revisionChecksum === revision.checksum
  );
}

// ============================================================
// 48. APPROVAL AUTHORIZATION
// ============================================================

export function canApproveRevision(user, project, revision, validation) {
  if (
    !canReviewRevision(user, project, revision) ||
    !canUser(user, PERMISSIONS.APPROVALS.APPROVE)
  ) {
    return false;
  }

  if (!APPROVAL_RULES.allowSelfApproval && isRevisionContributor(user, revision)) {
    return false;
  }

  return hasPassedManufacturingValidation(
    project,

    revision,

    validation,
  );
}

export function canRejectRevision(user, project, revision) {
  return (
    canReviewRevision(user, project, revision) &&
    canUser(user, PERMISSIONS.APPROVALS.REJECT) &&
    !isRevisionContributor(user, revision)
  );
}

export function canRequestRevisionChanges(user, project, revision) {
  return (
    canReviewRevision(user, project, revision) &&
    canUser(
      user,

      PERMISSIONS.APPROVALS.REQUEST_CHANGES,
    ) &&
    !isRevisionContributor(user, revision)
  );
}

export function canCommentOnRevision(user, project, revision) {
  return (
    canViewRevision(user, project, revision) &&
    canUser(user, PERMISSIONS.APPROVALS.COMMENT) &&
    !isProjectArchived(project)
  );
}

// ============================================================
// 49. FORMAT NORMALIZATION
// ============================================================

function normalizeFormat(format) {
  if (typeof format !== 'string') {
    return '';
  }

  const normalized = format.trim().toLowerCase().replace(/^\./, '');

  return normalized === 'stp' ? 'step' : normalized;
}

// ============================================================
// 50. CAD IMPORT AUTHORIZATION
// ============================================================

export function canImportFormat(user, format) {
  const normalizedFormat = normalizeFormat(format);

  if (
    !Object.hasOwn(
      IMPORT_FORMAT_PERMISSIONS,

      normalizedFormat,
    )
  ) {
    return false;
  }

  return (
    canUser(user, PERMISSIONS.IMPORT.CREATE) &&
    canUser(
      user,

      IMPORT_FORMAT_PERMISSIONS[normalizedFormat],
    )
  );
}

export function canImportIntoProject(user, project, revision, format) {
  return canEditWorkspace(user, project, revision) && canImportFormat(user, format);
}

// ============================================================
// 51. CAD EXPORT AUTHORIZATION
// ============================================================

export function canExportFormat(user, format) {
  const normalizedFormat = normalizeFormat(format);

  if (
    !Object.hasOwn(
      EXPORT_FORMAT_PERMISSIONS,

      normalizedFormat,
    )
  ) {
    return false;
  }

  return (
    canUser(user, PERMISSIONS.EXPORT.CREATE) &&
    canUser(
      user,

      EXPORT_FORMAT_PERMISSIONS[normalizedFormat],
    )
  );
}

export function canExportPreview(user, project, revision, format) {
  const normalizedFormat = normalizeFormat(format);

  return (
    canViewRevision(user, project, revision) &&
    canUser(user, PERMISSIONS.EXPORT.PREVIEW) &&
    canExportFormat(user, normalizedFormat) &&
    EXPORT_RULES.previewFormats.includes(normalizedFormat) &&
    !isProjectArchived(project) &&
    revision.status !== REVISION_STATUS.ARCHIVED &&
    (hasProjectCapability(user, project, 'export') || hasOrganizationAdminAccess(user, project))
  );
}

// ============================================================
// 52. APPROVAL RECORD VERIFICATION
// ============================================================

export function hasVerifiedRevisionApproval(project, revision, validation, approval) {
  if (!approval || !hasPassedManufacturingValidation(project, revision, validation)) {
    return false;
  }

  return (
    approval.status === REVISION_STATUS.APPROVED &&
    approval.serverVerified === true &&
    normalizeIdentifier(approval.approvedBy) !== null &&
    identifiersMatch(
      approval.organizationId,

      project.organizationId,
    ) &&
    identifiersMatch(
      approval.projectId,

      project.id ?? project._id,
    ) &&
    identifiersMatch(
      approval.revisionId,

      revision.id ?? revision._id,
    ) &&
    identifiersMatch(
      approval.validationId,

      validation.id ?? validation._id,
    ) &&
    approval.revisionChecksum === revision.checksum
  );
}

// ============================================================
// 53. PRODUCTION EXPORT AUTHORIZATION
// ============================================================

export function canExportProduction(user, project, revision, format, validation, approval) {
  const normalizedFormat = normalizeFormat(format);

  if (
    !canViewRevision(user, project, revision) ||
    !canUser(user, PERMISSIONS.EXPORT.PRODUCTION) ||
    !canExportFormat(user, normalizedFormat) ||
    !EXPORT_RULES.productionFormats.includes(normalizedFormat) ||
    ![ROLES.OWNER_ADMIN, ROLES.REVIEWER_MANUFACTURER].includes(user.role) ||
    ![PROJECT_STATUS.APPROVED, PROJECT_STATUS.PRODUCTION_EXPORTED].includes(project.status) ||
    revision.status !== REVISION_STATUS.APPROVED
  ) {
    return false;
  }

  if (
    !hasProjectCapability(user, project, 'export') &&
    !hasOrganizationAdminAccess(user, project)
  ) {
    return false;
  }

  return hasVerifiedRevisionApproval(
    project,

    revision,

    validation,

    approval,
  );
}

// ============================================================
// 54. UNIFIED CAD EXPORT AUTHORIZATION
// ============================================================

export function canExportCad({
  user,

  project,

  revision,

  format,

  purpose = EXPORT_PURPOSE.PREVIEW,

  validation = null,

  approval = null,
} = {}) {
  switch (purpose) {
    case EXPORT_PURPOSE.PREVIEW:
      return canExportPreview(
        user,

        project,

        revision,

        format,
      );

    case EXPORT_PURPOSE.PRODUCTION:
      return canExportProduction(
        user,

        project,

        revision,

        format,

        validation,

        approval,
      );

    default:
      return false;
  }
}

// ============================================================
// 55. PRODUCTION JOB AUTHORIZATION
// ============================================================

export function canCreateProductionJob({
  user,

  project,

  revision,

  validation,

  approval,

  format = 'stl',
} = {}) {
  return (
    canUser(
      user,

      PERMISSIONS.MANUFACTURING.CREATE_PRODUCTION_JOB,
    ) &&
    canExportProduction(
      user,

      project,

      revision,

      format,

      validation,

      approval,
    )
  );
}

// ============================================================
// 56. ROLE ASSIGNMENT AUTHORIZATION
// ============================================================

export function canAssignRole(actor, targetUser, nextRole, context = {}) {
  if (
    !canUser(actor, PERMISSIONS.USERS.ASSIGN_ROLE) ||
    !canUser(actor, PERMISSIONS.ROLES.ASSIGN) ||
    !targetUser ||
    !getUserId(targetUser) ||
    !isValidRole(targetUser.role) ||
    !isValidRole(nextRole) ||
    !isSameOrganization(actor, targetUser) ||
    identifiersMatch(
      getUserId(actor),

      getUserId(targetUser),
    )
  ) {
    return false;
  }

  if (targetUser.role === ROLES.OWNER_ADMIN && nextRole !== ROLES.OWNER_ADMIN) {
    return Number.isSafeInteger(context.activeAdminCount) && context.activeAdminCount > 1;
  }

  return true;
}

// ============================================================
// 57. USER MANAGEMENT AUTHORIZATION
// ============================================================

export function canManageUser(
  actor,
  targetUser,
  permission = PERMISSIONS.USERS.EDIT,
  context = {},
) {
  const allowedActions = [
    PERMISSIONS.USERS.EDIT,

    PERMISSIONS.USERS.ACTIVATE,

    PERMISSIONS.USERS.DEACTIVATE,

    PERMISSIONS.USERS.SUSPEND,

    PERMISSIONS.USERS.DELETE,

    PERMISSIONS.USERS.RESET_PASSWORD,

    PERMISSIONS.USERS.REVOKE_SESSIONS,
  ];

  if (
    !allowedActions.includes(permission) ||
    !canUser(actor, permission) ||
    !targetUser ||
    !getUserId(targetUser) ||
    !isValidRole(targetUser.role) ||
    !isSameOrganization(actor, targetUser) ||
    identifiersMatch(
      getUserId(actor),

      getUserId(targetUser),
    )
  ) {
    return false;
  }

  const destructiveActions = [
    PERMISSIONS.USERS.DEACTIVATE,

    PERMISSIONS.USERS.SUSPEND,

    PERMISSIONS.USERS.DELETE,
  ];

  if (targetUser.role === ROLES.OWNER_ADMIN && destructiveActions.includes(permission)) {
    return Number.isSafeInteger(context.activeAdminCount) && context.activeAdminCount > 1;
  }

  return true;
}

// ============================================================
// 58. ADMINISTRATION ACCESS
// ============================================================

export function canAccessAdministration(user) {
  return isActiveUser(user) && isOwnerAdmin(user.role) && canUser(user, PERMISSIONS.ADMIN.ACCESS);
}

// ============================================================
// 59. DEVELOPMENT TOOLS ACCESS
// ============================================================

export function canAccessDevelopmentTools(user, context = {}) {
  return (
    isActiveUser(user) &&
    isOwnerAdmin(user.role) &&
    import.meta.env?.DEV === true &&
    import.meta.env?.PROD !== true &&
    context.devtoolsEnabled === true &&
    context.serverAuthorized === true
  );
}

// ============================================================
// 60. MODULE ACCESS PERMISSION MAPPING
// ============================================================

export const MODULE_ACCESS_PERMISSIONS = deepFreeze({
  dashboard: PERMISSIONS.DASHBOARD.VIEW,

  projects: PERMISSIONS.PROJECTS.VIEW,

  workspace: PERMISSIONS.WORKSPACE.OPEN,

  jewellery: PERMISSIONS.JEWELLERY.VIEW,

  gemstones: PERMISSIONS.GEMSTONES.VIEW,

  settingsBuilder: PERMISSIONS.SETTINGS_BUILDER.VIEW,

  library: PERMISSIONS.LIBRARY.VIEW,

  templates: PERMISSIONS.TEMPLATES.VIEW,

  materials: PERMISSIONS.MATERIALS.VIEW,

  manufacturing: PERMISSIONS.MANUFACTURING.VIEW,

  approvals: PERMISSIONS.APPROVALS.VIEW,

  measurement: PERMISSIONS.MEASUREMENT.VIEW,

  weightCalculator: PERMISSIONS.WEIGHT.VIEW,

  costCalculator: PERMISSIONS.COSTING.VIEW,

  rendering: PERMISSIONS.RENDERING.VIEW,

  import: PERMISSIONS.IMPORT.VIEW,

  export: PERMISSIONS.EXPORT.VIEW,

  reports: PERMISSIONS.REPORTS.VIEW,

  notifications: PERMISSIONS.NOTIFICATIONS.VIEW,

  profile: PERMISSIONS.PROFILE.VIEW,

  settings: PERMISSIONS.SETTINGS.VIEW,

  administration: PERMISSIONS.ADMIN.ACCESS,

  users: PERMISSIONS.USERS.VIEW,

  roles: PERMISSIONS.ROLES.VIEW,

  ai: PERMISSIONS.AI.VIEW,
});

export function canAccessApplicationModule(user, moduleName) {
  if (
    typeof moduleName !== 'string' ||
    !Object.hasOwn(
      MODULE_ACCESS_PERMISSIONS,

      moduleName,
    )
  ) {
    return false;
  }

  return canUser(
    user,

    MODULE_ACCESS_PERMISSIONS[moduleName],
  );
}

// ============================================================
// 61. AVAILABLE MODULES ACCESSOR
// ============================================================

export function getAccessibleModules(user) {
  if (!isActiveUser(user)) {
    return EMPTY_PERMISSIONS;
  }

  return Object.freeze(
    Object.keys(MODULE_ACCESS_PERMISSIONS).filter((moduleName) =>
      canAccessApplicationModule(
        user,

        moduleName,
      ),
    ),
  );
}

// ============================================================
// 62. ASSIGNABLE ROLES ACCESSOR
// ============================================================

export function getAssignableRoles(actor, targetUser, context = {}) {
  return Object.freeze(
    ROLE_VALUES.filter((role) =>
      canAssignRole(
        actor,

        targetUser,

        role,

        context,
      ),
    ),
  );
}

// ============================================================
// 63. AUTHORIZATION ERROR CODES
// ============================================================

export const AUTHORIZATION_ERRORS = Object.freeze({
  UNAUTHENTICATED: 'AUTH_UNAUTHENTICATED',

  INACTIVE_USER: 'AUTH_INACTIVE_USER',

  INVALID_ROLE: 'AUTH_INVALID_ROLE',

  INVALID_PERMISSION: 'AUTH_INVALID_PERMISSION',

  PERMISSION_DENIED: 'AUTH_PERMISSION_DENIED',

  ORGANIZATION_MISMATCH: 'AUTH_ORGANIZATION_MISMATCH',

  PROJECT_ACCESS_DENIED: 'AUTH_PROJECT_ACCESS_DENIED',

  REVISION_READ_ONLY: 'AUTH_REVISION_READ_ONLY',

  SELF_APPROVAL_DENIED: 'AUTH_SELF_APPROVAL_DENIED',

  VALIDATION_REQUIRED: 'AUTH_VALIDATION_REQUIRED',

  APPROVAL_REQUIRED: 'AUTH_APPROVAL_REQUIRED',

  PRODUCTION_EXPORT_DENIED: 'AUTH_PRODUCTION_EXPORT_DENIED',

  LAST_ADMIN_PROTECTED: 'AUTH_LAST_ADMIN_PROTECTED',
});

// ============================================================
// 64. AUTHORIZATION ERROR CLASS
// ============================================================

export class AuthorizationError extends Error {
  constructor(
    message = 'Access denied.',

    code = AUTHORIZATION_ERRORS.PERMISSION_DENIED,
  ) {
    super(message);

    this.name = 'AuthorizationError';

    this.code = code;

    this.status = code === AUTHORIZATION_ERRORS.UNAUTHENTICATED ? 401 : 403;
  }
}

// ============================================================
// 65. AUTHORIZATION ASSERTION
// ============================================================

export function assertPermission(user, permission) {
  if (!getUserId(user)) {
    throw new AuthorizationError(
      'Authentication is required.',

      AUTHORIZATION_ERRORS.UNAUTHENTICATED,
    );
  }

  if (user.status !== USER_STATUS.ACTIVE) {
    throw new AuthorizationError(
      'The user account is not active.',

      AUTHORIZATION_ERRORS.INACTIVE_USER,
    );
  }

  if (!isValidRole(user.role)) {
    throw new AuthorizationError(
      'The user role is invalid.',

      AUTHORIZATION_ERRORS.INVALID_ROLE,
    );
  }

  if (!isValidPermission(permission)) {
    throw new AuthorizationError(
      'The requested permission is invalid.',

      AUTHORIZATION_ERRORS.INVALID_PERMISSION,
    );
  }

  if (!canUser(user, permission)) {
    throw new AuthorizationError(
      'You do not have permission to perform this action.',

      AUTHORIZATION_ERRORS.PERMISSION_DENIED,
    );
  }

  return true;
}

// ============================================================
// 66. CENTRALIZED AUTHORIZATION CONFIGURATION
// ============================================================

export const authorizationConfig = deepFreeze({
  roles: ROLES,

  defaultRole: DEFAULT_ROLE,

  roleValues: ROLE_VALUES,

  roleHierarchy: ROLE_HIERARCHY,

  roleLabels: ROLE_LABELS,

  roleMetadata: ROLE_METADATA,

  permissions: PERMISSIONS,

  allPermissions: ALL_PERMISSIONS,

  modulePermissions: MODULE_PERMISSIONS,

  rolePermissions: ROLE_PERMISSIONS,

  userStatus: USER_STATUS,

  projectAccess: PROJECT_ACCESS,

  projectStatus: PROJECT_STATUS,

  revisionStatus: REVISION_STATUS,

  validationStatus: VALIDATION_STATUS,

  projectAccessPermissions: PROJECT_ACCESS_PERMISSIONS,

  projectOwnershipRules: PROJECT_OWNERSHIP_RULES,

  approvalRules: APPROVAL_RULES,

  exportRules: EXPORT_RULES,

  exportPurpose: EXPORT_PURPOSE,

  importFormatPermissions: IMPORT_FORMAT_PERMISSIONS,

  exportFormatPermissions: EXPORT_FORMAT_PERMISSIONS,

  cadToolPermissions: CAD_TOOL_PERMISSIONS,

  moduleAccessPermissions: MODULE_ACCESS_PERMISSIONS,

  errors: AUTHORIZATION_ERRORS,

  security: {
    denyByDefault: true,

    requireActiveUser: true,

    requireOrganizationIsolation: true,

    allowWildcardPermissions: false,

    allowSelfApproval: false,

    allowRoleHierarchyPermissionInheritance: false,

    allowFrontendAuthorizationAsSecurityBoundary: false,

    requireServerAuthorization: true,

    requireServerVerifiedManufacturingValidation: true,

    requireServerVerifiedProductionApproval: true,
  },
});

// ============================================================
// 67. DEFAULT EXPORT
// ============================================================

export default ROLES;

// ============================================================
// IMPLEMENTATION NOTES
// ============================================================
// Permission assignments and role colors are selected defaults.
// Designer and Reviewer have equal rank but different permissions.
// Self-approval is disabled, including for Owner/Admin.
// Preview CAD exports are limited to OBJ and GLB.
// Production exports require verified approval and validation.
// Feature flags and actual kernel capabilities must also be checked.
// User, project and revision metadata must originate from the API.
// Frontend checks are UI authorization helpers, not security controls.
// Backend authorization, atomic last-admin protection, revision
// integrity, validation and export enforcement remain pending.
// Local execution and integration verification remain pending.
// ============================================================

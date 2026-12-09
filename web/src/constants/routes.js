import { routingConfig } from '../config/appConfig.js';

// ============================================================
// JEWELCAD STUDIO
// Phase 1 - Step 1.3.1
// Centralized Application Route Constants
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
// 02. ROUTE ACCESS TYPES
// ============================================================

export const ROUTE_ACCESS = Object.freeze({
  PUBLIC: 'public',
  GUEST: 'guest',
  PROTECTED: 'protected',
  ADMIN: 'admin',
});

// ============================================================
// 03. ROUTE PARAMETER CONSTANTS
// ============================================================

export const ROUTE_PARAMS = Object.freeze({
  PROJECT_ID: 'projectId',
  REVISION_ID: 'revisionId',
  TEMPLATE_ID: 'templateId',
  MATERIAL_ID: 'materialId',
  GEMSTONE_ID: 'gemstoneId',
  DESIGN_ID: 'designId',
  SETTING_ID: 'settingId',
  PROFILE_ID: 'profileId',
  REPORT_ID: 'reportId',
  USER_ID: 'userId',
  ROLE_ID: 'roleId',
  JOB_ID: 'jobId',
  VALIDATION_ID: 'validationId',
  EXPORT_ID: 'exportId',
  IMPORT_ID: 'importId',
});

// ============================================================
// 04. CENTRALIZED ROUTE CONSTANTS
// ============================================================

export const ROUTES = deepFreeze({
  ROOT: '/',

  // ----------------------------------------------------------
  // 04.01. Authentication
  // ----------------------------------------------------------

  AUTH: {
    LOGIN: routingConfig.loginRoute,

    REGISTER: '/register',

    FORGOT_PASSWORD: '/forgot-password',

    RESET_PASSWORD: '/reset-password',

    VERIFY_EMAIL: '/verify-email',

    ACCEPT_INVITATION: '/accept-invitation',

    SESSION_EXPIRED: '/session-expired',
  },

  // ----------------------------------------------------------
  // 04.02. Dashboard
  // ----------------------------------------------------------

  DASHBOARD: {
    ROOT: routingConfig.defaultRoute,

    OVERVIEW: '/dashboard/overview',

    RECENT_PROJECTS: '/dashboard/recent-projects',

    ACTIVITY: '/dashboard/activity',

    STATISTICS: '/dashboard/statistics',
  },

  // ----------------------------------------------------------
  // 04.03. Project Management
  // ----------------------------------------------------------

  PROJECTS: {
    ROOT: '/projects',

    ALL: '/projects/all',

    CREATE: '/projects/new',

    RECENT: '/projects/recent',

    FAVORITES: '/projects/favorites',

    DRAFTS: '/projects/drafts',

    SHARED: '/projects/shared',

    ARCHIVED: '/projects/archived',

    TRASH: '/projects/trash',

    DETAILS: '/projects/:projectId',

    EDIT: '/projects/:projectId/edit',

    SETTINGS: '/projects/:projectId/settings',

    ACTIVITY: '/projects/:projectId/activity',

    REVISIONS: '/projects/:projectId/revisions',

    REVISION_DETAILS: '/projects/:projectId/revisions/:revisionId',

    REVIEW: '/projects/:projectId/review',

    REVIEW_REVISION: '/projects/:projectId/revisions/:revisionId/review',

    APPROVALS: '/projects/:projectId/approvals',

    MANUFACTURING: '/projects/:projectId/manufacturing',

    EXPORTS: '/projects/:projectId/exports',

    IMPORTS: '/projects/:projectId/imports',

    COLLABORATORS: '/projects/:projectId/collaborators',
  },

  // ----------------------------------------------------------
  // 04.04. CAD Workspace
  // ----------------------------------------------------------

  WORKSPACE: {
    ROOT: '/workspace',

    CREATE: '/workspace/new',

    PROJECT: '/workspace/:projectId',

    REVISION: '/workspace/:projectId/revisions/:revisionId',

    RECOVERY: '/workspace/recovery',

    SETTINGS: '/workspace/settings',
  },

  // ----------------------------------------------------------
  // 04.05. Jewellery Designers
  // ----------------------------------------------------------

  JEWELLERY: {
    ROOT: '/jewellery',

    RINGS: {
      ROOT: '/jewellery/rings',

      CREATE: '/jewellery/rings/new',

      EDIT: '/jewellery/rings/:designId/edit',
    },

    EARRINGS: {
      ROOT: '/jewellery/earrings',

      CREATE: '/jewellery/earrings/new',

      EDIT: '/jewellery/earrings/:designId/edit',
    },

    PENDANTS: {
      ROOT: '/jewellery/pendants',

      CREATE: '/jewellery/pendants/new',

      EDIT: '/jewellery/pendants/:designId/edit',
    },

    NECKLACES: {
      ROOT: '/jewellery/necklaces',

      CREATE: '/jewellery/necklaces/new',

      EDIT: '/jewellery/necklaces/:designId/edit',
    },

    BRACELETS: {
      ROOT: '/jewellery/bracelets',

      CREATE: '/jewellery/bracelets/new',

      EDIT: '/jewellery/bracelets/:designId/edit',
    },

    BANGLES: {
      ROOT: '/jewellery/bangles',

      CREATE: '/jewellery/bangles/new',

      EDIT: '/jewellery/bangles/:designId/edit',
    },

    ENGRAVING: '/jewellery/engraving',

    CUSTOM_DESIGN: '/jewellery/custom-design',
  },

  // ----------------------------------------------------------
  // 04.06. Gemstone Library
  // ----------------------------------------------------------

  GEMSTONES: {
    ROOT: '/gemstones',

    LIBRARY: '/gemstones/library',

    CREATE: '/gemstones/new',

    DETAILS: '/gemstones/:gemstoneId',

    EDIT: '/gemstones/:gemstoneId/edit',

    SHAPES: '/gemstones/shapes',

    CUTS: '/gemstones/cuts',

    FAVORITES: '/gemstones/favorites',

    IMPORT: '/gemstones/import',
  },

  // ----------------------------------------------------------
  // 04.07. Jewellery Setting Builder
  // ----------------------------------------------------------

  SETTINGS_BUILDER: {
    ROOT: '/settings-builder',

    LIBRARY: '/settings-builder/library',

    CREATE: '/settings-builder/new',

    DETAILS: '/settings-builder/:settingId',

    EDIT: '/settings-builder/:settingId/edit',

    PRONG: '/settings-builder/prong',

    BEZEL: '/settings-builder/bezel',

    PAVE: '/settings-builder/pave',

    CHANNEL: '/settings-builder/channel',

    FLUSH: '/settings-builder/flush',

    TENSION: '/settings-builder/tension',

    HALO: '/settings-builder/halo',
  },

  // ----------------------------------------------------------
  // 04.08. Jewellery Component Library
  // ----------------------------------------------------------

  LIBRARY: {
    ROOT: '/library',

    COMPONENTS: '/library/components',

    JEWELLERY: '/library/jewellery',

    RING_SHANKS: '/library/ring-shanks',

    PRONGS: '/library/prongs',

    CHAINS: '/library/chains',

    CLASPS: '/library/clasps',

    ORNAMENTS: '/library/ornaments',

    PATTERNS: '/library/patterns',

    FAVORITES: '/library/favorites',
  },

  // ----------------------------------------------------------
  // 04.09. Design Templates
  // ----------------------------------------------------------

  TEMPLATES: {
    ROOT: '/templates',

    ALL: '/templates/all',

    CREATE: '/templates/new',

    DETAILS: '/templates/:templateId',

    EDIT: '/templates/:templateId/edit',

    FAVORITES: '/templates/favorites',

    IMPORT: '/templates/import',
  },

  // ----------------------------------------------------------
  // 04.10. Material Master
  // ----------------------------------------------------------

  MATERIALS: {
    ROOT: '/materials',

    CREATE: '/materials/new',

    DETAILS: '/materials/:materialId',

    EDIT: '/materials/:materialId/edit',

    METALS: '/materials/metals',

    ALLOYS: '/materials/alloys',

    PRECIOUS_METALS: '/materials/precious-metals',

    DENSITIES: '/materials/densities',

    PRICING: '/materials/pricing',
  },

  // ----------------------------------------------------------
  // 04.11. Manufacturing
  // ----------------------------------------------------------

  MANUFACTURING: {
    ROOT: '/manufacturing',

    OVERVIEW: '/manufacturing/overview',

    VALIDATION: '/manufacturing/validation',

    VALIDATION_DETAILS: '/manufacturing/validation/:validationId',

    PROJECT_VALIDATION: '/manufacturing/projects/:projectId/validation',

    REVISION_VALIDATION: '/manufacturing/projects/:projectId/revisions/:revisionId/validation',

    PROFILES: '/manufacturing/profiles',

    CREATE_PROFILE: '/manufacturing/profiles/new',

    PROFILE_DETAILS: '/manufacturing/profiles/:profileId',

    EDIT_PROFILE: '/manufacturing/profiles/:profileId/edit',

    TOLERANCES: '/manufacturing/tolerances',

    WALL_THICKNESS: '/manufacturing/wall-thickness',

    GEMSTONE_CLEARANCE: '/manufacturing/gemstone-clearance',

    MESH_VALIDATION: '/manufacturing/mesh-validation',

    PRINTABILITY: '/manufacturing/printability',

    CASTING: '/manufacturing/casting',

    PRODUCTION_QUEUE: '/manufacturing/production-queue',

    JOB_DETAILS: '/manufacturing/jobs/:jobId',

    APPROVALS: '/manufacturing/approvals',
  },

  // ----------------------------------------------------------
  // 04.12. Measurement Tools
  // ----------------------------------------------------------

  MEASUREMENT: {
    ROOT: '/measurement',

    DISTANCE: '/measurement/distance',

    ANGLE: '/measurement/angle',

    AREA: '/measurement/area',

    VOLUME: '/measurement/volume',

    RING_SIZE: '/measurement/ring-size',

    DIMENSIONS: '/measurement/dimensions',
  },

  // ----------------------------------------------------------
  // 04.13. Weight and Cost Calculators
  // ----------------------------------------------------------

  CALCULATORS: {
    ROOT: '/calculators',

    WEIGHT: '/calculators/weight',

    COST: '/calculators/cost',

    METAL_WEIGHT: '/calculators/metal-weight',

    GEMSTONE_WEIGHT: '/calculators/gemstone-weight',

    RING_SIZE: '/calculators/ring-size',

    MATERIAL_ESTIMATION: '/calculators/material-estimation',
  },

  // ----------------------------------------------------------
  // 04.14. Rendering Studio
  // ----------------------------------------------------------

  RENDERING: {
    ROOT: '/rendering',

    PROJECT: '/rendering/projects/:projectId',

    REVISION: '/rendering/projects/:projectId/revisions/:revisionId',

    PRESETS: '/rendering/presets',

    ENVIRONMENTS: '/rendering/environments',

    MATERIALS: '/rendering/materials',

    GALLERY: '/rendering/gallery',

    QUEUE: '/rendering/queue',

    JOB_DETAILS: '/rendering/jobs/:jobId',
  },

  // ----------------------------------------------------------
  // 04.15. CAD Import
  // ----------------------------------------------------------

  IMPORT: {
    ROOT: '/import',

    CREATE: '/import/new',

    HISTORY: '/import/history',

    DETAILS: '/import/history/:importId',

    PROJECT: '/import/projects/:projectId',
  },

  // ----------------------------------------------------------
  // 04.16. CAD Export
  // ----------------------------------------------------------

  EXPORT: {
    ROOT: '/export',

    CREATE: '/export/new',

    HISTORY: '/export/history',

    DETAILS: '/export/history/:exportId',

    PROJECT: '/export/projects/:projectId',

    REVISION: '/export/projects/:projectId/revisions/:revisionId',
  },

  // ----------------------------------------------------------
  // 04.17. Reports and Analytics
  // ----------------------------------------------------------

  REPORTS: {
    ROOT: '/reports',

    PROJECTS: '/reports/projects',

    MATERIALS: '/reports/materials',

    WEIGHT: '/reports/weight',

    COST: '/reports/cost',

    MANUFACTURING: '/reports/manufacturing',

    VALIDATION: '/reports/validation',

    PRODUCTION: '/reports/production',

    EXPORTS: '/reports/exports',

    USER_ACTIVITY: '/reports/user-activity',

    DETAILS: '/reports/details/:reportId',
  },

  // ----------------------------------------------------------
  // 04.18. AI Assistant
  // ----------------------------------------------------------

  AI: {
    ROOT: '/ai',

    DESIGN_ASSISTANT: '/ai/design-assistant',

    DESIGN_GENERATOR: '/ai/design-generator',

    OPTIMIZATION: '/ai/optimization',

    HISTORY: '/ai/history',
  },

  // ----------------------------------------------------------
  // 04.19. Notifications
  // ----------------------------------------------------------

  NOTIFICATIONS: {
    ROOT: '/notifications',

    ALL: '/notifications/all',

    UNREAD: '/notifications/unread',

    PREFERENCES: '/notifications/preferences',
  },

  // ----------------------------------------------------------
  // 04.20. User Profile
  // ----------------------------------------------------------

  PROFILE: {
    ROOT: '/profile',

    EDIT: '/profile/edit',

    SECURITY: '/profile/security',

    CHANGE_PASSWORD: '/profile/change-password',

    SESSIONS: '/profile/sessions',

    PREFERENCES: '/profile/preferences',

    ACTIVITY: '/profile/activity',
  },

  // ----------------------------------------------------------
  // 04.21. Application Settings
  // ----------------------------------------------------------

  SETTINGS: {
    ROOT: '/settings',

    GENERAL: '/settings/general',

    APPEARANCE: '/settings/appearance',

    LANGUAGE: '/settings/language',

    UNITS: '/settings/units',

    CAD: '/settings/cad',

    VIEWPORT: '/settings/viewport',

    CAMERA: '/settings/camera',

    GRID: '/settings/grid',

    SNAPPING: '/settings/snapping',

    KEYBOARD_SHORTCUTS: '/settings/keyboard-shortcuts',

    PERFORMANCE: '/settings/performance',

    RENDERING: '/settings/rendering',

    AUTOSAVE: '/settings/autosave',

    RECOVERY: '/settings/recovery',

    STORAGE: '/settings/storage',

    IMPORT_EXPORT: '/settings/import-export',

    NOTIFICATIONS: '/settings/notifications',

    SECURITY: '/settings/security',

    ABOUT: '/settings/about',
  },

  // ----------------------------------------------------------
  // 04.22. Administration
  // ----------------------------------------------------------

  ADMIN: {
    ROOT: '/admin',

    DASHBOARD: '/admin/dashboard',

    USERS: {
      ROOT: '/admin/users',

      CREATE: '/admin/users/new',

      DETAILS: '/admin/users/:userId',

      EDIT: '/admin/users/:userId/edit',

      ACTIVITY: '/admin/users/:userId/activity',
    },

    ROLES: {
      ROOT: '/admin/roles',

      CREATE: '/admin/roles/new',

      DETAILS: '/admin/roles/:roleId',

      EDIT: '/admin/roles/:roleId/edit',
    },

    PERMISSIONS: '/admin/permissions',

    MATERIALS: '/admin/materials',

    GEMSTONES: '/admin/gemstones',

    TEMPLATES: '/admin/templates',

    COMPONENTS: '/admin/components',

    MANUFACTURING_PROFILES: '/admin/manufacturing-profiles',

    PROJECTS: '/admin/projects',

    APPROVALS: '/admin/approvals',

    AUDIT_LOGS: '/admin/audit-logs',

    SYSTEM_LOGS: '/admin/system-logs',

    SYSTEM_HEALTH: '/admin/system-health',

    BACKUP: '/admin/backup',

    RESTORE: '/admin/restore',

    STORAGE: '/admin/storage',

    CONFIGURATION: '/admin/configuration',

    FEATURE_FLAGS: '/admin/feature-flags',

    LICENSES: '/admin/licenses',

    SECURITY: '/admin/security',

    JOBS: '/admin/jobs',

    JOB_DETAILS: '/admin/jobs/:jobId',
  },

  // ----------------------------------------------------------
  // 04.23. Development and Diagnostics
  // ----------------------------------------------------------

  DEV: {
    ROOT: '/dev',

    CAD_KERNEL: '/dev/cad-kernel',

    WASM: '/dev/wasm',

    GEOMETRY_WORKER: '/dev/geometry-worker',

    VIEWPORT: '/dev/viewport',

    GEOMETRY: '/dev/geometry',

    PERFORMANCE: '/dev/performance',

    CONFIGURATION: '/dev/configuration',

    STORAGE: '/dev/storage',

    CACHE: '/dev/cache',
  },

  // ----------------------------------------------------------
  // 04.24. Help and Documentation
  // ----------------------------------------------------------

  HELP: {
    ROOT: '/help',

    GETTING_STARTED: '/help/getting-started',

    DOCUMENTATION: '/help/documentation',

    CAD_TOOLS: '/help/cad-tools',

    KEYBOARD_SHORTCUTS: '/help/keyboard-shortcuts',

    MANUFACTURING: '/help/manufacturing',

    FAQ: '/help/faq',

    SUPPORT: '/help/support',

    ABOUT: '/help/about',

    RELEASE_NOTES: '/help/release-notes',
  },

  // ----------------------------------------------------------
  // 04.25. Legal
  // ----------------------------------------------------------

  LEGAL: {
    TERMS: '/legal/terms',

    PRIVACY: '/legal/privacy',

    LICENSE: '/legal/license',

    THIRD_PARTY_LICENSES: '/legal/third-party-licenses',
  },

  // ----------------------------------------------------------
  // 04.26. Error Pages
  // ----------------------------------------------------------

  ERRORS: {
    UNAUTHORIZED: '/401',

    FORBIDDEN: '/403',

    NOT_FOUND: routingConfig.notFoundRoute,

    SERVER_ERROR: '/500',

    SERVICE_UNAVAILABLE: '/503',

    OFFLINE: '/offline',

    UNSUPPORTED_BROWSER: '/unsupported-browser',

    WEBGL_UNAVAILABLE: '/webgl-unavailable',

    CAD_KERNEL_UNAVAILABLE: '/cad-kernel-unavailable',

    MAINTENANCE: '/maintenance',
  },

  NOT_FOUND: '*',
});

// ============================================================
// 05. ROUTE COLLECTION UTILITIES
// ============================================================

function collectRoutes(value) {
  if (typeof value === 'string') {
    return [value];
  }

  if (value === null || typeof value !== 'object') {
    return [];
  }

  return Object.values(value).flatMap(collectRoutes);
}

function uniqueRoutes(routes) {
  return Object.freeze([...new Set(routes)]);
}

// ============================================================
// 06. PUBLIC ROUTES
// ============================================================

export const PUBLIC_ROUTES = uniqueRoutes([
  ROUTES.ROOT,

  ROUTES.AUTH.VERIFY_EMAIL,

  ROUTES.AUTH.ACCEPT_INVITATION,

  ROUTES.AUTH.SESSION_EXPIRED,

  ...collectRoutes(ROUTES.HELP),

  ...collectRoutes(ROUTES.LEGAL),

  ...collectRoutes(ROUTES.ERRORS),
]);

// ============================================================
// 07. GUEST ROUTES
// ============================================================

export const GUEST_ROUTES = uniqueRoutes([
  ROUTES.AUTH.LOGIN,

  ROUTES.AUTH.REGISTER,

  ROUTES.AUTH.FORGOT_PASSWORD,

  ROUTES.AUTH.RESET_PASSWORD,
]);

// ============================================================
// 08. ADMINISTRATION ROUTES
// ============================================================

export const ADMIN_ROUTES = uniqueRoutes(collectRoutes(ROUTES.ADMIN));

// ============================================================
// 09. DEVELOPMENT ROUTES
// ============================================================

export const DEVELOPMENT_ROUTES = uniqueRoutes(collectRoutes(ROUTES.DEV));

// ============================================================
// 10. PROTECTED APPLICATION ROUTES
// ============================================================

export const PROTECTED_ROUTES = uniqueRoutes([
  ...collectRoutes(ROUTES.DASHBOARD),

  ...collectRoutes(ROUTES.PROJECTS),

  ...collectRoutes(ROUTES.WORKSPACE),

  ...collectRoutes(ROUTES.JEWELLERY),

  ...collectRoutes(ROUTES.GEMSTONES),

  ...collectRoutes(ROUTES.SETTINGS_BUILDER),

  ...collectRoutes(ROUTES.LIBRARY),

  ...collectRoutes(ROUTES.TEMPLATES),

  ...collectRoutes(ROUTES.MATERIALS),

  ...collectRoutes(ROUTES.MANUFACTURING),

  ...collectRoutes(ROUTES.MEASUREMENT),

  ...collectRoutes(ROUTES.CALCULATORS),

  ...collectRoutes(ROUTES.RENDERING),

  ...collectRoutes(ROUTES.IMPORT),

  ...collectRoutes(ROUTES.EXPORT),

  ...collectRoutes(ROUTES.REPORTS),

  ...collectRoutes(ROUTES.AI),

  ...collectRoutes(ROUTES.NOTIFICATIONS),

  ...collectRoutes(ROUTES.PROFILE),

  ...collectRoutes(ROUTES.SETTINGS),

  ...ADMIN_ROUTES,

  ...DEVELOPMENT_ROUTES,
]);

// ============================================================
// 11. COMPLETE ROUTE REGISTRY
// ============================================================

export const ALL_ROUTES = uniqueRoutes([
  ...PUBLIC_ROUTES,

  ...GUEST_ROUTES,

  ...PROTECTED_ROUTES,

  ROUTES.NOT_FOUND,
]);

// ============================================================
// 12. ROUTE PARAMETER VALIDATION
// ============================================================

function containsAsciiControlCharacter(value) {
  for (const character of value) {
    const codePoint = character.codePointAt(0);

    if (codePoint <= 0x1f || codePoint === 0x7f) {
      return true;
    }
  }

  return false;
}

function encodeRouteParameter(value, parameterName) {
  const isValidType =
    typeof value === 'string' || (typeof value === 'number' && Number.isSafeInteger(value));

  if (!isValidType) {
    throw new TypeError(`Invalid route parameter: ${parameterName}`);
  }

  const normalizedValue = String(value).trim();

  if (
    normalizedValue.length === 0 ||
    normalizedValue.length > 255 ||
    normalizedValue === '.' ||
    normalizedValue === '..' ||
    /[/\\?#]/.test(normalizedValue) ||
    containsAsciiControlCharacter(normalizedValue)
  ) {
    throw new TypeError(`Invalid route parameter: ${parameterName}`);
  }

  return encodeURIComponent(normalizedValue);
}

// ============================================================
// 13. DYNAMIC ROUTE GENERATOR
// ============================================================

export function buildRoute(pattern, params = {}) {
  if (
    typeof pattern !== 'string' ||
    !pattern.startsWith('/') ||
    pattern.startsWith('//') ||
    /[?#\\]/.test(pattern) ||
    containsAsciiControlCharacter(pattern) ||
    pattern.split('/').some((segment) => segment === '.' || segment === '..')
  ) {
    throw new TypeError('Invalid route pattern.');
  }

  if (params === null || typeof params !== 'object' || Array.isArray(params)) {
    throw new TypeError('Route parameters must be an object.');
  }

  const requiredParameters = new Set(
    [...pattern.matchAll(/:([A-Za-z][A-Za-z0-9_]*)/g)].map((match) => match[1]),
  );

  for (const parameterName of Object.keys(params)) {
    if (!requiredParameters.has(parameterName)) {
      throw new Error(`Unexpected route parameter: ${parameterName}`);
    }
  }

  return pattern.replace(
    /:([A-Za-z][A-Za-z0-9_]*)/g,

    (_, parameterName) => {
      if (!Object.hasOwn(params, parameterName)) {
        throw new Error(`Missing route parameter: ${parameterName}`);
      }

      return encodeRouteParameter(params[parameterName], parameterName);
    },
  );
}

// ============================================================
// 14. DYNAMIC ROUTE BUILDERS
// ============================================================

export const ROUTE_BUILDERS = deepFreeze({
  // ----------------------------------------------------------
  // 14.01. Project Management
  // ----------------------------------------------------------

  projects: {
    details: (projectId) =>
      buildRoute(ROUTES.PROJECTS.DETAILS, {
        projectId,
      }),

    edit: (projectId) =>
      buildRoute(ROUTES.PROJECTS.EDIT, {
        projectId,
      }),

    settings: (projectId) =>
      buildRoute(ROUTES.PROJECTS.SETTINGS, {
        projectId,
      }),

    activity: (projectId) =>
      buildRoute(ROUTES.PROJECTS.ACTIVITY, {
        projectId,
      }),

    revisions: (projectId) =>
      buildRoute(ROUTES.PROJECTS.REVISIONS, {
        projectId,
      }),

    revisionDetails: (projectId, revisionId) =>
      buildRoute(ROUTES.PROJECTS.REVISION_DETAILS, {
        projectId,
        revisionId,
      }),

    review: (projectId) =>
      buildRoute(ROUTES.PROJECTS.REVIEW, {
        projectId,
      }),

    reviewRevision: (projectId, revisionId) =>
      buildRoute(ROUTES.PROJECTS.REVIEW_REVISION, {
        projectId,
        revisionId,
      }),

    approvals: (projectId) =>
      buildRoute(ROUTES.PROJECTS.APPROVALS, {
        projectId,
      }),

    manufacturing: (projectId) =>
      buildRoute(ROUTES.PROJECTS.MANUFACTURING, {
        projectId,
      }),

    exports: (projectId) =>
      buildRoute(ROUTES.PROJECTS.EXPORTS, {
        projectId,
      }),

    imports: (projectId) =>
      buildRoute(ROUTES.PROJECTS.IMPORTS, {
        projectId,
      }),

    collaborators: (projectId) =>
      buildRoute(ROUTES.PROJECTS.COLLABORATORS, {
        projectId,
      }),
  },

  // ----------------------------------------------------------
  // 14.02. CAD Workspace
  // ----------------------------------------------------------

  workspace: {
    project: (projectId) =>
      buildRoute(ROUTES.WORKSPACE.PROJECT, {
        projectId,
      }),

    revision: (projectId, revisionId) =>
      buildRoute(ROUTES.WORKSPACE.REVISION, {
        projectId,
        revisionId,
      }),
  },

  // ----------------------------------------------------------
  // 14.03. Jewellery Designers
  // ----------------------------------------------------------

  jewellery: {
    editRing: (designId) =>
      buildRoute(ROUTES.JEWELLERY.RINGS.EDIT, {
        designId,
      }),

    editEarring: (designId) =>
      buildRoute(ROUTES.JEWELLERY.EARRINGS.EDIT, {
        designId,
      }),

    editPendant: (designId) =>
      buildRoute(ROUTES.JEWELLERY.PENDANTS.EDIT, {
        designId,
      }),

    editNecklace: (designId) =>
      buildRoute(ROUTES.JEWELLERY.NECKLACES.EDIT, {
        designId,
      }),

    editBracelet: (designId) =>
      buildRoute(ROUTES.JEWELLERY.BRACELETS.EDIT, {
        designId,
      }),

    editBangle: (designId) =>
      buildRoute(ROUTES.JEWELLERY.BANGLES.EDIT, {
        designId,
      }),
  },

  // ----------------------------------------------------------
  // 14.04. Gemstone Library
  // ----------------------------------------------------------

  gemstones: {
    details: (gemstoneId) =>
      buildRoute(ROUTES.GEMSTONES.DETAILS, {
        gemstoneId,
      }),

    edit: (gemstoneId) =>
      buildRoute(ROUTES.GEMSTONES.EDIT, {
        gemstoneId,
      }),
  },

  // ----------------------------------------------------------
  // 14.05. Jewellery Setting Builder
  // ----------------------------------------------------------

  settingsBuilder: {
    details: (settingId) =>
      buildRoute(ROUTES.SETTINGS_BUILDER.DETAILS, {
        settingId,
      }),

    edit: (settingId) =>
      buildRoute(ROUTES.SETTINGS_BUILDER.EDIT, {
        settingId,
      }),
  },

  // ----------------------------------------------------------
  // 14.06. Templates
  // ----------------------------------------------------------

  templates: {
    details: (templateId) =>
      buildRoute(ROUTES.TEMPLATES.DETAILS, {
        templateId,
      }),

    edit: (templateId) =>
      buildRoute(ROUTES.TEMPLATES.EDIT, {
        templateId,
      }),
  },

  // ----------------------------------------------------------
  // 14.07. Materials
  // ----------------------------------------------------------

  materials: {
    details: (materialId) =>
      buildRoute(ROUTES.MATERIALS.DETAILS, {
        materialId,
      }),

    edit: (materialId) =>
      buildRoute(ROUTES.MATERIALS.EDIT, {
        materialId,
      }),
  },

  // ----------------------------------------------------------
  // 14.08. Manufacturing
  // ----------------------------------------------------------

  manufacturing: {
    validationDetails: (validationId) =>
      buildRoute(ROUTES.MANUFACTURING.VALIDATION_DETAILS, {
        validationId,
      }),

    projectValidation: (projectId) =>
      buildRoute(ROUTES.MANUFACTURING.PROJECT_VALIDATION, {
        projectId,
      }),

    revisionValidation: (projectId, revisionId) =>
      buildRoute(ROUTES.MANUFACTURING.REVISION_VALIDATION, {
        projectId,
        revisionId,
      }),

    profileDetails: (profileId) =>
      buildRoute(ROUTES.MANUFACTURING.PROFILE_DETAILS, {
        profileId,
      }),

    editProfile: (profileId) =>
      buildRoute(ROUTES.MANUFACTURING.EDIT_PROFILE, {
        profileId,
      }),

    jobDetails: (jobId) =>
      buildRoute(ROUTES.MANUFACTURING.JOB_DETAILS, {
        jobId,
      }),
  },

  // ----------------------------------------------------------
  // 14.09. Rendering
  // ----------------------------------------------------------

  rendering: {
    project: (projectId) =>
      buildRoute(ROUTES.RENDERING.PROJECT, {
        projectId,
      }),

    revision: (projectId, revisionId) =>
      buildRoute(ROUTES.RENDERING.REVISION, {
        projectId,
        revisionId,
      }),

    jobDetails: (jobId) =>
      buildRoute(ROUTES.RENDERING.JOB_DETAILS, {
        jobId,
      }),
  },

  // ----------------------------------------------------------
  // 14.10. CAD Import
  // ----------------------------------------------------------

  import: {
    details: (importId) =>
      buildRoute(ROUTES.IMPORT.DETAILS, {
        importId,
      }),

    project: (projectId) =>
      buildRoute(ROUTES.IMPORT.PROJECT, {
        projectId,
      }),
  },

  // ----------------------------------------------------------
  // 14.11. CAD Export
  // ----------------------------------------------------------

  export: {
    details: (exportId) =>
      buildRoute(ROUTES.EXPORT.DETAILS, {
        exportId,
      }),

    project: (projectId) =>
      buildRoute(ROUTES.EXPORT.PROJECT, {
        projectId,
      }),

    revision: (projectId, revisionId) =>
      buildRoute(ROUTES.EXPORT.REVISION, {
        projectId,
        revisionId,
      }),
  },

  // ----------------------------------------------------------
  // 14.12. Reports
  // ----------------------------------------------------------

  reports: {
    details: (reportId) =>
      buildRoute(ROUTES.REPORTS.DETAILS, {
        reportId,
      }),
  },

  // ----------------------------------------------------------
  // 14.13. Administration
  // ----------------------------------------------------------

  admin: {
    users: {
      details: (userId) =>
        buildRoute(ROUTES.ADMIN.USERS.DETAILS, {
          userId,
        }),

      edit: (userId) =>
        buildRoute(ROUTES.ADMIN.USERS.EDIT, {
          userId,
        }),

      activity: (userId) =>
        buildRoute(ROUTES.ADMIN.USERS.ACTIVITY, {
          userId,
        }),
    },

    roles: {
      details: (roleId) =>
        buildRoute(ROUTES.ADMIN.ROLES.DETAILS, {
          roleId,
        }),

      edit: (roleId) =>
        buildRoute(ROUTES.ADMIN.ROLES.EDIT, {
          roleId,
        }),
    },

    jobDetails: (jobId) =>
      buildRoute(ROUTES.ADMIN.JOB_DETAILS, {
        jobId,
      }),
  },
});

// ============================================================
// 15. PATHNAME NORMALIZATION
// ============================================================

export function normalizePathname(pathname) {
  if (typeof pathname !== 'string') {
    return null;
  }

  const value = pathname.trim();

  if (
    !value.startsWith('/') ||
    value.startsWith('//') ||
    /\\/.test(value) ||
    containsAsciiControlCharacter(value)
  ) {
    return null;
  }

  const path = value.split(/[?#]/, 1)[0];

  try {
    const segments = path.split('/');

    for (const segment of segments) {
      const decoded = decodeURIComponent(segment);

      if (
        decoded === '.' ||
        decoded === '..' ||
        /[/\\?#]/.test(decoded) ||
        containsAsciiControlCharacter(decoded)
      ) {
        return null;
      }
    }
  } catch {
    return null;
  }

  return path.replace(/\/+$/, '') || '/';
}

// ============================================================
// 16. ROUTE PATTERN MATCHING
// ============================================================

export function matchesRoute(pattern, pathname) {
  const normalizedPath = normalizePathname(pathname);

  if (!normalizedPath || typeof pattern !== 'string') {
    return false;
  }

  if (pattern === '*') {
    return true;
  }

  const normalizedPattern = normalizePathname(pattern);

  if (!normalizedPattern) {
    return false;
  }

  const patternSegments = normalizedPattern.split('/').filter(Boolean);

  const pathSegments = normalizedPath.split('/').filter(Boolean);

  if (patternSegments.length !== pathSegments.length) {
    return false;
  }

  return patternSegments.every((segment, index) => {
    const pathSegment = pathSegments[index];

    if (/^:[A-Za-z][A-Za-z0-9_]*$/.test(segment)) {
      return pathSegment.length > 0;
    }

    return segment.toLowerCase() === pathSegment.toLowerCase();
  });
}

// ============================================================
// 17. ROUTE COLLECTION MATCHING
// ============================================================

function matchesAnyRoute(pathname, routeCollection) {
  return routeCollection.some((pattern) => matchesRoute(pattern, pathname));
}

// ============================================================
// 18. ROUTE ACCESS HELPERS
// ============================================================

export function isPublicRoute(pathname) {
  return matchesAnyRoute(pathname, PUBLIC_ROUTES);
}

export function isGuestRoute(pathname) {
  return matchesAnyRoute(pathname, GUEST_ROUTES);
}

export function isAdminRoute(pathname) {
  return matchesAnyRoute(pathname, ADMIN_ROUTES);
}

export function isDevelopmentRoute(pathname) {
  return matchesAnyRoute(pathname, DEVELOPMENT_ROUTES);
}

export function isProtectedRoute(pathname) {
  return matchesAnyRoute(pathname, PROTECTED_ROUTES);
}

export function isKnownRoute(pathname) {
  return ALL_ROUTES.some(
    (pattern) => pattern !== ROUTES.NOT_FOUND && matchesRoute(pattern, pathname),
  );
}

// ============================================================
// 19. ROUTE ACCESS CLASSIFICATION
// ============================================================

export function getRouteAccess(pathname) {
  if (isAdminRoute(pathname)) {
    return ROUTE_ACCESS.ADMIN;
  }

  if (isProtectedRoute(pathname)) {
    return ROUTE_ACCESS.PROTECTED;
  }

  if (isGuestRoute(pathname)) {
    return ROUTE_ACCESS.GUEST;
  }

  if (isPublicRoute(pathname)) {
    return ROUTE_ACCESS.PUBLIC;
  }

  // Unknown routes must not receive public access by default.

  return null;
}

// ============================================================
// 20. QUERY PARAMETER BUILDER
// ============================================================

export function buildQueryString(params = {}) {
  if (params === null || typeof params !== 'object' || Array.isArray(params)) {
    throw new TypeError('Query parameters must be an object.');
  }

  const searchParams = new URLSearchParams();

  const appendValue = (key, value) => {
    if (value === undefined || value === null || value === '') {
      return;
    }

    const validType =
      typeof value === 'string' ||
      typeof value === 'boolean' ||
      (typeof value === 'number' && Number.isFinite(value));

    if (!validType) {
      throw new TypeError(`Invalid query parameter: ${key}`);
    }

    searchParams.append(key, String(value));
  };

  for (const [key, value] of Object.entries(params)) {
    if (Array.isArray(value)) {
      for (const item of value) {
        appendValue(key, item);
      }
    } else {
      appendValue(key, value);
    }
  }

  const queryString = searchParams.toString();

  return queryString ? `?${queryString}` : '';
}

// ============================================================
// 21. ROUTE WITH QUERY PARAMETERS
// ============================================================

export function buildRouteWithQuery(pattern, params = {}, query = {}) {
  const pathname = buildRoute(pattern, params);

  return `${pathname}${buildQueryString(query)}`;
}

// ============================================================
// 22. SAFE INTERNAL REDIRECT
// ============================================================

export function getSafeRedirectPath(pathname, fallback = ROUTES.DASHBOARD.ROOT) {
  const normalizedPath = normalizePathname(pathname);

  if (
    !normalizedPath ||
    !isKnownRoute(normalizedPath) ||
    isGuestRoute(normalizedPath) ||
    isDevelopmentRoute(normalizedPath)
  ) {
    return fallback;
  }

  // Return a canonical internal pathname without
  // untrusted query parameters or URL fragments.

  return normalizedPath;
}

// ============================================================
// 23. ROUTER BASE CONFIGURATION
// ============================================================

export const ROUTER_CONFIG = deepFreeze({
  basename: routingConfig.basename,

  basePath: routingConfig.basePath,

  defaultRoute: ROUTES.DASHBOARD.ROOT,

  loginRoute: ROUTES.AUTH.LOGIN,

  notFoundRoute: ROUTES.ERRORS.NOT_FOUND,

  authenticationEnabled: routingConfig.authenticationEnabled,
});

// ============================================================
// 24. ROUTE LABELS
// ============================================================

export const ROUTE_LABELS = Object.freeze({
  [ROUTES.ROOT]: 'Home',

  [ROUTES.DASHBOARD.ROOT]: 'Dashboard',

  [ROUTES.PROJECTS.ROOT]: 'Projects',

  [ROUTES.PROJECTS.CREATE]: 'New Project',

  [ROUTES.PROJECTS.RECENT]: 'Recent Projects',

  [ROUTES.PROJECTS.FAVORITES]: 'Favorite Projects',

  [ROUTES.PROJECTS.ARCHIVED]: 'Archived Projects',

  [ROUTES.WORKSPACE.ROOT]: 'CAD Workspace',

  [ROUTES.WORKSPACE.RECOVERY]: 'Project Recovery',

  [ROUTES.JEWELLERY.ROOT]: 'Jewellery Designers',

  [ROUTES.JEWELLERY.RINGS.ROOT]: 'Ring Designer',

  [ROUTES.JEWELLERY.EARRINGS.ROOT]: 'Earring Designer',

  [ROUTES.JEWELLERY.PENDANTS.ROOT]: 'Pendant Designer',

  [ROUTES.JEWELLERY.NECKLACES.ROOT]: 'Necklace Designer',

  [ROUTES.JEWELLERY.BRACELETS.ROOT]: 'Bracelet Designer',

  [ROUTES.JEWELLERY.BANGLES.ROOT]: 'Bangle Designer',

  [ROUTES.JEWELLERY.ENGRAVING]: 'Engraving',

  [ROUTES.GEMSTONES.ROOT]: 'Gemstone Library',

  [ROUTES.SETTINGS_BUILDER.ROOT]: 'Setting Builder',

  [ROUTES.LIBRARY.ROOT]: 'Component Library',

  [ROUTES.TEMPLATES.ROOT]: 'Design Templates',

  [ROUTES.MATERIALS.ROOT]: 'Material Master',

  [ROUTES.MANUFACTURING.ROOT]: 'Manufacturing',

  [ROUTES.MANUFACTURING.VALIDATION]: 'Manufacturing Validation',

  [ROUTES.MANUFACTURING.PROFILES]: 'Manufacturing Profiles',

  [ROUTES.MEASUREMENT.ROOT]: 'Measurement Tools',

  [ROUTES.CALCULATORS.ROOT]: 'Calculators',

  [ROUTES.CALCULATORS.WEIGHT]: 'Weight Calculator',

  [ROUTES.CALCULATORS.COST]: 'Cost Calculator',

  [ROUTES.RENDERING.ROOT]: 'Rendering Studio',

  [ROUTES.IMPORT.ROOT]: 'Import CAD',

  [ROUTES.EXPORT.ROOT]: 'Export CAD',

  [ROUTES.REPORTS.ROOT]: 'Reports',

  [ROUTES.AI.ROOT]: 'AI Assistant',

  [ROUTES.NOTIFICATIONS.ROOT]: 'Notifications',

  [ROUTES.PROFILE.ROOT]: 'My Profile',

  [ROUTES.SETTINGS.ROOT]: 'Settings',

  [ROUTES.SETTINGS.APPEARANCE]: 'Appearance',

  [ROUTES.SETTINGS.UNITS]: 'Measurement Units',

  [ROUTES.SETTINGS.CAD]: 'CAD Settings',

  [ROUTES.SETTINGS.VIEWPORT]: 'Viewport Settings',

  [ROUTES.SETTINGS.PERFORMANCE]: 'Performance',

  [ROUTES.SETTINGS.KEYBOARD_SHORTCUTS]: 'Keyboard Shortcuts',

  [ROUTES.ADMIN.ROOT]: 'Administration',

  [ROUTES.ADMIN.USERS.ROOT]: 'User Management',

  [ROUTES.ADMIN.ROLES.ROOT]: 'Role Management',

  [ROUTES.ADMIN.PERMISSIONS]: 'Permissions',

  [ROUTES.ADMIN.AUDIT_LOGS]: 'Audit Logs',

  [ROUTES.ADMIN.SYSTEM_HEALTH]: 'System Health',

  [ROUTES.ADMIN.BACKUP]: 'Backup',

  [ROUTES.ADMIN.RESTORE]: 'Restore',

  [ROUTES.DEV.ROOT]: 'Developer Tools',

  [ROUTES.HELP.ROOT]: 'Help Center',

  [ROUTES.HELP.DOCUMENTATION]: 'Documentation',

  [ROUTES.AUTH.LOGIN]: 'Login',

  [ROUTES.AUTH.REGISTER]: 'Register',

  [ROUTES.ERRORS.NOT_FOUND]: 'Page Not Found',

  [ROUTES.ERRORS.FORBIDDEN]: 'Access Denied',
});

// ============================================================
// 25. ROUTE LABEL ACCESSOR
// ============================================================

export function getRouteLabel(pathname, fallback = 'JewelCAD Studio') {
  const normalizedPath = normalizePathname(pathname);

  if (!normalizedPath) {
    return fallback;
  }

  if (Object.hasOwn(ROUTE_LABELS, normalizedPath)) {
    return ROUTE_LABELS[normalizedPath];
  }

  const matchingPattern = Object.keys(ROUTE_LABELS).find((pattern) =>
    matchesRoute(pattern, normalizedPath),
  );

  return matchingPattern ? ROUTE_LABELS[matchingPattern] : fallback;
}

// ============================================================
// 26. FEATURE-BASED ROUTE GROUPS
// ============================================================

export const FEATURE_ROUTE_GROUPS = deepFreeze({
  authentication: collectRoutes(ROUTES.AUTH),

  projectManagement: collectRoutes(ROUTES.PROJECTS),

  cadWorkspace: collectRoutes(ROUTES.WORKSPACE),

  ringDesigner: collectRoutes(ROUTES.JEWELLERY.RINGS),

  gemstoneLibrary: collectRoutes(ROUTES.GEMSTONES),

  settingBuilder: collectRoutes(ROUTES.SETTINGS_BUILDER),

  manufacturingValidation: [
    ROUTES.MANUFACTURING.VALIDATION,

    ROUTES.MANUFACTURING.VALIDATION_DETAILS,

    ROUTES.MANUFACTURING.PROJECT_VALIDATION,

    ROUTES.MANUFACTURING.REVISION_VALIDATION,
  ],

  weightCalculator: [
    ROUTES.CALCULATORS.WEIGHT,

    ROUTES.CALCULATORS.METAL_WEIGHT,

    ROUTES.CALCULATORS.GEMSTONE_WEIGHT,
  ],

  costCalculator: [ROUTES.CALCULATORS.COST],

  cadImport: collectRoutes(ROUTES.IMPORT),

  cadExport: collectRoutes(ROUTES.EXPORT),

  projectVersioning: [
    ROUTES.PROJECTS.REVISIONS,

    ROUTES.PROJECTS.REVISION_DETAILS,

    ROUTES.PROJECTS.REVIEW_REVISION,

    ROUTES.WORKSPACE.REVISION,
  ],

  collaboration: [ROUTES.PROJECTS.SHARED, ROUTES.PROJECTS.COLLABORATORS],

  aiAssistant: collectRoutes(ROUTES.AI),

  devtools: DEVELOPMENT_ROUTES,
});

// ============================================================
// 27. FEATURE ROUTE ACCESSOR
// ============================================================

export function getRoutesByFeature(featureName) {
  if (typeof featureName !== 'string' || !Object.hasOwn(FEATURE_ROUTE_GROUPS, featureName)) {
    return Object.freeze([]);
  }

  return FEATURE_ROUTE_GROUPS[featureName];
}

// ============================================================
// 28. DEFAULT EXPORT
// ============================================================

export default ROUTES;

// ============================================================
// IMPLEMENTATION NOTES
// ============================================================
// Route paths, labels and module groupings are selected defaults.
// Planned routes do not indicate implemented pages.
// Route builders expect identifiers, not arbitrary URL paths.
// Feature groups are metadata, not active feature guards.
// Development routes must be disabled in production.
// Authentication, role permissions and project ownership must
// be enforced by route guards and backend authorization.
// Local verification remains pending.
// ============================================================

/**
 * JewelCAD Studio
 *
 * File: web/src/config/navigationConfig.js
 * Phase 4.3.2 — Centralized Navigation Configuration
 *
 * Architecture:
 * - No imports from layout components.
 * - No React Router or Material UI dependencies.
 * - Icon registry supplied through dependency injection.
 * - Shared route validation and navigation utilities.
 * - Only explicitly registered routes are enabled.
 * - Feature flags cannot enable unregistered routes.
 * - Role filtering is not a security authorization mechanism.
 *
 * Integration decisions:
 * - Dashboard, Projects and CAD Workspace are registered defaults.
 * - Router-provided accessible paths override these defaults.
 * - Existing AppLayout navigation is the primary baseline.
 * - Additional Sidebar module paths are preserved separately.
 * - Existing component exports remain unchanged.
 *
 * Pending:
 * - Consumer component integration.
 * - Verification against the actual routes and icon registry.
 * - Dedicated unit tests and browser regression tests.
 */

import appConfig from "./appConfig.js";

/* =========================================================
 * 1. Navigation constants
 * ======================================================= */

export const NAVIGATION_VERSION = "1.1.0";

export const NAVIGATION_STATUS = Object.freeze({
  AVAILABLE: "available",
  UPCOMING: "upcoming",
  DISABLED: "disabled",
  RESTRICTED: "restricted",
  HIDDEN: "hidden",
});

export const NAVIGATION_DISABLED_REASONS = Object.freeze({
  UNREGISTERED: "Coming soon",
  FEATURE_DISABLED: "Feature unavailable",
  EXPLICITLY_DISABLED: "Unavailable",
  ROLE_RESTRICTED: "Access restricted",
});

export const NAVIGATION_ROLES = Object.freeze({
  OWNER: "owner",
  ADMIN: "admin",
  DESIGNER: "designer",
  REVIEWER: "reviewer",
  MANUFACTURER: "manufacturer",
  VIEWER: "viewer",
});

export const NAVIGATION_GROUP_IDS = Object.freeze({
  OVERVIEW: "overview",
  DESIGN: "design",
  MANUFACTURING: "manufacturing",
  APPLICATION: "application",
});

export const NAVIGATION_DEFAULTS = Object.freeze({
  defaultPath: "/dashboard",

  showUnavailableModules: true,

  showRestrictedModules: false,

  enforceRoles: false,

  enforceFeatureFlags: true,

  maximumSearchResults: 12,

  minimumSearchLength: 1,

  upcomingBadge: "Soon",

  defaultIconKey: "default",
});

export const DEFAULT_REGISTERED_PATHS = Object.freeze([
  "/dashboard",
  "/projects",
  "/workspace",
  "/templates",
  "/gemstones",
  "/settings-builder",
  "/materials",
  "/measurement",
  "/calculators",
  "/manufacturing",
  "/exchange",
  "/settings",
  "/help",
]);

export const NAVIGATION_DEFAULT_REGISTERED_PATHS = DEFAULT_REGISTERED_PATHS;

export const NAVIGATION_PATHS = Object.freeze({
  ROOT: "/",

  DASHBOARD: "/dashboard",

  PROJECTS: "/projects",

  WORKSPACE: "/workspace",

  TEMPLATES: "/templates",

  RING_DESIGNER: "/ring-designer",

  GEMSTONES: "/gemstones",

  SETTINGS_BUILDER: "/settings-builder",

  STONE_SETTINGS: "/stone-settings",

  JEWELLERY_LIBRARY: "/jewellery-library",

  MATERIALS: "/materials",

  MEASUREMENT: "/measurement",

  MEASUREMENTS: "/measurements",

  CALCULATORS: "/calculators",

  MANUFACTURING: "/manufacturing",

  EXCHANGE: "/exchange",

  IMPORT_EXPORT: "/import-export",

  USERS: "/users",

  SETTINGS: "/settings",

  HELP: "/help",

  LOGIN: "/login",

  NOT_FOUND: "/404",
});

const EMPTY_ARRAY = Object.freeze([]);

const EMPTY_OBJECT = Object.freeze({});

/* =========================================================
 * 2. General utilities
 * ======================================================= */

function isObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function normalizeText(value, fallback = "") {
  return typeof value === "string" ? value.trim() || fallback : fallback;
}

function toArray(value) {
  if (Array.isArray(value)) {
    return value;
  }

  if (value instanceof Set) {
    return [...value];
  }

  return EMPTY_ARRAY;
}

function freezeDeep(value) {
  if (Array.isArray(value)) {
    return Object.freeze(value.map(freezeDeep));
  }

  if (isObject(value)) {
    return Object.freeze(
      Object.fromEntries(
        Object.entries(value).map(([key, entry]) => [key, freezeDeep(entry)]),
      ),
    );
  }

  return value;
}

function uniqueStrings(values) {
  return [
    ...new Set(
      toArray(values)
        .filter((value) => typeof value === "string")
        .map((value) => value.trim())
        .filter(Boolean),
    ),
  ];
}

/* =========================================================
 * 3. Navigation path normalization
 * ======================================================= */

export function normalizeNavigationPath(value) {
  if (typeof value !== "string") {
    return null;
  }

  const path = value.trim();

  if (
    !path.startsWith("/") ||
    path.startsWith("//") ||
    /[\\?#%\s]/u.test(path) ||
    [...path].some((character) => {
      const code = character.charCodeAt(0);

      return code < 0x20 || code === 0x7f;
    }) ||
    path.includes("//")
  ) {
    return null;
  }

  const segments = path.split("/");

  if (segments.some((segment) => segment === "." || segment === "..")) {
    return null;
  }

  return path.replace(/\/+$/u, "") || "/";
}

export function normalizeLocationPath(value) {
  if (typeof value !== "string") {
    return null;
  }

  const pathname = value.split(/[?#]/u, 1)[0];

  return normalizeNavigationPath(pathname);
}

export function isValidNavigationPath(path) {
  return normalizeNavigationPath(path) !== null;
}

/* =========================================================
 * 4. Registered route validation
 * ======================================================= */

export function createRegisteredPathSet(
  registeredPaths = DEFAULT_REGISTERED_PATHS,
) {
  return new Set(
    toArray(registeredPaths).map(normalizeNavigationPath).filter(Boolean),
  );
}

export function isRegisteredNavigationPath(
  path,
  registeredPaths = DEFAULT_REGISTERED_PATHS,
) {
  const normalized = normalizeNavigationPath(path);

  if (!normalized) {
    return false;
  }

  return createRegisteredPathSet(registeredPaths).has(normalized);
}

export function validateNavigationPath(
  path,
  registeredPaths = DEFAULT_REGISTERED_PATHS,
) {
  const normalized = normalizeNavigationPath(path);

  const registered =
    normalized !== null &&
    isRegisteredNavigationPath(normalized, registeredPaths);

  return Object.freeze({
    valid: registered,

    path: normalized,

    registered,

    reason:
      normalized === null
        ? "Invalid navigation path"
        : registered
          ? ""
          : "Unregistered navigation route",
  });
}

/* =========================================================
 * 5. Active and nested route matching
 * ======================================================= */

export function isNavigationPathActive(itemPath, pathname, exact = false) {
  const current = normalizeLocationPath(pathname);

  const target = normalizeNavigationPath(itemPath);

  if (!current || !target) {
    return false;
  }

  if (current === target) {
    return true;
  }

  if (exact || target === "/") {
    return false;
  }

  return current.startsWith(`${target}/`);
}

export function getNavigationPathDepth(path) {
  const normalized = normalizeNavigationPath(path);

  if (!normalized || normalized === "/") {
    return 0;
  }

  return normalized.split("/").filter(Boolean).length;
}

/* =========================================================
 * 6. Role normalization
 * ======================================================= */

export function normalizeNavigationRole(role) {
  if (typeof role !== "string") {
    return null;
  }

  const normalized = role
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/gu, "_");

  return normalized || null;
}

export function normalizeNavigationRoles(roles) {
  const values = typeof roles === "string" ? [roles] : toArray(roles);

  return Object.freeze([
    ...new Set(values.map(normalizeNavigationRole).filter(Boolean)),
  ]);
}

export function hasNavigationRoleAccess(
  allowedRoles,
  currentRoles,
  enforceRoles = false,
) {
  if (!enforceRoles) {
    return true;
  }

  const allowed = normalizeNavigationRoles(allowedRoles);

  if (allowed.length === 0) {
    return true;
  }

  const current = normalizeNavigationRoles(currentRoles);

  return allowed.some((role) => current.includes(role));
}

/* =========================================================
 * 7. Feature flag resolution
 * ======================================================= */

export function getNavigationFeatureFlags(overrides = EMPTY_OBJECT) {
  const configured = isObject(appConfig.features)
    ? appConfig.features
    : EMPTY_OBJECT;

  return Object.freeze({
    ...configured,

    ...(isObject(overrides) ? overrides : EMPTY_OBJECT),
  });
}

export function isNavigationFeatureEnabled(
  feature,
  featureFlags = getNavigationFeatureFlags(),
) {
  const key = normalizeText(feature);

  if (!key) {
    return true;
  }

  return (
    Object.prototype.hasOwnProperty.call(featureFlags, key) &&
    featureFlags[key] === true
  );
}

export function hasNavigationFeatureAccess(
  item,
  featureFlags,
  enforceFeatureFlags = true,
) {
  if (!enforceFeatureFlags) {
    return true;
  }

  const features = uniqueStrings([
    ...toArray(item?.requiredFeatures),

    ...(item?.feature ? [item.feature] : EMPTY_ARRAY),
  ]);

  return features.every((feature) =>
    isNavigationFeatureEnabled(feature, featureFlags),
  );
}

/* =========================================================
 * 8. Centralized icon keys
 * ======================================================= */

export const NAVIGATION_ICON_KEYS = Object.freeze({
  DASHBOARD: "dashboard",
  PROJECTS: "projects",
  WORKSPACE: "workspace",
  TEMPLATES: "templates",
  RING_DESIGNER: "ring-designer",
  GEMSTONES: "gemstones",
  SETTINGS_BUILDER: "settings-builder",
  JEWELLERY_LIBRARY: "jewellery-library",
  MATERIALS: "materials",
  MEASUREMENT: "measurements",
  CALCULATORS: "calculators",
  MANUFACTURING: "manufacturing",
  IMPORT_EXPORT: "import-export",
  USERS: "users",
  SETTINGS: "settings",
  HELP: "help",
  DEFAULT: "default",
});

export function normalizeNavigationIconKey(value) {
  return normalizeText(value, NAVIGATION_DEFAULTS.defaultIconKey)
    .replace(/([a-z0-9])([A-Z])/gu, "$1-$2")
    .replace(/[\s_]+/gu, "-")
    .toLowerCase();
}

function createIconKeyCandidates(value) {
  const normalized = normalizeNavigationIconKey(value);

  const camelCase = normalized.replace(/-([a-z])/gu, (_, letter) =>
    letter.toUpperCase(),
  );

  const pascalCase = camelCase.charAt(0).toUpperCase() + camelCase.slice(1);

  return uniqueStrings([
    value,
    normalized,
    camelCase,
    pascalCase,
    normalized.replace(/-/gu, "_").toUpperCase(),
  ]);
}

function isIconComponent(value) {
  if (typeof value === "function") {
    return true;
  }

  if (!isObject(value)) {
    return false;
  }

  return [
    Symbol.for("react.forward_ref"),
    Symbol.for("react.memo"),
    Symbol.for("react.lazy"),
  ].includes(value.$$typeof);
}

function extractIconComponent(value) {
  if (isIconComponent(value)) {
    return value;
  }

  if (!isObject(value)) {
    return null;
  }

  const candidates = [value.component, value.Component, value.icon, value.Icon];

  return candidates.find(isIconComponent) ?? null;
}

/* =========================================================
 * 9. Icon registry dependency injection
 *
 * Consumer components supply their existing icon registry.
 * This module never imports iconRegistry.jsx or layout files.
 * ======================================================= */

export function resolveNavigationIcon(
  iconKey,
  registry = EMPTY_OBJECT,
  fallbackIcon = null,
) {
  const source = isObject(registry) ? registry : EMPTY_OBJECT;

  const maps = [
    source.NAVIGATION_ICON_MAP,
    source.SIDEBAR_ICON_MAP,
    source.APPLICATION_ICON_MAP,
    source.APP_ICON_MAP,
    source.ICON_REGISTRY,
    source.ICONS,
    source.iconRegistry,
    source.default,
    source,
  ].filter((entry) => isObject(entry) || entry instanceof Map);

  const candidates = createIconKeyCandidates(iconKey);

  for (const map of maps) {
    for (const key of candidates) {
      const value =
        map instanceof Map
          ? map.get(key)
          : Object.prototype.hasOwnProperty.call(map, key)
            ? map[key]
            : null;

      const icon = extractIconComponent(value);

      if (icon) {
        return icon;
      }
    }
  }

  return extractIconComponent(fallbackIcon);
}

/* =========================================================
 * 10. Primary application navigation
 *
 * Preserves the original AppLayout module paths.
 * Upcoming modules are not registered automatically.
 * ======================================================= */

export const APP_NAVIGATION_GROUPS = freezeDeep([
  {
    id: NAVIGATION_GROUP_IDS.OVERVIEW,

    label: "Overview",

    order: 10,

    items: [
      {
        id: "dashboard",

        label: "Dashboard",

        path: NAVIGATION_PATHS.DASHBOARD,

        iconKey: NAVIGATION_ICON_KEYS.DASHBOARD,

        exact: false,

        keywords: ["home", "overview", "statistics", "analytics"],
      },

      {
        id: "projects",

        label: "Projects",

        path: NAVIGATION_PATHS.PROJECTS,

        iconKey: NAVIGATION_ICON_KEYS.PROJECTS,

        feature: "projectManagement",

        keywords: ["designs", "files", "saved projects", "recent projects"],
      },
    ],
  },

  {
    id: NAVIGATION_GROUP_IDS.DESIGN,

    label: "Design Studio",

    order: 20,

    items: [
      {
        id: "workspace",

        label: "CAD Workspace",

        path: NAVIGATION_PATHS.WORKSPACE,

        iconKey: NAVIGATION_ICON_KEYS.WORKSPACE,

        feature: "cadWorkspace",

        exact: true,

        description: "Open the CAD preview workspace.",

        keywords: [
          "3d",
          "cad",
          "modeling",
          "modelling",
          "viewport",
          "editor",
          "geometry",
        ],
      },

      {
        id: "templates",

        label: "Templates",

        path: NAVIGATION_PATHS.TEMPLATES,

        iconKey: NAVIGATION_ICON_KEYS.TEMPLATES,

        keywords: [
          "ring",
          "earring",
          "pendant",
          "necklace",
          "bracelet",
          "bangle",
          "preset",
        ],
      },

      {
        id: "gemstones",

        label: "Gemstones",

        path: NAVIGATION_PATHS.GEMSTONES,

        iconKey: NAVIGATION_ICON_KEYS.GEMSTONES,

        keywords: ["diamond", "gem", "stone", "carat", "cut"],
      },

      {
        id: "settings-builder",

        label: "Settings Builder",

        path: NAVIGATION_PATHS.SETTINGS_BUILDER,

        iconKey: NAVIGATION_ICON_KEYS.SETTINGS_BUILDER,

        keywords: ["prong", "bezel", "pave", "channel", "stone setting"],
      },

      {
        id: "materials",

        label: "Materials",

        path: NAVIGATION_PATHS.MATERIALS,

        iconKey: NAVIGATION_ICON_KEYS.MATERIALS,

        keywords: ["gold", "silver", "platinum", "alloy", "metal", "density"],
      },
    ],
  },

  {
    id: NAVIGATION_GROUP_IDS.MANUFACTURING,

    label: "Manufacturing",

        order: 30,

    items: [
      {
        id: "measurement",

        label: "Measurement",

        path: NAVIGATION_PATHS.MEASUREMENT,

        iconKey: NAVIGATION_ICON_KEYS.MEASUREMENT,

        keywords: [
          "length",
          "diameter",
          "radius",
          "angle",
          "dimension",
          "tolerance",
        ],
      },

      {
        id: "calculators",

        label: "Calculators",

        path: NAVIGATION_PATHS.CALCULATORS,

        iconKey: NAVIGATION_ICON_KEYS.CALCULATORS,

        keywords: ["weight", "cost", "volume", "density", "price"],
      },

      {
        id: "manufacturing",

        label: "Manufacturing",

        path: NAVIGATION_PATHS.MANUFACTURING,

        iconKey: NAVIGATION_ICON_KEYS.MANUFACTURING,

        keywords: [
          "casting",
          "printing",
          "validation",
          "wall thickness",
          "production",
        ],
      },

      {
        id: "exchange",

        label: "Import / Export",

        path: NAVIGATION_PATHS.EXCHANGE,

        iconKey: NAVIGATION_ICON_KEYS.IMPORT_EXPORT,

        keywords: [
          "import",
          "export",
          "step",
          "stl",
          "obj",
          "3dm",
          "file exchange",
        ],
      },
    ],
  },

  {
    id: NAVIGATION_GROUP_IDS.APPLICATION,

    label: "Application",

    order: 40,

    items: [
      {
        id: "settings",

        label: "Settings",

        path: NAVIGATION_PATHS.SETTINGS,

        iconKey: NAVIGATION_ICON_KEYS.SETTINGS,

        keywords: [
          "preferences",
          "theme",
          "units",
          "configuration",
          "appearance",
        ],
      },

      {
        id: "help",

        label: "Help",

        path: NAVIGATION_PATHS.HELP,

        iconKey: NAVIGATION_ICON_KEYS.HELP,

        keywords: [
          "support",
          "documentation",
          "tutorial",
          "guide",
          "shortcuts",
        ],
      },
    ],
  },
]);

/* =========================================================
 * 11. Additional existing Sidebar navigation paths
 *
 * Kept separately to prevent duplicate navigation entries.
 * These paths are not aliases or automatic redirects.
 * AppRoutes must explicitly register any enabled path.
 * ======================================================= */

export const SIDEBAR_NAVIGATION_GROUPS = freezeDeep([
  {
    id: "overview",

    label: "Overview",

    items: [...APP_NAVIGATION_GROUPS[0].items],
  },

  {
    id: "design-studio",

    label: "Design Studio",

    items: [
      {
        ...APP_NAVIGATION_GROUPS[1].items[0],
      },

      {
        id: "ring-designer",

        label: "Ring Designer",

        path: NAVIGATION_PATHS.RING_DESIGNER,

        iconKey: NAVIGATION_ICON_KEYS.RING_DESIGNER,

        feature: "ringDesigner",

        keywords: ["ring", "shank", "band", "size"],
      },

      {
        ...APP_NAVIGATION_GROUPS[1].items[2],
      },

      {
        ...APP_NAVIGATION_GROUPS[1].items[3],

        path: NAVIGATION_PATHS.STONE_SETTINGS,
      },

      {
        id: "jewellery-library",

        label: "Jewellery Library",

        path: NAVIGATION_PATHS.JEWELLERY_LIBRARY,

        iconKey: NAVIGATION_ICON_KEYS.JEWELLERY_LIBRARY,

        keywords: ["jewellery", "jewelry", "library", "models", "components"],
      },
    ],
  },

  {
    id: "manufacturing",

    label: "Manufacturing",

    items: [
      {
        ...APP_NAVIGATION_GROUPS[2].items[0],

        id: "measurements",

        label: "Measurements",

        path: NAVIGATION_PATHS.MEASUREMENTS,
      },

      {
        ...APP_NAVIGATION_GROUPS[2].items[1],
      },

      {
        ...APP_NAVIGATION_GROUPS[2].items[3],

        id: "import-export",

        path: NAVIGATION_PATHS.IMPORT_EXPORT,
      },
    ],
  },

  {
    id: "administration",

    label: "Administration",

    items: [
      {
        id: "users",

        label: "Users",

        path: NAVIGATION_PATHS.USERS,

        iconKey: NAVIGATION_ICON_KEYS.USERS,

        feature: "authentication",

        allowedRoles: [NAVIGATION_ROLES.OWNER, NAVIGATION_ROLES.ADMIN],

        keywords: ["users", "roles", "permissions", "administration"],
      },

      {
        ...APP_NAVIGATION_GROUPS[3].items[0],
      },
    ],
  },
]);

export const NAVIGATION_GROUPS = APP_NAVIGATION_GROUPS;

export const DEFAULT_NAVIGATION_GROUPS = APP_NAVIGATION_GROUPS;

/* =========================================================
 * 12. Navigation availability
 * ======================================================= */

export function resolveNavigationAvailability(item, options = EMPTY_OBJECT) {
  const registered = isRegisteredNavigationPath(
    item?.path,

    options.registeredPaths ?? DEFAULT_REGISTERED_PATHS,
  );

  const roleAllowed = hasNavigationRoleAccess(
    item?.allowedRoles ?? item?.roles,

    options.currentRoles,

    options.enforceRoles === true,
  );

  const featureEnabled = hasNavigationFeatureAccess(
    item,

    options.featureFlags ?? getNavigationFeatureFlags(),

    options.enforceFeatureFlags !== false,
  );

  let status = NAVIGATION_STATUS.AVAILABLE;

  let disabledReason = "";

  if (item?.hidden === true) {
    status = NAVIGATION_STATUS.HIDDEN;
  } else if (!roleAllowed) {
    status = NAVIGATION_STATUS.RESTRICTED;

    disabledReason = NAVIGATION_DISABLED_REASONS.ROLE_RESTRICTED;
  } else if (item?.disabled === true || item?.available === false) {
    status = NAVIGATION_STATUS.DISABLED;

    disabledReason = normalizeText(
      item.disabledReason,

      NAVIGATION_DISABLED_REASONS.EXPLICITLY_DISABLED,
    );
  } else if (!registered) {
    status = NAVIGATION_STATUS.UPCOMING;

    disabledReason = NAVIGATION_DISABLED_REASONS.UNREGISTERED;
  } else if (!featureEnabled) {
    status = NAVIGATION_STATUS.DISABLED;

    disabledReason = NAVIGATION_DISABLED_REASONS.FEATURE_DISABLED;
  }

  const available = status === NAVIGATION_STATUS.AVAILABLE;

  return Object.freeze({
    status,

    available,

    disabled: !available,

    registered,

    roleAllowed,

    featureEnabled,

    disabledReason,

    upcoming: status === NAVIGATION_STATUS.UPCOMING,

    hidden: status === NAVIGATION_STATUS.HIDDEN,
  });
}

/* =========================================================
 * 13. Navigation item normalization
 * ======================================================= */

export function normalizeNavigationItem(item, options = EMPTY_OBJECT) {
  if (!isObject(item)) {
    return null;
  }

  const id = normalizeText(item.id);

  const label = normalizeText(item.label);

  const path = normalizeNavigationPath(item.path);

  if (!id || !label || !path) {
    return null;
  }

  const availability = resolveNavigationAvailability(
    {
      ...item,
      path,
    },
    options,
  );

  const iconKey = normalizeNavigationIconKey(item.iconKey ?? id);

  const icon = resolveNavigationIcon(
    iconKey,

    options.iconRegistry,

    item.icon ?? options.fallbackIcon,
  );

  const badge = availability.upcoming
    ? NAVIGATION_DEFAULTS.upcomingBadge
    : availability.available
      ? normalizeText(item.badge)
      : "";

  return Object.freeze({
    id,

    label,

    path,

    iconKey,

    icon,

    exact: item.exact === true,

    category: normalizeText(options.category, normalizeText(item.category)),

    groupId: normalizeText(options.groupId, normalizeText(item.groupId)),

    description: normalizeText(item.description),

    keywords: Object.freeze(uniqueStrings(item.keywords)),

    allowedRoles: normalizeNavigationRoles(item.allowedRoles ?? item.roles),

    feature: normalizeText(item.feature),

    requiredFeatures: Object.freeze(uniqueStrings(item.requiredFeatures)),

    badge,

    order: Number.isFinite(item.order) ? item.order : 0,

    ...availability,
  });
}

/* =========================================================
 * 14. Navigation group resolution
 * ======================================================= */

export function resolveNavigationGroups({
  groups = APP_NAVIGATION_GROUPS,

  registeredPaths = DEFAULT_REGISTERED_PATHS,

  featureFlags = getNavigationFeatureFlags(),

  currentRoles = EMPTY_ARRAY,

  enforceRoles = NAVIGATION_DEFAULTS.enforceRoles,

  enforceFeatureFlags = NAVIGATION_DEFAULTS.enforceFeatureFlags,

  showUnavailableModules = NAVIGATION_DEFAULTS.showUnavailableModules,

  showRestrictedModules = NAVIGATION_DEFAULTS.showRestrictedModules,

  iconRegistry,

  fallbackIcon,
} = {}) {
  const registered = createRegisteredPathSet(registeredPaths);

  const seenGroupIds = new Set();

  const seenItemIds = new Set();

  const seenPaths = new Set();

  const resolvedGroups = [];

  for (const group of toArray(groups)) {
    if (!isObject(group)) {
      continue;
    }

    const id = normalizeText(group.id);

    const label = normalizeText(group.label);

    if (!id || !label || group.hidden === true || seenGroupIds.has(id)) {
      continue;
    }

    seenGroupIds.add(id);

    const groupRoles = normalizeNavigationRoles(
      group.allowedRoles ?? group.roles,
    );

    const groupRoleAllowed = hasNavigationRoleAccess(
      groupRoles,
      currentRoles,
      enforceRoles,
    );

    const groupFeatureAllowed = hasNavigationFeatureAccess(
      group,
      featureFlags,
      enforceFeatureFlags,
    );

    if (!groupRoleAllowed || !groupFeatureAllowed) {
      continue;
    }

    const items = [];

    for (const rawItem of toArray(group.items)) {
      const item = normalizeNavigationItem(
        rawItem,

        {
          registeredPaths: registered,

          featureFlags,

          currentRoles,

          enforceRoles,

          enforceFeatureFlags,

          iconRegistry,

          fallbackIcon,

          groupId: id,

          category: label,
        },
      );

      if (
        !item ||
        item.hidden ||
        seenItemIds.has(item.id) ||
        seenPaths.has(item.path)
      ) {
        continue;
      }

      if (
        item.status === NAVIGATION_STATUS.RESTRICTED &&
        !showRestrictedModules
      ) {
        continue;
      }

      if (!item.available && !showUnavailableModules) {
        continue;
      }

      seenItemIds.add(item.id);

      seenPaths.add(item.path);

      items.push(item);
    }

    if (items.length === 0) {
      continue;
    }

    resolvedGroups.push(
      Object.freeze({
        id,

        label,

        order: Number.isFinite(group.order) ? group.order : 0,

        items: Object.freeze(items),
      }),
    );
  }

  return Object.freeze(resolvedGroups);
}

/* =========================================================
 * 15. Sidebar compatibility adapter
 * ======================================================= */

export function normalizeSidebarNavigation(
  groups = SIDEBAR_NAVIGATION_GROUPS,

  registeredPaths = DEFAULT_REGISTERED_PATHS,

  showUnavailableModules = true,

  options = EMPTY_OBJECT,
) {
  return resolveNavigationGroups({
    ...options,

    groups,

    registeredPaths,

    showUnavailableModules,
  });
}

/* =========================================================
 * 16. Navigation collection utilities
 * ======================================================= */

export function flattenNavigationGroups(groups = EMPTY_ARRAY) {
  return Object.freeze(
    toArray(groups).flatMap((group) => toArray(group?.items)),
  );
}

export function getAvailableNavigationItems(groups = EMPTY_ARRAY) {
  return Object.freeze(
    flattenNavigationGroups(groups).filter(
      (item) =>
        item.available === true &&
        item.disabled !== true &&
        item.hidden !== true,
    ),
  );
}

export function findNavigationItemById(id, groups = EMPTY_ARRAY) {
  return flattenNavigationGroups(groups).find((item) => item.id === id) ?? null;
}

export function findNavigationItemByPath(path, groups = EMPTY_ARRAY) {
  const normalized = normalizeNavigationPath(path);

  if (!normalized) {
    return null;
  }

  return (
    flattenNavigationGroups(groups).find((item) => item.path === normalized) ??
    null
  );
}

/* =========================================================
 * 17. Active navigation item
 *
 * The most specific available matching route wins.
 * ======================================================= */

export function getActiveNavigationItem(pathname, groups = EMPTY_ARRAY) {
  const matching = getAvailableNavigationItems(groups)
    .filter((item) => isNavigationPathActive(item.path, pathname, item.exact))
    .sort(
      (first, second) =>
        getNavigationPathDepth(second.path) -
          getNavigationPathDepth(first.path) ||
        second.path.length - first.path.length,
    );

  return matching[0] ?? null;
}

export function getActiveNavigationGroup(pathname, groups = EMPTY_ARRAY) {
  const active = getActiveNavigationItem(pathname, groups);

  if (!active) {
    return null;
  }

  return (
    toArray(groups).find((group) =>
      group.items.some((item) => item.id === active.id),
    ) ?? null
  );
}

export function resolveNavigationPageTitle(
  pathname,

  groups = EMPTY_ARRAY,

  fallback = appConfig.app?.name ?? "JewelCAD Studio",
) {
  return getActiveNavigationItem(pathname, groups)?.label ?? fallback;
}

/* =========================================================
 * 18. Navigation search configuration
 * ======================================================= */

export const NAVIGATION_SEARCH_CONFIG = Object.freeze({
  minimumLength: 1,

  maximumLength: 200,

  maximumResults: 12,

  maximumTokens: 12,

  includeUnavailable: false,

  weights: Object.freeze({
    exactLabel: 100,

    labelPrefix: 60,

    labelContains: 40,

    exactKeyword: 35,

    keywordPrefix: 25,

    keywordContains: 15,

    pathContains: 10,

    categoryContains: 8,

    descriptionContains: 5,
  }),
});

export function normalizeNavigationSearchText(value) {
  return normalizeText(value)
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .replace(/\s+/gu, " ")
    .trim();
    }

export function createNavigationSearchItems(
  groups = EMPTY_ARRAY,

  options = EMPTY_OBJECT,
) {
  const source =
    options.includeUnavailable === true
      ? flattenNavigationGroups(groups)
      : getAvailableNavigationItems(groups);

  return Object.freeze(
    source
      .filter(
        (item) =>
          item.hidden !== true && item.status !== NAVIGATION_STATUS.RESTRICTED,
      )
      .map((item) =>
        Object.freeze({
          id: item.id,

          label: item.label,

          title: item.label,

          path: item.path,

          iconKey: item.iconKey,

          icon: item.icon,

          category: item.category,

          groupId: item.groupId,

          description: item.description,

          keywords: Object.freeze(uniqueStrings(item.keywords)),

          available: item.available === true,

          disabled: item.disabled === true,

          status: item.status,
        }),
      ),
  );
}

/* =========================================================
 * 19. Navigation search scoring
 * ======================================================= */

function scoreSearchToken(token, fields) {
  const weights = NAVIGATION_SEARCH_CONFIG.weights;

  let score = 0;

  if (fields.label === token) {
    score += weights.exactLabel;
  } else if (fields.label.startsWith(token)) {
    score += weights.labelPrefix;
  } else if (fields.label.includes(token)) {
    score += weights.labelContains;
  }

  if (fields.keywords.some((keyword) => keyword === token)) {
    score += weights.exactKeyword;
  } else if (fields.keywords.some((keyword) => keyword.startsWith(token))) {
    score += weights.keywordPrefix;
  } else if (fields.keywords.some((keyword) => keyword.includes(token))) {
    score += weights.keywordContains;
  }

  if (fields.path.includes(token)) {
    score += weights.pathContains;
  }

  if (fields.category.includes(token)) {
    score += weights.categoryContains;
  }

  if (fields.description.includes(token)) {
    score += weights.descriptionContains;
  }

  return score;
}

export function scoreNavigationSearchItem(itemOrQuery, queryOrItem) {
  const queryFirst = typeof itemOrQuery === "string" && isObject(queryOrItem);
  const item = queryFirst ? queryOrItem : itemOrQuery;
  const query = queryFirst ? itemOrQuery : queryOrItem;
  const normalizedQuery = normalizeNavigationSearchText(query);

  if (!normalizedQuery) {
    return 0;
  }

  const tokens = normalizedQuery
    .split(" ")
    .slice(0, NAVIGATION_SEARCH_CONFIG.maximumTokens);

  const fields = {
    label: normalizeNavigationSearchText(item?.label ?? item?.title),

    path: normalizeNavigationSearchText(item?.path),

    category: normalizeNavigationSearchText(item?.category),

    description: normalizeNavigationSearchText(item?.description),

    keywords: toArray(item?.keywords)
      .map(normalizeNavigationSearchText)
      .filter(Boolean),
  };

  const scores = tokens.map((token) => scoreSearchToken(token, fields));

  /*
   * All search tokens must match at least one field.
   */

  if (scores.some((score) => score === 0)) {
    return 0;
  }

  const total = scores.reduce((sum, score) => sum + score, 0);

  return (
    total +
    (fields.label === normalizedQuery
      ? NAVIGATION_SEARCH_CONFIG.weights.exactLabel
      : 0)
  );
}

/* =========================================================
 * 20. Navigation search
 * ======================================================= */

export function searchNavigationItems(
  query,

  items = EMPTY_ARRAY,

  options = EMPTY_OBJECT,
) {
  const normalized = normalizeNavigationSearchText(
    normalizeText(query).slice(0, NAVIGATION_SEARCH_CONFIG.maximumLength),
  );

  const minimumLength = Number.isSafeInteger(options.minimumLength)
    ? Math.max(1, options.minimumLength)
    : NAVIGATION_SEARCH_CONFIG.minimumLength;

  if (normalized.length < minimumLength) {
    return Object.freeze([]);
  }

  const limit = Number.isSafeInteger(options.limit)
    ? Math.min(100, Math.max(1, options.limit))
    : NAVIGATION_SEARCH_CONFIG.maximumResults;

  const results = toArray(items)
    .filter(
      (item) =>
        item &&
        item.hidden !== true &&
        item.status !== NAVIGATION_STATUS.RESTRICTED &&
        (options.includeUnavailable === true ||
          (item.available === true && item.disabled !== true)),
    )
    .map((item) => ({
      ...item,

      score: scoreNavigationSearchItem(item, normalized),
    }))
    .filter((item) => item.score > 0)
    .sort(
      (first, second) =>
        second.score - first.score || first.label.localeCompare(second.label),
    )
    .slice(0, limit)
    .map((item) => Object.freeze(item));

  return Object.freeze(results);
}

export function searchNavigationGroups(query, groups, options = EMPTY_OBJECT) {
  return searchNavigationItems(
    query,

    createNavigationSearchItems(groups, options),

    options,
  );
}

/* =========================================================
 * 21. Navigation breadcrumbs
 *
 * Static navigation breadcrumbs only.
 * Dynamic project names must be supplied by the page.
 * ======================================================= */

export function createNavigationBreadcrumbs(
  pathname,

  groups = EMPTY_ARRAY,

  options = EMPTY_OBJECT,
) {
  const active = getActiveNavigationItem(pathname, groups);

  const breadcrumbs = [];

  const home = findNavigationItemByPath(NAVIGATION_PATHS.DASHBOARD, groups);

  if (options.includeHome !== false && home?.available === true) {
    breadcrumbs.push(
      Object.freeze({
        id: home.id,

        label: home.label,

        path: home.path,

        clickable: active?.id !== home.id,

        current: active?.id === home.id,
      }),
    );
  }

  if (active && active.id !== home?.id) {
    if (options.includeCategory !== false && active.category) {
      breadcrumbs.push(
        Object.freeze({
          id: active.groupId || "category",

          label: active.category,

          path: null,

          clickable: false,

          current: false,
        }),
      );
    }

    breadcrumbs.push(
      Object.freeze({
        id: active.id,

        label: active.label,

        path: active.path,

        clickable: false,

        current: true,
      }),
    );
  }

  return Object.freeze(breadcrumbs);
}

/* =========================================================
 * 22. Safe navigation target resolution
 * ======================================================= */

export function resolveNavigationTarget(
  path,

  groups = EMPTY_ARRAY,

  registeredPaths = DEFAULT_REGISTERED_PATHS,
) {
  const validation = validateNavigationPath(path, registeredPaths);

  if (!validation.valid) {
    return Object.freeze({
      allowed: false,

      path: validation.path,

      item: null,

      reason: validation.reason,
    });
  }

  const item = findNavigationItemByPath(validation.path, groups);

  if (!item) {
    return Object.freeze({
      allowed: false,

      path: validation.path,

      item: null,

      reason: "Route is not available in navigation.",
    });
  }

  if (item.available !== true || item.disabled === true) {
    return Object.freeze({
      allowed: false,

      path: validation.path,

      item,

      reason: item.disabledReason || "Navigation is unavailable.",
    });
  }

  return Object.freeze({
    allowed: true,

    path: validation.path,

    item,

    reason: "",
  });
}

/**
 * Preload only an accessible workspace route. Consumers supply the
 * current router-filtered paths and the existing guarded route loader.
 * No navigation or authorization state is changed here.
 */
export async function preloadWorkspaceNavigation({
  registeredPaths,
  featureFlags,
  currentRoles,
  enforceRoles = NAVIGATION_DEFAULTS.enforceRoles,
  preloadRoute,
} = EMPTY_OBJECT) {
  if ((!Array.isArray(registeredPaths) && !(registeredPaths instanceof Set)) ||
      typeof preloadRoute !== "function") {
    return Object.freeze({ ok: false, reason: "Missing route access context or loader." });
  }

  const config = createNavigationConfig({
    registeredPaths,
    featureFlags,
    currentRoles,
    enforceRoles,
    enforceFeatureFlags: true,
  });
  const target = resolveNavigationTarget(
    NAVIGATION_PATHS.WORKSPACE,
    config.groups,
    config.registeredPaths,
  );
  if (!target.allowed) {
    return Object.freeze({ ok: false, reason: target.reason });
  }
  try {
    const result = await preloadRoute(target.path);
    if (result === false || result?.ok === false || result?.success === false) {
      return Object.freeze({ ok: false, reason: "Route loader rejected preloading.", result });
    }
    return Object.freeze({ ok: true, result });
  } catch {
    return Object.freeze({ ok: false, reason: "Workspace preloading failed." });
  }
}

/* =========================================================
 * 23. Footer navigation compatibility
 * ======================================================= */

export function resolveFooterLinks(
  links = EMPTY_ARRAY,

  registeredPaths = DEFAULT_REGISTERED_PATHS,
) {
  const registered = createRegisteredPathSet(registeredPaths);

  const seenIds = new Set();

  const seenPaths = new Set();

  const resolved = [];

  for (const link of toArray(links)) {
    if (!isObject(link)) {
      continue;
    }

    const id = normalizeText(link.id);

    const label = normalizeText(link.label);

    const path = normalizeNavigationPath(link.path);

    if (
      !id ||
      !label ||
      !path ||
      !registered.has(path) ||
      seenIds.has(id) ||
      seenPaths.has(path) ||
      link.disabled === true ||
      link.hidden === true ||
      link.available === false
    ) {
      continue;
    }

    seenIds.add(id);

    seenPaths.add(path);

    resolved.push(
      Object.freeze({
        id,
        label,
        path,
      }),
    );
  }

  return Object.freeze(resolved);
}

/* =========================================================
 * 24. Navigation configuration validation
 * ======================================================= */

export function validateNavigationConfiguration(options = EMPTY_OBJECT) {
  const errors = [];

  const warnings = [];

  if (!isObject(options)) {
    return Object.freeze({
      valid: false,

      errors: Object.freeze(["Navigation configuration must be an object."]),

      warnings: Object.freeze([]),
    });
  }

  const groups = options.groups ?? APP_NAVIGATION_GROUPS;

  const registeredPaths = options.registeredPaths ?? DEFAULT_REGISTERED_PATHS;

  if (!Array.isArray(groups)) {
    errors.push("Navigation groups must be an array.");
  }

  if (!Array.isArray(registeredPaths) && !(registeredPaths instanceof Set)) {
    errors.push("Registered paths must be an array or Set.");
  }

  const registered = createRegisteredPathSet(registeredPaths);

  const seenGroupIds = new Set();

  const seenItemIds = new Set();

  const seenPaths = new Set();

  const featureFlags = options.featureFlags ?? getNavigationFeatureFlags();

  for (const path of toArray(registeredPaths)) {
    if (!isValidNavigationPath(path)) {
      errors.push(`Invalid registered path: ${String(path)}`);
    }
  }

  for (const group of toArray(groups)) {
    if (!isObject(group)) {
      errors.push("Invalid navigation group.");

      continue;
    }

    const groupId = normalizeText(group.id);

    if (!groupId) {
      errors.push("Navigation group ID is required.");
    } else if (seenGroupIds.has(groupId)) {
      errors.push(`Duplicate navigation group: ${groupId}`);
    }

    seenGroupIds.add(groupId);

    if (!normalizeText(group.label)) {
      errors.push(`Group label is required: ${groupId}`);
    }

    if (!Array.isArray(group.items)) {
      errors.push(`Group items must be an array: ${groupId}`);
    }

    for (const item of toArray(group.items)) {
      if (!isObject(item)) {
        errors.push(`Invalid navigation item in ${groupId}`);

        continue;
      }

      const id = normalizeText(item.id);

      const path = normalizeNavigationPath(item.path);

      if (!id) {
        errors.push(`Navigation item ID is required in ${groupId}`);
      } else if (seenItemIds.has(id)) {
        errors.push(`Duplicate navigation item: ${id}`);
      }

      seenItemIds.add(id);

      if (!normalizeText(item.label)) {
        errors.push(`Navigation label is required: ${id}`);
      }

      if (!path) {
        errors.push(`Invalid navigation path: ${id}`);
      } else if (seenPaths.has(path)) {
        errors.push(`Duplicate navigation path: ${path}`);
      }

      if (path) {
        seenPaths.add(path);
      }

      if (item.available === true && !registered.has(path)) {
        warnings.push(`Unregistered route cannot be enabled: ${path}`);
      }

      const features = uniqueStrings([
        ...toArray(item.requiredFeatures),

        ...(item.feature ? [item.feature] : EMPTY_ARRAY),
      ]);

      for (const feature of features) {
        if (!Object.prototype.hasOwnProperty.call(featureFlags, feature)) {
          warnings.push(`Unknown feature flag: ${feature}`);
        }
      }
    }
  }

  const resolved = resolveNavigationGroups({
    ...options,

    groups,

    registeredPaths,

    featureFlags,
  });

  const available = getAvailableNavigationItems(resolved);

  return Object.freeze({
    valid: errors.length === 0,

    errors: Object.freeze(errors),

    warnings: Object.freeze(warnings),

    registeredRouteCount: registered.size,

    groupCount: resolved.length,

    itemCount: flattenNavigationGroups(resolved).length,

    availableItemCount: available.length,
  });
}

/* =========================================================
 * 25. Navigation configuration factory
 * ======================================================= */

export function createNavigationConfig(options = EMPTY_OBJECT) {
  const registeredPaths = Object.freeze([
    ...createRegisteredPathSet(
      options.registeredPaths ?? DEFAULT_REGISTERED_PATHS,
    ),
  ]);

  const featureFlags = getNavigationFeatureFlags(options.featureFlags);

  const currentRoles = normalizeNavigationRoles(options.currentRoles);

  const groups = resolveNavigationGroups({
    ...options,

    registeredPaths,

    featureFlags,

    currentRoles,
  });

  const items = flattenNavigationGroups(groups);

  const availableItems = getAvailableNavigationItems(groups);

  const searchItems = createNavigationSearchItems(groups);

  const requestedDefault = normalizeNavigationPath(
    options.defaultPath ?? NAVIGATION_DEFAULTS.defaultPath,
  );

  const defaultPath =
    availableItems.find((item) => item.path === requestedDefault)?.path ??
    availableItems[0]?.path ??
    null;

  return Object.freeze({
    version: NAVIGATION_VERSION,

    registeredPaths,

    featureFlags,

    currentRoles,

    groups,

    items,

    availableItems,

    searchItems,

    defaultPath,

    search: NAVIGATION_SEARCH_CONFIG,

    statistics: Object.freeze({
      totalGroups: groups.length,

      totalItems: items.length,

      availableItems: availableItems.length,

      unavailableItems: items.length - availableItems.length,

      upcomingItems: items.filter((item) => item.upcoming).length,
    }),
  });
}

/* =========================================================
 * 26. Navigation diagnostics
 * ======================================================= */

export function getNavigationDiagnostics(options = EMPTY_OBJECT) {
  const config = createNavigationConfig(options);

  return Object.freeze({
    version: NAVIGATION_VERSION,

    defaultPath: config.defaultPath,

    registeredPaths: config.registeredPaths,

    statistics: config.statistics,

    validation: validateNavigationConfiguration(options),

    features: Object.freeze({
      centralizedConfiguration: true,

      layoutComponentImports: false,

      reactRouterDependency: false,

      materialUiDependency: false,

      iconRegistryDependencyInjection: true,

      registeredRouteValidation: true,

      nestedRouteMatching: true,

      longestRouteMatching: true,

      featureFlagIntegration: true,

      roleBasedNavigation: true,
            serverAuthorization: false,

      unavailableModuleProtection: true,

      navigationSearch: true,

      multiKeywordSearch: true,

      breadcrumbs: true,

      footerNavigation: true,

      automaticRouteRegistration: false,

      automaticRouteRedirects: false,

      consumerIntegrationVerified: false,

      actualIconRegistryVerified: false,

      runtimeVerified: false,

      browserVerified: false,
    }),
  });
}

/* =========================================================
 * 27. Navigation self-checks
 * ======================================================= */

export function runNavigationSelfChecks() {
  const checks = [];

  function check(name, callback) {
    try {
      checks.push(
        Object.freeze({
          name,

          passed: callback() === true,
        }),
      );
    } catch (error) {
      checks.push(
        Object.freeze({
          name,

          passed: false,

          error: error instanceof Error ? error.message : String(error),
        }),
      );
    }
  }

  const defaultConfig = createNavigationConfig();

  check(
    "Default navigation configuration is valid",

    () => validateNavigationConfiguration().valid,
  );

  check(
    "Primary navigation contains 13 modules",

    () => flattenNavigationGroups(APP_NAVIGATION_GROUPS).length === 13,
  );

  check(
    "Sidebar navigation contains 12 modules",

    () => flattenNavigationGroups(SIDEBAR_NAVIGATION_GROUPS).length === 12,
  );

  check(
    "Default availability respects registered paths and feature flags",

    () => {
      const expected = [
        "/dashboard",
        ...(defaultConfig.featureFlags.projectManagement === true
          ? ["/projects"]
          : []),
        ...(defaultConfig.featureFlags.cadWorkspace === true
          ? ["/workspace"]
          : []),
        "/templates",
        "/gemstones",
        "/settings-builder",
        "/materials",
        "/measurement",
        "/calculators",
        "/manufacturing",
        "/exchange",
        "/settings",
        "/help",
      ];

      return defaultConfig.availableItems.length === expected.length &&
        expected.every((path) => defaultConfig.availableItems.some((item) => item.path === path));
    },
  );

  check(
    "Default navigation path is dashboard",

    () => defaultConfig.defaultPath === "/dashboard",
  );

  check(
    "Trailing slashes are normalized",

    () => normalizeNavigationPath("/dashboard/") === "/dashboard",
  );

  check(
    "External URLs are rejected",

    () => normalizeNavigationPath("https://example.com") === null,
  );

  check(
    "Protocol-relative URLs are rejected",

    () => normalizeNavigationPath("//example.com") === null,
  );

  check(
    "Path traversal is rejected",

    () => normalizeNavigationPath("/projects/../settings") === null,
  );

  check(
    "Encoded route paths are rejected",

    () => normalizeNavigationPath("/%2e%2e/settings") === null,
  );

  check(
    "Query strings are rejected for configured routes",

    () => normalizeNavigationPath("/dashboard?tab=overview") === null,
  );

  check(
    "Location query strings are removed for matching",

    () => normalizeLocationPath("/dashboard?tab=overview") === "/dashboard",
  );

  check(
    "Nested route matching is supported",

    () => isNavigationPathActive("/projects", "/projects/123"),
  );

  check(
    "Partial path segment matching is rejected",

    () => !isNavigationPathActive("/projects", "/projects-old"),
  );

  check(
    "Exact route matching rejects child routes",

    () => !isNavigationPathActive("/projects", "/projects/123", true),
  );

  check(
    "Root does not match every route",

    () => !isNavigationPathActive("/", "/dashboard"),
  );

  check(
    "Dashboard route is registered",

    () => isRegisteredNavigationPath("/dashboard"),
  );

  check(
    "Workspace and Projects routes are registered by default",

    () => isRegisteredNavigationPath("/workspace") && isRegisteredNavigationPath("/projects"),
  );

  check(
    "Feature flags cannot enable unregistered routes",

    () =>
      resolveNavigationAvailability(
        {
          path: "/workspace",

          feature: "cadWorkspace",
        },

        {
          registeredPaths: ["/dashboard"],
          featureFlags: {
            cadWorkspace: true,
          },
        },
      ).available === false,
  );

  check(
    "Disabled feature prevents navigation",

    () =>
      resolveNavigationAvailability(
        {
          path: "/workspace",

          feature: "cadWorkspace",
        },

        {
          registeredPaths: ["/workspace"],

          featureFlags: {
            cadWorkspace: false,
          },
        },
      ).available === false,
  );

  check(
    "Registered enabled feature allows navigation",

    () =>
      resolveNavigationAvailability(
        {
          path: "/workspace",

          feature: "cadWorkspace",
        },

        {
          registeredPaths: ["/workspace"],

          featureFlags: {
            cadWorkspace: true,
          },
        },
      ).available === true,
  );

  check(
    "Unknown feature flags fail closed",

    () => !isNavigationFeatureEnabled("unknownFeature", {}),
  );

  check(
    "Role filtering is disabled by default",

    () => hasNavigationRoleAccess(["admin"], ["viewer"]),
  );

  check(
    "Authorized role is accepted",

    () => hasNavigationRoleAccess(["admin"], ["ADMIN"], true),
  );

  check(
    "Unauthorized role is rejected",

    () => !hasNavigationRoleAccess(["admin"], ["viewer"], true),
  );

  check(
    "Missing role is rejected when role filtering is enabled",

    () => !hasNavigationRoleAccess(["admin"], [], true),
  );

  check(
    "Upcoming modules can be hidden",

    () =>
      flattenNavigationGroups(
        resolveNavigationGroups({
          showUnavailableModules: false,
        }),
      ).length === defaultConfig.availableItems.length,
  );

  check(
    "Unavailable modules are excluded from default search",

    () =>
      defaultConfig.searchItems.length === defaultConfig.availableItems.length &&
      defaultConfig.searchItems.every((item) => item.available && !item.disabled),
  );

  check(
    "Dashboard search returns dashboard",

    () =>
      searchNavigationItems(
        "dashboard",

        defaultConfig.searchItems,
      )[0]?.id === "dashboard",
  );

  check(
    "Search supports multiple keywords",

    () =>
      searchNavigationItems(
        "home analytics",

        defaultConfig.searchItems,
      )[0]?.id === "dashboard",
  );

  check(
    "Search excludes unmatched keywords",

    () =>
      searchNavigationItems(
        "dashboard unknownkeyword",

        defaultConfig.searchItems,
      ).length === 0,
  );

  check(
    "Empty search returns no results",

    () =>
      searchNavigationItems(
        "",

        defaultConfig.searchItems,
      ).length === 0,
  );

  check(
    "Most specific nested route wins",

    () => {
      const groups = resolveNavigationGroups({
        groups: [
          {
            id: "test",

            label: "Test",

            items: [
              {
                id: "projects",

                label: "Projects",

                path: "/projects",
              },

              {
                id: "recent",

                label: "Recent",

                path: "/projects/recent",
              },
            ],
          },
        ],

        registeredPaths: ["/projects", "/projects/recent"],
      });

      return (
        getActiveNavigationItem("/projects/recent/123", groups)?.id === "recent"
      );
    },
  );

  check(
    "Registered navigation target is allowed",

    () =>
      resolveNavigationTarget(
        "/dashboard",

        defaultConfig.groups,
      ).allowed,
  );

  check(
    "Unregistered navigation target is rejected",

    () =>
      !resolveNavigationTarget(
        "/ring-designer",

        defaultConfig.groups,
      ).allowed,
  );

  check(
    "Footer excludes unregistered links",

    () =>
      resolveFooterLinks([
        {
          id: "help",

          label: "Users",

          path: "/users",
        },
      ]).length === 0,
  );

  check(
    "Injected icon registry is supported",

    () => {
      const icon = function DashboardIcon() {
        return null;
      };

      return (
        resolveNavigationIcon(
          "dashboard",

          {
            NAVIGATION_ICON_MAP: {
              dashboard: icon,
            },
          },
        ) === icon
      );
    },
  );

  check(
    "Icon fallback is supported",

    () => {
      const fallback = function FallbackIcon() {
        return null;
      };

      return (
        resolveNavigationIcon(
          "unknown",

          {},

          fallback,
        ) === fallback
      );
    },
  );

  check(
    "Primary navigation is immutable",

    () =>
      Object.isFrozen(APP_NAVIGATION_GROUPS) &&
      Object.isFrozen(APP_NAVIGATION_GROUPS[0].items[0]),
  );

  check(
    "Resolved configuration is immutable",

    () =>
      Object.isFrozen(defaultConfig) &&
      Object.isFrozen(defaultConfig.groups) &&
      Object.isFrozen(defaultConfig.items),
  );

  const passedCount = checks.filter((result) => result.passed).length;

  return Object.freeze({
    passed: passedCount === checks.length,

    total: checks.length,

    passedCount,

    failedCount: checks.length - passedCount,

    checks: Object.freeze(checks),
  });
}

/* =========================================================
 * 28. Existing component compatibility exports
 *
 * Consumers can migrate imports without changing the
 * corresponding utility names.
 * ======================================================= */

export const normalizeHeaderPath = normalizeNavigationPath;

export const normalizeFooterPath = normalizeNavigationPath;

export const normalizeSidebarPath = normalizeNavigationPath;

export const isRegisteredHeaderPath = isRegisteredNavigationPath;

export const isRegisteredSidebarPath = isRegisteredNavigationPath;

export const isSidebarRouteActive = isNavigationPathActive;

export const isHeaderRouteActive = isNavigationPathActive;

export const flattenSidebarNavigation = flattenNavigationGroups;

export const getAvailableSidebarItems = getAvailableNavigationItems;

export const getActiveSidebarItem = getActiveNavigationItem;

export const createSidebarSearchItems = createNavigationSearchItems;

export const resolvePageTitle = resolveNavigationPageTitle;

export const normalizeSidebarIconKey = normalizeNavigationIconKey;

export const validateNavigation = validateNavigationConfiguration;

export const SIDEBAR_DEFAULT_REGISTERED_PATHS = DEFAULT_REGISTERED_PATHS;

export const HEADER_DEFAULT_REGISTERED_PATHS = DEFAULT_REGISTERED_PATHS;

export const createMobileDrawerRegisteredPaths = createRegisteredPathSet;

export const validateMobileDrawerNavigation = validateNavigationPath;

/* =========================================================
 * 29. Centralized navigation service
 * ======================================================= */

export const navigationService = Object.freeze({
  version: NAVIGATION_VERSION,

  defaults: NAVIGATION_DEFAULTS,

  paths: NAVIGATION_PATHS,

  statuses: NAVIGATION_STATUS,

  roles: NAVIGATION_ROLES,

  groupIds: NAVIGATION_GROUP_IDS,

  iconKeys: NAVIGATION_ICON_KEYS,

  defaultGroups: APP_NAVIGATION_GROUPS,

  sidebarGroups: SIDEBAR_NAVIGATION_GROUPS,

  defaultRegisteredPaths: DEFAULT_REGISTERED_PATHS,

  searchConfig: NAVIGATION_SEARCH_CONFIG,

  normalizePath: normalizeNavigationPath,

  normalizeLocationPath,

  isValidPath: isValidNavigationPath,

  createRegisteredPaths: createRegisteredPathSet,

  isRegisteredPath: isRegisteredNavigationPath,

  validatePath: validateNavigationPath,

  isPathActive: isNavigationPathActive,

  getPathDepth: getNavigationPathDepth,

  normalizeRole: normalizeNavigationRole,

  normalizeRoles: normalizeNavigationRoles,

  hasRoleAccess: hasNavigationRoleAccess,

  getFeatureFlags: getNavigationFeatureFlags,

  isFeatureEnabled: isNavigationFeatureEnabled,

  hasFeatureAccess: hasNavigationFeatureAccess,

  normalizeIconKey: normalizeNavigationIconKey,

  resolveIcon: resolveNavigationIcon,

  resolveAvailability: resolveNavigationAvailability,

  normalizeItem: normalizeNavigationItem,

  resolveGroups: resolveNavigationGroups,

  flattenGroups: flattenNavigationGroups,

  getAvailableItems: getAvailableNavigationItems,

  findItemById: findNavigationItemById,

  findItemByPath: findNavigationItemByPath,

  getActiveItem: getActiveNavigationItem,

  getActiveGroup: getActiveNavigationGroup,

  resolvePageTitle: resolveNavigationPageTitle,

  normalizeSearchText: normalizeNavigationSearchText,

  createSearchItems: createNavigationSearchItems,

  scoreSearchItem: scoreNavigationSearchItem,

  searchItems: searchNavigationItems,

  searchGroups: searchNavigationGroups,

  createBreadcrumbs: createNavigationBreadcrumbs,

  resolveTarget: resolveNavigationTarget,

  preloadWorkspace: preloadWorkspaceNavigation,

  resolveFooterLinks,

  createConfig: createNavigationConfig,

  validate: validateNavigationConfiguration,

  diagnostics: getNavigationDiagnostics,

  runSelfChecks: runNavigationSelfChecks,
});

/* =========================================================
 * 30. Default centralized configuration
 * ======================================================= */

export const navigationConfig = createNavigationConfig();

export default navigationConfig;
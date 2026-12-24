/**
 * JewelCAD Studio
 * File: web/src/config/navigationConfig.test.js
 *
 * Phase 2 — Centralized Navigation Configuration Tests
 *
 * Testing framework: Vitest
 *
 * Coverage:
 * - Navigation constants
 * - Path normalization and validation
 * - Registered routes
 * - Active route matching
 * - Feature flags
 * - Role-based restrictions
 * - Navigation availability
 * - Navigation groups
 * - Global search
 * - Search relevance
 * - Breadcrumbs
 * - Icon registry
 * - Footer links
 * - Configuration immutability
 * - Compatibility exports
 * - Security edge cases
 * - AppRoutes integration
 *
 * Production source files must not be modified by these tests.
 */

import { describe, expect, it } from "vitest";

import { createElement, forwardRef, memo } from "react";

import * as navigation from "./navigationConfig.js";

import { appConfig } from "./appConfig.js";

const SCRIPT_URL = ["java", "script:alert(1)"].join("");

const UNLOCKED_MODULE_PATHS = [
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

/* =========================================================
 * 1. Centralized imports
 * ======================================================= */

const {
  NAVIGATION_VERSION,

  NAVIGATION_STATUS,

  NAVIGATION_DEFAULTS,

  DEFAULT_REGISTERED_PATHS,

  APP_NAVIGATION_GROUPS,

  SIDEBAR_NAVIGATION_GROUPS,

  normalizeNavigationPath,

  normalizeLocationPath,

  isValidNavigationPath,

  createRegisteredPathSet,

  isRegisteredNavigationPath,

  validateNavigationPath,

  isNavigationPathActive,

  getNavigationPathDepth,

  normalizeNavigationRoles,

  hasNavigationRoleAccess,

  getNavigationFeatureFlags,

  isNavigationFeatureEnabled,

  hasNavigationFeatureAccess,

  normalizeNavigationIconKey,

  resolveNavigationIcon,

  resolveNavigationAvailability,

  normalizeNavigationItem,

  resolveNavigationGroups,

  flattenNavigationGroups,

  getAvailableNavigationItems,

  findNavigationItemById,

  findNavigationItemByPath,

  getActiveNavigationItem,

  normalizeNavigationSearchText,

  createNavigationSearchItems,

  scoreNavigationSearchItem,

  searchNavigationItems,

  createNavigationBreadcrumbs,

  resolveNavigationTarget,

  resolveFooterLinks,

  validateNavigationConfiguration,

  createNavigationConfig,

  getNavigationDiagnostics,

  runNavigationSelfChecks,

  navigationService,
} = navigation;

/* =========================================================
 * 2. Test fixtures
 *
 * These fixtures exist only inside this test file.
 * They must never register real application routes.
 * ======================================================= */

const TEST_REGISTERED_PATHS = Object.freeze([
  "/dashboard",

  "/projects",

  "/workspace",

  "/workspace/rings",

  "/gemstones",

  "/settings",

  "/users",

  "/help",
]);

const TEST_FEATURE_FLAGS = Object.freeze({
  projectManagement: true,

  cadWorkspace: true,

  gemstoneLibrary: true,

  authentication: true,

  manufacturingValidation: false,

  ringDesigner: true,
});

const TEST_ROLES = Object.freeze({
  ADMIN: "admin",

  OWNER: "owner",

  DESIGNER: "designer",

  VIEWER: "viewer",

  REVIEWER: "reviewer",
});

function DashboardIcon(props) {
  return createElement("span", props, "Dashboard");
}

function WorkspaceIcon(props) {
  return createElement("span", props, "Workspace");
}

function DefaultIcon(props) {
  return createElement("span", props, "Default");
}

const MemoIcon = memo(DashboardIcon);

const ForwardRefIcon = forwardRef(function ForwardRefIcon(props, ref) {
  return createElement("span", {
    ...props,
    ref,
  });
});

const TEST_ICON_REGISTRY = Object.freeze({
  dashboard: DashboardIcon,

  workspace: WorkspaceIcon,

  default: DefaultIcon,

  "memo-icon": MemoIcon,

  "forward-ref-icon": ForwardRefIcon,
});

function createTestItem(overrides = {}) {
  return {
    id: "dashboard",

    label: "Dashboard",

    path: "/dashboard",

    iconKey: "dashboard",

    description: "Application overview and statistics",

    keywords: ["home", "overview", "analytics"],

    exact: false,

    ...overrides,
  };
}

function createTestGroups() {
  return [
    {
      id: "overview",

      label: "Overview",

      items: [
        createTestItem(),

        createTestItem({
          id: "projects",

          label: "Projects",

          path: "/projects",

          iconKey: "projects",

          feature: "projectManagement",

          description: "Manage jewellery design projects",

          keywords: ["project", "design", "files"],
        }),
      ],
    },

    {
      id: "design",

      label: "Design Studio",

      items: [
        createTestItem({
          id: "workspace",

          label: "CAD Workspace",

          path: "/workspace",

          iconKey: "workspace",

          feature: "cadWorkspace",

          description: "Create and edit 3D jewellery models",

          keywords: ["cad", "3d", "model", "design"],
        }),

        createTestItem({
          id: "ring-designer",

          label: "Ring Designer",

          path: "/workspace/rings",

          iconKey: "ring",

          feature: "ringDesigner",

          keywords: ["ring", "shank", "jewellery"],
        }),

        createTestItem({
          id: "gemstones",

          label: "Gemstone Library",

          path: "/gemstones",

          iconKey: "gemstone",

          feature: "gemstoneLibrary",

          description: "Browse gemstones and diamonds",

          keywords: ["diamond", "stone", "gem", "jewellery"],
        }),
      ],
    },

    {
      id: "administration",

      label: "Administration",

      items: [
        createTestItem({
          id: "settings",

          label: "Settings",

          path: "/settings",

          iconKey: "settings",

          keywords: ["preferences", "configuration"],
        }),

        createTestItem({
          id: "users",

          label: "Users",

          path: "/users",

          iconKey: "users",

          feature: "authentication",

          allowedRoles: [TEST_ROLES.ADMIN, TEST_ROLES.OWNER],

          keywords: ["accounts", "administration"],
        }),
      ],
    },
  ];
}

function createTestOptions(overrides = {}) {
  return {
    registeredPaths: TEST_REGISTERED_PATHS,

    featureFlags: TEST_FEATURE_FLAGS,

    currentRoles: [TEST_ROLES.ADMIN],

    enforceRoles: false,

    enforceFeatureFlags: true,

    showUnavailableModules: true,

    showRestrictedModules: false,

    iconRegistry: TEST_ICON_REGISTRY,

    fallbackIcon: DefaultIcon,

    ...overrides,
  };
}

function resolveTestGroups(overrides = {}) {
  return resolveNavigationGroups({
    groups: createTestGroups(),

    ...createTestOptions(overrides),
  });
}

function createTestSearchItems(overrides = {}) {
  return createNavigationSearchItems(resolveTestGroups(overrides));
}

function findItem(groups, id) {
  return flattenNavigationGroups(groups).find((item) => item.id === id);
}

function getItemPaths(groups) {
  return flattenNavigationGroups(groups).map((item) => item.path);
}

function cloneFixture(value) {
  return JSON.parse(JSON.stringify(value));
}

/* =========================================================
 * 3. Public API contract
 * ======================================================= */

describe("navigationConfig — public API", () => {
  const requiredFunctions = [
    "normalizeNavigationPath",

    "normalizeLocationPath",

    "isValidNavigationPath",

    "createRegisteredPathSet",

    "isRegisteredNavigationPath",

    "validateNavigationPath",

    "isNavigationPathActive",

    "getNavigationPathDepth",

    "normalizeNavigationRoles",

    "hasNavigationRoleAccess",

    "getNavigationFeatureFlags",

    "isNavigationFeatureEnabled",

    "hasNavigationFeatureAccess",

    "normalizeNavigationIconKey",

    "resolveNavigationIcon",

    "resolveNavigationAvailability",

    "normalizeNavigationItem",

    "resolveNavigationGroups",

    "flattenNavigationGroups",

    "getAvailableNavigationItems",

    "findNavigationItemById",

    "findNavigationItemByPath",

    "getActiveNavigationItem",

    "normalizeNavigationSearchText",

    "createNavigationSearchItems",

    "scoreNavigationSearchItem",

    "searchNavigationItems",

    "createNavigationBreadcrumbs",

    "resolveNavigationTarget",

    "resolveFooterLinks",

    "validateNavigationConfiguration",

    "createNavigationConfig",

    "getNavigationDiagnostics",

    "runNavigationSelfChecks",
  ];

  it.each(requiredFunctions)("exports %s as a function", (name) => {
    expect(navigation[name]).toBeTypeOf("function");
  });

  it("exports a semantic navigation version", () => {
    expect(NAVIGATION_VERSION).toMatch(/^\d+\.\d+\.\d+$/);
  });

  it("exports navigation status constants", () => {
    expect(Object.values(NAVIGATION_STATUS)).toEqual(
      expect.arrayContaining([
        "available",

        "upcoming",

        "disabled",

        "restricted",

        "hidden",
      ]),
    );
  });

  it("exports centralized navigation defaults", () => {
    expect(NAVIGATION_DEFAULTS).toBeDefined();

    expect(NAVIGATION_DEFAULTS.defaultPath).toBe("/dashboard");
  });

  it("exports the existing registered Dashboard route", () => {
    expect(DEFAULT_REGISTERED_PATHS).toEqual([
      "/dashboard",
      "/projects",
      "/workspace",
      ...UNLOCKED_MODULE_PATHS,
    ]);
  });

  it("exports the primary application navigation catalog", () => {
    expect(APP_NAVIGATION_GROUPS).toBeInstanceOf(Array);

    expect(APP_NAVIGATION_GROUPS.length).toBeGreaterThan(0);
  });

  it("exports the legacy sidebar navigation catalog", () => {
    expect(SIDEBAR_NAVIGATION_GROUPS).toBeInstanceOf(Array);

    expect(SIDEBAR_NAVIGATION_GROUPS.length).toBeGreaterThan(0);
  });

  it("exports the centralized navigation service", () => {
    expect(navigationService).toBeDefined();

    expect(typeof navigationService).toBe("object");
  });
});

/* =========================================================
 * 4. Path normalization
 * ======================================================= */

describe("navigationConfig — path normalization", () => {
  it.each([
    ["/", "/"],

    ["/dashboard", "/dashboard"],

    ["/dashboard/", "/dashboard"],

    [" /dashboard ", "/dashboard"],

    ["/workspace/rings", "/workspace/rings"],

    ["/workspace/rings/", "/workspace/rings"],

    ["/gemstone-library", "/gemstone-library"],

    ["/project_123", "/project_123"],
  ])("normalizes %s to %s", (input, expected) => {
    expect(normalizeNavigationPath(input)).toBe(expected);
  });

  it.each([
    undefined,

    null,

    false,

    true,

    0,

    123,

    {},

    [],

    "",

    " ",

    "dashboard",

    "./dashboard",

    "../dashboard",

    "https://example.com",

    "http://example.com",

    "//example.com",

    SCRIPT_URL,

    "data:text/html,test",

    "mailto:test@example.com",

    "/dashboard?tab=1",

    "/dashboard#overview",

    "/dashboard//settings",

    "/dashboard/../settings",

    "/dashboard/./settings",

    "/dashboard\\settings",

    "/dashboard settings",

    "/dashboard%20settings",

    "/%2e%2e/settings",

    "/%2F%2Fexample.com",

    "/dashboard\nsettings",

    "/dashboard\tsettings",

    "/dashboard\u0000settings",
  ])("rejects invalid path: %j", (input) => {
    expect(normalizeNavigationPath(input)).toBeNull();
  });

  it("does not lowercase case-sensitive paths", () => {
    expect(normalizeNavigationPath("/Dashboard")).toBe("/Dashboard");
  });

  it("is idempotent for normalized paths", () => {
    const path = normalizeNavigationPath(" /workspace/rings/ ");

    expect(normalizeNavigationPath(path)).toBe(path);
  });
});

/* =========================================================
 * 5. Location normalization
 * ======================================================= */

describe("navigationConfig — location normalization", () => {
  it.each([
    ["/dashboard", "/dashboard"],

    ["/dashboard?tab=overview", "/dashboard"],

    ["/dashboard#overview", "/dashboard"],

    ["/workspace/rings?mode=edit#model", "/workspace/rings"],

    ["/settings/?tab=theme", "/settings"],

    ["/?redirect=dashboard", "/"],
  ])("normalizes router location %s", (input, expected) => {
    expect(normalizeLocationPath(input)).toBe(expected);
  });

  it.each([
    null,

    undefined,

    "",

    123,

    {},

    "https://example.com",

    "//example.com",

    "/workspace/../settings",
  ])("rejects invalid router location %j", (input) => {
    expect(normalizeLocationPath(input)).toBeNull();
  });
});

/* =========================================================
 * 6. Registered route validation
 * ======================================================= */

describe("navigationConfig — registered routes", () => {
  it("recognizes valid internal paths", () => {
    expect(isValidNavigationPath("/dashboard")).toBe(true);
  });

  it("rejects invalid internal paths", () => {
    expect(isValidNavigationPath("//example.com")).toBe(false);
  });

  it("creates a registered path Set", () => {
    const paths = createRegisteredPathSet(TEST_REGISTERED_PATHS);

    expect(paths).toBeInstanceOf(Set);

    expect(paths.has("/dashboard")).toBe(true);

    expect(paths.has("/workspace")).toBe(true);
  });

  it("normalizes and deduplicates registered paths", () => {
    const paths = createRegisteredPathSet([
      "/dashboard",

      "/dashboard/",

      " /dashboard ",

      "/settings",

      "/settings/",

      null,

      "//example.com",

      "https://example.com",
    ]);

    expect([...paths]).toEqual(["/dashboard", "/settings"]);
  });

  it("accepts an existing Set of registered paths", () => {
    const paths = createRegisteredPathSet(
      new Set(["/dashboard", "/settings/"]),
    );

    expect([...paths]).toEqual(["/dashboard", "/settings"]);
  });

  it("recognizes Dashboard by default", () => {
    expect(isRegisteredNavigationPath("/dashboard")).toBe(true);
  });

  it("registers the workspace and unlocked preview modules by default", () => {
    expect(isRegisteredNavigationPath("/workspace")).toBe(true);

    expect(isRegisteredNavigationPath("/projects")).toBe(true);

    for (const path of UNLOCKED_MODULE_PATHS) {
      expect(isRegisteredNavigationPath(path)).toBe(true);
    }

    expect(isRegisteredNavigationPath("/ring-designer")).toBe(false);
  });

  it("requires exact route registration", () => {
    expect(isRegisteredNavigationPath("/workspace/rings", ["/workspace"])).toBe(
      false,
    );
  });

  it("supports explicitly registered child routes", () => {
    expect(
      isRegisteredNavigationPath("/workspace/rings", TEST_REGISTERED_PATHS),
    ).toBe(true);
  });

  it("normalizes a trailing slash before registration checks", () => {
    expect(
      isRegisteredNavigationPath("/dashboard/", TEST_REGISTERED_PATHS),
    ).toBe(true);
  });

  it("returns successful route validation metadata", () => {
    expect(
      validateNavigationPath("/dashboard", TEST_REGISTERED_PATHS),
    ).toMatchObject({
      valid: true,

      path: "/dashboard",

      registered: true,
    });
  });

  it("returns unsuccessful validation for an unregistered route", () => {
    expect(
      validateNavigationPath("/unknown-module", TEST_REGISTERED_PATHS),
    ).toMatchObject({
      valid: false,

      path: "/unknown-module",

      registered: false,
    });
  });

  it("rejects an unsafe registered path", () => {
    expect(
      validateNavigationPath("//example.com", TEST_REGISTERED_PATHS),
    ).toMatchObject({
      valid: false,

      registered: false,
    });
  });

  it("does not mutate the original registered path array", () => {
    const paths = ["/dashboard/", "/settings"];

    const original = [...paths];

    createRegisteredPathSet(paths);

    expect(paths).toEqual(original);
  });
});

/* =========================================================
 * 7. Active route matching
 * ======================================================= */

describe("navigationConfig — active route matching", () => {
  it.each([
    ["/dashboard", "/dashboard", false, true],

    ["/workspace", "/workspace/rings", false, true],

    ["/workspace", "/workspace/rings", true, false],

    ["/workspace", "/workspace-other", false, false],

    ["/projects", "/projects/123", false, true],

    ["/projects", "/projects-archive", false, false],

    ["/", "/dashboard", false, false],

    ["/", "/", false, true],

    ["/dashboard", "/settings", false, false],
  ])(
    "matches route %s against location %s",
    (routePath, pathname, exact, expected) => {
      expect(isNavigationPathActive(routePath, pathname, exact)).toBe(expected);
    },
  );

  it("rejects invalid route paths during active matching", () => {
    expect(isNavigationPathActive("//example.com", "/dashboard")).toBe(false);
  });

  it("returns the root path depth", () => {
    expect(getNavigationPathDepth("/")).toBe(0);
  });

  it("returns the depth of a top-level route", () => {
    expect(getNavigationPathDepth("/workspace")).toBe(1);
  });

  it("returns the depth of a nested route", () => {
    expect(getNavigationPathDepth("/workspace/rings/edit")).toBe(3);
  });

  it("selects the most specific available navigation item", () => {
    const groups = resolveTestGroups();

    const active = getActiveNavigationItem("/workspace/rings", groups);

    expect(active).toMatchObject({
      id: "ring-designer",

      path: "/workspace/rings",
    });
  });

  it("does not select an unrelated navigation item", () => {
    const groups = resolveTestGroups();

    expect(getActiveNavigationItem("/unknown-page", groups)).toBeNull();
  });
});

/* =========================================================
 * 8. Role normalization and access
 * ======================================================= */

describe("navigationConfig — role-based access", () => {
  it("normalizes role names", () => {
    const roles = normalizeNavigationRoles([
      "ADMIN",

      " Designer ",

      "admin",

      "Viewer",
    ]);

    expect([...roles]).toEqual(
      expect.arrayContaining(["admin", "designer", "viewer"]),
    );

    expect([...roles]).toHaveLength(3);
  });

  it("accepts a single role string", () => {
    expect([...normalizeNavigationRoles("ADMIN")]).toEqual(["admin"]);
  });

  it("accepts a Set of roles", () => {
    expect([...normalizeNavigationRoles(new Set(["ADMIN", "viewer"]))]).toEqual(
      ["admin", "viewer"],
    );
  });

  it("handles missing roles", () => {
    expect([...normalizeNavigationRoles(undefined)]).toEqual([]);
  });

  it("ignores invalid role entries", () => {
    expect([
      ...normalizeNavigationRoles([null, undefined, 123, {}, "", "admin"]),
    ]).toEqual(["admin"]);
  });

  it("allows navigation when role enforcement is disabled", () => {
    expect(
      hasNavigationRoleAccess(
        ["admin"],

        ["viewer"],

        false,
      ),
    ).toBe(true);
  });

  it("allows an authorized role", () => {
    expect(
      hasNavigationRoleAccess(
        ["admin", "owner"],

        ["admin"],

        true,
      ),
    ).toBe(true);
  });

  it("allows one matching role among multiple current roles", () => {
    expect(
      hasNavigationRoleAccess(
        ["admin"],

        ["viewer", "admin"],

        true,
      ),
    ).toBe(true);
  });

  it("rejects an unauthorized role", () => {
    expect(
      hasNavigationRoleAccess(
        ["admin"],

        ["viewer"],

        true,
      ),
    ).toBe(false);
  });

  it("rejects missing roles for restricted navigation", () => {
    expect(
      hasNavigationRoleAccess(
        ["admin"],

        [],

        true,
      ),
    ).toBe(false);
  });

  it("allows unrestricted navigation without roles", () => {
    expect(
      hasNavigationRoleAccess(
        [],

        [],

        true,
      ),
    ).toBe(true);
  });
});

/* =========================================================
 * 9. Feature flags
 * ======================================================= */

describe("navigationConfig — feature flags", () => {
  it("inherits centralized application feature flags", () => {
    const flags = getNavigationFeatureFlags();

    expect(flags).toMatchObject(appConfig.features ?? {});
  });

  it("supports explicit feature overrides", () => {
    const flags = getNavigationFeatureFlags({
      cadWorkspace: true,

      projectManagement: false,
    });

    expect(flags.cadWorkspace).toBe(true);

    expect(flags.projectManagement).toBe(false);
  });

  it("does not mutate centralized application configuration", () => {
    const original = cloneFixture(appConfig.features ?? {});

    getNavigationFeatureFlags({
      cadWorkspace: true,

      authentication: true,
    });

    expect(appConfig.features ?? {}).toEqual(original);
  });

  it("recognizes an enabled feature", () => {
    expect(
      isNavigationFeatureEnabled(
        "cadWorkspace",

        TEST_FEATURE_FLAGS,
      ),
    ).toBe(true);
  });

  it("recognizes a disabled feature", () => {
    expect(
      isNavigationFeatureEnabled(
        "manufacturingValidation",

        TEST_FEATURE_FLAGS,
      ),
    ).toBe(false);
  });

  it("fails closed for unknown feature names", () => {
    expect(
      isNavigationFeatureEnabled(
        "unknownFeature",

        TEST_FEATURE_FLAGS,
      ),
    ).toBe(false);
  });

  it("allows an item without feature requirements", () => {
    expect(
      hasNavigationFeatureAccess(
        createTestItem(),

        TEST_FEATURE_FLAGS,
      ),
    ).toBe(true);
  });

  it("allows an item with an enabled feature", () => {
    expect(
      hasNavigationFeatureAccess(
        createTestItem({
          feature: "cadWorkspace",
        }),

        TEST_FEATURE_FLAGS,
      ),
    ).toBe(true);
  });

  it("rejects an item with a disabled feature", () => {
    expect(
      hasNavigationFeatureAccess(
        createTestItem({
          feature: "manufacturingValidation",
        }),

        TEST_FEATURE_FLAGS,
      ),
    ).toBe(false);
  });

  it("requires every required feature to be enabled", () => {
    expect(
      hasNavigationFeatureAccess(
        createTestItem({
          requiredFeatures: ["cadWorkspace", "projectManagement"],
        }),

        TEST_FEATURE_FLAGS,
      ),
    ).toBe(true);
  });

  it("rejects an item when one required feature is disabled", () => {
    expect(
      hasNavigationFeatureAccess(
        createTestItem({
          requiredFeatures: ["cadWorkspace", "manufacturingValidation"],
        }),

        TEST_FEATURE_FLAGS,
      ),
    ).toBe(false);
  });

  it("checks both the primary and additional required features", () => {
    expect(
      hasNavigationFeatureAccess(
        createTestItem({
          feature: "cadWorkspace",

          requiredFeatures: ["manufacturingValidation"],
        }),

        TEST_FEATURE_FLAGS,
      ),
    ).toBe(false);
  });
});

/* =========================================================
 * 10. Navigation availability
 * ======================================================= */

describe("navigationConfig — navigation availability", () => {
  it("marks registered and enabled navigation as available", () => {
    const result = resolveNavigationAvailability(
      createTestItem(),

      createTestOptions(),
    );

    expect(result).toMatchObject({
      status: NAVIGATION_STATUS.AVAILABLE,

      available: true,

      disabled: false,

      registered: true,

      roleAllowed: true,

      featureEnabled: true,
    });
  });

  it("marks an unregistered module as unavailable", () => {
    const result = resolveNavigationAvailability(
      createTestItem({
        id: "future-module",

        path: "/future-module",
      }),

      createTestOptions(),
    );

    expect(result).toMatchObject({
      available: false,

      disabled: true,

      registered: false,

      upcoming: true,

      status: NAVIGATION_STATUS.UPCOMING,
    });
  });

  it("marks a disabled feature as unavailable", () => {
    const result = resolveNavigationAvailability(
      createTestItem({
        feature: "manufacturingValidation",
      }),

      createTestOptions(),
    );

    expect(result).toMatchObject({
      available: false,

      disabled: true,

      featureEnabled: false,
    });
  });

  it("supports explicitly disabled navigation items", () => {
    const result = resolveNavigationAvailability(
      createTestItem({
        disabled: true,
      }),

      createTestOptions(),
    );

    expect(result).toMatchObject({
      status: NAVIGATION_STATUS.DISABLED,

      available: false,

      disabled: true,
    });
  });

  it("supports hidden navigation items", () => {
    const result = resolveNavigationAvailability(
      createTestItem({
        hidden: true,
      }),

      createTestOptions(),
    );

    expect(result).toMatchObject({
      status: NAVIGATION_STATUS.HIDDEN,

      hidden: true,

      available: false,
    });
  });

  it("marks unauthorized navigation as restricted", () => {
    const result = resolveNavigationAvailability(
      createTestItem({
        allowedRoles: ["admin"],
      }),

      createTestOptions({
        currentRoles: ["viewer"],

        enforceRoles: true,
      }),
    );

    expect(result).toMatchObject({
      status: NAVIGATION_STATUS.RESTRICTED,

      roleAllowed: false,

      available: false,
    });
  });

  it("allows feature enforcement to be explicitly disabled", () => {
    const result = resolveNavigationAvailability(
      createTestItem({
        feature: "manufacturingValidation",
      }),

      createTestOptions({
        enforceFeatureFlags: false,
      }),
    );

    expect(result.available).toBe(true);
  });

  it("does not allow feature overrides to register nonexistent routes", () => {
    const result = resolveNavigationAvailability(
      createTestItem({
        path: "/future-cad-module",

        feature: "cadWorkspace",
      }),

      createTestOptions({
        featureFlags: {
          cadWorkspace: true,
        },
      }),
    );

    expect(result.registered).toBe(false);

    expect(result.available).toBe(false);
  });
});

/* =========================================================
 * 11. Navigation item normalization
 * ======================================================= */

describe("navigationConfig — item normalization", () => {
  it("normalizes a valid navigation item", () => {
    const item = normalizeNavigationItem(
      createTestItem(),

      createTestOptions(),
    );

    expect(item).toMatchObject({
      id: "dashboard",

      label: "Dashboard",

      path: "/dashboard",

      available: true,

      registered: true,
    });
  });

  it("normalizes trailing slashes", () => {
    const item = normalizeNavigationItem(
      createTestItem({
        path: "/dashboard/",
      }),

      createTestOptions(),
    );

    expect(item.path).toBe("/dashboard");
  });

  it("preserves an explicit exact-match preference", () => {
    const item = normalizeNavigationItem(
      createTestItem({
        exact: true,
      }),

      createTestOptions(),
    );

    expect(item.exact).toBe(true);
  });

  it("preserves navigation descriptions", () => {
    const item = normalizeNavigationItem(
      createTestItem({
        description: "Application overview",
      }),

      createTestOptions(),
    );

    expect(item.description).toBe("Application overview");
  });

  it("preserves navigation keywords", () => {
    const item = normalizeNavigationItem(
      createTestItem({
        keywords: ["home", "overview"],
      }),

      createTestOptions(),
    );

    expect(item.keywords).toEqual(expect.arrayContaining(["home", "overview"]));
  });

  it("preserves a valid string badge", () => {
    const item = normalizeNavigationItem(
      createTestItem({
        badge: "New",
      }),

      createTestOptions(),
    );

    expect(item.badge).toBe("New");
  });

  it("adds an upcoming badge to unregistered modules", () => {
    const item = normalizeNavigationItem(
      createTestItem({
        id: "future-module",

        path: "/future-module",
      }),

      createTestOptions(),
    );

    expect(item.upcoming).toBe(true);

    expect(item.badge).toBeTruthy();
  });

  it.each([
    null,

    undefined,

    "",

    123,

    [],

    {},

    {
      id: "",

      label: "Dashboard",

      path: "/dashboard",
    },

    {
      id: "dashboard",

      label: "",

      path: "/dashboard",
    },

    {
      id: "dashboard",

      label: "Dashboard",

      path: "//example.com",
    },
  ])("rejects malformed navigation item %j", (item) => {
    expect(
      normalizeNavigationItem(
        item,

        createTestOptions(),
      ),
    ).toBeNull();
  });

  it("does not mutate a raw navigation item", () => {
    const raw = createTestItem();

    const original = cloneFixture(raw);

    normalizeNavigationItem(
      raw,

      createTestOptions(),
    );

    expect(raw).toEqual(original);
  });
});

/* =========================================================
 * 12. Navigation groups
 * ======================================================= */

describe("navigationConfig — navigation groups", () => {
  it("resolves valid navigation groups", () => {
    const groups = resolveTestGroups();

    expect(groups).toBeInstanceOf(Array);

    expect(groups.length).toBe(3);
  });

  it("preserves navigation group identifiers", () => {
    const groups = resolveTestGroups();

    expect(groups.map((group) => group.id)).toEqual([
      "overview",

      "design",

      "administration",
    ]);
  });

  it("flattens navigation groups", () => {
    const items = flattenNavigationGroups(resolveTestGroups());

    expect(items).toHaveLength(7);
  });

  it("removes duplicate navigation item IDs", () => {
    const groups = createTestGroups();

    groups[0].items.push(
      createTestItem({
        id: "dashboard",

        path: "/help",
      }),
    );

    const result = resolveNavigationGroups({
      groups,

      ...createTestOptions(),
    });

    const ids = flattenNavigationGroups(result).map((item) => item.id);

    expect(new Set(ids).size).toBe(ids.length);
  });

  it("removes duplicate navigation paths", () => {
    const groups = createTestGroups();

    groups[1].items.push(
      createTestItem({
        id: "duplicate-dashboard",

        path: "/dashboard/",
      }),
    );

    const result = resolveNavigationGroups({
      groups,

      ...createTestOptions(),
    });

    const paths = getItemPaths(result);

    expect(new Set(paths).size).toBe(paths.length);
  });

  it("removes hidden navigation groups", () => {
    const groups = createTestGroups();

    groups[1].hidden = true;

    const result = resolveNavigationGroups({
      groups,

      ...createTestOptions(),
    });

    expect(result.some((group) => group.id === "design")).toBe(false);
  });

  it("removes hidden navigation items", () => {
    const groups = createTestGroups();

    groups[0].items[0].hidden = true;

    const result = resolveNavigationGroups({
      groups,

      ...createTestOptions(),
    });

    expect(
      findItem(
        result,

        "dashboard",
      ),
    ).toBeUndefined();
  });

  it("filters restricted items when role enforcement is enabled", () => {
    const result = resolveTestGroups({
      enforceRoles: true,

      currentRoles: ["viewer"],

      showRestrictedModules: false,
    });

    expect(
      findItem(
        result,

        "users",
      ),
    ).toBeUndefined();
  });

  it("preserves restricted items when explicitly requested", () => {
    const result = resolveTestGroups({
      enforceRoles: true,

      currentRoles: ["viewer"],

      showRestrictedModules: true,
    });

    expect(
      findItem(
        result,

        "users",
      ),
    ).toMatchObject({
      available: false,

      status: NAVIGATION_STATUS.RESTRICTED,
    });
  });

  it("filters a role-restricted navigation group", () => {
    const groups = createTestGroups();

    groups[2].allowedRoles = ["admin"];

    const result = resolveNavigationGroups({
      groups,

      ...createTestOptions({
        enforceRoles: true,

        currentRoles: ["viewer"],
      }),
    });

    expect(result.some((group) => group.id === "administration")).toBe(false);
  });

  it("filters a feature-disabled navigation group", () => {
    const groups = createTestGroups();

    groups[1].feature = "manufacturingValidation";

    const result = resolveNavigationGroups({
      groups,

      ...createTestOptions(),
    });

    expect(result.some((group) => group.id === "design")).toBe(false);
  });

  it("excludes unavailable modules when requested", () => {
    const result = resolveTestGroups({
      registeredPaths: ["/dashboard"],

      showUnavailableModules: false,
    });

    expect(getItemPaths(result)).toEqual(["/dashboard"]);
  });

  it("preserves unavailable modules when requested", () => {
    const result = resolveTestGroups({
      registeredPaths: ["/dashboard"],

      showUnavailableModules: true,
    });

    expect(
      findItem(
        result,

        "workspace",
      ),
    ).toMatchObject({
      available: false,

      registered: false,
    });
  });

  it("handles an empty group array", () => {
    expect(
      resolveNavigationGroups({
        groups: [],

        ...createTestOptions(),
      }),
    ).toEqual([]);
  });

  it("does not mutate raw navigation groups", () => {
    const groups = createTestGroups();

    const original = cloneFixture(groups);

    resolveNavigationGroups({
      groups,

      ...createTestOptions(),
    });

    expect(groups).toEqual(original);
  });
});

/* =========================================================
 * 13. Navigation item lookup
 * ======================================================= */

describe("navigationConfig — navigation lookup", () => {
  it("finds a navigation item by ID", () => {
    const groups = resolveTestGroups();

    expect(
      findNavigationItemById(
        "dashboard",

        groups,
      ),
    ).toMatchObject({
      id: "dashboard",

      path: "/dashboard",
    });
  });

  it("finds a navigation item by path", () => {
    const groups = resolveTestGroups();

    expect(
      findNavigationItemByPath(
        "/workspace",

        groups,
      ),
    ).toMatchObject({
      id: "workspace",
    });
  });

  it("normalizes paths before lookup", () => {
    const groups = resolveTestGroups();

    expect(
      findNavigationItemByPath(
        "/workspace/",

        groups,
      ),
    ).toMatchObject({
      id: "workspace",
    });
  });

  it("returns null for an unknown navigation ID", () => {
    expect(
      findNavigationItemById(
        "unknown",

        resolveTestGroups(),
      ),
    ).toBeNull();
  });

  it("returns null for an unknown navigation path", () => {
    expect(
      findNavigationItemByPath(
        "/unknown",

        resolveTestGroups(),
      ),
    ).toBeNull();
  });

  it("returns only available navigation items", () => {
    const groups = resolveTestGroups({
      registeredPaths: ["/dashboard", "/projects"],
    });

    const items = getAvailableNavigationItems(groups);

    expect(items.map((item) => item.path)).toEqual(["/dashboard", "/projects"]);

    expect(items.every((item) => item.available)).toBe(true);
  });
});

/* =========================================================
 * 14. Icon registry resolution
 * ======================================================= */

describe("navigationConfig — icon registry", () => {
  it("normalizes a standard icon key", () => {
    expect(normalizeNavigationIconKey("dashboard")).toBe("dashboard");
  });

  it("normalizes icon key casing and surrounding spaces", () => {
    expect(normalizeNavigationIconKey(" Dashboard ")).toBe("dashboard");
  });

  it("resolves a registered React component", () => {
    expect(
      resolveNavigationIcon(
        "dashboard",

        TEST_ICON_REGISTRY,

        DefaultIcon,
      ),
    ).toBe(DashboardIcon);
  });

  it("resolves a memoized React component", () => {
    expect(
      resolveNavigationIcon(
        "memo-icon",

        TEST_ICON_REGISTRY,

        DefaultIcon,
      ),
    ).toBe(MemoIcon);
  });

  it("resolves a forwardRef React component", () => {
    expect(
      resolveNavigationIcon(
        "forward-ref-icon",

        TEST_ICON_REGISTRY,

        DefaultIcon,
      ),
    ).toBe(ForwardRefIcon);
  });

  it("supports a Map-based icon registry", () => {
    expect(
      resolveNavigationIcon(
        "dashboard",

        new Map([["dashboard", DashboardIcon]]),

        DefaultIcon,
      ),
    ).toBe(DashboardIcon);
  });

  it("supports a nested registry namespace", () => {
    expect(
      resolveNavigationIcon(
        "workspace",

        {
          NAVIGATION_ICON_MAP: {
            workspace: WorkspaceIcon,
          },
        },

        DefaultIcon,
      ),
    ).toBe(WorkspaceIcon);
  });

  it("supports wrapped component entries", () => {
    expect(
      resolveNavigationIcon(
        "dashboard",

        {
          dashboard: {
            component: DashboardIcon,
          },
        },

        DefaultIcon,
      ),
    ).toBe(DashboardIcon);
  });

  it("supports PascalCase registry keys", () => {
    expect(
      resolveNavigationIcon(
        "dashboard",

        {
          Dashboard: DashboardIcon,
        },

        DefaultIcon,
      ),
    ).toBe(DashboardIcon);
  });

  it("returns the supplied fallback for an unknown icon", () => {
    expect(
      resolveNavigationIcon(
        "unknown-icon",

        TEST_ICON_REGISTRY,

        DefaultIcon,
      ),
    ).toBe(DefaultIcon);
  });

  it("rejects invalid icon registry entries", () => {
    expect(
      resolveNavigationIcon(
        "dashboard",

        {
          dashboard: "invalid-component",
        },

        DefaultIcon,
      ),
    ).toBe(DefaultIcon);
  });

  it("does not mutate the icon registry", () => {
    const registry = {
      dashboard: DashboardIcon,
    };

    const keys = Object.keys(registry);

    resolveNavigationIcon(
      "unknown-icon",

      registry,

      DefaultIcon,
    );

    expect(Object.keys(registry)).toEqual(keys);
  });
});

/* =========================================================
 * 15. Global search normalization
 * ======================================================= */

describe("navigationConfig — search normalization", () => {
  it.each([
    ["Dashboard", "dashboard"],

    [" CAD Workspace ", "cad workspace"],

    ["CAD---Workspace", "cad workspace"],

    ["Gemstone   Library", "gemstone library"],

    ["CAFÉ", "cafe"],

    ["3D Jewellery", "3d jewellery"],

    ["", ""],
  ])("normalizes search text %j", (input, expected) => {
    expect(normalizeNavigationSearchText(input)).toBe(expected);
  });

  it.each([null, undefined, {}, [], 123])(
    "handles invalid search input %j",
    (input) => {
      expect(normalizeNavigationSearchText(input)).toBe("");
    },
  );
});

/* =========================================================
 * 16. Global search item creation
 * ======================================================= */

describe("navigationConfig — search items", () => {
  it("creates searchable navigation items", () => {
    const items = createTestSearchItems();

    expect(items).toBeInstanceOf(Array);

    expect(items.length).toBeGreaterThan(0);
  });

  it("preserves search item metadata", () => {
    const items = createTestSearchItems();

    const dashboard = items.find((item) => item.path === "/dashboard");

    expect(dashboard).toMatchObject({
      id: "dashboard",

      label: "Dashboard",

      path: "/dashboard",

      available: true,
    });
  });

  it("excludes unavailable navigation by default", () => {
    const items = createTestSearchItems({
      registeredPaths: ["/dashboard"],
    });

    expect(items.map((item) => item.path)).toEqual(["/dashboard"]);
  });

  it("excludes restricted navigation from search", () => {
    const items = createTestSearchItems({
      enforceRoles: true,

      currentRoles: ["viewer"],

      showRestrictedModules: true,
    });

    expect(items.some((item) => item.path === "/users")).toBe(false);
  });

  it("excludes feature-disabled modules from search", () => {
    const items = createTestSearchItems({
      featureFlags: {
        ...TEST_FEATURE_FLAGS,

        cadWorkspace: false,
      },
    });

    expect(items.some((item) => item.path === "/workspace")).toBe(false);
  });

  it("handles empty navigation groups", () => {
    expect(createNavigationSearchItems([])).toEqual([]);
  });
});

/* =========================================================
 * 17. Global search relevance
 * ======================================================= */

describe("navigationConfig — global search", () => {
  it("finds an exact label match", () => {
    const results = searchNavigationItems(
      "Dashboard",

      createTestSearchItems(),
    );

    expect(results[0]).toMatchObject({
      id: "dashboard",
    });
  });

  it("performs case-insensitive search", () => {
    const items = createTestSearchItems();

    expect(
      searchNavigationItems(
        "DASHBOARD",

        items,
      ),
    ).toEqual(
      searchNavigationItems(
        "dashboard",

        items,
      ),
    );
  });

  it("finds a partial label match", () => {
    const results = searchNavigationItems(
      "gemstone",

      createTestSearchItems(),
    );

    expect(results.some((item) => item.id === "gemstones")).toBe(true);
  });

  it("finds a keyword match", () => {
    const results = searchNavigationItems(
      "diamond",

      createTestSearchItems(),
    );

    expect(results.some((item) => item.id === "gemstones")).toBe(true);
  });

  it("finds a description match", () => {
    const results = searchNavigationItems(
      "statistics",

      createTestSearchItems(),
    );

    expect(results.some((item) => item.id === "dashboard")).toBe(true);
  });

  it("supports multiple search keywords", () => {
    const results = searchNavigationItems(
      "cad model",

      createTestSearchItems(),
    );

    expect(results.some((item) => item.id === "workspace")).toBe(true);
  });

  it("requires every search token to match", () => {
    const results = searchNavigationItems(
      "dashboard nonexistenttoken",

      createTestSearchItems(),
    );

    expect(results).toEqual([]);
  });

  it("returns no results for an unknown query", () => {
    expect(
      searchNavigationItems(
        "nonexistentmodule123",

        createTestSearchItems(),
      ),
    ).toEqual([]);
  });

  it("returns no results for an empty query", () => {
    expect(
      searchNavigationItems(
        "",

        createTestSearchItems(),
      ),
    ).toEqual([]);
  });

  it("returns no results for a whitespace-only query", () => {
    expect(
      searchNavigationItems(
        "   ",

        createTestSearchItems(),
      ),
    ).toEqual([]);
  });

  it("handles an empty search catalog", () => {
    expect(
      searchNavigationItems(
        "dashboard",

        [],
      ),
    ).toEqual([]);
  });

  it("does not include unavailable search items", () => {
    const items = [
      {
        id: "dashboard",

        label: "Dashboard",

        path: "/dashboard",

        keywords: [],

        available: true,

        status: "available",
      },

      {
        id: "future-dashboard",

        label: "Future Dashboard",

        path: "/future-dashboard",

        keywords: ["dashboard"],

        available: false,

        disabled: true,

        status: "upcoming",
      },
    ];

    const results = searchNavigationItems(
      "dashboard",

      items,
    );

    expect(results.map((item) => item.id)).toEqual(["dashboard"]);
  });

  it("ranks an exact label match above a keyword-only match", () => {
    const items = [
      {
        id: "keyword-match",

        label: "Application Overview",

        path: "/overview",

        description: "",

        category: "",

        keywords: ["dashboard"],

        available: true,
      },

      {
        id: "exact-match",

        label: "Dashboard",

        path: "/dashboard",

        description: "",

        category: "",

        keywords: [],

        available: true,
      },
    ];

    const results = searchNavigationItems(
      "dashboard",

      items,
    );

    expect(results[0].id).toBe("exact-match");

    expect(results[0].score).toBeGreaterThan(results[1].score);
  });

  it("returns results ordered by descending relevance", () => {
    const results = searchNavigationItems(
      "design",

      createTestSearchItems(),
    );

    expect(results.length).toBeGreaterThan(1);

    const scores = results.map((item) => item.score);

    expect(scores).toEqual([...scores].sort((first, second) => second - first));
  });

  it("returns a positive relevance score for a matching item", () => {
    const item = createTestSearchItems().find(
      (entry) => entry.id === "dashboard",
    );

    expect(
      scoreNavigationSearchItem(
        "dashboard",

        item,
      ),
    ).toBeGreaterThan(0);
  });

  it("returns no positive relevance score for an unrelated item", () => {
    const item = createTestSearchItems().find(
      (entry) => entry.id === "dashboard",
    );

    expect(
      scoreNavigationSearchItem(
        "nonexistenttoken",

        item,
      ),
    ).toBeLessThanOrEqual(0);
  });

  it("enforces the default maximum search result count", () => {
    const items = Array.from(
      {
        length: 30,
      },

      (_, index) => ({
        id: `project-${index}`,

        label: `Project ${index}`,

        path: `/project-${index}`,

        description: "Jewellery project",

        category: "Projects",

        keywords: ["project"],

        available: true,
      }),
    );

    const results = searchNavigationItems(
      "project",

      items,
    );

    expect(results.length).toBeGreaterThan(0);

    expect(results.length).toBeLessThanOrEqual(12);
  });

  it("produces deterministic search results", () => {
    const items = createTestSearchItems();

    const first = searchNavigationItems(
      "design",

      items,
    );

    const second = searchNavigationItems(
      "design",

      items,
    );

    expect(first).toEqual(second);
  });

  it("does not mutate the original search catalog", () => {
    const items = createTestSearchItems();

    const original = items.map((item) => ({
      ...item,
    }));

    searchNavigationItems(
      "dashboard",

      items,
    );

    expect(items).toEqual(original);
  });
});

/* =========================================================
 * 18. Breadcrumb generation
 * ======================================================= */

describe("navigationConfig — breadcrumbs", () => {
  it("creates Dashboard breadcrumbs", () => {
    const breadcrumbs = createNavigationBreadcrumbs(
      "/dashboard",

      resolveTestGroups(),
    );

    expect(breadcrumbs).toBeInstanceOf(Array);

    expect(breadcrumbs.some((item) => item.label === "Dashboard")).toBe(true);
  });

  it("includes the current navigation item", () => {
    const breadcrumbs = createNavigationBreadcrumbs(
      "/workspace",

      resolveTestGroups(),
    );

    expect(breadcrumbs.at(-1)).toMatchObject({
      label: "CAD Workspace",
    });
  });

  it("includes the Dashboard ancestor for a nested module", () => {
    const breadcrumbs = createNavigationBreadcrumbs(
      "/workspace/rings",

      resolveTestGroups(),
    );

    expect(breadcrumbs[0]).toMatchObject({
      label: "Dashboard",
    });
  });

  it("includes the active navigation group", () => {
    const breadcrumbs = createNavigationBreadcrumbs(
      "/workspace/rings",

      resolveTestGroups(),
    );

    expect(breadcrumbs.some((item) => item.label === "Design Studio")).toBe(
      true,
    );
  });

  it("uses the most specific active item", () => {
    const breadcrumbs = createNavigationBreadcrumbs(
      "/workspace/rings",

      resolveTestGroups(),
    );

    expect(breadcrumbs.at(-1)).toMatchObject({
      label: "Ring Designer",
    });
  });

  it("does not duplicate the Dashboard breadcrumb", () => {
    const breadcrumbs = createNavigationBreadcrumbs(
      "/dashboard",

      resolveTestGroups(),
    );

    expect(
      breadcrumbs.filter((item) => item.label === "Dashboard"),
    ).toHaveLength(1);
  });

  it("does not invent a registered route for an unknown page", () => {
    const breadcrumbs = createNavigationBreadcrumbs(
      "/unknown-page",

      resolveTestGroups(),
    );

    expect(breadcrumbs.some((item) => item.path === "/unknown-page")).toBe(
      false,
    );
  });

  it("does not expose a restricted navigation destination", () => {
    const groups = resolveTestGroups({
      enforceRoles: true,

      currentRoles: ["viewer"],
    });

    const breadcrumbs = createNavigationBreadcrumbs(
      "/users",

      groups,
    );

    expect(breadcrumbs.some((item) => item.path === "/users")).toBe(false);
  });
});

/* =========================================================
 * 19. Navigation target resolution
 * ======================================================= */

describe("navigationConfig — navigation targets", () => {
  it("resolves a registered and available target", () => {
    const target = resolveNavigationTarget(
      "/dashboard",

      resolveTestGroups(),

      TEST_REGISTERED_PATHS,
    );

    expect(target).toBeDefined();

    expect(target.path).toBe("/dashboard");

    expect(target.allowed).toBe(true);
  });

  it("rejects an unregistered target", () => {
    const target = resolveNavigationTarget(
      "/future-module",

      resolveTestGroups(),

      TEST_REGISTERED_PATHS,
    );

    expect(target?.allowed).not.toBe(true);
  });

  it("rejects a registered but feature-disabled target", () => {
    const groups = resolveTestGroups({
      featureFlags: {
        ...TEST_FEATURE_FLAGS,

        cadWorkspace: false,
      },
    });

    const target = resolveNavigationTarget(
      "/workspace",

      groups,

      TEST_REGISTERED_PATHS,
    );

    expect(target?.allowed).not.toBe(true);
  });

  it("rejects a restricted navigation target", () => {
    const groups = resolveTestGroups({
      enforceRoles: true,

      currentRoles: ["viewer"],

      showRestrictedModules: true,
    });

    const target = resolveNavigationTarget(
      "/users",

      groups,

      TEST_REGISTERED_PATHS,
    );

    expect(target?.allowed).not.toBe(true);
  });

  it.each([
    "https://example.com",

    "//example.com",

    SCRIPT_URL,

    "/workspace/../settings",

    "/dashboard?redirect=external",

    "/%2f%2fexample.com",
  ])("rejects unsafe navigation target %s", (path) => {
    const target = resolveNavigationTarget(
      path,

      resolveTestGroups(),

      TEST_REGISTERED_PATHS,
    );

    expect(target?.allowed).not.toBe(true);
  });
});

/* =========================================================
 * 20. Footer link validation
 * ======================================================= */

describe("navigationConfig — footer links", () => {
  function createFooterLink(overrides = {}) {
    return {
      id: "dashboard",

      label: "Dashboard",

      path: "/dashboard",

      ...overrides,
    };
  }

  it("preserves a valid registered footer link", () => {
    const links = resolveFooterLinks(
      [createFooterLink()],

      TEST_REGISTERED_PATHS,
    );

    expect(links).toHaveLength(1);

    expect(links[0]).toMatchObject({
      id: "dashboard",

      label: "Dashboard",

      path: "/dashboard",
    });
  });

  it("normalizes footer link paths", () => {
    const links = resolveFooterLinks(
      [
        createFooterLink({
          path: "/dashboard/",
        }),
      ],

      TEST_REGISTERED_PATHS,
    );

    expect(links[0].path).toBe("/dashboard");
  });

  it("excludes unregistered footer links", () => {
    expect(
      resolveFooterLinks(
        [
          createFooterLink({
            path: "/unknown",
          }),
        ],

        TEST_REGISTERED_PATHS,
      ),
    ).toEqual([]);
  });

  it("excludes disabled footer links", () => {
    expect(
      resolveFooterLinks(
        [
          createFooterLink({
            disabled: true,
          }),
        ],

        TEST_REGISTERED_PATHS,
      ),
    ).toEqual([]);
  });

  it("excludes hidden footer links", () => {
    expect(
      resolveFooterLinks(
        [
          createFooterLink({
            hidden: true,
          }),
        ],

        TEST_REGISTERED_PATHS,
      ),
    ).toEqual([]);
  });

  it("removes duplicate footer paths", () => {
    const links = resolveFooterLinks(
      [
        createFooterLink(),

        createFooterLink({
          id: "duplicate",

          path: "/dashboard/",
        }),
      ],

      TEST_REGISTERED_PATHS,
    );

    expect(links).toHaveLength(1);
  });

  it("preserves multiple valid footer links", () => {
    const links = resolveFooterLinks(
      [
        createFooterLink(),

        createFooterLink({
          id: "settings",

          label: "Settings",

          path: "/settings",
        }),

        createFooterLink({
          id: "help",

          label: "Help",

          path: "/help",
        }),
      ],

      TEST_REGISTERED_PATHS,
    );

    expect(links.map((link) => link.path)).toEqual([
      "/dashboard",

      "/settings",

      "/help",
    ]);
  });

  it.each([
    "https://example.com",

    "//example.com",

    SCRIPT_URL,

    "mailto:test@example.com",

    "/dashboard/../settings",

    "/dashboard?tab=1",
  ])("rejects unsafe footer link %s", (path) => {
    expect(
      resolveFooterLinks(
        [
          createFooterLink({
            path,
          }),
        ],

        TEST_REGISTERED_PATHS,
      ),
    ).toEqual([]);
  });

  it("handles empty footer links", () => {
    expect(
      resolveFooterLinks(
        [],

        TEST_REGISTERED_PATHS,
      ),
    ).toEqual([]);
  });

  it("does not mutate footer link definitions", () => {
    const links = [createFooterLink()];

    const original = cloneFixture(links);

    resolveFooterLinks(
      links,

      TEST_REGISTERED_PATHS,
    );

    expect(links).toEqual(original);
  });
});

/* =========================================================
 * 21. Configuration factory
 * ======================================================= */

describe("navigationConfig — configuration factory", () => {
  it("creates the default application navigation configuration", () => {
    const configuration = createNavigationConfig();

    expect(configuration).toBeDefined();

    expect(configuration.groups).toBeInstanceOf(Array);

    expect(configuration.items).toBeInstanceOf(Array);

    expect(configuration.availableItems).toBeInstanceOf(Array);

    expect(configuration.searchItems).toBeInstanceOf(Array);
  });

  it("uses Dashboard as the default available route", () => {
    const configuration = createNavigationConfig();
    const availablePaths = configuration.availableItems.map((item) => item.path);

    expect(availablePaths).toContain("/dashboard");

    for (const path of UNLOCKED_MODULE_PATHS) {
      expect(availablePaths).toContain(path);
    }
  });

  it("supports custom navigation fixtures", () => {
    const configuration = createNavigationConfig({
      groups: createTestGroups(),

      ...createTestOptions(),
    });

    expect(configuration.availableItems).toHaveLength(7);
  });

  it("keeps available navigation and search destinations consistent", () => {
    const configuration = createNavigationConfig({
      groups: createTestGroups(),

      ...createTestOptions(),
    });

    const availablePaths = new Set(
      configuration.availableItems.map((item) => item.path),
    );

    for (const item of configuration.searchItems) {
      expect(availablePaths.has(item.path)).toBe(true);
    }
  });

  it("keeps every available navigation path registered", () => {
    const configuration = createNavigationConfig({
      groups: createTestGroups(),

      ...createTestOptions(),
    });

    for (const item of configuration.availableItems) {
      expect(
        isRegisteredNavigationPath(
          item.path,

          TEST_REGISTERED_PATHS,
        ),
      ).toBe(true);
    }
  });

  it("does not register a route merely because its feature is enabled", () => {
    const configuration = createNavigationConfig({
      registeredPaths: ["/dashboard"],

      featureFlags: {
        cadWorkspace: true,

        projectManagement: true,

        gemstoneLibrary: true,
      },
    });

    expect(configuration.availableItems.map((item) => item.path)).toEqual([
      "/dashboard",
    ]);
  });

  it("does not leak configuration changes between factory calls", () => {
    const original = createNavigationConfig();

    createNavigationConfig({
      groups: createTestGroups(),

      ...createTestOptions(),
    });

    const current = createNavigationConfig();

    expect(current.availableItems.map((item) => item.path)).toEqual(
      original.availableItems.map((item) => item.path),
    );
  });
});

/* =========================================================
 * 22. Configuration validation
 * ======================================================= */

describe("navigationConfig — configuration validation", () => {
  it("validates the default configuration", () => {
    const result = validateNavigationConfiguration();

    expect(result.valid).toBe(true);

    expect(result.errors).toEqual([]);
  });

  it("validates a well-formed custom configuration", () => {
    const result = validateNavigationConfiguration({
      groups: createTestGroups(),

      ...createTestOptions(),
    });

    expect(result.valid).toBe(true);
  });

  it("reports duplicate navigation IDs", () => {
    const groups = createTestGroups();

    groups[0].items.push(
      createTestItem({
        id: "dashboard",

        path: "/help",
      }),
    );

    const result = validateNavigationConfiguration({
      groups,

      ...createTestOptions(),
    });

    expect(result.valid).toBe(false);

    expect(result.errors.length).toBeGreaterThan(0);
  });

  it("reports duplicate navigation paths", () => {
    const groups = createTestGroups();

    groups[0].items.push(
      createTestItem({
        id: "duplicate",

        path: "/dashboard",
      }),
    );

    const result = validateNavigationConfiguration({
      groups,

      ...createTestOptions(),
    });

    expect(result.valid).toBe(false);
  });

  it("reports malformed navigation paths", () => {
    const groups = createTestGroups();

    groups[0].items.push(
      createTestItem({
        id: "unsafe",

        path: "//example.com",
      }),
    );

    const result = validateNavigationConfiguration({
      groups,

      ...createTestOptions(),
    });

    expect(result.valid).toBe(false);
  });
});

/* =========================================================
 * 23. Configuration immutability
 * ======================================================= */

describe("navigationConfig — immutability", () => {
  it.each([
    ["navigation statuses", NAVIGATION_STATUS],

    ["navigation defaults", NAVIGATION_DEFAULTS],

    ["registered route defaults", DEFAULT_REGISTERED_PATHS],

    ["application navigation groups", APP_NAVIGATION_GROUPS],

    ["sidebar navigation groups", SIDEBAR_NAVIGATION_GROUPS],

    ["navigation service", navigationService],
  ])("freezes %s", (_, value) => {
    expect(Object.isFrozen(value)).toBe(true);
  });

  it("freezes resolved navigation groups", () => {
    const groups = resolveTestGroups();

    expect(Object.isFrozen(groups)).toBe(true);
  });

  it("freezes normalized navigation items", () => {
    const item = normalizeNavigationItem(
      createTestItem(),

      createTestOptions(),
    );

    expect(Object.isFrozen(item)).toBe(true);
  });

  it("freezes the generated navigation configuration", () => {
    const configuration = createNavigationConfig();

    expect(Object.isFrozen(configuration)).toBe(true);
  });

  it("prevents modification of a normalized navigation path", () => {
    const item = normalizeNavigationItem(
      createTestItem(),

      createTestOptions(),
    );

    expect(() => {
      item.path = "/unsafe";
    }).toThrow(TypeError);

    expect(item.path).toBe("/dashboard");
  });

  it("prevents modification of the default registered routes", () => {
    const registeredPaths = [...DEFAULT_REGISTERED_PATHS];

    expect(() => {
      DEFAULT_REGISTERED_PATHS.push("/unsafe");
    }).toThrow(TypeError);

    expect(DEFAULT_REGISTERED_PATHS).toEqual(registeredPaths);
  });
});

/* =========================================================
 * 24. Compatibility exports
 * ======================================================= */

describe("navigationConfig — backward compatibility", () => {
  it.each([
    ["normalizeHeaderPath", "normalizeNavigationPath"],

    ["normalizeFooterPath", "normalizeNavigationPath"],

    ["normalizeSidebarPath", "normalizeNavigationPath"],

    ["isRegisteredHeaderPath", "isRegisteredNavigationPath"],

    ["isRegisteredSidebarPath", "isRegisteredNavigationPath"],

    ["isSidebarRouteActive", "isNavigationPathActive"],

    ["isHeaderRouteActive", "isNavigationPathActive"],

    ["normalizeSidebarIconKey", "normalizeNavigationIconKey"],
  ])("preserves %s as an alias of %s", (alias, canonical) => {
    expect(navigation[alias]).toBeTypeOf("function");

    expect(navigation[alias]).toBe(navigation[canonical]);
  });

  it.each([
    "normalizeSidebarNavigation",

    "flattenSidebarNavigation",

    "getAvailableSidebarItems",

    "getActiveSidebarItem",

    "createSidebarSearchItems",

    "resolvePageTitle",

    "validateNavigation",

    "createMobileDrawerRegisteredPaths",

    "validateMobileDrawerNavigation",
  ])("preserves the compatibility function %s", (name) => {
    expect(navigation[name]).toBeTypeOf("function");
  });

  it("preserves Header registered route defaults", () => {
    expect(navigation.HEADER_DEFAULT_REGISTERED_PATHS).toEqual(
      DEFAULT_REGISTERED_PATHS,
    );
  });

  it("preserves Sidebar registered route defaults", () => {
    expect(navigation.SIDEBAR_DEFAULT_REGISTERED_PATHS).toEqual(
      DEFAULT_REGISTERED_PATHS,
    );
  });

  it("preserves the default navigation configuration export", () => {
    expect(navigation.default).toBeDefined();
  });

  it("preserves legacy path normalization behavior", () => {
    expect(navigation.normalizeHeaderPath("/dashboard/")).toBe("/dashboard");

    expect(navigation.normalizeFooterPath("/dashboard/")).toBe("/dashboard");

    expect(navigation.normalizeSidebarPath("/dashboard/")).toBe("/dashboard");
  });

  it("preserves legacy registered route validation", () => {
    expect(
      navigation.isRegisteredHeaderPath(
        "/dashboard",

        DEFAULT_REGISTERED_PATHS,
      ),
    ).toBe(true);

    expect(
      navigation.isRegisteredSidebarPath(
        "/workspace",

        DEFAULT_REGISTERED_PATHS,
      ),
    ).toBe(true);
  });
});

/* =========================================================
 * 25. Security and invalid input regression tests
 * ======================================================= */

describe("navigationConfig — security regression tests", () => {
  const unsafePaths = [
    "//malicious.example",

    "https://malicious.example",

    "http://malicious.example",

    SCRIPT_URL,

    "data:text/html,example",

    "/\\malicious.example",

    "/dashboard/../../settings",

    "/dashboard/./settings",

    "/%2e%2e/settings",

    "/%252e%252e/settings",

    "/%2f%2fmalicious.example",

    "/dashboard%00",

    "/dashboard\u0000",

    "/dashboard\n/settings",

    "/dashboard\r/settings",

    "/dashboard\t/settings",

    "/dashboard//settings",
  ];

  it.each(unsafePaths)("rejects unsafe route input %j", (path) => {
    expect(normalizeNavigationPath(path)).toBeNull();

    expect(
      isRegisteredNavigationPath(
        path,

        TEST_REGISTERED_PATHS,
      ),
    ).toBe(false);
  });

  it("does not register an unsafe path supplied by a caller", () => {
    const paths = createRegisteredPathSet(["/dashboard", ...unsafePaths]);

    expect([...paths]).toEqual(["/dashboard"]);
  });

  it("does not treat a matching prefix as a registered route", () => {
    expect(
      isRegisteredNavigationPath(
        "/dashboard-admin",

        ["/dashboard"],
      ),
    ).toBe(false);
  });

  it("does not treat a nested route as registered automatically", () => {
    expect(
      isRegisteredNavigationPath(
        "/dashboard/private",

        ["/dashboard"],
      ),
    ).toBe(false);
  });

  it("does not allow role restrictions to be bypassed by feature flags", () => {
    const item = createTestItem({
      allowedRoles: ["admin"],

      feature: "authentication",
    });

    const result = resolveNavigationAvailability(
      item,

      createTestOptions({
        enforceRoles: true,

        currentRoles: ["viewer"],

        featureFlags: {
          authentication: true,
        },
      }),
    );

    expect(result.available).toBe(false);
  });

  it("does not allow a matching role to bypass route registration", () => {
    const item = createTestItem({
      path: "/unregistered-admin",

      allowedRoles: ["admin"],
    });

    const result = resolveNavigationAvailability(
      item,

      createTestOptions({
        enforceRoles: true,

        currentRoles: ["admin"],
      }),
    );

    expect(result.available).toBe(false);
  });

  it("does not allow search to expose a restricted module", () => {
    const groups = resolveTestGroups({
      enforceRoles: true,

      currentRoles: ["viewer"],

      showRestrictedModules: true,
    });

    const items = createNavigationSearchItems(groups);

    const results = searchNavigationItems(
      "users",

      items,
    );

    expect(results.some((item) => item.path === "/users")).toBe(false);
  });

  it("treats HTML-like search text as plain search input", () => {
    const results = searchNavigationItems(
      "<script>alert(1)</script>",

      createTestSearchItems(),
    );

    expect(results).toEqual([]);
  });

  it("does not modify Object.prototype through feature overrides", () => {
    const original = Object.getOwnPropertyDescriptor(
      Object.prototype,

      "jewelcadPolluted",
    );

    const overrides = JSON.parse('{"__proto__":{"jewelcadPolluted":true}}');

    getNavigationFeatureFlags(overrides);

    expect(
      Object.getOwnPropertyDescriptor(
        Object.prototype,

        "jewelcadPolluted",
      ),
    ).toEqual(original);
  });

  it("does not interpret inherited registry properties as valid icons", () => {
    const registry = Object.create(null);

    registry.dashboard = DashboardIcon;

    expect(
      resolveNavigationIcon(
        "__proto__",

        registry,

        DefaultIcon,
      ),
    ).toBe(DefaultIcon);
  });
});

/* =========================================================
 * 26. Diagnostics and existing self-checks
 * ======================================================= */

describe("navigationConfig — diagnostics", () => {
  it("returns navigation diagnostics", () => {
    const diagnostics = getNavigationDiagnostics();

    expect(diagnostics).toBeDefined();

    expect(typeof diagnostics).toBe("object");
  });

  it("reports the centralized navigation version", () => {
    const diagnostics = getNavigationDiagnostics();

    expect(diagnostics.version).toBe(NAVIGATION_VERSION);
  });

  it("passes existing deterministic navigation self-checks", () => {
    const result = runNavigationSelfChecks();

    expect(result).toBeDefined();

    expect(result.passed).toBe(true);
  });
});

/* =========================================================
 * 27. AppRoutes integration consistency
 *
 * These tests import the real AppRoutes module.
 *
 * They verify configuration consistency only.
 * Browser rendering, navigation events, layout mounting
 * and router context behavior belong in AppRoutes.test.jsx.
 * ======================================================= */

describe("navigationConfig — AppRoutes integration", () => {
  async function loadAppRoutes() {
    return import("../routes/AppRoutes.jsx");
  }

  it("loads the actual AppRoutes module", async () => {
    const routes = await loadAppRoutes();

    expect(routes.default).toBeDefined();

    expect(routes.AppRoutes).toBeDefined();
  });

  it("preserves existing registered application routes", async () => {
    const routes = await loadAppRoutes();

    expect(routes.APP_REGISTERED_ROUTE_PATHS).toEqual(
      expect.arrayContaining([
        "/dashboard",
        "/projects",
        "/workspace",
        "/projects/new",
        ...UNLOCKED_MODULE_PATHS,
        "/404",
      ]),
    );
  });

  it("matches centralized registered navigation defaults", async () => {
    const routes = await loadAppRoutes();

    expect(routes.APP_REGISTERED_NAVIGATION_PATHS).toEqual(
      DEFAULT_REGISTERED_PATHS,
    );
  });

  it("uses the same centralized path normalization function", async () => {
    const routes = await loadAppRoutes();

    expect(routes.normalizeRoutePath).toBe(normalizeNavigationPath);
  });

  it("creates a consistent route and navigation configuration", async () => {
    const routes = await loadAppRoutes();

    const routeConfiguration = routes.createAppRoutesConfiguration();

    const navigationConfiguration = createNavigationConfig({
      groups: routeConfiguration.navigationGroups,

      registeredPaths: routeConfiguration.availableNavigationPaths,

      featureFlags: routeConfiguration.featureFlags,
    });

    expect(
      navigationConfiguration.availableItems.map((item) => item.path),
    ).toEqual(routeConfiguration.availableNavigationPaths);
  });

  it("keeps NotFound outside application navigation", async () => {
    const routes = await loadAppRoutes();

    expect(routes.isRegisteredAppRoute("/404")).toBe(true);

    expect(routes.isRegisteredAppNavigationRoute("/404")).toBe(false);

    expect(
      isRegisteredNavigationPath(
        "/404",

        DEFAULT_REGISTERED_PATHS,
      ),
    ).toBe(false);
  });

  it("preserves Dashboard as the default route", async () => {
    const routes = await loadAppRoutes();

    expect(routes.resolveAppDefaultRoute()).toBe("/dashboard");

    expect(NAVIGATION_DEFAULTS.defaultPath).toBe("/dashboard");
  });

  it.each([
    "/ring-designer",
    "/stone-settings",
    "/jewellery-library",
    "/measurements",
    "/import-export",

    "/users",

    "/login",
  ])("does not register unfinished module %s", async (path) => {
    const routes = await loadAppRoutes();

    expect(routes.isRegisteredAppRoute(path)).toBe(false);

    expect(
      isRegisteredNavigationPath(
        path,

        DEFAULT_REGISTERED_PATHS,
      ),
    ).toBe(false);
  });

  it("does not register genuinely unavailable modules when feature flags are enabled", async () => {
    const routes = await loadAppRoutes();

    const configuration = routes.createAppRoutesConfiguration({
      featureFlags: {
        cadWorkspace: true,

        projectManagement: true,

        gemstoneLibrary: true,

        authentication: true,
      },
    });

    expect(configuration.availableNavigationPaths).toEqual(
      DEFAULT_REGISTERED_PATHS,
    );
  });

  it("does not simulate authentication in the default route configuration", async () => {
    const routes = await loadAppRoutes();

    const configuration = routes.createAppRoutesConfiguration();

    expect(configuration.authentication.authenticated).toBe(false);

    expect(configuration.authentication.verified).toBe(false);

    expect(configuration.authentication.user).toBeNull();
  });

  it("keeps future protected routes unavailable without authentication", async () => {
    const routes = await loadAppRoutes();

    const fixture = {
      id: "protected-test-fixture",

      path: "/protected-test-fixture",

      title: "Protected Test Fixture",

      component: () => null,

      access: routes.APP_ROUTE_ACCESS.AUTHENTICATED,
    };

    const result = routes.resolveAppRouteAccess(
      fixture,

      {
        authenticationEnabled: true,

        authentication: undefined,
      },
    );

    expect(result.allowed).toBe(false);

    expect(result.status).toBe(
      routes.APP_ROUTE_STATUS.AUTHENTICATION_UNAVAILABLE,
    );

    expect(routes.isRegisteredAppRoute(fixture.path)).toBe(false);
  });

  it("rejects an unverified authentication fixture", async () => {
    const routes = await loadAppRoutes();

    const fixture = {
      id: "protected-test-fixture",

      path: "/protected-test-fixture",

      title: "Protected Test Fixture",

      component: () => null,

      access: routes.APP_ROUTE_ACCESS.AUTHENTICATED,
    };

    const result = routes.resolveAppRouteAccess(
      fixture,

      {
        authenticationEnabled: true,

        authentication: {
          available: true,

          verified: false,

          status: "authenticated",

          roles: ["admin"],
        },
      },
    );

    expect(result.allowed).toBe(false);
  });

  it("rejects an unauthorized role even when the feature is enabled", async () => {
    const routes = await loadAppRoutes();

    const fixture = {
      id: "admin-test-fixture",

      path: "/admin-test-fixture",

      title: "Admin Test Fixture",

      component: () => null,

      access: routes.APP_ROUTE_ACCESS.ROLE_BASED,

      allowedRoles: ["admin"],

      feature: "authentication",
    };

    const result = routes.resolveAppRouteAccess(
      fixture,

      {
        authenticationEnabled: true,

        featureFlags: {
          authentication: true,
        },

        authentication: {
          available: true,

          verified: true,

          status: "authenticated",

          roles: ["viewer"],
        },
      },
    );

    expect(result.allowed).toBe(false);

    expect(result.status).toBe(routes.APP_ROUTE_STATUS.ACCESS_DENIED);
  });

  it("keeps route configuration validation successful", async () => {
    const routes = await loadAppRoutes();

    expect(routes.validateAppRoutesConfiguration().valid).toBe(true);
  });
});

/* =========================================================
 * 28. Final navigation consistency regression
 * ======================================================= */

describe("navigationConfig — final consistency", () => {
  it("keeps every default searchable route registered and available", () => {
    const configuration = createNavigationConfig();

    const availablePaths = new Set(
      configuration.availableItems.map((item) => item.path),
    );

    for (const item of configuration.searchItems) {
      expect(availablePaths.has(item.path)).toBe(true);

      expect(
        isRegisteredNavigationPath(
          item.path,

          DEFAULT_REGISTERED_PATHS,
        ),
      ).toBe(true);
    }
  });

  it("keeps navigation destinations unique", () => {
    const configuration = createNavigationConfig();

    const paths = configuration.items.map((item) => item.path);

    expect(new Set(paths).size).toBe(paths.length);
  });

  it("keeps navigation item IDs unique", () => {
    const configuration = createNavigationConfig();

    const ids = configuration.items.map((item) => item.id);

    expect(new Set(ids).size).toBe(ids.length);
  });

  it("keeps unavailable navigation disabled", () => {
    const configuration = createNavigationConfig();

    const unavailable = configuration.items.filter((item) => !item.available);

    for (const item of unavailable) {
      expect(item.disabled).toBe(true);
    }
  });

  it("keeps Dashboard accessible without future feature activation", () => {
    const configuration = createNavigationConfig({
      featureFlags: {
        authentication: false,

        cadWorkspace: false,

        projectManagement: false,

        gemstoneLibrary: false,
      },
    });

    expect(configuration.availableItems.map((item) => item.path)).toEqual([
      "/dashboard",
      ...UNLOCKED_MODULE_PATHS,
    ]);
  });
});

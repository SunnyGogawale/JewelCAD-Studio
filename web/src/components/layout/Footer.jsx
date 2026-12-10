/**
 * JewelCAD Studio
 * File: web/src/components/layout/Footer.jsx
 *
 * Phase 2 — Centralized Footer Integration
 *
 * Dependencies:
 * - Centralized application configuration.
 * - Centralized navigation configuration.
 * - Centralized Material UI theme.
 *
 * Service status policy:
 * - Browser connectivity does not prove backend availability.
 * - Backend and CAD engine health require verified observations.
 * - Expired observations automatically become unknown.
 * - No simulated operational status is displayed.
 *
 * Compatibility:
 * - Known previous public exports are preserved.
 * - Exact previous source compatibility requires local verification.
 */

import {
  memo,
  useCallback,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";

import {
  Box,
  Chip,
  Divider,
  Link,
  Stack,
  Tooltip,
  Typography,
  useMediaQuery,
} from "@mui/material";

import { useTheme } from "@mui/material/styles";

import { Link as RouterLink, useInRouterContext } from "react-router-dom";

import WifiRoundedIcon from "@mui/icons-material/WifiRounded";
import WifiOffRoundedIcon from "@mui/icons-material/WifiOffRounded";
import DnsRoundedIcon from "@mui/icons-material/DnsRounded";
import ArchitectureRoundedIcon from "@mui/icons-material/ArchitectureRounded";
import MonitorHeartRoundedIcon from "@mui/icons-material/MonitorHeartRounded";
import CheckCircleOutlineRoundedIcon from "@mui/icons-material/CheckCircleOutlineRounded";
import ErrorOutlineRoundedIcon from "@mui/icons-material/ErrorOutlineRounded";
import HelpOutlineRoundedIcon from "@mui/icons-material/HelpOutlineRounded";
import WarningAmberRoundedIcon from "@mui/icons-material/WarningAmberRounded";
import HourglassEmptyRoundedIcon from "@mui/icons-material/HourglassEmptyRounded";
import RemoveCircleOutlineRoundedIcon from "@mui/icons-material/RemoveCircleOutlineRounded";
import DiamondOutlinedIcon from "@mui/icons-material/DiamondOutlined";

import { appConfig } from "../../config/appConfig.js";

import {
  DEFAULT_REGISTERED_PATHS,
  normalizeNavigationPath,
  createRegisteredPathSet,
  isRegisteredNavigationPath,
  resolveFooterLinks as resolveCentralizedFooterLinks,
} from "../../config/navigationConfig.js";

/* =========================================================
 * 1. Public constants
 * ======================================================= */

export const FOOTER_VERSION = "2.0.0";

export const FOOTER_VARIANTS = Object.freeze({
  STANDARD: "standard",
  COMPACT: "compact",
  WORKSPACE: "workspace",
});

export const FOOTER_STATUS = Object.freeze({
  ONLINE: "online",
  OFFLINE: "offline",
  OPERATIONAL: "operational",
  DEGRADED: "degraded",
  ERROR: "error",
  CHECKING: "checking",
  UNKNOWN: "unknown",
  DISABLED: "disabled",
});

export const FOOTER_SERVICE_TYPES = Object.freeze({
  CONNECTIVITY: "connectivity",
  BACKEND: "backend",
  CAD_ENGINE: "cad-engine",
  SYSTEM: "system",
});

export const FOOTER_IDS = Object.freeze({
  root: "jewelcad-layout-footer",
  brand: "jewelcad-footer-brand",
  statuses: "jewelcad-footer-statuses",
  links: "jewelcad-footer-links",
});

export const FOOTER_TEST_IDS = Object.freeze({
  root: "app-layout-footer",
  brand: "footer-brand",
  version: "footer-version",
  build: "footer-build",
  environment: "footer-environment",
  copyright: "footer-copyright",
  statuses: "footer-statuses",
  status: "footer-status",
  connectivity: "footer-connectivity-status",
  backend: "footer-backend-status",
  cadEngine: "footer-cad-engine-status",
  system: "footer-system-status",
  links: "footer-links",
  link: "footer-link",
});

export const FOOTER_DEFAULTS = Object.freeze({
  variant: FOOTER_VARIANTS.STANDARD,

  standardHeight: 48,

  compactHeight: 36,

  workspaceHeight: 32,

  minimumTouchTarget: 44,

  maximumStatusAgeMs: 60000,

  copyrightOwner: "JewelCAD Studio",

  showBrand: true,

  showVersion: true,

  showBuild: true,

  showCopyright: true,

  showConnectivity: true,

  showBackendStatus: true,

  showCadStatus: true,

  showSystemStatus: false,

  showStatusLabels: true,

  showLinks: true,

  showDivider: true,

  showEnvironment: false,

  sticky: false,
});

export const FOOTER_DEFAULT_REGISTERED_PATHS = DEFAULT_REGISTERED_PATHS;

export const FOOTER_DEFAULT_LINKS = Object.freeze([]);

export const FOOTER_STATUS_LABELS = Object.freeze({
  online: "Online",
  offline: "Offline",
  operational: "Operational",
  degraded: "Degraded",
  error: "Error",
  checking: "Checking",
  unknown: "Unknown",
  disabled: "Disabled",
});

export const FOOTER_STATUS_COLORS = Object.freeze({
  online: "success.main",
  offline: "error.main",
  operational: "success.main",
  degraded: "warning.main",
  error: "error.main",
  checking: "info.main",
  unknown: "text.secondary",
  disabled: "text.disabled",
});

export const FOOTER_STATUS_ICONS = Object.freeze({
  online: CheckCircleOutlineRoundedIcon,
  offline: ErrorOutlineRoundedIcon,
  operational: CheckCircleOutlineRoundedIcon,
  degraded: WarningAmberRoundedIcon,
  error: ErrorOutlineRoundedIcon,
  checking: HourglassEmptyRoundedIcon,
  unknown: HelpOutlineRoundedIcon,
  disabled: RemoveCircleOutlineRoundedIcon,
});

const EMPTY_OBJECT = Object.freeze({});

const EMPTY_ARRAY = Object.freeze([]);

const MAX_TIMER_DELAY = 2147483647;

const VERIFIED_STATUS_VALUES = new Set([
  FOOTER_STATUS.ONLINE,
  FOOTER_STATUS.OFFLINE,
  FOOTER_STATUS.OPERATIONAL,
  FOOTER_STATUS.DEGRADED,
  FOOTER_STATUS.ERROR,
]);

/* =========================================================
 * 2. General utilities
 * ======================================================= */

function isObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function normalizeText(value, fallback = "") {
  return typeof value === "string" && value.trim().length > 0
    ? value.trim()
    : fallback;
}

function positiveNumber(value, fallback) {
  return typeof value === "number" && Number.isFinite(value) && value > 0
    ? value
    : fallback;
}

function mergeSx(...values) {
  return values
    .flat(Infinity)
    .filter(
      (value) => value !== null && value !== undefined && value !== false,
    );
}

function normalizeTimestamp(value) {
  if (value instanceof Date) {
    const timestamp = value.getTime();

    return Number.isFinite(timestamp) ? timestamp : null;
  }

  if (typeof value === "number" && Number.isFinite(value) && value >= 0) {
    return value;
  }

  if (typeof value === "string" && value.trim()) {
    const timestamp = Date.parse(value);

    return Number.isFinite(timestamp) ? timestamp : null;
  }

  return null;
}

export function normalizeFooterVariant(value) {
  return Object.values(FOOTER_VARIANTS).includes(value)
    ? value
    : FOOTER_DEFAULTS.variant;
}

export function normalizeFooterStatus(value) {
  const status = normalizeText(value).toLowerCase();

  return Object.values(FOOTER_STATUS).includes(status)
    ? status
    : FOOTER_STATUS.UNKNOWN;
}

/* =========================================================
 * 3. Centralized navigation compatibility
 * ======================================================= */

export const normalizeFooterPath = normalizeNavigationPath;

export const isRegisteredFooterPath = isRegisteredNavigationPath;

export { createRegisteredPathSet };

export function resolveFooterLinks(
  links = FOOTER_DEFAULT_LINKS,

  registeredPaths = FOOTER_DEFAULT_REGISTERED_PATHS,
) {
  return resolveCentralizedFooterLinks(links, registeredPaths);
}

/* =========================================================
 * 4. Application information
 * ======================================================= */

export function resolveFooterApplicationInfo(overrides = EMPTY_OBJECT) {
  const configuration = appConfig.app ?? appConfig.application ?? EMPTY_OBJECT;

  const injectedVersion =
    typeof __APP_VERSION__ !== "undefined" ? __APP_VERSION__ : "";

  const injectedEnvironment =
    typeof __APP_BUILD_MODE__ !== "undefined" ? __APP_BUILD_MODE__ : "";

  const environment = normalizeText(
    overrides.environment,

    normalizeText(
      injectedEnvironment,

      normalizeText(import.meta.env?.MODE, "unknown"),
    ),
  );

  const version = normalizeText(
    overrides.version,

    normalizeText(
      injectedVersion,

      normalizeText(configuration.version, "unknown"),
    ),
  );

  const build = normalizeText(
    overrides.build,

    normalizeText(import.meta.env?.VITE_APP_BUILD_ID),
  );

  const currentYear = new Date().getFullYear();

  const year =
    Number.isInteger(overrides.year) &&
    overrides.year >= 1900 &&
    overrides.year <= 9999
      ? overrides.year
      : currentYear;

  return Object.freeze({
    applicationName: normalizeText(
      overrides.applicationName,

      normalizeText(configuration.name, "JewelCAD Studio"),
    ),

    shortName: normalizeText(configuration.shortName, "JewelCAD"),

    version,

    build,

    environment,

    copyrightOwner: normalizeText(
      overrides.copyrightOwner,
      FOOTER_DEFAULTS.copyrightOwner,
    ),

    year,
  });
}

/* =========================================================
 * 5. Browser connectivity external store
 *
 * navigator.onLine represents browser connectivity only.
 * It must not be interpreted as backend health.
 * ======================================================= */

export function getBrowserConnectivitySnapshot() {
  if (
    typeof navigator === "undefined" ||
    typeof navigator.onLine !== "boolean"
  ) {
    return FOOTER_STATUS.UNKNOWN;
  }

  return navigator.onLine ? FOOTER_STATUS.ONLINE : FOOTER_STATUS.OFFLINE;
}

export function getServerConnectivitySnapshot() {
  return FOOTER_STATUS.UNKNOWN;
}

export function subscribeToBrowserConnectivity(callback) {
  if (typeof window === "undefined" || typeof callback !== "function") {
    return () => {};
  }

  window.addEventListener("online", callback);

  window.addEventListener("offline", callback);

  return () => {
    window.removeEventListener("online", callback);

    window.removeEventListener("offline", callback);
  };
}

export function useBrowserConnectivity() {
  return useSyncExternalStore(
    subscribeToBrowserConnectivity,
    getBrowserConnectivitySnapshot,
    getServerConnectivitySnapshot,
  );
}

/* =========================================================
 * 6. Verified service status normalization
 *
 * Expected verified observation:
 *
 * {
 *   status: 'operational',
 *   verified: true,
 *   checkedAt: Date.now(),
 *   message: 'Health check succeeded'
 * }
 *
 * checkedAt numbers use Unix milliseconds.
 * String timestamps should use ISO 8601.
 * ======================================================= */

export function normalizeFooterServiceStatus(
  value,

  options = EMPTY_OBJECT,
) {
  const source = isObject(value)
    ? value
    : {
        status: value,
      };

  const requestedStatus = normalizeFooterStatus(source.status);

  const now =
    typeof options.now === "number" && Number.isFinite(options.now)
      ? options.now
      : Date.now();

  const maximumStatusAgeMs = positiveNumber(
    options.maximumStatusAgeMs,
    FOOTER_DEFAULTS.maximumStatusAgeMs,
  );

  const checkedAt = normalizeTimestamp(source.checkedAt);

  const timestampValid = checkedAt !== null && checkedAt <= now;

  const requiresVerification = VERIFIED_STATUS_VALUES.has(requestedStatus);

  const expiresAt = timestampValid ? checkedAt + maximumStatusAgeMs : null;

  const stale = requiresVerification && expiresAt !== null && now >= expiresAt;

  const verified =
    requiresVerification &&
    source.verified === true &&
    timestampValid &&
    !stale;

  const status =
    requiresVerification && !verified ? FOOTER_STATUS.UNKNOWN : requestedStatus;

  const verificationReason = !requiresVerification
    ? null
    : stale
      ? "expired"
      : source.verified !== true
        ? "unverified"
        : !timestampValid
          ? "invalid-timestamp"
          : null;

  let message = normalizeText(source.message);

  if (requiresVerification && !verified) {
    if (stale) {
      message = "The last verified service observation has expired.";
    } else if (!timestampValid) {
      message = "A valid service observation timestamp is unavailable.";
    } else {
      message = "Service health has not been verified.";
    }
  }

  if (!message) {
    message =
      status === FOOTER_STATUS.UNKNOWN
        ? "Service health is unknown."
        : FOOTER_STATUS_LABELS[status];
  }

  return Object.freeze({
    status,

    requestedStatus,

    verified,

    stale,

    checkedAt,

    expiresAt,

    verificationReason,

    message,
  });
}

/* =========================================================
 * 7. Automatic service-status expiration
 * ======================================================= */

export function getNextFooterStatusExpiration(
  values = EMPTY_ARRAY,

  options = EMPTY_OBJECT,
) {
  const now =
    typeof options === "number" && Number.isFinite(options)
      ? options
      : typeof options?.now === "number" && Number.isFinite(options.now)
        ? options.now
        : Date.now();

  const maximumStatusAgeMs = positiveNumber(
    options?.maximumStatusAgeMs,
    FOOTER_DEFAULTS.maximumStatusAgeMs,
  );

  let nextExpiration = null;

  for (const value of values) {
    const expiresAt = normalizeTimestamp(value?.expiresAt);

    if (
      isObject(value) &&
      VERIFIED_STATUS_VALUES.has(normalizeFooterStatus(value.status)) &&
      value.verified === true &&
      value.stale !== true &&
      expiresAt !== null
    ) {
      if (
        expiresAt > now &&
        (nextExpiration === null || expiresAt < nextExpiration)
      ) {
        nextExpiration = expiresAt;
      }

      continue;
    }

    const observation = normalizeFooterServiceStatus(value, {
      now,
      maximumStatusAgeMs,
    });

    if (
      !observation.verified ||
      observation.expiresAt === null ||
      observation.expiresAt <= now
    ) {
      continue;
    }

    if (nextExpiration === null || observation.expiresAt < nextExpiration) {
      nextExpiration = observation.expiresAt;
    }
  }

  return nextExpiration;
}

export function useFooterStatusClock({
  backendStatus,

  cadStatus,

  systemStatus,

  maximumStatusAgeMs = FOOTER_DEFAULTS.maximumStatusAgeMs,
} = EMPTY_OBJECT) {
  const [, setClock] = useState(0);

  const refresh = useCallback(() => {
    setClock((previous) => previous + 1);
  }, []);

  const now = Date.now();

  const nextExpiration = getNextFooterStatusExpiration(
    [backendStatus, cadStatus, systemStatus],
    {
      now,
      maximumStatusAgeMs,
    },
  );

  useEffect(() => {
    if (typeof window === "undefined" || nextExpiration === null) {
      return undefined;
    }

    const remaining = nextExpiration - Date.now();

    const delay = Math.min(MAX_TIMER_DELAY, Math.max(0, remaining));

    const timeoutId = window.setTimeout(refresh, delay);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [nextExpiration, now, refresh]);

  /*
   * Browser background tabs may throttle timers.
   * Re-evaluate immediately when focus or visibility returns.
   */

  useEffect(() => {
    if (typeof window === "undefined" || typeof document === "undefined") {
      return undefined;
    }

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        refresh();
      }
    };

    window.addEventListener("focus", refresh);

    window.addEventListener("pageshow", refresh);

    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      window.removeEventListener("focus", refresh);

      window.removeEventListener("pageshow", refresh);

      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [refresh]);

  return now;
}

/* =========================================================
 * 8. Footer status definitions
 * ======================================================= */

export function createFooterStatuses(options = EMPTY_OBJECT) {
  const statuses = [];

  const normalizationOptions = {
    now: options.now,

    maximumStatusAgeMs: options.maximumStatusAgeMs,
  };

  if (options.showConnectivity !== false) {
    const connectivity = normalizeFooterStatus(options.connectivity);

    const status = [FOOTER_STATUS.ONLINE, FOOTER_STATUS.OFFLINE].includes(
      connectivity,
    )
      ? connectivity
      : FOOTER_STATUS.UNKNOWN;

    statuses.push(
      Object.freeze({
        id: "connectivity",

        type: FOOTER_SERVICE_TYPES.CONNECTIVITY,

        label: "Network",

        status,

        requestedStatus: status,

        verified: false,

        stale: false,

        checkedAt: null,

        expiresAt: null,

        source: "browser",

        message:
          status === FOOTER_STATUS.ONLINE
            ? "Browser reports network connectivity. Backend health is not confirmed."
            : status === FOOTER_STATUS.OFFLINE
              ? "Browser reports that network connectivity is unavailable."
              : "Browser connectivity is unknown.",

        icon:
          status === FOOTER_STATUS.ONLINE
            ? WifiRoundedIcon
            : status === FOOTER_STATUS.OFFLINE
              ? WifiOffRoundedIcon
              : HelpOutlineRoundedIcon,

        testId: FOOTER_TEST_IDS.connectivity,
      }),
    );
  }

  if (options.showBackendStatus !== false) {
    statuses.push(
      Object.freeze({
        id: "backend",

        type: FOOTER_SERVICE_TYPES.BACKEND,

        label: "Backend",

        icon: DnsRoundedIcon,

        testId: FOOTER_TEST_IDS.backend,

        ...normalizeFooterServiceStatus(
          options.backendStatus,
          normalizationOptions,
        ),
      }),
    );
  }

  if (options.showCadStatus !== false) {
    statuses.push(
      Object.freeze({
        id: "cad-engine",

        type: FOOTER_SERVICE_TYPES.CAD_ENGINE,

        label: "CAD Engine",

        icon: ArchitectureRoundedIcon,

        testId: FOOTER_TEST_IDS.cadEngine,

        ...normalizeFooterServiceStatus(
          options.cadStatus,
          normalizationOptions,
        ),
      }),
    );
  }

  if (options.showSystemStatus === true) {
    statuses.push(
      Object.freeze({
        id: "system",

        type: FOOTER_SERVICE_TYPES.SYSTEM,

        label: "System",

        icon: MonitorHeartRoundedIcon,

        testId: FOOTER_TEST_IDS.system,

        ...normalizeFooterServiceStatus(
          options.systemStatus,
          normalizationOptions,
        ),
      }),
    );
  }

  return Object.freeze(statuses);
}

/* =========================================================
 * 9. Centralized footer dimensions
 * ======================================================= */

export function resolveFooterDimensions(
  theme,

  options = EMPTY_OBJECT,
) {
  const variant = normalizeFooterVariant(options.variant);

  const layout = theme?.jewelcad?.layout ?? EMPTY_OBJECT;

  const accessibility = theme?.jewelcad?.accessibility ?? EMPTY_OBJECT;

  const workspaceLayout =
    theme?.jewelcad?.workspace?.layout?.desktop ?? EMPTY_OBJECT;

  const standardHeight = positiveNumber(
    layout.footerHeight,
    FOOTER_DEFAULTS.standardHeight,
  );

  const compactHeight = positiveNumber(
    layout.compactFooterHeight,
    FOOTER_DEFAULTS.compactHeight,
  );

  const workspaceHeight = positiveNumber(
    workspaceLayout.statusBarHeight,
    FOOTER_DEFAULTS.workspaceHeight,
  );

  const variantHeight =
    variant === FOOTER_VARIANTS.WORKSPACE
      ? workspaceHeight
      : variant === FOOTER_VARIANTS.COMPACT
        ? compactHeight
        : standardHeight;

  return Object.freeze({
    height: positiveNumber(options.height, variantHeight),

    standardHeight,

    compactHeight,

    workspaceHeight,

    minimumTouchTarget: Math.max(
      FOOTER_DEFAULTS.minimumTouchTarget,

      positiveNumber(
        accessibility.minimumTouchTarget ?? accessibility.minTouchTarget,

        FOOTER_DEFAULTS.minimumTouchTarget,
      ),
    ),

    iconSize: variant === FOOTER_VARIANTS.WORKSPACE ? 14 : 16,

    fontSize: variant === FOOTER_VARIANTS.WORKSPACE ? "0.6875rem" : "0.75rem",
  });
}

/* =========================================================
 * 10. Centralized footer styles
 * ======================================================= */

export function createFooterStyles(
  theme,

  options = EMPTY_OBJECT,
) {
  const variant = normalizeFooterVariant(options.variant);

  const dimensions =
    options.dimensions ?? resolveFooterDimensions(theme, options);

  const reducedMotion =
    options.reducedMotion === true ||
    theme?.jewelcad?.metadata?.reducedMotion === true ||
    theme?.jewelcad?.reducedMotion === true;

  const compact = variant !== FOOTER_VARIANTS.STANDARD;

  const visuallyHidden = {
    position: "absolute",

    width: 1,

    height: 1,

    padding: 0,

    margin: -1,

    overflow: "hidden",

    clip: "rect(0, 0, 0, 0)",

    whiteSpace: "nowrap",

    border: 0,
  };

  const focusStyle = {
    "&:focus-visible": {
      outline: `2px solid ${theme.palette.primary.main}`,

      outlineOffset: 2,

      borderRadius: 1,
    },

    "@media (forced-colors: active)": {
      "&:focus-visible": {
        outlineColor: "Highlight",
      },
    },
  };

  return {
    root: {
      position: options.sticky === true ? "sticky" : "relative",

      bottom: options.sticky === true ? 0 : undefined,

      zIndex: options.sticky === true ? theme.zIndex.appBar - 1 : undefined,

      display: "flex",

      flexDirection: {
        xs: "column",
        md: "row",
      },

      alignItems: {
        xs: "stretch",
        md: "center",
      },

      justifyContent: "space-between",

      flexWrap: "wrap",

      flexShrink: 0,

      boxSizing: "border-box",

      width: "100%",

      minWidth: 0,

      minHeight: dimensions.height,

      gap: compact ? 0.75 : 1.5,

      paddingInline: {
        xs: 1.5,
        sm: 2,
        lg: 3,
      },

      paddingTop: compact ? 0.5 : 1,

      paddingBottom: compact
        ? "max(4px, env(safe-area-inset-bottom, 0px))"
        : "max(8px, env(safe-area-inset-bottom, 0px))",

      backgroundColor: "background.paper",

      color: "text.secondary",

      borderTop:
        options.showDivider !== false
          ? `1px solid ${theme.palette.divider}`
          : "none",

      fontSize: dimensions.fontSize,

      transition: reducedMotion
        ? "none"
        : theme.transitions.create(
            ["background-color", "border-color", "color"],
            {
              duration: theme.transitions.duration.shorter,
            },
          ),

      "@media (prefers-reduced-motion: reduce)": {
        transition: "none",
      },

      "@media (forced-colors: active)": {
        borderColor: "CanvasText",
      },
    },

    primaryGroup: {
      display: "flex",

      flexDirection: "row",

      alignItems: "center",

      flexWrap: "wrap",

      minWidth: 0,

      gap: 1,
    },

    secondaryGroup: {
      display: "flex",

      flexDirection: "row",

      alignItems: "center",

      justifyContent: {
        xs: "flex-start",
        md: "flex-end",
      },

      flexWrap: "wrap",

      minWidth: 0,

      gap: 1,
    },

    brand: {
      display: "inline-flex",

      alignItems: "center",

      flexWrap: "wrap",

      gap: 0.75,

      minWidth: 0,
    },

    brandIcon: {
      fontSize: dimensions.iconSize + 2,

      color: "primary.main",

      flexShrink: 0,
    },

    brandName: {
      fontSize: dimensions.fontSize,

      fontWeight: 700,

      color: "text.primary",

      overflowWrap: "anywhere",
    },

    version: {
      fontSize: dimensions.fontSize,

      color: "text.secondary",

      fontVariantNumeric: "tabular-nums",
    },

    build: {
      fontSize: dimensions.fontSize,

      color: "text.secondary",

      overflowWrap: "anywhere",
    },

    environment: {
      height: 20,

      maxWidth: "100%",

      fontSize: "0.625rem",

      fontWeight: 600,

      textTransform: "uppercase",
    },

    copyright: {
      fontSize: dimensions.fontSize,

      color: "text.secondary",

      overflowWrap: "anywhere",
    },

    divider: {
      alignSelf: "stretch",

      minHeight: 14,

      marginBlock: 0.25,
    },

    statuses: {
      display: "flex",

      flexDirection: "row",

      alignItems: "center",

      flexWrap: "wrap",

      minWidth: 0,

      gap: {
        xs: 1,
        sm: 1.5,
      },
    },

    status: {
      position: "relative",

      display: "inline-flex",

      alignItems: "center",

      flexShrink: 0,

      gap: 0.5,

      minHeight: 24,

      maxWidth: "100%",

      cursor: "default",

      ...focusStyle,
    },

    statusIcon: {
      flexShrink: 0,

      fontSize: dimensions.iconSize,
    },

    serviceIcon: {
      flexShrink: 0,

      fontSize: dimensions.iconSize,

      color: "text.secondary",
    },

    statusLabel: {
      fontSize: dimensions.fontSize,

      color: "text.secondary",

      whiteSpace: "nowrap",
    },

    statusValue: {
      fontSize: dimensions.fontSize,

      fontWeight: 600,

      whiteSpace: "nowrap",
    },

    links: {
      display: "flex",

      alignItems: "center",

      flexWrap: "wrap",

      minWidth: 0,

      gap: {
        xs: 1,
        sm: 1.5,
      },
    },

    link: {
      display: "inline-flex",

      alignItems: "center",

      justifyContent: "center",

      minHeight: dimensions.minimumTouchTarget,

      minWidth: dimensions.minimumTouchTarget,

      fontSize: dimensions.fontSize,

      color: "text.secondary",

      textDecoration: "none",

      overflowWrap: "anywhere",

      "&:hover": {
        color: "primary.main",

        textDecoration: "underline",
      },

      ...focusStyle,
    },

    additionalContent: {
      display: "flex",

      alignItems: "center",

      flexWrap: "wrap",

      minWidth: 0,

      gap: 1,
    },

    visuallyHidden,
  };
}

/* =========================================================
 * 11. Footer controller
 * ======================================================= */

export function useFooterController(options = EMPTY_OBJECT) {
  const theme = useTheme();

  const connectivity = useBrowserConnectivity();

  const mediaReducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)", {
    noSsr: true,
  });

  const {
    applicationName,
    version,
    build,
    environment,
    copyrightOwner,
    year,
    backendStatus,
    cadStatus,
    systemStatus,
    registeredPaths = FOOTER_DEFAULT_REGISTERED_PATHS,
    links = FOOTER_DEFAULT_LINKS,
    variant,
    height,
    sticky,
    showDivider,
    showConnectivity,
    showBackendStatus,
    showCadStatus,
    showSystemStatus,
    maximumStatusAgeMs = FOOTER_DEFAULTS.maximumStatusAgeMs,
    reducedMotion,
  } = options;

  const resolvedReducedMotion =
    reducedMotion === true ||
    mediaReducedMotion ||
    theme.jewelcad?.metadata?.reducedMotion === true ||
    theme.jewelcad?.reducedMotion === true;

  const now = useFooterStatusClock({
    backendStatus: showBackendStatus === false ? undefined : backendStatus,

    cadStatus: showCadStatus === false ? undefined : cadStatus,

    systemStatus: showSystemStatus === true ? systemStatus : undefined,

    maximumStatusAgeMs,
  });

  const applicationInfo = useMemo(
    () =>
      resolveFooterApplicationInfo({
        applicationName,
        version,
        build,
        environment,
        copyrightOwner,
        year,
      }),

    [applicationName, version, build, environment, copyrightOwner, year],
  );

  const registered = useMemo(
    () => createRegisteredPathSet(registeredPaths),
    [registeredPaths],
  );

  const resolvedLinks = useMemo(
    () => resolveFooterLinks(links, registered),

    [links, registered],
  );

  const normalizedVariant = normalizeFooterVariant(variant);

  const dimensions = useMemo(
    () =>
      resolveFooterDimensions(theme, {
        variant: normalizedVariant,

        height,
      }),

    [theme, normalizedVariant, height],
  );

  const styles = useMemo(
    () =>
      createFooterStyles(theme, {
        variant: normalizedVariant,

        dimensions,

        sticky,

        showDivider,

        reducedMotion: resolvedReducedMotion,
      }),

    [
      theme,
      normalizedVariant,
      dimensions,
      sticky,
      showDivider,
      resolvedReducedMotion,
    ],
  );

  const statuses = createFooterStatuses({
    connectivity,

    backendStatus,

    cadStatus,

    systemStatus,

    showConnectivity,

    showBackendStatus,

    showCadStatus,

    showSystemStatus,

    maximumStatusAgeMs,

    now,
  });

  return {
    theme,

    variant: normalizedVariant,

    connectivity,

    applicationInfo,

    registeredPaths: registered,

    links: resolvedLinks,

    statuses,

    dimensions,

    styles,

    reducedMotion: resolvedReducedMotion,

    now,
  };
}

/* =========================================================
 * 12. Footer brand
 * ======================================================= */

export const FooterBrand = memo(function FooterBrand({
  applicationInfo,

  showBrand = true,

  showVersion = true,

  showBuild = true,

  showEnvironment = false,

  styles,
}) {
  if (!showBrand && !showVersion && !showBuild && !showEnvironment) {
    return null;
  }

  return (
    <Box
      id={FOOTER_IDS.brand}
      data-testid={FOOTER_TEST_IDS.brand}
      sx={styles.brand}
    >
      {showBrand && (
        <>
          <DiamondOutlinedIcon aria-hidden="true" sx={styles.brandIcon} />

          <Typography component="span" sx={styles.brandName}>
            {applicationInfo.applicationName}
          </Typography>
        </>
      )}

      {showVersion && (
        <Typography
          component="span"
          data-testid={FOOTER_TEST_IDS.version}
          aria-label={`Application version ${applicationInfo.version}`}
          sx={styles.version}
        >
          {applicationInfo.version === "unknown"
            ? "Version unknown"
            : `v${applicationInfo.version}`}
        </Typography>
      )}

      {showBuild && applicationInfo.build && (
        <Tooltip title={`Build ${applicationInfo.build}`}>
          <Typography
            component="span"
            data-testid={FOOTER_TEST_IDS.build}
            sx={styles.build}
          >
            Build {applicationInfo.build}
          </Typography>
        </Tooltip>
      )}

      {showEnvironment && (
        <Chip
          size="small"
          variant="outlined"
          label={applicationInfo.environment}
          data-testid={FOOTER_TEST_IDS.environment}
          aria-label={`Environment ${applicationInfo.environment}`}
          sx={styles.environment}
        />
      )}
    </Box>
  );
});

/* =========================================================
 * 13. Footer copyright
 * ======================================================= */

export const FooterCopyright = memo(function FooterCopyright({
  applicationInfo,

  styles,
}) {
  return (
    <Typography
      component="span"
      data-testid={FOOTER_TEST_IDS.copyright}
      sx={styles.copyright}
    >
      © {applicationInfo.year} {applicationInfo.copyrightOwner}
    </Typography>
  );
});

/* =========================================================
 * 14. Status indicator
 * ======================================================= */

export const FooterStatusIndicator = memo(function FooterStatusIndicator({
  item,

  showLabel = true,

  showStatusLabel = showLabel,

  styles,
}) {
  if (!item) {
    return null;
  }

  const status = normalizeFooterStatus(item.status);

  const statusLabel = FOOTER_STATUS_LABELS[status];

  const statusColor = FOOTER_STATUS_COLORS[status];

  const StatusIcon = FOOTER_STATUS_ICONS[status];

  const ServiceIcon = item.icon;

  const accessibleLabel = `${item.label}: ${statusLabel}`;

  const tooltip = `${accessibleLabel}. ${item.message ?? ""}`;

  return (
    <Tooltip title={tooltip} describeChild enterDelay={350} leaveDelay={0}>
      <Box
        component="span"
        tabIndex={0}
        data-testid={item.testId ?? FOOTER_TEST_IDS.status}
        data-service-type={item.type}
        data-status={status}
        data-verified={String(item.verified === true)}
        data-stale={String(item.stale === true)}
        sx={styles.status}
      >
        {ServiceIcon && (
          <ServiceIcon aria-hidden="true" sx={styles.serviceIcon} />
        )}

        <StatusIcon
          aria-hidden="true"
          sx={mergeSx(styles.statusIcon, {
            color: statusColor,
          })}
        />

        {showStatusLabel ? (
          <>
            <Typography component="span" sx={styles.statusLabel}>
              {item.label}:
            </Typography>

            <Typography
              component="span"
              sx={mergeSx(styles.statusValue, {
                color: statusColor,
              })}
            >
              {statusLabel}
            </Typography>
          </>
        ) : (
          <Box component="span" sx={styles.visuallyHidden}>
            {accessibleLabel}
          </Box>
        )}
      </Box>
    </Tooltip>
  );
});

/* =========================================================
 * 15. Browser connectivity indicator
 * ======================================================= */

export const FooterConnectivityStatus = memo(function FooterConnectivityStatus({
  connectivity,

  showLabel = true,

  showStatusLabel = showLabel,

  styles,
}) {
  const browserConnectivity = useBrowserConnectivity();

  const [item] = createFooterStatuses({
    connectivity: connectivity ?? browserConnectivity,

    showConnectivity: true,

    showBackendStatus: false,

    showCadStatus: false,

    showSystemStatus: false,
  });

  return (
    <FooterStatusIndicator
      item={item}
      showStatusLabel={showStatusLabel}
      styles={styles}
    />
  );
});

/* =========================================================
 * 16. Status group
 * ======================================================= */

export const FooterStatusGroup = memo(function FooterStatusGroup({
  statuses = EMPTY_ARRAY,

  showLabels = true,

  showStatusLabels = showLabels,

  styles,
}) {
  if (!statuses.length) {
    return null;
  }

  return (
    <Box
      id={FOOTER_IDS.statuses}
      data-testid={FOOTER_TEST_IDS.statuses}
      role="group"
      aria-label="Application service status"
      sx={styles.statuses}
    >
      {statuses.map((item) => (
        <FooterStatusIndicator
          key={item.id}
          item={item}
          showStatusLabel={showStatusLabels}
          styles={styles}
        />
      ))}

      <Box
        role="status"
        aria-live="polite"
        aria-atomic="true"
        sx={styles.visuallyHidden}
      >
        {statuses
          .map((item) => `${item.label}: ${FOOTER_STATUS_LABELS[item.status]}`)
          .join(". ")}
      </Box>
    </Box>
  );
});

/* =========================================================
 * 17. Registered footer links
 *
 * Callback contract:
 * onNavigate(path, event)
 *
 * Footer navigation remains owned by the RouterLink
 * or native anchor. Returning false cancels navigation.
 * ======================================================= */

export function isModifiedFooterNavigationEvent(event) {
  return (
    event?.metaKey === true ||
    event?.ctrlKey === true ||
    event?.shiftKey === true ||
    event?.altKey === true ||
    (typeof event?.button === "number" && event.button !== 0)
  );
}

export const FooterLinks = memo(function FooterLinks({
  links = FOOTER_DEFAULT_LINKS,

  registeredPaths = FOOTER_DEFAULT_REGISTERED_PATHS,

  onNavigate,

  styles,
}) {
  const inRouter = useInRouterContext();

  const resolvedLinks = useMemo(
    () => resolveFooterLinks(links, registeredPaths),

    [links, registeredPaths],
  );

  const handleClick = useCallback(
    (event, item) => {
      if (!isRegisteredNavigationPath(item.path, registeredPaths)) {
        event.preventDefault();

        return;
      }

      if (event.defaultPrevented || isModifiedFooterNavigationEvent(event)) {
        return;
      }

      if (typeof onNavigate === "function") {
        const accepted = onNavigate(item.path, event);

        if (accepted === false) {
          event.preventDefault();
        }
      }
    },

    [registeredPaths, onNavigate],
  );

  if (!resolvedLinks.length) {
    return null;
  }

  return (
    <Box
      component="nav"
      id={FOOTER_IDS.links}
      data-testid={FOOTER_TEST_IDS.links}
      aria-label="Footer navigation"
      sx={styles.links}
    >
      {resolvedLinks.map((item) => (
        <Link
          key={item.id}
          component={inRouter ? RouterLink : "a"}
          {...(inRouter
            ? {
                to: item.path,
              }
            : {
                href: item.path,
              })}
          data-testid={FOOTER_TEST_IDS.link}
          data-navigation-id={item.id}
          data-navigation-path={item.path}
          onClick={(event) => handleClick(event, item)}
          sx={styles.link}
        >
          {item.label}
        </Link>
      ))}
    </Box>
  );
});

/* =========================================================
 * 18. Main Footer component
 * ======================================================= */

export const Footer = memo(function Footer({
  id = FOOTER_IDS.root,

  variant = FOOTER_DEFAULTS.variant,

  applicationName,

  version,

  build,

  environment,

  copyrightOwner,

  year,

  backendStatus,

  cadStatus,

  systemStatus,

  showBrand = FOOTER_DEFAULTS.showBrand,

  showVersion = FOOTER_DEFAULTS.showVersion,

  showBuild = FOOTER_DEFAULTS.showBuild,

  showCopyright = FOOTER_DEFAULTS.showCopyright,

  showConnectivity = FOOTER_DEFAULTS.showConnectivity,

  showBackendStatus = FOOTER_DEFAULTS.showBackendStatus,

  showCadStatus = FOOTER_DEFAULTS.showCadStatus,

  showSystemStatus = FOOTER_DEFAULTS.showSystemStatus,

  showStatusLabels = FOOTER_DEFAULTS.showStatusLabels,

  showLinks = FOOTER_DEFAULTS.showLinks,

  showDivider = FOOTER_DEFAULTS.showDivider,

  showEnvironment = FOOTER_DEFAULTS.showEnvironment,

  sticky = FOOTER_DEFAULTS.sticky,

  maximumStatusAgeMs = FOOTER_DEFAULTS.maximumStatusAgeMs,

  links = FOOTER_DEFAULT_LINKS,

  registeredPaths = FOOTER_DEFAULT_REGISTERED_PATHS,

  reducedMotion,

  height,

  onNavigate,

  additionalContent,

  children,

  sx,
}) {
  const controller = useFooterController({
    variant,
    applicationName,
    version,
    build,
    environment,
    copyrightOwner,
    year,
    backendStatus,
    cadStatus,
    systemStatus,
    showConnectivity,
    showBackendStatus,
    showCadStatus,
    showSystemStatus,
    showDivider,
    sticky,
    maximumStatusAgeMs,
    links,
    registeredPaths,
    reducedMotion,
    height,
  });

  const { theme, styles, applicationInfo, statuses } = controller;

  const hasBrand =
    showBrand ||
    showVersion ||
    (showBuild && Boolean(applicationInfo.build)) ||
    showEnvironment;

  const hasPrimaryContent = hasBrand || showCopyright;

  const hasLinks = showLinks && controller.links.length > 0;

  const hasSecondaryContent =
    statuses.length > 0 ||
    hasLinks ||
    Boolean(additionalContent) ||
    Boolean(children);

  return (
    <Box
      component="footer"
      id={id}
      data-testid={FOOTER_TEST_IDS.root}
      data-footer-version={FOOTER_VERSION}
      data-variant={controller.variant}
      data-theme={theme.palette.mode}
      data-reduced-motion={String(controller.reducedMotion)}
      data-connectivity={controller.connectivity}
      sx={mergeSx(styles.root, sx)}
    >
      {hasPrimaryContent && (
        <Stack direction="row" sx={styles.primaryGroup}>
          {hasBrand && (
            <FooterBrand
              applicationInfo={applicationInfo}
              showBrand={showBrand}
              showVersion={showVersion}
              showBuild={showBuild}
              showEnvironment={showEnvironment}
              styles={styles}
            />
          )}

          {hasBrand && showCopyright && showDivider && (
            <Divider
              orientation="vertical"
              flexItem
              aria-hidden="true"
              sx={styles.divider}
            />
          )}

          {showCopyright && (
            <FooterCopyright
              applicationInfo={applicationInfo}
              styles={styles}
            />
          )}
        </Stack>
      )}

      {hasSecondaryContent && (
        <Stack direction="row" sx={styles.secondaryGroup}>
          <FooterStatusGroup
            statuses={statuses}
            showStatusLabels={showStatusLabels}
            styles={styles}
          />

          {statuses.length > 0 && hasLinks && showDivider && (
            <Divider
              orientation="vertical"
              flexItem
              aria-hidden="true"
              sx={styles.divider}
            />
          )}

          {hasLinks && (
            <FooterLinks
              links={links}
              registeredPaths={controller.registeredPaths}
              onNavigate={onNavigate}
              styles={styles}
            />
          )}

          {(additionalContent || children) && (
            <Box sx={styles.additionalContent}>
              {additionalContent}

              {children}
            </Box>
          )}
        </Stack>
      )}
    </Box>
  );
});

/* =========================================================
 * 19. Public footer variants
 * ======================================================= */

export const StandardFooter = memo(function StandardFooter(props) {
  return <Footer {...props} variant={FOOTER_VARIANTS.STANDARD} />;
});

export const CompactFooter = memo(function CompactFooter(props) {
  return (
    <Footer
      {...props}
      showCopyright={props.showCopyright ?? false}
      showBuild={props.showBuild ?? false}
      variant={FOOTER_VARIANTS.COMPACT}
    />
  );
});

export const WorkspaceFooter = memo(function WorkspaceFooter(props) {
  return (
    <Footer
      {...props}
      showCopyright={props.showCopyright ?? false}
      showBuild={props.showBuild ?? false}
      showBrand={props.showBrand ?? false}
      showLinks={props.showLinks ?? false}
      variant={FOOTER_VARIANTS.WORKSPACE}
    />
  );
});

/* =========================================================
 * 20. Configuration validation
 * ======================================================= */

export function validateFooterConfiguration(options = EMPTY_OBJECT) {
  const errors = [];

  const warnings = [];

  if (!isObject(options)) {
    return Object.freeze({
      valid: false,

      errors: Object.freeze(["Footer configuration must be an object."]),

      warnings: EMPTY_ARRAY,
    });
  }

  if (
    options.variant !== undefined &&
    !Object.values(FOOTER_VARIANTS).includes(options.variant)
  ) {
    errors.push("Unsupported footer variant.");
  }

  if (
    options.registeredPaths !== undefined &&
    !Array.isArray(options.registeredPaths) &&
    !(options.registeredPaths instanceof Set)
  ) {
    errors.push("Registered paths must be an array or Set.");
  }

  if (options.links !== undefined && !Array.isArray(options.links)) {
    errors.push("Footer links must be an array.");
  }

  if (
    options.onNavigate !== undefined &&
    typeof options.onNavigate !== "function"
  ) {
    errors.push("onNavigate must be a function.");
  }

  const booleanProperties = [
    "showBrand",
    "showVersion",
    "showBuild",
    "showCopyright",
    "showConnectivity",
    "showBackendStatus",
    "showCadStatus",
    "showSystemStatus",
    "showStatusLabels",
    "showLinks",
    "showDivider",
    "showEnvironment",
    "sticky",
    "reducedMotion",
  ];

  for (const key of booleanProperties) {
    if (options[key] !== undefined && typeof options[key] !== "boolean") {
      errors.push(`${key} must be a boolean.`);
    }
  }

  const positiveProperties = ["height", "maximumStatusAgeMs"];

  for (const key of positiveProperties) {
    if (
      options[key] !== undefined &&
      (typeof options[key] !== "number" ||
        !Number.isFinite(options[key]) ||
        options[key] <= 0)
    ) {
      errors.push(`${key} must be a positive number.`);
    }
  }

  const serviceProperties = ["backendStatus", "cadStatus", "systemStatus"];

  for (const key of serviceProperties) {
    const value = options[key];

    if (value === undefined || value === null) {
      continue;
    }

    if (!isObject(value) && typeof value !== "string") {
      errors.push(`${key} must be a status string or observation object.`);

      continue;
    }

    const observation = normalizeFooterServiceStatus(value, {
      maximumStatusAgeMs: options.maximumStatusAgeMs,
    });

    if (
      VERIFIED_STATUS_VALUES.has(observation.requestedStatus) &&
      !observation.verified
    ) {
      warnings.push(
        `${key} is not a current verified observation and will display Unknown.`,
      );
    }
  }

  if (Array.isArray(options.links)) {
    const resolved = resolveFooterLinks(
      options.links,

      options.registeredPaths ?? FOOTER_DEFAULT_REGISTERED_PATHS,
    );

    if (resolved.length !== options.links.length) {
      warnings.push(
        "Invalid, duplicate, disabled or unregistered footer links will be omitted.",
      );
    }
  }

  return Object.freeze({
    valid: errors.length === 0,

    errors: Object.freeze(errors),

    warnings: Object.freeze(warnings),
  });
}

/* =========================================================
 * 21. Diagnostics
 * ======================================================= */

export function getFooterDiagnostics() {
  return Object.freeze({
    version: FOOTER_VERSION,

    variants: FOOTER_VARIANTS,

    statuses: FOOTER_STATUS,

    defaults: FOOTER_DEFAULTS,

    features: Object.freeze({
      centralizedNavigation: true,

      registeredRouteValidation: true,

      centralizedTheme: true,

      applicationVersion: true,

      buildInformation: true,

      environmentInformation: true,

      browserConnectivity: true,

      verifiedBackendStatus: true,

      verifiedCadStatus: true,

      verifiedSystemStatus: true,

      automaticStatusExpiration: true,

      visibilityRefresh: true,

      focusRefresh: true,

      timerCleanup: true,

      unknownStatusFallback: true,

      simulatedHealthStatus: false,

      automaticBackendPolling: false,

      automaticCadHealthPolling: false,

      standardVariant: true,

      compactVariant: true,

      workspaceVariant: true,

      responsiveLayout: true,

      lightDarkTheme: true,

      rtlConfiguration: true,

      reducedMotion: true,

      keyboardAccessibleLinks: true,

      accessibleStatusLabels: true,

      liveStatusAnnouncements: true,

      directHeaderDependency: false,

      directSidebarDependency: false,

      directMobileDrawerDependency: false,

      directAppLayoutDependency: false,

      previousSourceCompatibilityVerified: false,

      runtimeVerified: false,

      browserVerified: false,

      accessibilityCertified: false,

      nativeCadHealthVerified: false,

      fullDependencyGraphVerified: false,
    }),
  });
}

/* =========================================================
 * 22. Deterministic self-checks
 * ======================================================= */

export function runFooterSelfChecks() {
  const checks = [];

  const now = 1800000000000;

  const maximumStatusAgeMs = 60000;

  const observationOptions = {
    now,
    maximumStatusAgeMs,
  };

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

  function normalize(value) {
    return normalizeFooterServiceStatus(value, observationOptions);
  }

  check(
    "Default footer variant is standard",
    () => normalizeFooterVariant() === FOOTER_VARIANTS.STANDARD,
  );

  check(
    "Compact variant is supported",
    () => normalizeFooterVariant("compact") === FOOTER_VARIANTS.COMPACT,
  );

  check(
    "Workspace variant is supported",
    () => normalizeFooterVariant("workspace") === FOOTER_VARIANTS.WORKSPACE,
  );

  check(
    "Invalid variant falls back safely",
    () => normalizeFooterVariant("invalid") === FOOTER_VARIANTS.STANDARD,
  );

  check(
    "Unknown status is the default",
    () => normalize().status === FOOTER_STATUS.UNKNOWN,
  );

  check(
    "Unverified operational string is rejected",
    () => normalize("operational").status === FOOTER_STATUS.UNKNOWN,
  );

  check(
    "Unverified operational object is rejected",
    () =>
      normalize({
        status: "operational",
        verified: false,
        checkedAt: now,
      }).status === FOOTER_STATUS.UNKNOWN,
  );

  check(
    "Verified operational observation is accepted",
    () =>
      normalize({
        status: "operational",
        verified: true,
        checkedAt: now - 1000,
      }).status === FOOTER_STATUS.OPERATIONAL,
  );

  check(
    "Verified degraded observation is accepted",
    () =>
      normalize({
        status: "degraded",
        verified: true,
        checkedAt: now - 1000,
      }).status === FOOTER_STATUS.DEGRADED,
  );

  check(
    "Verified error observation is accepted",
    () =>
      normalize({
        status: "error",
        verified: true,
        checkedAt: now - 1000,
      }).status === FOOTER_STATUS.ERROR,
  );

  check(
    "Unverified error observation becomes unknown",
    () =>
      normalize({
        status: "error",
        verified: false,
        checkedAt: now,
      }).status === FOOTER_STATUS.UNKNOWN,
  );

  check(
    "Checking status does not require verification",
    () => normalize("checking").status === FOOTER_STATUS.CHECKING,
  );

  check(
    "Disabled status remains disabled",
    () => normalize("disabled").status === FOOTER_STATUS.DISABLED,
  );

  check(
    "Expired operational status becomes unknown",
    () =>
      normalize({
        status: "operational",
        verified: true,
        checkedAt: now - maximumStatusAgeMs - 1,
      }).status === FOOTER_STATUS.UNKNOWN,
  );

  check(
    "Observation expires at exact expiration boundary",
    () =>
      normalize({
        status: "operational",
        verified: true,
        checkedAt: now - maximumStatusAgeMs,
      }).stale === true,
  );

  check(
    "Observation remains valid before expiration boundary",
    () =>
      normalize({
        status: "operational",
        verified: true,
        checkedAt: now - maximumStatusAgeMs + 1,
      }).verified === true,
  );

  check(
    "Expired observation clears verified flag",
    () =>
      normalize({
        status: "operational",
        verified: true,
        checkedAt: now - maximumStatusAgeMs,
      }).verified === false,
  );

  check(
    "Missing observation timestamp is rejected",
    () =>
      normalize({
        status: "operational",
        verified: true,
      }).status === FOOTER_STATUS.UNKNOWN,
  );

  check(
    "Future observation timestamp is rejected",
    () =>
      normalize({
        status: "operational",
        verified: true,
        checkedAt: now + 1000,
      }).status === FOOTER_STATUS.UNKNOWN,
  );

  check(
    "Invalid timestamp is rejected",
    () =>
      normalize({
        status: "operational",
        verified: true,
        checkedAt: "invalid-date",
      }).status === FOOTER_STATUS.UNKNOWN,
  );

  check(
    "ISO timestamp is accepted",
    () =>
      normalize({
        status: "operational",
        verified: true,
        checkedAt: new Date(now - 1000).toISOString(),
      }).verified === true,
  );

  check(
    "Earliest service expiration is selected",
    () =>
      getNextFooterStatusExpiration(
        [
          {
            status: "operational",
            verified: true,
            checkedAt: now - 10000,
          },
          {
            status: "operational",
            verified: true,
            checkedAt: now - 20000,
          },
        ],
        observationOptions,
      ) ===
      now + 40000,
  );

  check(
    "Unverified observations do not schedule expiration",
    () =>
      getNextFooterStatusExpiration(
        [
          {
            status: "operational",
            verified: false,
            checkedAt: now,
          },
        ],
        observationOptions,
      ) === null,
  );

  check(
    "Expired observations do not schedule expiration",
    () =>
      getNextFooterStatusExpiration(
        [
          {
            status: "operational",
            verified: true,
            checkedAt: now - maximumStatusAgeMs,
          },
        ],
        observationOptions,
      ) === null,
  );

  check("Browser online does not imply backend operational", () => {
    const statuses = createFooterStatuses({
      connectivity: "online",
      now,
    });

    return (
      statuses.find((item) => item.id === "backend")?.status ===
      FOOTER_STATUS.UNKNOWN
    );
  });

  check("Browser online does not imply CAD operational", () => {
    const statuses = createFooterStatuses({
      connectivity: "online",
      now,
    });

    return (
      statuses.find((item) => item.id === "cad-engine")?.status ===
      FOOTER_STATUS.UNKNOWN
    );
  });

  check(
    "Browser connectivity is not a verified health observation",
    () =>
      createFooterStatuses({
        connectivity: "online",
      })[0].verified === false,
  );

  check(
    "System status is hidden by default",
    () => !createFooterStatuses().some((item) => item.id === "system"),
  );

  check("System status can be enabled", () =>
    createFooterStatuses({
      showSystemStatus: true,
    }).some((item) => item.id === "system"),
  );

  check(
    "Dashboard route normalization is centralized",
    () => normalizeFooterPath("/dashboard/") === "/dashboard",
  );

  check(
    "External footer URLs are rejected",
    () => normalizeFooterPath("https://example.com") === null,
  );

  check(
    "Registered footer links are preserved",
    () =>
      resolveFooterLinks(
        [
          {
            id: "dashboard",
            label: "Dashboard",
            path: "/dashboard",
          },
        ],
        ["/dashboard"],
      ).length === 1,
  );

  check(
    "Unregistered footer links are omitted",
    () =>
      resolveFooterLinks(
        [
          {
            id: "help",
            label: "Help",
            path: "/help",
          },
        ],
        ["/dashboard"],
      ).length === 0,
  );

  check(
    "Duplicate footer paths are omitted",
    () =>
      resolveFooterLinks(
        [
          {
            id: "dashboard",
            label: "Dashboard",
            path: "/dashboard",
          },
          {
            id: "duplicate",
            label: "Duplicate",
            path: "/dashboard",
          },
        ],
        ["/dashboard"],
      ).length === 1,
  );

  check(
    "Application version override is preserved",
    () =>
      resolveFooterApplicationInfo({
        version: "2.5.0",
      }).version === "2.5.0",
  );

  check(
    "Application build override is preserved",
    () =>
      resolveFooterApplicationInfo({
        build: "build-123",
      }).build === "build-123",
  );

  check(
    "Application environment override is preserved",
    () =>
      resolveFooterApplicationInfo({
        environment: "uat",
      }).environment === "uat",
  );

  check(
    "Invalid status age is rejected",
    () =>
      !validateFooterConfiguration({
        maximumStatusAgeMs: 0,
      }).valid,
  );

  check(
    "Invalid footer variant is rejected",
    () =>
      !validateFooterConfiguration({
        variant: "invalid",
      }).valid,
  );

  check(
    "Unverified service status produces warning",
    () =>
      validateFooterConfiguration({
        backendStatus: "operational",
      }).warnings.length > 0,
  );

  check("Normalized service observations are immutable", () =>
    Object.isFrozen(normalize("unknown")),
  );

  check("Resolved footer status collection is immutable", () =>
    Object.isFrozen(createFooterStatuses()),
  );

  const passedCount = checks.filter((entry) => entry.passed).length;

  return Object.freeze({
    passed: passedCount === checks.length,

    total: checks.length,

    passedCount,

    failedCount: checks.length - passedCount,

    checks: Object.freeze(checks),
  });
}

/* =========================================================
 * 23. Compatibility exports
 * ======================================================= */

export const AppFooter = Footer;

export const ApplicationFooter = Footer;

export const AppLayoutFooter = Footer;

export const LayoutFooter = Footer;

export const validateFooter = validateFooterConfiguration;

/* =========================================================
 * 24. Public footer service
 * ======================================================= */

export const footerService = Object.freeze({
  version: FOOTER_VERSION,

  variants: FOOTER_VARIANTS,

  statuses: FOOTER_STATUS,

  serviceTypes: FOOTER_SERVICE_TYPES,

  defaults: FOOTER_DEFAULTS,

  ids: FOOTER_IDS,

  testIds: FOOTER_TEST_IDS,

  statusLabels: FOOTER_STATUS_LABELS,

  statusColors: FOOTER_STATUS_COLORS,

  normalizeVariant: normalizeFooterVariant,

  normalizeStatus: normalizeFooterStatus,

  normalizePath: normalizeFooterPath,

  isRegisteredPath: isRegisteredFooterPath,

  createRegisteredPaths: createRegisteredPathSet,

  resolveLinks: resolveFooterLinks,

  resolveApplicationInfo: resolveFooterApplicationInfo,

  getBrowserConnectivitySnapshot,

  getServerConnectivitySnapshot,

  subscribeToBrowserConnectivity,

  normalizeServiceStatus: normalizeFooterServiceStatus,

  getNextStatusExpiration: getNextFooterStatusExpiration,

  createStatuses: createFooterStatuses,

  resolveDimensions: resolveFooterDimensions,

  createStyles: createFooterStyles,

  validateConfiguration: validateFooterConfiguration,

  diagnostics: getFooterDiagnostics,

  runSelfChecks: runFooterSelfChecks,
});

export default Footer;

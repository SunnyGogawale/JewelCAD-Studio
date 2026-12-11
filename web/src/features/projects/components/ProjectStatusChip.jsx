/**
 * JewelCAD Studio
 * Phase 3 — Step 3.3.1
 *
 * ProjectStatusChip.jsx
 *
 * Reusable project status presentation component.
 *
 * Integration limitations:
 *
 * - Existing StatusChip.jsx prop signatures remain unverified.
 * - Existing project status utility signatures remain unverified.
 * - Explicit presentation adapters are required.
 * - No status transition or permission logic is implemented.
 * - Step 3.1.3 remains deferred.
 * - Runtime and production build verification remain pending.
 */

import { forwardRef, memo } from "react";

import { Box, Chip, Stack, Tooltip, Typography } from "@mui/material";

import { alpha } from "@mui/material/styles";

import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import PendingOutlinedIcon from "@mui/icons-material/PendingOutlined";
import RateReviewOutlinedIcon from "@mui/icons-material/RateReviewOutlined";
import VerifiedOutlinedIcon from "@mui/icons-material/VerifiedOutlined";
import ArchiveOutlinedIcon from "@mui/icons-material/ArchiveOutlined";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import HelpOutlineOutlinedIcon from "@mui/icons-material/HelpOutlineOutlined";

import * as CommonStatusChipModule from "../../../components/common/StatusChip.jsx";

import * as ProjectConstantsModule from "../constants/projectConstants.js";

import * as ProjectConfigModule from "../config/projectConfig.js";

import * as ProjectUtilsModule from "../utils/projectUtils.js";

/* =========================================================
 * 1. Component metadata
 * ======================================================= */

export const PROJECT_STATUS_CHIP_VERSION = "1.0.0";

export const PROJECT_STATUS_CHIP_ID = "jewelcad-project-status-chip";

/* =========================================================
 * 2. Presentation variants
 * ======================================================= */

export const PROJECT_STATUS_CHIP_VARIANTS = Object.freeze({
  STANDARD: "standard",

  COMPACT: "compact",

  OUTLINED: "outlined",

  FILLED: "filled",
});

export const PROJECT_STATUS_CHIP_SIZES = Object.freeze({
  SMALL: "small",

  MEDIUM: "medium",
});

export const PROJECT_STATUS_CHIP_DEFAULTS = Object.freeze({
  variant: "standard",

  size: "small",

  showIcon: true,

  showTooltip: true,

  showReadOnlyIndicator: true,

  showImmutableIndicator: true,

  unknownLabel: "Unknown status",

  unavailableLabel: "Status unavailable",
});

/* =========================================================
 * 3. Presentation states
 *
 * These are UI states, not project lifecycle statuses.
 * ======================================================= */

export const PROJECT_STATUS_PRESENTATION_STATES = Object.freeze({
  AVAILABLE: "available",

  UNKNOWN: "unknown",

  UNAVAILABLE: "unavailable",
});

/* =========================================================
 * 4. Semantic presentation tones
 *
 * Colors are resolved from the centralized Material UI
 * theme. No independent color palette is introduced.
 * ======================================================= */

export const PROJECT_STATUS_TONES = Object.freeze({
  DEFAULT: "default",

  PRIMARY: "primary",

  SECONDARY: "secondary",

  INFO: "info",

  SUCCESS: "success",

  WARNING: "warning",

  ERROR: "error",
});

const ALLOWED_TONES = Object.freeze(Object.values(PROJECT_STATUS_TONES));

/* =========================================================
 * 5. Presentation icon registry
 *
 * These identifiers describe visual icons only.
 *
 * Mapping project lifecycle statuses to these icons
 * remains the responsibility of the verified adapter.
 * ======================================================= */

export const PROJECT_STATUS_ICON_KEYS = Object.freeze({
  DRAFT: "draft",

  PROGRESS: "progress",

  REVIEW: "review",

  APPROVED: "approved",

  ARCHIVED: "archived",

  LOCKED: "locked",

  READ_ONLY: "read-only",

  UNKNOWN: "unknown",
});

const STATUS_ICONS = Object.freeze({
  [PROJECT_STATUS_ICON_KEYS.DRAFT]: EditOutlinedIcon,

  [PROJECT_STATUS_ICON_KEYS.PROGRESS]: PendingOutlinedIcon,

  [PROJECT_STATUS_ICON_KEYS.REVIEW]: RateReviewOutlinedIcon,

  [PROJECT_STATUS_ICON_KEYS.APPROVED]: VerifiedOutlinedIcon,

  [PROJECT_STATUS_ICON_KEYS.ARCHIVED]: ArchiveOutlinedIcon,

  [PROJECT_STATUS_ICON_KEYS.LOCKED]: LockOutlinedIcon,

  [PROJECT_STATUS_ICON_KEYS.READ_ONLY]: VisibilityOutlinedIcon,

  [PROJECT_STATUS_ICON_KEYS.UNKNOWN]: HelpOutlineOutlinedIcon,
});

/* =========================================================
 * 6. Component integration policy
 * ======================================================= */

export const PROJECT_STATUS_CHIP_POLICY = Object.freeze({
  presentationOnly: true,

  frontendOnly: true,

  backendAuthorized: false,

  allowStatusMutation: false,

  allowPermissionGrant: false,

  allowLifecycleTransition: false,

  allowUnverifiedStatusMapping: false,

  allowUnknownStatusAsApproved: false,

  requireVerifiedPresentationAdapter: true,

  useCentralizedTheme: true,

  useCommonStatusChipWhenConfigured: true,

  automatedTestsDeferred: true,
});

/* =========================================================
 * 7. Internal utilities
 * ======================================================= */

function isPlainObject(value) {
  if (value === null || typeof value !== "object") {
    return false;
  }

  const prototype = Object.getPrototypeOf(value);

  return prototype === Object.prototype || prototype === null;
}

function normalizeText(value, maximumLength = 160) {
  if (typeof value !== "string") {
    return "";
  }

  return value.trim().slice(0, maximumLength);
}

function normalizeVariant(variant) {
  return Object.values(PROJECT_STATUS_CHIP_VARIANTS).includes(variant)
    ? variant
    : PROJECT_STATUS_CHIP_DEFAULTS.variant;
}

function normalizeSize(size) {
  return Object.values(PROJECT_STATUS_CHIP_SIZES).includes(size)
    ? size
    : PROJECT_STATUS_CHIP_DEFAULTS.size;
}

function normalizeTone(tone) {
  return ALLOWED_TONES.includes(tone) ? tone : PROJECT_STATUS_TONES.DEFAULT;
}

function normalizeIconKey(iconKey) {
  return Object.prototype.hasOwnProperty.call(STATUS_ICONS, iconKey)
    ? iconKey
    : PROJECT_STATUS_ICON_KEYS.UNKNOWN;
}

function normalizeStatusIdentifier(status) {
  if (
    typeof status !== "string" ||
    status.trim() !== status ||
    status.length === 0 ||
    status.length > 100
  ) {
    return null;
  }

  return status;
}

/* =========================================================
 * 8. Existing source modules
 *
 * Namespace imports intentionally avoid guessing
 * unavailable named exports.
 *
 * These modules are passed to explicit integration
 * adapters after their actual contracts are inspected.
 * ======================================================= */

const SOURCE_MODULES = Object.freeze({
  commonStatusChip: CommonStatusChipModule,

  constants: ProjectConstantsModule,

  config: ProjectConfigModule,

  utils: ProjectUtilsModule,
});

export function getProjectStatusSourceModules() {
  return SOURCE_MODULES;
}

/* =========================================================
 * 9. Presentation adapter contract
 *
 * New component-level contract.
 *
 * resolveStatus receives:
 *
 * {
 *   status,
 *   sourceModules
 * }
 *
 * Expected response:
 *
 * {
 *   recognized: true,
 *   label: string,
 *   tone: string,
 *   iconKey: string,
 *   description: string
 * }
 *
 * For unknown statuses:
 *
 * {
 *   recognized: false
 * }
 *
 * resolveStatus must delegate to the actual centralized
 * project status registry and presentation utilities.
 *
 * The optional renderCommonStatusChip adapter receives
 * the existing common component module and normalized
 * presentation props.
 *
 * It must map those props to the actual StatusChip.jsx
 * contract without assuming its implementation.
 *
 * No adapter is automatically configured.
 * ======================================================= */

const registeredAdapters = new WeakSet();

export function createProjectStatusChipAdapter({
  resolveStatus,

  renderCommonStatusChip = null,
} = {}) {
  if (typeof resolveStatus !== "function") {
    throw new TypeError("A project status resolver is required.");
  }

  if (
    renderCommonStatusChip !== null &&
    typeof renderCommonStatusChip !== "function"
  ) {
    throw new TypeError("The common status chip renderer must be a function.");
  }

  const adapter = Object.freeze({
    resolveStatus,

    renderCommonStatusChip,
  });

  registeredAdapters.add(adapter);

  return adapter;
}

export function isProjectStatusChipAdapter(adapter) {
  return (
    adapter !== null &&
    typeof adapter === "object" &&
    registeredAdapters.has(adapter)
  );
}

/* =========================================================
 * 10. Safe fallback presentation
 *
 * Missing contracts must not be interpreted as a valid
 * project lifecycle status.
 * ======================================================= */

function createFallbackPresentation({
  state,

  label,

  description,
}) {
  return Object.freeze({
    state,

    recognized: false,

    status: null,

    label,

    description,

    tone: PROJECT_STATUS_TONES.DEFAULT,

    iconKey: PROJECT_STATUS_ICON_KEYS.UNKNOWN,
  });
}

function createUnknownPresentation() {
  return createFallbackPresentation({
    state: PROJECT_STATUS_PRESENTATION_STATES.UNKNOWN,

    label: PROJECT_STATUS_CHIP_DEFAULTS.unknownLabel,

    description: "The project status is missing or unrecognized.",
  });
}

function createUnavailablePresentation() {
  return createFallbackPresentation({
    state: PROJECT_STATUS_PRESENTATION_STATES.UNAVAILABLE,

    label: PROJECT_STATUS_CHIP_DEFAULTS.unavailableLabel,

    description: "The centralized project status contract is unavailable.",
  });
}

/* =========================================================
 * 11. Resolve centralized status presentation
 * ======================================================= */

export function resolveProjectStatusPresentation(
  status,

  { adapter = null } = {},
) {
  const normalizedStatus = normalizeStatusIdentifier(status);

  if (normalizedStatus === null) {
    return createUnknownPresentation();
  }

  if (!isProjectStatusChipAdapter(adapter)) {
    return createUnavailablePresentation();
  }

  try {
    const result = adapter.resolveStatus(
      Object.freeze({
        status: normalizedStatus,

        sourceModules: SOURCE_MODULES,
      }),
    );

    if (!isPlainObject(result)) {
      return createUnavailablePresentation();
    }

    if (result.recognized === false) {
      return createUnknownPresentation();
    }

    if (result.recognized !== true) {
      return createUnavailablePresentation();
    }

    const label = normalizeText(result.label);

    if (!label) {
      return createUnavailablePresentation();
    }

    return Object.freeze({
      state: PROJECT_STATUS_PRESENTATION_STATES.AVAILABLE,

      recognized: true,

      status: normalizedStatus,

      label,

      description: normalizeText(result.description, 300),

      tone: normalizeTone(result.tone),

      iconKey: normalizeIconKey(result.iconKey),
    });
  } catch {
    return createUnavailablePresentation();
  }
}

/* =========================================================
 * 12. Revision presentation indicators
 *
 * The component does not determine whether a project
 * is editable or whether a revision is immutable.
 *
 * Indicators must be supplied by the upstream
 * project permission and revision presentation layer.
 *
 * Missing values are not interpreted as write access.
 * ======================================================= */

export function resolveProjectStatusIndicators({
  readOnly,

  immutableRevision,

  showReadOnlyIndicator = true,

  showImmutableIndicator = true,
} = {}) {
  const indicators = [];

  if (immutableRevision === true && showImmutableIndicator === true) {
    indicators.push(
      Object.freeze({
        id: "immutable-revision",

        label: "Immutable revision",

        description: "This revision is marked as immutable.",

        iconKey: PROJECT_STATUS_ICON_KEYS.LOCKED,
      }),
    );
  }

  if (readOnly === true && showReadOnlyIndicator === true) {
    indicators.push(
      Object.freeze({
        id: "read-only",

        label: "Read-only",

        description: "This project is presented in read-only mode.",

        iconKey: PROJECT_STATUS_ICON_KEYS.READ_ONLY,
      }),
    );
  }

  return Object.freeze(indicators);
}

/* =========================================================
 * 13. Theme color resolution
 * ======================================================= */

export function resolveProjectStatusThemeColors(
  theme,

  tone,
) {
  const normalizedTone = normalizeTone(tone);

  const darkMode = theme.palette.mode === "dark";

  if (normalizedTone === PROJECT_STATUS_TONES.DEFAULT) {
    return {
      foreground: theme.palette.text.secondary,

      background: theme.palette.action.selected,

      border: theme.palette.divider,

      icon: theme.palette.text.secondary,

      filledBackground: theme.palette.action.selected,

      filledForeground: theme.palette.text.primary,
    };
  }

  const semanticPalette = theme.palette[normalizedTone];

  if (!semanticPalette?.main) {
    return resolveProjectStatusThemeColors(theme, PROJECT_STATUS_TONES.DEFAULT);
  }

  const main = semanticPalette.main;

  const foreground = darkMode
    ? (semanticPalette.light ?? main)
    : (semanticPalette.dark ?? main);

  return {
    foreground,

    background: alpha(main, darkMode ? 0.18 : 0.1),

    border: alpha(main, darkMode ? 0.4 : 0.28),

    icon: foreground,

    filledBackground: main,

    filledForeground:
      semanticPalette.contrastText ?? theme.palette.getContrastText(main),
  };
}

/* =========================================================
 * 14. Centralized component styles
 * ======================================================= */

export function createProjectStatusChipStyles({
  tone,

  variant,

  size,
} = {}) {
  const normalizedVariant = normalizeVariant(variant);

  const normalizedSize = normalizeSize(size);

  const compact = normalizedVariant === PROJECT_STATUS_CHIP_VARIANTS.COMPACT;

  const small = normalizedSize === PROJECT_STATUS_CHIP_SIZES.SMALL;

  return (theme) => {
    const colors = resolveProjectStatusThemeColors(theme, tone);

    const filled = normalizedVariant === PROJECT_STATUS_CHIP_VARIANTS.FILLED;

    const outlined =
      normalizedVariant === PROJECT_STATUS_CHIP_VARIANTS.OUTLINED;

    return {
      maxWidth: "100%",

      minWidth: 0,

      flexShrink: 0,

      height: compact
        ? theme.spacing(2.75)
        : small
          ? theme.spacing(3.25)
          : theme.spacing(4),

      borderRadius: theme.shape.borderRadius,

      fontFamily: theme.typography.fontFamily,

      fontSize: compact
        ? theme.typography.pxToRem(10)
        : theme.typography.pxToRem(11),

      fontWeight: theme.typography.fontWeightMedium,

      letterSpacing: "0.01em",

      color: filled ? colors.filledForeground : colors.foreground,

      backgroundColor: filled
        ? colors.filledBackground
        : outlined
          ? "transparent"
          : colors.background,

      border: "1px solid",

      borderColor: filled ? "transparent" : colors.border,

      cursor: "default",

      "& .MuiChip-label": {
        minWidth: 0,

        px: compact ? 0.75 : 1,

        overflow: "hidden",

        textOverflow: "ellipsis",

        whiteSpace: "nowrap",
      },

      "& .MuiChip-icon": {
        color: filled ? colors.filledForeground : colors.icon,

        fontSize: compact
          ? theme.typography.pxToRem(13)
          : theme.typography.pxToRem(15),

        marginLeft: theme.spacing(0.75),

        marginRight: 0,
      },

      "&:focus-visible": {
        outline: "2px solid",

        outlineColor: theme.palette.primary.main,

        outlineOffset: 2,
      },

      "@media (prefers-reduced-motion: reduce)": {
        transition: "none",
      },
    };
  };
}

/* =========================================================
 * 15. Status icon component
 * ======================================================= */

const ProjectStatusIcon = memo(function ProjectStatusIcon({
  iconKey,

  sx,
}) {
  const IconComponent = STATUS_ICONS[normalizeIconKey(iconKey)];

  return <IconComponent aria-hidden="true" focusable="false" sx={sx} />;
});

/* =========================================================
 * 16. Tooltip content
 * ======================================================= */

function ProjectStatusTooltipContent({
  presentation,

  indicators,
}) {
  return (
    <Stack spacing={0.75}>
      <Typography
        component="span"
        variant="caption"
        fontWeight={600}
        color="inherit"
      >
        {presentation.label}
      </Typography>

      {presentation.description && (
        <Typography component="span" variant="caption" color="inherit">
          {presentation.description}
        </Typography>
      )}

      {indicators.map((indicator) => (
        <Stack
          key={indicator.id}
          direction="row"
          spacing={0.75}
          alignItems="center"
        >
          <ProjectStatusIcon
            iconKey={indicator.iconKey}
            sx={{
              fontSize: "0.875rem",
            }}
          />

          <Typography component="span" variant="caption" color="inherit">
            {indicator.description}
          </Typography>
        </Stack>
      ))}
    </Stack>
  );
}

/* =========================================================
 * 17. Read-only and immutable revision indicator
 * ======================================================= */

const ProjectStatusIndicator = memo(function ProjectStatusIndicator({
  indicator,

  compact = false,
}) {
  return (
    <Box
      component="span"
      role="img"
      aria-label={indicator.label}
      sx={(theme) => ({
        display: "inline-flex",

        alignItems: "center",

        justifyContent: "center",

        flexShrink: 0,

        width: theme.spacing(compact ? 2.75 : 3.25),

        height: theme.spacing(compact ? 2.75 : 3.25),

        borderRadius: theme.shape.borderRadius,

        border: "1px solid",

        borderColor: theme.palette.divider,

        backgroundColor: theme.palette.action.hover,

        color: theme.palette.text.secondary,
      })}
    >
      <ProjectStatusIcon
        iconKey={indicator.iconKey}
        sx={{
          fontSize: compact ? "0.8125rem" : "0.9375rem",
        }}
      />
    </Box>
  );
});

/* =========================================================
 * 18. Native Material UI presentation fallback
 *
 * Used when the existing shared StatusChip renderer
 * has not been configured.
 *
 * This fallback does not resolve business statuses.
 * ======================================================= */

function NativeProjectStatusChip({
  presentation,

  variant,

  size,

  showIcon,

  sx,
}) {
  return (
    <Chip
      component="span"
      label={presentation.label}
      size={size}
      variant={
        variant === PROJECT_STATUS_CHIP_VARIANTS.OUTLINED
          ? "outlined"
          : "filled"
      }
      icon={
        showIcon ? (
          <ProjectStatusIcon iconKey={presentation.iconKey} />
        ) : undefined
      }
      sx={[
        createProjectStatusChipStyles({
          tone: presentation.tone,

          variant,

          size,
        }),

        ...(Array.isArray(sx) ? sx : sx ? [sx] : []),
      ]}
    />
  );
}

/* =========================================================
 * 19. Shared StatusChip integration
 *
 * renderCommonStatusChip is an explicit render adapter,
 * not a React component or hook.
 *
 * It must return a React element using the existing
 * StatusChip component and its inspected prop contract.
 *
 * No arbitrary event handlers or mutation callbacks
 * are forwarded.
 * ======================================================= */

function ProjectStatusChipRenderer({
  adapter,

  presentation,

  variant,

  size,

  showIcon,

  sx,
}) {
  if (
    presentation.recognized &&
    isProjectStatusChipAdapter(adapter) &&
    typeof adapter.renderCommonStatusChip === "function"
  ) {
    return adapter.renderCommonStatusChip({
      commonStatusChipModule: CommonStatusChipModule,

      presentation,

      variant,

      size,

      showIcon,

      icon: showIcon ? (
        <ProjectStatusIcon iconKey={presentation.iconKey} />
      ) : null,

      sx: [
        createProjectStatusChipStyles({
          tone: presentation.tone,

          variant,

          size,
        }),

        ...(Array.isArray(sx) ? sx : sx ? [sx] : []),
      ],
    });
  }

  return (
    <NativeProjectStatusChip
      presentation={presentation}
      variant={variant}
      size={size}
      showIcon={showIcon}
      sx={sx}
    />
  );
}

/* =========================================================
 * 20. Main ProjectStatusChip component
 *
 * Props:
 *
 * status:
 *   Centralized project status identifier.
 *
 * adapter:
 *   Explicit project status presentation adapter.
 *
 * variant:
 *   standard | compact | outlined | filled
 *
 * size:
 *   small | medium
 *
 * readOnly:
 *   Optional upstream read-only presentation state.
 *
 * immutableRevision:
 *   Optional upstream revision immutability state.
 *
 * showIcon:
 *   Display the status icon.
 *
 * showTooltip:
 *   Display accessible status information.
 *
 * showReadOnlyIndicator:
 *   Display the read-only indicator.
 *
 * showImmutableIndicator:
 *   Display the immutable revision indicator.
 *
 * announceChanges:
 *   Enable polite live-region announcements.
 *
 * sx:
 *   Optional chip presentation styles.
 *
 * containerSx:
 *   Optional outer container presentation styles.
 * ======================================================= */

const ProjectStatusChip = memo(
  forwardRef(function ProjectStatusChip(
    {
      status,

      adapter = null,

      variant = PROJECT_STATUS_CHIP_DEFAULTS.variant,

      size = PROJECT_STATUS_CHIP_DEFAULTS.size,

      readOnly,

      immutableRevision,

      showIcon = PROJECT_STATUS_CHIP_DEFAULTS.showIcon,

      showTooltip = PROJECT_STATUS_CHIP_DEFAULTS.showTooltip,

      showReadOnlyIndicator = PROJECT_STATUS_CHIP_DEFAULTS.showReadOnlyIndicator,

      showImmutableIndicator = PROJECT_STATUS_CHIP_DEFAULTS.showImmutableIndicator,

      announceChanges = false,

      sx,

      containerSx,
    },

    ref,
  ) {
    const normalizedVariant = normalizeVariant(variant);

    const normalizedSize = normalizeSize(size);

    const compact = normalizedVariant === PROJECT_STATUS_CHIP_VARIANTS.COMPACT;

    const presentation = resolveProjectStatusPresentation(
      status,

      { adapter },
    );

    const indicators = resolveProjectStatusIndicators({
      readOnly,

      immutableRevision,

      showReadOnlyIndicator,

      showImmutableIndicator,
    });

    const accessibleLabel = [
      `Project status: ${presentation.label}`,

      ...indicators.map((indicator) => indicator.label),
    ].join(". ");

    const content = (
      <Box
        ref={ref}
        component="span"
        role="group"
        aria-label={accessibleLabel}
        aria-live={announceChanges ? "polite" : undefined}
        aria-atomic={announceChanges ? true : undefined}
        tabIndex={showTooltip ? 0 : undefined}
        data-project-status-state={presentation.state}
        data-project-status={
          presentation.recognized ? presentation.status : undefined
        }
        sx={[
          (theme) => ({
            display: "inline-flex",

            alignItems: "center",

            verticalAlign: "middle",

            flexWrap: "wrap",

            maxWidth: "100%",

            minWidth: 0,

            gap: theme.spacing(compact ? 0.5 : 0.75),

            borderRadius: theme.shape.borderRadius,

            "&:focus-visible": {
              outline: "2px solid",

              outlineColor: theme.palette.primary.main,

              outlineOffset: 3,
            },
          }),

          ...(Array.isArray(containerSx)
            ? containerSx
            : containerSx
              ? [containerSx]
              : []),
        ]}
      >
        <ProjectStatusChipRenderer
          adapter={adapter}
          presentation={presentation}
          variant={normalizedVariant}
          size={normalizedSize}
          showIcon={showIcon === true}
          sx={sx}
        />

        {indicators.map((indicator) => (
          <ProjectStatusIndicator
            key={indicator.id}
            indicator={indicator}
            compact={compact}
          />
        ))}
      </Box>
    );

    if (!showTooltip) {
      return content;
    }

    return (
      <Tooltip
        describeChild
        arrow
        placement="top"
        enterDelay={300}
        enterTouchDelay={500}
        leaveTouchDelay={1500}
        title={
          <ProjectStatusTooltipContent
            presentation={presentation}
            indicators={indicators}
          />
        }
        slotProps={{
          tooltip: {
            sx: {
              maxWidth: 280,
            },
          },
        }}
      >
        {content}
      </Tooltip>
    );
  }),
);

ProjectStatusChip.displayName = "ProjectStatusChip";

/* =========================================================
 * 21. Compact status component
 * ======================================================= */

export const CompactProjectStatusChip = memo(
  function CompactProjectStatusChip(props) {
    return (
      <ProjectStatusChip
        {...props}
        variant={PROJECT_STATUS_CHIP_VARIANTS.COMPACT}
        size={PROJECT_STATUS_CHIP_SIZES.SMALL}
      />
    );
  },
);

/* =========================================================
 * 22. Outlined status component
 * ======================================================= */

export const OutlinedProjectStatusChip = memo(
  function OutlinedProjectStatusChip(props) {
    return (
      <ProjectStatusChip
        {...props}
        variant={PROJECT_STATUS_CHIP_VARIANTS.OUTLINED}
      />
    );
  },
);

/* =========================================================
 * 23. Filled status component
 * ======================================================= */

export const FilledProjectStatusChip = memo(
  function FilledProjectStatusChip(props) {
    return (
      <ProjectStatusChip
        {...props}
        variant={PROJECT_STATUS_CHIP_VARIANTS.FILLED}
      />
    );
  },
);

/* =========================================================
 * 24. Project status legend
 *
 * Status identifiers must be supplied by the centralized
 * registry through the parent component.
 *
 * No independent lifecycle status list is introduced.
 * ======================================================= */

export const ProjectStatusLegend = memo(function ProjectStatusLegend({
  statuses = [],

  adapter = null,

  variant = PROJECT_STATUS_CHIP_VARIANTS.COMPACT,

  showTitle = true,

  title = "Project statuses",

  sx,
}) {
  const normalizedStatuses = Array.isArray(statuses)
    ? [...new Set(statuses.map(normalizeStatusIdentifier).filter(Boolean))]
    : [];

  if (normalizedStatuses.length === 0) {
    return null;
  }

  return (
    <Stack spacing={1} sx={sx}>
      {showTitle && (
        <Typography variant="caption" color="text.secondary" fontWeight={600}>
          {title}
        </Typography>
      )}

      <Stack
        direction="row"
        flexWrap="wrap"
        alignItems="center"
        useFlexGap
        spacing={0.75}
      >
        {normalizedStatuses.map((status) => (
          <ProjectStatusChip
            key={status}
            status={status}
            adapter={adapter}
            variant={variant}
            showTooltip
          />
        ))}
      </Stack>
    </Stack>
  );
});

/* =========================================================
 * 25. Source contract inspection
 *
 * Export discovery does not establish signature
 * compatibility or successful integration.
 * ======================================================= */

function inspectModuleExports(module) {
  return Object.freeze(
    Object.keys(module)
      .sort()
      .map((name) =>
        Object.freeze({
          name,

          type: typeof module[name],
        }),
      ),
  );
}

export function inspectProjectStatusSourceContracts() {
  return Object.freeze({
    commonStatusChip: inspectModuleExports(CommonStatusChipModule),

    projectConstants: inspectModuleExports(ProjectConstantsModule),

    projectConfig: inspectModuleExports(ProjectConfigModule),

    projectUtils: inspectModuleExports(ProjectUtilsModule),

    signaturesVerified: false,

    runtimeVerified: false,
  });
}

/* =========================================================
 * 26. Integration blockers
 * ======================================================= */

export const PROJECT_STATUS_CHIP_INTEGRATION_BLOCKERS = Object.freeze([
  Object.freeze({
    id: "status-registry-contract",

    path: "web/src/features/projects/constants/projectConstants.js",

    severity: "blocking",

    message:
      "The exact centralized status registry structure requires source inspection.",
  }),

  Object.freeze({
    id: "status-config-contract",

    path: "web/src/features/projects/config/projectConfig.js",

    severity: "blocking",

    message:
      "Centralized status presentation configuration requires verified mapping.",
  }),

  Object.freeze({
    id: "status-utils-contract",

    path: "web/src/features/projects/utils/projectUtils.js",

    severity: "blocking",

    message:
      "Status label and chip presentation utility signatures remain unverified.",
  }),

  Object.freeze({
    id: "common-status-chip-contract",

    path: "web/src/components/common/StatusChip.jsx",

    severity: "integration",

    message:
      "Shared StatusChip prop signatures require inspection before configuring its render adapter.",
  }),

  Object.freeze({
    id: "project-schema",

    path: "web/src/schemas/project.schema.js",

    severity: "pending",

    message: "Step 3.1.3 remains deferred.",
  }),

  Object.freeze({
    id: "project-permissions",

    path: "web/src/features/projects/utils/projectPermissions.js",

    severity: "integration",

    message:
      "Read-only and immutable revision indicators require verified upstream presentation values.",
  }),

  Object.freeze({
    id: "runtime-verification",

    path: null,

    severity: "verification",

    message:
      "Light mode, dark mode, responsive layout, accessibility and production build remain unverified.",
  }),
]);

/* =========================================================
 * 27. Component diagnostics
 * ======================================================= */

export function getProjectStatusChipDiagnostics({ adapter = null } = {}) {
  const adapterConfigured = isProjectStatusChipAdapter(adapter);

  return Object.freeze({
    id: PROJECT_STATUS_CHIP_ID,

    version: PROJECT_STATUS_CHIP_VERSION,

    policy: PROJECT_STATUS_CHIP_POLICY,

    defaults: PROJECT_STATUS_CHIP_DEFAULTS,

    variants: PROJECT_STATUS_CHIP_VARIANTS,

    iconKeys: PROJECT_STATUS_ICON_KEYS,

    semanticTones: PROJECT_STATUS_TONES,

    integration: Object.freeze({
      presentationAdapterConfigured: adapterConfigured,

      commonStatusChipRendererConfigured:
        adapterConfigured &&
        typeof adapter.renderCommonStatusChip === "function",

      nativeMuiFallbackAvailable: true,

      centralizedThemeRequired: true,

      hardcodedColorPalette: false,

      independentStatusRegistry: false,

      lifecycleMutationImplemented: false,

      permissionGrantImplemented: false,

      readOnlyIndicatorsPresentationOnly: true,

      immutableIndicatorsPresentationOnly: true,
    }),

    contracts: inspectProjectStatusSourceContracts(),

    verification: Object.freeze({
      actualStatusContractsInspected: false,

      commonStatusChipSignatureVerified: false,

      adapterCompatibilityVerified: false,

      themeIntegrationRuntimeVerified: false,

      accessibilityRuntimeVerified: false,

      responsiveLayoutRuntimeVerified: false,

      projectSchemaVerified: false,

      backendAuthorizationVerified: false,

      productionBuildVerified: false,
    }),

    blockers: PROJECT_STATUS_CHIP_INTEGRATION_BLOCKERS,
  });
}

/* =========================================================
 * 28. Named and default exports
 * ======================================================= */

export { ProjectStatusChip };

export default ProjectStatusChip;

/* =========================================================
 * 29. Implementation decisions and limitations
 *
 * 01. Uses the existing Material UI theme provider.
 *
 * 02. No independent theme or hardcoded color palette.
 *
 * 03. Existing modules are imported as namespaces
 *     because exact named export contracts could not
 *     be recovered.
 *
 * 04. Introduces an explicit presentation adapter.
 *
 * 05. Adapter registration validates function presence,
 *     not the correctness or authority of its results.
 *
 * 06. No presentation adapter is configured by default.
 *
 * 07. Without an adapter, valid-looking status strings
 *     display "Status unavailable".
 *
 * 08. Missing or invalid status identifiers display
 *     "Unknown status".
 *
 * 09. Draft, In Progress, In Review, Approved and
 *     Archived labels and tones must be resolved from
 *     the existing centralized status registry.
 *
 * 10. Native Material UI Chip is used until the
 *     existing shared StatusChip renderer is configured.
 *
 * 11. Shared StatusChip rendering compatibility
 *     remains unverified.
 *
 * 12. Read-only and immutable revision indicators
 *     depend on upstream presentation values.
 *
 * 13. The absence of a read-only or immutable indicator
 *     does not imply that editing is permitted.
 *
 * 14. No status transitions, permission grants,
 *     revision mutations or repository calls.
 *
 * 15. No CAD or manufacturing certification claims.
 *
 * 16. Step 3.1.3 remains deferred.
 *
 * 17. No additional npm dependencies.
 *
 * 18. No test or spec files.
 *
 * 19. Previous source files remain unchanged.
 *
 * 20. Verification commands have not been executed.
 *
 * ======================================================= */

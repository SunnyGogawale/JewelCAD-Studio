/**
 * JewelCAD Studio
 * Phase 3 — Step 3.3.2
 *
 * Reusable jewellery category and type presentation.
 *
 * The previously delivered projectConstants.js contract
 * includes PROJECT_CATEGORIES, PROJECT_CATEGORY_METADATA
 * and getProjectCategoryLabel(category, fallback).
 *
 * Existing projectUtils.js category/type validation
 * signatures and shared StatusChip.jsx props could not
 * be fully recovered.
 *
 * Type validation and shared component integration
 * therefore require explicit presentation adapters.
 *
 * Step 3.1.3 remains deferred.
 * No repository, permission or lifecycle mutations.
 */

import { forwardRef, memo } from "react";

import { Box, Chip, Stack, SvgIcon, Tooltip, Typography } from "@mui/material";

import CategoryOutlinedIcon from "@mui/icons-material/CategoryOutlined";
import HelpOutlineOutlinedIcon from "@mui/icons-material/HelpOutlineOutlined";

import * as ProjectConstants from "../constants/projectConstants.js";
import * as ProjectConfig from "../config/projectConfig.js";
import * as ProjectUtils from "../utils/projectUtils.js";
import * as SharedStatusChip from "../../../components/common/StatusChip.jsx";

import {
  PROJECT_STATUS_CHIP_VARIANTS,
  PROJECT_STATUS_CHIP_SIZES,
  createProjectStatusChipStyles,
} from "./ProjectStatusChip.jsx";

/* =========================================================
 * 1. Component metadata
 * ======================================================= */

export const PROJECT_CATEGORY_CHIP_VERSION = "1.0.0";

export const PROJECT_CATEGORY_CHIP_ID = "jewelcad-project-category-chip";

/* =========================================================
 * 2. Shared presentation variants
 *
 * Reuse Step 3.3.1 presentation variants and sizes.
 * ======================================================= */

export const PROJECT_CATEGORY_CHIP_VARIANTS = PROJECT_STATUS_CHIP_VARIANTS;

export const PROJECT_CATEGORY_CHIP_SIZES = PROJECT_STATUS_CHIP_SIZES;

export const PROJECT_CATEGORY_CHIP_DEFAULTS = Object.freeze({
  variant: PROJECT_CATEGORY_CHIP_VARIANTS.STANDARD,

  size: PROJECT_CATEGORY_CHIP_SIZES.SMALL,

  showIcon: true,

  showType: true,

  showTooltip: true,

  typeDisplay: "separate",

  unknownCategoryLabel: "Unknown category",

  unavailableCategoryLabel: "Category unavailable",

  unknownTypeLabel: "Unknown type",

  unavailableTypeLabel: "Type unavailable",

  incompatibleTypeLabel: "Incompatible type",
});

/* =========================================================
 * 3. Presentation states
 *
 * These are UI states, not jewellery business categories.
 * ======================================================= */

export const PROJECT_CATEGORY_PRESENTATION_STATES = Object.freeze({
  AVAILABLE: "available",

  UNKNOWN: "unknown",

  UNAVAILABLE: "unavailable",

  INCOMPATIBLE: "incompatible",

  NOT_PROVIDED: "not-provided",
});

export const PROJECT_CATEGORY_TYPE_DISPLAY = Object.freeze({
  SEPARATE: "separate",

  INLINE: "inline",

  HIDDEN: "hidden",
});

const STATES = PROJECT_CATEGORY_PRESENTATION_STATES;

const VARIANTS = PROJECT_CATEGORY_CHIP_VARIANTS;

const SIZES = PROJECT_CATEGORY_CHIP_SIZES;

/* =========================================================
 * 4. Presentation policy
 * ======================================================= */

export const PROJECT_CATEGORY_CHIP_POLICY = Object.freeze({
  presentationOnly: true,

  frontendOnly: true,

  backendAuthorized: false,

  useCentralizedCategoryRegistry: true,

  duplicateCategoryRegistry: false,

  duplicateCompatibilityValidation: false,

  useCentralizedTheme: true,

  reuseStatusChipStyles: true,

  allowUnknownCategoryAsValid: false,

  allowUnverifiedTypeAsValid: false,

  allowCategoryMutation: false,

  allowTypeMutation: false,

  allowPermissionGrant: false,

  automatedTestsDeferred: true,
});

/* =========================================================
 * 5. Jewellery presentation icons
 *
 * SVG icons are decorative UI assets.
 *
 * They do not represent actual CAD geometry,
 * manufacturing models or dimensional accuracy.
 * ======================================================= */

export function RingCategoryIcon(props) {
  return (
    <SvgIcon {...props} viewBox="0 0 24 24">
      <g
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="12" cy="14.5" r="6.5" />

        <path d="M8 6 10 2.5h4L16 6l-4 3z" />

        <path d="M8 6h8M10 2.5 12 9l2-6.5" />
      </g>
    </SvgIcon>
  );
}

export function EarringCategoryIcon(props) {
  return (
    <SvgIcon {...props} viewBox="0 0 24 24">
      <g
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="7" cy="5" r="2" />

        <circle cx="17" cy="5" r="2" />

        <path d="M7 7v4M17 7v4" />

        <path d="m7 11-3.5 5L7 21l3.5-5z" />

        <path d="m17 11-3.5 5 3.5 5 3.5-5z" />
      </g>
    </SvgIcon>
  );
}

export function PendantCategoryIcon(props) {
  return (
    <SvgIcon {...props} viewBox="0 0 24 24">
      <g
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <ellipse cx="12" cy="5" rx="2" ry="3" />

        <path d="M12 8 6 13l6 9 6-9z" />

        <path d="M6 13h12M12 8v14" />
      </g>
    </SvgIcon>
  );
}

export function NecklaceCategoryIcon(props) {
  return (
    <SvgIcon {...props} viewBox="0 0 24 24">
      <g
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M4 3c0 7 2 12 8 14 6-2 8-7 8-14" />

        <path d="M7 3c0 5 1 9 5 11 4-2 5-6 5-11" />

        <path d="m12 16-3 3 3 3 3-3z" />
      </g>
    </SvgIcon>
  );
}

export function BraceletCategoryIcon(props) {
  return (
    <SvgIcon {...props} viewBox="0 0 24 24">
      <g
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="12" cy="4" r="2.5" />

        <circle cx="18" cy="7" r="2.5" />

        <circle cx="20" cy="13" r="2.5" />

        <circle cx="16" cy="19" r="2.5" />

        <circle cx="8" cy="19" r="2.5" />

        <circle cx="4" cy="13" r="2.5" />

        <circle cx="6" cy="7" r="2.5" />
      </g>
    </SvgIcon>
  );
}

export function BangleCategoryIcon(props) {
  return (
    <SvgIcon {...props} viewBox="0 0 24 24">
      <g
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <ellipse cx="12" cy="10" rx="9" ry="5.5" />

        <path d="M3 10v4c0 3 4 5.5 9 5.5s9-2.5 9-5.5v-4" />

        <ellipse cx="12" cy="10" rx="6.5" ry="3.25" />
      </g>
    </SvgIcon>
  );
}

/* =========================================================
 * 6. Visual presentation mapping
 *
 * This mapping contains icons and semantic theme tones
 * only. It is not used to validate categories.
 *
 * Category validity and labels are always resolved
 * through the centralized project constants.
 * ======================================================= */

const CATEGORY_VISUALS = Object.freeze({
  ring: Object.freeze({
    Icon: RingCategoryIcon,
    tone: "primary",
  }),

  earring: Object.freeze({
    Icon: EarringCategoryIcon,
    tone: "secondary",
  }),

  pendant: Object.freeze({
    Icon: PendantCategoryIcon,
    tone: "info",
  }),

  necklace: Object.freeze({
    Icon: NecklaceCategoryIcon,
    tone: "secondary",
  }),

  bracelet: Object.freeze({
    Icon: BraceletCategoryIcon,
    tone: "primary",
  }),

  bangle: Object.freeze({
    Icon: BangleCategoryIcon,
    tone: "info",
  }),
});

const DEFAULT_VISUAL = Object.freeze({
  Icon: CategoryOutlinedIcon,

  tone: "default",
});

const UNKNOWN_VISUAL = Object.freeze({
  Icon: HelpOutlineOutlinedIcon,

  tone: "default",
});

/* =========================================================
 * 7. Existing source modules
 * ======================================================= */

const SOURCE_MODULES = Object.freeze({
  constants: ProjectConstants,

  config: ProjectConfig,

  utils: ProjectUtils,

  sharedStatusChip: SharedStatusChip,
});

export function getProjectCategorySourceModules() {
  return SOURCE_MODULES;
}

/* =========================================================
 * 8. Internal presentation utilities
 * ======================================================= */

function normalizeIdentifier(value) {
  if (
    typeof value !== "string" ||
    value.length === 0 ||
    value.length > 100 ||
    value.trim() !== value
  ) {
    return null;
  }

  return value;
}

function normalizeLabel(value) {
  return typeof value === "string" ? value.trim().slice(0, 160) : "";
}

function normalizeVariant(value) {
  return Object.values(VARIANTS).includes(value)
    ? value
    : PROJECT_CATEGORY_CHIP_DEFAULTS.variant;
}

function normalizeSize(value) {
  return Object.values(SIZES).includes(value)
    ? value
    : PROJECT_CATEGORY_CHIP_DEFAULTS.size;
}

function normalizeTypeDisplay(value) {
  return Object.values(PROJECT_CATEGORY_TYPE_DISPLAY).includes(value)
    ? value
    : PROJECT_CATEGORY_CHIP_DEFAULTS.typeDisplay;
}

function normalizeSx(value) {
  if (!value) {
    return [];
  }

  return Array.isArray(value) ? value : [value];
}

function getCategoryVisual(category) {
  return Object.prototype.hasOwnProperty.call(CATEGORY_VISUALS, category)
    ? CATEGORY_VISUALS[category]
    : DEFAULT_VISUAL;
}

/* =========================================================
 * 9. Centralized category contract inspection
 *
 * The category label function is recovered from the
 * previously delivered projectConstants.js source.
 *
 * Actual local runtime compatibility remains unverified.
 * ======================================================= */

export function inspectProjectCategoryContracts() {
  return Object.freeze({
    categoryRegistryAvailable:
      ProjectConstants.PROJECT_CATEGORIES !== undefined,

    categoryMetadataAvailable:
      ProjectConstants.PROJECT_CATEGORY_METADATA !== undefined,

    categoryLabelResolverAvailable:
      typeof ProjectConstants.getProjectCategoryLabel === "function",

    projectConfigAvailable: Object.keys(ProjectConfig).length > 0,

    projectUtilsAvailable: Object.keys(ProjectUtils).length > 0,

    sharedStatusChipAvailable: SharedStatusChip.default !== undefined,

    sharedStylesAvailable: typeof createProjectStatusChipStyles === "function",

    localSourceVerified: false,

    typeValidationSignatureVerified: false,

    sharedStatusChipPropsVerified: false,
  });
}

/* =========================================================
 * 10. Optional presentation adapter
 *
 * Only one adapter contract is introduced.
 *
 * resolveType:
 *   Delegates category/type compatibility and labels
 *   to the existing project utilities.
 *
 * renderChip:
 *   Optional renderer for the existing shared
 *   StatusChip.jsx after its props are verified.
 *
 * Neither function grants permissions or changes data.
 * ======================================================= */

export function createProjectCategoryChipAdapter({
  resolveType = null,

  renderChip = null,
} = {}) {
  if (resolveType !== null && typeof resolveType !== "function") {
    throw new TypeError("resolveType must be a function.");
  }

  if (renderChip !== null && typeof renderChip !== "function") {
    throw new TypeError("renderChip must be a function.");
  }

  return Object.freeze({
    resolveType,

    renderChip,
  });
}

/* =========================================================
 * 11. Category fallback presentation
 * ======================================================= */

function createCategoryFallback(state, label, description) {
  return Object.freeze({
    state,

    recognized: false,

    category: null,

    label,

    description,

    tone: UNKNOWN_VISUAL.tone,

    Icon: UNKNOWN_VISUAL.Icon,
  });
}

/* =========================================================
 * 12. Centralized category label resolution
 *
 * No locally maintained category label registry.
 *
 * The fallback argument distinguishes unresolved
 * category labels from recognized category labels.
 * ======================================================= */

export function resolveProjectCategoryPresentation(category) {
  const normalizedCategory = normalizeIdentifier(category);

  if (normalizedCategory === null) {
    return createCategoryFallback(
      STATES.UNKNOWN,

      PROJECT_CATEGORY_CHIP_DEFAULTS.unknownCategoryLabel,

      "The jewellery category is missing or invalid.",
    );
  }

  const resolveLabel = ProjectConstants.getProjectCategoryLabel;

  if (typeof resolveLabel !== "function") {
    return createCategoryFallback(
      STATES.UNAVAILABLE,

      PROJECT_CATEGORY_CHIP_DEFAULTS.unavailableCategoryLabel,

      "The centralized category label resolver is unavailable.",
    );
  }

  /*
   * Unique fallback marker used only to detect an
   * unresolved centralized label.
   */

  const fallbackMarker = "__JEWELCAD_UNKNOWN_CATEGORY__";

  try {
    const resolvedLabel = resolveLabel(normalizedCategory, fallbackMarker);

    if (resolvedLabel === fallbackMarker || !normalizeLabel(resolvedLabel)) {
      return createCategoryFallback(
        STATES.UNKNOWN,

        PROJECT_CATEGORY_CHIP_DEFAULTS.unknownCategoryLabel,

        "The category is not recognized by the centralized registry.",
      );
    }

    const visual = getCategoryVisual(normalizedCategory);

    return Object.freeze({
      state: STATES.AVAILABLE,

      recognized: true,

      category: normalizedCategory,

      label: normalizeLabel(resolvedLabel),

      description: `Jewellery category: ${normalizeLabel(resolvedLabel)}`,

      tone: visual.tone,

      Icon: visual.Icon,
    });
  } catch {
    return createCategoryFallback(
      STATES.UNAVAILABLE,

      PROJECT_CATEGORY_CHIP_DEFAULTS.unavailableCategoryLabel,

      "The centralized category contract could not be resolved.",
    );
  }
}

/* =========================================================
 * 13. Type fallback presentation
 * ======================================================= */

function createTypeFallback(state, label, description) {
  return Object.freeze({
    state,

    recognized: false,

    compatible: false,

    type: null,

    label,

    description,
  });
}

/* =========================================================
 * 14. Centralized category/type compatibility
 *
 * Expected adapter response:
 *
 * {
 *   recognized: true,
 *   compatible: true,
 *   label: string
 * }
 *
 * For an unknown type:
 *
 * {
 *   recognized: false
 * }
 *
 * For an incompatible type:
 *
 * {
 *   recognized: true,
 *   compatible: false
 * }
 *
 * The adapter must use existing centralized utilities.
 *
 * No independent compatibility rules are implemented.
 * ======================================================= */

export function resolveProjectTypePresentation({
  categoryPresentation,

  type,

  adapter = null,
} = {}) {
  if (type === null || type === undefined || type === "") {
    return createTypeFallback(
      STATES.NOT_PROVIDED,

      "",

      "",
    );
  }

  const normalizedType = normalizeIdentifier(type);

  if (normalizedType === null) {
    return createTypeFallback(
      STATES.UNKNOWN,

      PROJECT_CATEGORY_CHIP_DEFAULTS.unknownTypeLabel,

      "The jewellery type identifier is invalid.",
    );
  }

  if (categoryPresentation?.recognized !== true) {
    return createTypeFallback(
      STATES.UNAVAILABLE,

      PROJECT_CATEGORY_CHIP_DEFAULTS.unavailableTypeLabel,

      "A recognized category is required before resolving its type.",
    );
  }

  if (typeof adapter?.resolveType !== "function") {
    return createTypeFallback(
      STATES.UNAVAILABLE,

      PROJECT_CATEGORY_CHIP_DEFAULTS.unavailableTypeLabel,

      "The centralized type validation adapter is not configured.",
    );
  }

  try {
    const result = adapter.resolveType({
      category: categoryPresentation.category,

      type: normalizedType,

      sourceModules: SOURCE_MODULES,
    });

    if (result?.recognized === false) {
      return createTypeFallback(
        STATES.UNKNOWN,

        PROJECT_CATEGORY_CHIP_DEFAULTS.unknownTypeLabel,

        "The jewellery type is not recognized.",
      );
    }

    if (result?.recognized === true && result.compatible === false) {
      return createTypeFallback(
        STATES.INCOMPATIBLE,

        PROJECT_CATEGORY_CHIP_DEFAULTS.incompatibleTypeLabel,

        "The selected jewellery type is incompatible with this category.",
      );
    }

    if (
      result?.recognized !== true ||
      result.compatible !== true ||
      !normalizeLabel(result.label)
    ) {
      return createTypeFallback(
        STATES.UNAVAILABLE,

        PROJECT_CATEGORY_CHIP_DEFAULTS.unavailableTypeLabel,

        "The type presentation contract returned an incomplete result.",
      );
    }

    return Object.freeze({
      state: STATES.AVAILABLE,

      recognized: true,

      compatible: true,

      type: normalizedType,

      label: normalizeLabel(result.label),

      description: `Jewellery type: ${normalizeLabel(result.label)}`,
    });
  } catch {
    return createTypeFallback(
      STATES.UNAVAILABLE,

      PROJECT_CATEGORY_CHIP_DEFAULTS.unavailableTypeLabel,

      "The centralized jewellery type could not be resolved.",
    );
  }
}

/* =========================================================
 * 15. Combined presentation model
 * ======================================================= */

export function resolveProjectCategoryChipPresentation({
  category,

  type,

  adapter = null,
} = {}) {
  const categoryPresentation = resolveProjectCategoryPresentation(category);

  const typePresentation = resolveProjectTypePresentation({
    categoryPresentation,

    type,

    adapter,
  });

  return Object.freeze({
    category: categoryPresentation,

    type: typePresentation,
  });
}

/* =========================================================
 * 16. Shared chip styles
 *
 * Reuse the centralized visual styling already
 * implemented in ProjectStatusChip.jsx.
 *
 * No duplicate theme color resolution.
 * ======================================================= */

function createCategoryChipSx({
  tone,

  variant,

  size,

  sx,
}) {
  return [
    createProjectStatusChipStyles({
      tone,

      variant,

      size,
    }),

    {
      maxWidth: "100%",

      minWidth: 0,

      flexShrink: 1,
    },

    ...normalizeSx(sx),
  ];
}

/* =========================================================
 * 17. Jewellery category icon
 * ======================================================= */

const ProjectCategoryIcon = memo(function ProjectCategoryIcon({
  presentation,

  sx,
}) {
  const Icon = presentation.Icon ?? HelpOutlineOutlinedIcon;

  return <Icon aria-hidden="true" focusable="false" sx={sx} />;
});

/* =========================================================
 * 18. Native and shared chip renderer
 *
 * Existing StatusChip.jsx is used only when its
 * verified rendering adapter is supplied.
 *
 * Otherwise, native Material UI Chip is used.
 * ======================================================= */

function CategoryChipRenderer({
  label,

  presentation,

  variant,

  size,

  showIcon,

  adapter,

  sx,
}) {
  const icon = showIcon ? (
    <ProjectCategoryIcon presentation={presentation} />
  ) : undefined;

  const chipSx = createCategoryChipSx({
    tone: presentation.tone,

    variant,

    size,

    sx,
  });

  if (presentation.recognized && typeof adapter?.renderChip === "function") {
    return adapter.renderChip({
      sourceModule: SharedStatusChip,

      presentation,

      label,

      icon,

      variant,

      size,

      sx: chipSx,
    });
  }

  return (
    <Chip
      component="span"
      label={label}
      icon={icon}
      size={size}
      variant={variant === VARIANTS.OUTLINED ? "outlined" : "filled"}
      sx={chipSx}
    />
  );
}

/* =========================================================
 * 19. Optional type indicator
 * ======================================================= */

const ProjectCategoryTypeIndicator = memo(
  function ProjectCategoryTypeIndicator({
    presentation,

    variant,

    size,

    sx,
  }) {
    if (presentation.state === STATES.NOT_PROVIDED) {
      return null;
    }

    const isIncompatible = presentation.state === STATES.INCOMPATIBLE;

    const isUnknown = presentation.state === STATES.UNKNOWN;

    const tone = isIncompatible ? "error" : isUnknown ? "warning" : "default";

    return (
      <Chip
        component="span"
        label={presentation.label}
        size={size}
        variant="outlined"
        icon={
          presentation.recognized ? undefined : (
            <HelpOutlineOutlinedIcon aria-hidden="true" />
          )
        }
        sx={createCategoryChipSx({
          tone,

          variant:
            variant === VARIANTS.COMPACT ? VARIANTS.COMPACT : VARIANTS.OUTLINED,

          size,

          sx,
        })}
      />
    );
  },
);

/* =========================================================
 * 20. Accessible tooltip
 * ======================================================= */

function ProjectCategoryTooltipContent({
  presentation,

  showType,
}) {
  return (
    <Stack spacing={0.75}>
      <Typography
        component="span"
        variant="caption"
        fontWeight={600}
        color="inherit"
      >
        {presentation.category.label}
      </Typography>

      <Typography component="span" variant="caption" color="inherit">
        {presentation.category.description}
      </Typography>

      {showType && presentation.type.state !== STATES.NOT_PROVIDED && (
        <Box>
          <Typography
            component="span"
            variant="caption"
            fontWeight={600}
            color="inherit"
            sx={{
              display: "block",
            }}
          >
            {presentation.type.label}
          </Typography>

          <Typography component="span" variant="caption" color="inherit">
            {presentation.type.description}
          </Typography>
        </Box>
      )}
    </Stack>
  );
}

/* =========================================================
 * 21. Main ProjectCategoryChip component
 *
 * Props:
 *
 * category:
 *   Centralized jewellery category identifier.
 *
 * type:
 *   Optional centralized jewellery type identifier.
 *
 * adapter:
 *   Optional verified type/shared renderer adapter.
 *
 * variant:
 *   standard | compact | outlined | filled
 *
 * size:
 *   small | medium
 *
 * typeDisplay:
 *   separate | inline | hidden
 *
 * showIcon:
 *   Display decorative jewellery icon.
 *
 * showType:
 *   Display optional jewellery type information.
 *
 * showTooltip:
 *   Enable accessible tooltip.
 *
 * sx:
 *   Category chip presentation overrides.
 *
 * typeSx:
 *   Separate type chip presentation overrides.
 *
 * containerSx:
 *   Outer container presentation overrides.
 * ======================================================= */

const ProjectCategoryChip = memo(
  forwardRef(function ProjectCategoryChip(
    {
      category,

      type = null,

      adapter = null,

      variant = PROJECT_CATEGORY_CHIP_DEFAULTS.variant,

      size = PROJECT_CATEGORY_CHIP_DEFAULTS.size,

      showIcon = PROJECT_CATEGORY_CHIP_DEFAULTS.showIcon,

      showType = PROJECT_CATEGORY_CHIP_DEFAULTS.showType,

      showTooltip = PROJECT_CATEGORY_CHIP_DEFAULTS.showTooltip,

      typeDisplay = PROJECT_CATEGORY_CHIP_DEFAULTS.typeDisplay,

      announceChanges = false,

      sx,

      typeSx,

      containerSx,
    },

    ref,
  ) {
    const normalizedVariant = normalizeVariant(variant);

    const normalizedSize = normalizeSize(size);

    const normalizedTypeDisplay = normalizeTypeDisplay(typeDisplay);

    const compact = normalizedVariant === VARIANTS.COMPACT;

    const presentation = resolveProjectCategoryChipPresentation({
      category,

      type,

      adapter,
    });

    const shouldShowType =
      showType === true &&
      normalizedTypeDisplay !== PROJECT_CATEGORY_TYPE_DISPLAY.HIDDEN &&
      presentation.type.state !== STATES.NOT_PROVIDED;

    const inlineType =
      shouldShowType &&
      normalizedTypeDisplay === PROJECT_CATEGORY_TYPE_DISPLAY.INLINE &&
      presentation.type.compatible === true;

    /*
     * Unknown, unavailable and incompatible types
     * remain separate indicators so they cannot be
     * mistaken for recognized category labels.
     */

    const categoryLabel = inlineType
      ? `${presentation.category.label} · ${presentation.type.label}`
      : presentation.category.label;

    const accessibleLabel = [
      `Jewellery category: ${presentation.category.label}`,

      ...(shouldShowType ? [`Jewellery type: ${presentation.type.label}`] : []),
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
        data-project-category={
          presentation.category.recognized
            ? presentation.category.category
            : undefined
        }
        data-category-state={presentation.category.state}
        data-type-state={presentation.type.state}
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

          ...normalizeSx(containerSx),
        ]}
      >
        <CategoryChipRenderer
          label={categoryLabel}
          presentation={presentation.category}
          variant={normalizedVariant}
          size={normalizedSize}
          showIcon={showIcon === true}
          adapter={adapter}
          sx={sx}
        />

        {shouldShowType && !inlineType && (
          <ProjectCategoryTypeIndicator
            presentation={presentation.type}
            variant={normalizedVariant}
            size={normalizedSize}
            sx={typeSx}
          />
        )}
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
          <ProjectCategoryTooltipContent
            presentation={presentation}
            showType={shouldShowType}
          />
        }
        slotProps={{
          tooltip: {
            sx: {
              maxWidth: 300,
            },
          },
        }}
      >
        {content}
      </Tooltip>
    );
  }),
);

ProjectCategoryChip.displayName = "ProjectCategoryChip";

/* =========================================================
 * 22. Compact category chip
 * ======================================================= */

export const CompactProjectCategoryChip = memo(
  function CompactProjectCategoryChip(props) {
    return (
      <ProjectCategoryChip
        {...props}
        variant={VARIANTS.COMPACT}
        size={SIZES.SMALL}
      />
    );
  },
);

/* =========================================================
 * 23. Outlined category chip
 * ======================================================= */

export const OutlinedProjectCategoryChip = memo(
  function OutlinedProjectCategoryChip(props) {
    return <ProjectCategoryChip {...props} variant={VARIANTS.OUTLINED} />;
  },
);

/* =========================================================
 * 24. Filled category chip
 * ======================================================= */

export const FilledProjectCategoryChip = memo(
  function FilledProjectCategoryChip(props) {
    return <ProjectCategoryChip {...props} variant={VARIANTS.FILLED} />;
  },
);

/* =========================================================
 * 25. Category and type chip
 * ======================================================= */

export const ProjectCategoryTypeChip = memo(
  function ProjectCategoryTypeChip(props) {
    return (
      <ProjectCategoryChip
        {...props}
        showType
        typeDisplay={PROJECT_CATEGORY_TYPE_DISPLAY.INLINE}
      />
    );
  },
);

/* =========================================================
 * 26. Centralized category legend
 *
 * Category identifiers are supplied by the parent
 * using the existing centralized category registry.
 *
 * The decorative icon mapping is never used as
 * the authoritative category list.
 * ======================================================= */

export const ProjectCategoryLegend = memo(function ProjectCategoryLegend({
  categories = [],

  adapter = null,

  variant = VARIANTS.COMPACT,

  showTitle = true,

  title = "Jewellery categories",

  showTooltip = true,

  sx,
}) {
  const normalizedCategories = Array.isArray(categories)
    ? [...new Set(categories.map(normalizeIdentifier).filter(Boolean))]
    : [];

  if (normalizedCategories.length === 0) {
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
        spacing={0.75}
        alignItems="center"
        flexWrap="wrap"
        useFlexGap
      >
        {normalizedCategories.map((category) => (
          <ProjectCategoryChip
            key={category}
            category={category}
            adapter={adapter}
            variant={variant}
            showTooltip={showTooltip}
            showType={false}
          />
        ))}
      </Stack>
    </Stack>
  );
});

/* =========================================================
 * 27. Integration blockers
 * ======================================================= */

export const PROJECT_CATEGORY_CHIP_INTEGRATION_BLOCKERS = Object.freeze([
  Object.freeze({
    id: "category-runtime-contract",

    path: "web/src/features/projects/constants/projectConstants.js",

    severity: "verification",

    message:
      "The recovered centralized category label contract requires local runtime verification.",
  }),

  Object.freeze({
    id: "type-validation-contract",

    path: "web/src/features/projects/utils/projectUtils.js",

    severity: "blocking",

    message:
      "Exact category/type compatibility and type label signatures require inspection before adapter configuration.",
  }),

  Object.freeze({
    id: "category-config-contract",

    path: "web/src/features/projects/config/projectConfig.js",

    severity: "integration",

    message:
      "Category-specific presentation configuration has not been verified.",
  }),

  Object.freeze({
    id: "shared-status-chip",

    path: "web/src/components/common/StatusChip.jsx",

    severity: "integration",

    message:
      "The shared StatusChip renderer requires its actual prop contract.",
  }),

  Object.freeze({
    id: "project-schema",

    path: "web/src/schemas/project.schema.js",

    severity: "pending",

    message: "Step 3.1.3 remains deferred.",
  }),

  Object.freeze({
    id: "runtime-verification",

    path: null,

    severity: "verification",

    message:
      "Rendering, responsive behavior, accessibility and production build remain unverified.",
  }),
]);

/* =========================================================
 * 28. Component diagnostics
 * ======================================================= */

export function getProjectCategoryChipDiagnostics({ adapter = null } = {}) {
  const contracts = inspectProjectCategoryContracts();

  return Object.freeze({
    id: PROJECT_CATEGORY_CHIP_ID,

    version: PROJECT_CATEGORY_CHIP_VERSION,

    defaults: PROJECT_CATEGORY_CHIP_DEFAULTS,

    policy: PROJECT_CATEGORY_CHIP_POLICY,

    contracts,

    integration: Object.freeze({
      centralizedCategoryLabelResolverAvailable:
        contracts.categoryLabelResolverAvailable,

      typeAdapterConfigured: typeof adapter?.resolveType === "function",

      sharedChipRendererConfigured: typeof adapter?.renderChip === "function",

      sharedProjectStatusStylesReused: true,

      nativeMuiFallbackAvailable: true,

      jewelleryIconCount: Object.keys(CATEGORY_VISUALS).length,

      independentCategoryRegistry: false,

      hardcodedColorPalette: false,

      categoryMutationImplemented: false,

      typeMutationImplemented: false,
    }),

    verification: Object.freeze({
      previousCategoryLabelContractRecovered: true,

      localCategoryContractVerified: false,

      typeCompatibilityAdapterVerified: false,

      sharedChipRendererVerified: false,

      lightModeRuntimeVerified: false,

      darkModeRuntimeVerified: false,

      accessibilityRuntimeVerified: false,

      responsiveLayoutRuntimeVerified: false,

      projectSchemaVerified: false,

      productionBuildVerified: false,
    }),

    blockers: PROJECT_CATEGORY_CHIP_INTEGRATION_BLOCKERS,
  });
}

/* =========================================================
 * 29. Named and default exports
 * ======================================================= */

export { ProjectCategoryChip };

export default ProjectCategoryChip;

/* =========================================================
 * 30. Implementation decisions and limitations
 *
 * 01. Reuses the existing centralized category label
 *     function recovered from projectConstants.js.
 *
 * 02. Reuses presentation variants, sizes and styles
 *     from ProjectStatusChip.jsx.
 *
 * 03. Six decorative jewellery icons are implemented
 *     locally using Material UI SvgIcon.
 *
 * 04. The icon mapping is presentation-only and does
 *     not establish category validity.
 *
 * 05. Semantic tones are presentation decisions,
 *     not jewellery business rules.
 *
 * 06. Custom and other centrally recognized categories
 *     use a generic category icon.
 *
 * 07. Category resolution depends on the centralized
 *     label resolver honoring its fallback argument.
 *
 * 08. Actual local source and runtime compatibility
 *     have not been verified.
 *
 * 09. Type labels and compatibility require an explicit
 *     adapter because exact utility signatures could
 *     not be recovered.
 *
 * 10. Without the type adapter, a supplied type displays
 *     "Type unavailable".
 *
 * 11. The adapter is a presentation integration
 *     contract, not an authorization boundary.
 *
 * 12. Native Material UI Chip is used until the
 *     shared StatusChip renderer is configured.
 *
 * 13. No category/type mutations or permission grants.
 *
 * 14. No additional theme provider or color palette.
 *
 * 15. No additional npm dependencies.
 *
 * 16. No backend implementation.
 *
 * 17. No test or spec files.
 *
 * 18. Step 3.1.3 remains deferred.
 *
 * 19. Previous source files remain unchanged.
 *
 * 20. Verification commands have not been executed.
 *
 * ======================================================= */

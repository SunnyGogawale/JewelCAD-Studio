/**
 * JewelCAD Studio
 * Phase 3 — Step 3.3.3
 *
 * Reusable jewellery project card.
 *
 * Presentation-only component.
 *
 * Integration notes:
 * - ProjectStatusChip and ProjectCategoryChip contracts
 *   are reused from Steps 3.3.1 and 3.3.2.
 * - Raw project record and permission utility signatures
 *   are not fully available for verification.
 * - A normalized presentation model is accepted instead
 *   of guessing repository record fields.
 * - Navigation requires explicit upstream action decisions.
 * - Preview URLs must be supplied by the authorized parent.
 * - Step 3.1.3 remains deferred.
 * - Runtime verification has not been performed.
 */

import { forwardRef, memo, useId, useState } from "react";

import {
  Box,
  Button,
  Card,
  CardActions,
  CardContent,
  Chip,
  Divider,
  Skeleton,
  Stack,
  Tooltip,
  Typography,
} from "@mui/material";

import { alpha } from "@mui/material/styles";

import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import ArchitectureOutlinedIcon from "@mui/icons-material/ArchitectureOutlined";
import CalendarTodayOutlinedIcon from "@mui/icons-material/CalendarTodayOutlined";
import CategoryOutlinedIcon from "@mui/icons-material/CategoryOutlined";
import DiamondOutlinedIcon from "@mui/icons-material/DiamondOutlined";
import HistoryOutlinedIcon from "@mui/icons-material/HistoryOutlined";
import ImageNotSupportedOutlinedIcon from "@mui/icons-material/ImageNotSupportedOutlined";
import LayersOutlinedIcon from "@mui/icons-material/LayersOutlined";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import ScienceOutlinedIcon from "@mui/icons-material/ScienceOutlined";
import UpdateOutlinedIcon from "@mui/icons-material/UpdateOutlined";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";

import * as ProjectConstants from "../constants/projectConstants.js";
import * as ProjectConfig from "../config/projectConfig.js";
import * as ProjectUtils from "../utils/projectUtils.js";
import * as ProjectPermissions from "../utils/projectPermissions.js";

import ProjectStatusChip from "./ProjectStatusChip.jsx";

import ProjectCategoryChip, {
  RingCategoryIcon,
  EarringCategoryIcon,
  PendantCategoryIcon,
  NecklaceCategoryIcon,
  BraceletCategoryIcon,
  BangleCategoryIcon,
} from "./ProjectCategoryChip.jsx";

/* =========================================================
 * 1. Component metadata
 * ======================================================= */

export const PROJECT_CARD_VERSION = "1.0.0";

export const PROJECT_CARD_ID = "jewelcad-project-card";

/* =========================================================
 * 2. Presentation configuration
 * ======================================================= */

export const PROJECT_CARD_VARIANTS = Object.freeze({
  STANDARD: "standard",
  COMPACT: "compact",
  OUTLINED: "outlined",
});

export const PROJECT_CARD_DEFAULTS = Object.freeze({
  variant: "standard",

  previewAspectRatio: "16 / 10",

  compactPreviewAspectRatio: "16 / 9",

  showDescription: true,

  showPreview: true,

  showMaterial: true,

  showGemstones: true,

  showRevision: true,

  showVersion: true,

  showCreatedDate: true,

  showUpdatedDate: true,

  showActions: true,

  showMockIndicator: true,

  showDisabledActions: true,

  maximumVisibleGemstones: 2,

  maximumDescriptionLength: 240,

  maximumTitleLength: 160,

  emptyValue: "—",

  unnamedProject: "Unnamed project",
});

/* =========================================================
 * 3. Component policy
 * ======================================================= */

export const PROJECT_CARD_POLICY = Object.freeze({
  presentationOnly: true,

  frontendOnly: true,

  backendAuthorized: false,

  repositoryCalls: false,

  permissionGrants: false,

  projectMutations: false,

  lifecycleMutations: false,

  cadGeometryGeneration: false,

  manufacturingCertification: false,

  requireExplicitActionDecision: true,

  requireExplicitPreviewApproval: true,

  allowAutomaticNavigation: false,

  allowAutomaticExternalPreview: false,

  useCentralizedTheme: true,

  automatedTestsDeferred: true,
});

/* =========================================================
 * 4. Presentation states
 * ======================================================= */

export const PROJECT_CARD_STATES = Object.freeze({
  READY: "ready",

  LOADING: "loading",

  UNAVAILABLE: "unavailable",
});

export const PROJECT_CARD_ACTIONS = Object.freeze({
  VIEW_DETAILS: "view-details",

  OPEN_WORKSPACE: "open-workspace",
});

const ACTIONS = PROJECT_CARD_ACTIONS;

const VARIANTS = PROJECT_CARD_VARIANTS;

const DEFAULTS = PROJECT_CARD_DEFAULTS;

/* =========================================================
 * 5. Existing source modules
 *
 * Namespace imports avoid assuming unavailable
 * named exports.
 *
 * These modules are exposed for verified integration
 * with the existing project presentation utilities.
 * ======================================================= */

const SOURCE_MODULES = Object.freeze({
  constants: ProjectConstants,

  config: ProjectConfig,

  utils: ProjectUtils,

  permissions: ProjectPermissions,
});

export function getProjectCardSourceModules() {
  return SOURCE_MODULES;
}

/* =========================================================
 * 6. Decorative category illustration mapping
 *
 * Reuses existing category icons.
 *
 * This mapping is not a category validation registry.
 * ======================================================= */

const CATEGORY_ILLUSTRATIONS = Object.freeze({
  ring: RingCategoryIcon,

  earring: EarringCategoryIcon,

  pendant: PendantCategoryIcon,

  necklace: NecklaceCategoryIcon,

  bracelet: BraceletCategoryIcon,

  bangle: BangleCategoryIcon,
});

function getCategoryIllustration(category) {
  return Object.prototype.hasOwnProperty.call(CATEGORY_ILLUSTRATIONS, category)
    ? CATEGORY_ILLUSTRATIONS[category]
    : CategoryOutlinedIcon;
}

/* =========================================================
 * 7. Internal presentation utilities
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

function normalizeIdentifier(value) {
  if (
    typeof value !== "string" ||
    value.length === 0 ||
    value.length > 256 ||
    value.trim() !== value
  ) {
    return null;
  }

  return value;
}

function normalizeDisplayValue(value) {
  if (typeof value === "number" && Number.isFinite(value)) {
    return String(value);
  }

  return normalizeText(value);
}

function normalizeVariant(value) {
  return Object.values(VARIANTS).includes(value) ? value : DEFAULTS.variant;
}

function normalizeSx(value) {
  if (!value) {
    return [];
  }

  return Array.isArray(value) ? value : [value];
}

function normalizeGemstoneLabels(value) {
  if (!Array.isArray(value)) {
    return Object.freeze([]);
  }

  return Object.freeze(
    [
      ...new Set(
        value
          .filter((item) => typeof item === "string")
          .map((item) => normalizeText(item))
          .filter(Boolean),
      ),
    ].slice(0, 100),
  );
}

function normalizeVisibleGemstoneCount(value) {
  if (!Number.isInteger(value)) {
    return DEFAULTS.maximumVisibleGemstones;
  }

  return Math.min(10, Math.max(1, value));
}

/* =========================================================
 * 8. Preview URL validation
 *
 * Preview approval must come from the upstream
 * authorized project presentation layer.
 *
 * This function performs URL hygiene only.
 *
 * It does not verify resource ownership, content,
 * MIME type or backend authorization.
 *
 * Supported:
 * - Same-origin root-relative URLs.
 * - Explicitly approved HTTPS URLs.
 * - Explicitly approved blob URLs.
 *
 * Rejected:
 * - javascript:
 * - data:
 * - file:
 * - protocol-relative URLs
 * - URLs containing credentials
 * - unapproved remote URLs
 * ======================================================= */

export function normalizeProjectPreview({
  url,

  approved = false,

  allowExternal = false,

  allowBlob = false,

  alt = "",
} = {}) {
  if (approved !== true || typeof url !== "string") {
    return null;
  }

  const normalizedUrl = url.trim();

  const hasControlCharacter = Array.from(normalizedUrl).some((character) => {
    const code = character.charCodeAt(0);
    return code <= 31 || code === 127;
  });

  if (
    !normalizedUrl ||
    normalizedUrl.length > 8192 ||
    hasControlCharacter ||
    normalizedUrl.includes("\\")
  ) {
    return null;
  }

  const previewAlt = normalizeText(alt, 200);

  if (normalizedUrl.startsWith("/") && !normalizedUrl.startsWith("//")) {
    return Object.freeze({
      url: normalizedUrl,

      alt: previewAlt,

      external: false,
    });
  }

  try {
    const parsedUrl = new URL(normalizedUrl);

    if (parsedUrl.username || parsedUrl.password) {
      return null;
    }

    if (parsedUrl.protocol === "https:" && allowExternal === true) {
      return Object.freeze({
        url: parsedUrl.href,

        alt: previewAlt,

        external: true,
      });
    }

    if (parsedUrl.protocol === "blob:" && allowBlob === true) {
      return Object.freeze({
        url: parsedUrl.href,

        alt: previewAlt,

        external: false,
      });
    }

    return null;
  } catch {
    return null;
  }
}

/* =========================================================
 * 9. Normalized project card presentation model
 *
 * This is a UI contract, not a replacement project schema.
 *
 * The parent must map authorized project records using
 * the existing project utilities.
 *
 * Expected model:
 *
 * {
 *   id: string,
 *   name: string,
 *   description: string,
 *   category: string,
 *   type: string,
 *   status: string,
 *   materialLabel: string,
 *   gemstoneLabels: string[],
 *   revisionLabel: string,
 *   versionLabel: string,
 *   createdAtLabel: string,
 *   updatedAtLabel: string,
 *   dataSource: 'mock' | 'local' | 'api',
 *   isMock: boolean,
 *   readOnly: boolean,
 *   immutableRevision: boolean,
 *   preview: {
 *     url: string,
 *     approved: boolean,
 *     allowExternal: boolean,
 *     allowBlob: boolean,
 *     alt: string
 *   }
 * }
 *
 * Date, revision, material and gemstone formatting
 * must remain centralized in the existing utilities.
 * ======================================================= */

export function normalizeProjectCardModel(model) {
  if (!isPlainObject(model)) {
    return null;
  }

  const id = normalizeIdentifier(model.id);

  if (!id) {
    return null;
  }

  const dataSource = ["mock", "local", "api"].includes(model.dataSource)
    ? model.dataSource
    : null;

  if (!dataSource) {
    return null;
  }

  /*
   * Presentation-level source consistency checks.
   *
   * This is not a substitute for the repository's
   * strict source isolation and authorization pipeline.
   */

  if (
    dataSource === "mock" &&
    (model.isMock !== true || model.readOnly !== true)
  ) {
    return null;
  }

  if (dataSource !== "mock" && model.isMock !== false) {
    return null;
  }

  const immutableRevision = model.immutableRevision === true;

  const readOnly =
    dataSource === "mock" || model.readOnly !== false || immutableRevision;

  const preview = isPlainObject(model.preview)
    ? normalizeProjectPreview(model.preview)
    : null;

  return Object.freeze({
    id,

    name:
      normalizeText(model.name, DEFAULTS.maximumTitleLength) ||
      DEFAULTS.unnamedProject,

    description: normalizeText(
      model.description,
      DEFAULTS.maximumDescriptionLength,
    ),

    category: normalizeIdentifier(model.category),

    type: normalizeIdentifier(model.type),

    status: normalizeIdentifier(model.status),

    materialLabel: normalizeDisplayValue(model.materialLabel),

    gemstoneLabels: normalizeGemstoneLabels(model.gemstoneLabels),

    revisionLabel: normalizeDisplayValue(model.revisionLabel),

    versionLabel: normalizeDisplayValue(model.versionLabel),

    createdAtLabel: normalizeDisplayValue(model.createdAtLabel),

    updatedAtLabel: normalizeDisplayValue(model.updatedAtLabel),

    dataSource,

    isMock: dataSource === "mock",

    readOnly,

    immutableRevision,

    preview,
  });
}

/* =========================================================
 * 10. Optional existing utility integration
 *
 * The supplied function must delegate raw-record
 * presentation to the existing project utilities.
 *
 * No record field mappings are guessed here.
 *
 * A normalized model can also be passed directly
 * through the model prop.
 * ======================================================= */

export function resolveProjectCardModel({
  project = null,

  model = null,

  resolveModel = null,
} = {}) {
  try {
    if (model !== null) {
      return normalizeProjectCardModel(model);
    }

    if (!project || typeof resolveModel !== "function") {
      return null;
    }

    const resolvedModel = resolveModel({
      project,

      sourceModules: SOURCE_MODULES,
    });

    return normalizeProjectCardModel(resolvedModel);
  } catch {
    return null;
  }
}

/* =========================================================
 * 11. Action presentation decisions
 *
 * Decisions must be supplied by the parent using
 * the existing permission and capability utilities.
 *
 * Expected decision:
 *
 * {
 *   visible: true,
 *   allowed: true,
 *   reason: string
 * }
 *
 * A missing decision never enables an action.
 *
 * These decisions control UI presentation only.
 * Navigation destinations must independently enforce
 * authorization and feature availability.
 * ======================================================= */

function normalizeActionDecision({
  decision,

  callback,

  forceDisabled = false,

  disabledReason = "",

  showDisabledActions = true,
}) {
  const configured = isPlainObject(decision);

  const visible = configured
    ? decision.visible === true
    : showDisabledActions === true;

  const allowed =
    visible &&
    configured &&
    decision.allowed === true &&
    typeof callback === "function" &&
    !forceDisabled;

  let reason = normalizeText(decision?.reason, 240);

  if (forceDisabled) {
    reason = disabledReason || "This action is currently unavailable.";
  } else if (!configured || decision.allowed !== true) {
    reason = reason || "Project access has not been verified.";
  } else if (typeof callback !== "function") {
    reason = "The navigation handler is unavailable.";
  }

  return Object.freeze({
    visible: visible && (allowed || showDisabledActions === true),

    allowed,

    reason: allowed ? "" : reason,
  });
}

export function resolveProjectCardActions({
  model,

  actionDecisions = {},

  onViewDetails,

  onOpenWorkspace,

  showDisabledActions = true,
} = {}) {
  const hasModel = model !== null && model !== undefined;

  const details = normalizeActionDecision({
    decision: actionDecisions?.[ACTIONS.VIEW_DETAILS],

    callback: onViewDetails,

    forceDisabled: !hasModel,

    disabledReason: "Project details are unavailable.",

    showDisabledActions,
  });

  /*
   * CAD workspace navigation is intentionally blocked
   * during this UI-only development phase.
   *
   * No caller-provided decision can enable it.
   */

  const workspace = normalizeActionDecision({
    decision: actionDecisions?.[ACTIONS.OPEN_WORKSPACE],

    callback: onOpenWorkspace,

    forceDisabled: true,

    disabledReason: "CAD workspace integration is not available in this phase.",

    showDisabledActions,
  });

  return Object.freeze({
    details,

    workspace,
  });
}

/* =========================================================
 * 12. Centralized theme card styles
 * ======================================================= */

export function createProjectCardStyles({
  variant = VARIANTS.STANDARD,

  selected = false,
} = {}) {
  return (theme) => ({
    position: "relative",

    display: "flex",

    flexDirection: "column",

    height: "100%",

    width: "100%",

    minWidth: 0,

    overflow: "hidden",

    border: "1px solid",

    borderColor: selected ? theme.palette.primary.main : theme.palette.divider,

    borderRadius: theme.shape.borderRadius * 1.5,

    backgroundColor: theme.palette.background.paper,

    boxShadow: variant === VARIANTS.OUTLINED ? "none" : theme.shadows[1],

    transition: theme.transitions.create(
      ["transform", "box-shadow", "border-color"],

      {
        duration: theme.transitions.duration.short,
      },
    ),

    "@media (hover: hover) and (pointer: fine)": {
      "&:hover": {
        transform: "translateY(-3px)",

        boxShadow: theme.shadows[4],

        borderColor: alpha(theme.palette.primary.main, 0.55),
      },
    },

    "&:focus-within": {
      borderColor: theme.palette.primary.main,
    },

    "@media (prefers-reduced-motion: reduce)": {
      transition: "none",

      "&:hover": {
        transform: "none",
      },
    },
  });
}

/* =========================================================
 * 13. Preview container styles
 * ======================================================= */

function createPreviewStyles(compact) {
  return (theme) => ({
    position: "relative",

    width: "100%",

    aspectRatio: compact
      ? DEFAULTS.compactPreviewAspectRatio
      : DEFAULTS.previewAspectRatio,

    overflow: "hidden",

    isolation: "isolate",

    backgroundColor: theme.palette.action.hover,

    borderBottom: "1px solid",

    borderColor: theme.palette.divider,
  });
}

/* =========================================================
 * 14. Decorative preview fallback
 *
 * Reuses category-specific jewellery icons.
 *
 * This is an illustration only.
 * It must never be presented as actual CAD geometry.
 * ======================================================= */

export const ProjectPreviewPlaceholder = memo(
  function ProjectPreviewPlaceholder({
    category,

    imageFailed = false,

    compact = false,
  }) {
    const Illustration = getCategoryIllustration(category);

    return (
      <Box
        role="img"
        aria-label={
          imageFailed
            ? "Project preview unavailable. Decorative category illustration."
            : "Decorative jewellery category illustration. Not a CAD preview."
        }
        sx={(theme) => ({
          position: "absolute",

          inset: 0,

          display: "flex",

          flexDirection: "column",

          alignItems: "center",

          justifyContent: "center",

          gap: 1.5,

          overflow: "hidden",

          color: theme.palette.text.secondary,

          backgroundImage: `
            radial-gradient(
              ellipse at center,
              ${alpha(
                theme.palette.primary.main,
                theme.palette.mode === "dark" ? 0.13 : 0.07,
              )},
              transparent 72%
            )
          `,

          "&::before": {
            content: '""',

            position: "absolute",

            inset: 0,

            pointerEvents: "none",

            backgroundImage: `
              linear-gradient(
                ${alpha(theme.palette.text.secondary, 0.045)} 1px,
                transparent 1px
              ),
              linear-gradient(
                90deg,
                ${alpha(theme.palette.text.secondary, 0.045)} 1px,
                transparent 1px
              )
            `,

            backgroundSize: `${theme.spacing(3)} ${theme.spacing(3)}`,
          },
        })}
      >
        <Box
          aria-hidden="true"
          sx={(theme) => ({
            position: "relative",

            display: "grid",

            placeItems: "center",

            width: compact ? theme.spacing(11) : theme.spacing(14),

            height: compact ? theme.spacing(11) : theme.spacing(14),

            borderRadius: "50%",

            border: "1px solid",

            borderColor: alpha(theme.palette.primary.main, 0.2),

            backgroundColor: alpha(theme.palette.primary.main, 0.045),

            boxShadow: `
              0 0 0 ${theme.spacing(1)}
              ${alpha(theme.palette.primary.main, 0.025)}
            `,
          })}
        >
          <Illustration
            sx={{
              fontSize: compact ? "3.5rem" : "4.75rem",

              color: "primary.main",
            }}
          />
        </Box>

        <Stack
          direction="row"
          alignItems="center"
          spacing={0.5}
          sx={{
            position: "relative",

            px: 2,
          }}
        >
          {imageFailed && (
            <ImageNotSupportedOutlinedIcon
              aria-hidden="true"
              sx={{
                fontSize: "0.875rem",
              }}
            />
          )}

          <Typography
            variant="caption"
            color="text.secondary"
            textAlign="center"
          >
            {imageFailed ? "Preview unavailable" : "Category illustration"}
          </Typography>
        </Stack>
      </Box>
    );
  },
);

/* =========================================================
 * 15. Approved preview image
 *
 * Component key is controlled by the parent preview URL.
 * A new URL receives independent image loading state.
 *
 * No object URL is created or revoked here.
 * Object URL ownership belongs to the caller.
 * ======================================================= */

function ProjectPreviewImage({
  preview,

  category,

  projectName,

  compact,
}) {
  const [imageState, setImageState] = useState("loading");

  if (imageState === "error") {
    return (
      <ProjectPreviewPlaceholder
        category={category}
        compact={compact}
        imageFailed
      />
    );
  }

  return (
    <>
      {imageState === "loading" && (
        <Skeleton
          variant="rectangular"
          animation="wave"
          sx={{
            position: "absolute",

            inset: 0,

            width: "100%",

            height: "100%",

            "@media (prefers-reduced-motion: reduce)": {
              "&::after": {
                animation: "none",
              },
            },
          }}
        />
      )}

      <Box
        component="img"
        src={preview.url}
        alt={preview.alt || `${projectName} project preview`}
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        draggable={false}
        onLoad={() => {
          setImageState("loaded");
        }}
        onError={() => {
          setImageState("error");
        }}
        sx={(theme) => ({
          display: "block",

          width: "100%",

          height: "100%",

          objectFit: "contain",

          objectPosition: "center",

          opacity: imageState === "loaded" ? 1 : 0,

          transition: theme.transitions.create(
            "opacity",

            {
              duration: theme.transitions.duration.short,
            },
          ),

          "@media (prefers-reduced-motion: reduce)": {
            transition: "none",
          },
        })}
      />
    </>
  );
}

/* =========================================================
 * 16. Project preview
 * ======================================================= */

export const ProjectCardPreview = memo(function ProjectCardPreview({
  model,

  compact = false,

  showMockIndicator = true,
}) {
  return (
    <Box sx={createPreviewStyles(compact)}>
      {model.preview ? (
        <ProjectPreviewImage
          key={model.preview.url}
          preview={model.preview}
          category={model.category}
          projectName={model.name}
          compact={compact}
        />
      ) : (
        <ProjectPreviewPlaceholder
          category={model.category}
          compact={compact}
        />
      )}

      {showMockIndicator && model.isMock && (
        <Chip
          icon={<ScienceOutlinedIcon aria-hidden="true" />}
          label="Demo project"
          size="small"
          variant="outlined"
          sx={(theme) => ({
            position: "absolute",

            top: theme.spacing(1.25),

            left: theme.spacing(1.25),

            backgroundColor: theme.palette.background.paper,

            color: theme.palette.text.secondary,

            borderColor: theme.palette.divider,

            "& .MuiChip-icon": {
              color: "inherit",

              fontSize: "0.875rem",
            },
          })}
        />
      )}

      {model.readOnly && (
        <Tooltip
          title={
            model.immutableRevision ? "Immutable revision" : "Read-only project"
          }
          arrow
        >
          <Box
            role="img"
            aria-label={
              model.immutableRevision
                ? "Immutable revision"
                : "Read-only project"
            }
            tabIndex={0}
            sx={(theme) => ({
              position: "absolute",

              top: theme.spacing(1.25),

              right: theme.spacing(1.25),

              display: "grid",

              placeItems: "center",

              width: theme.spacing(4),

              height: theme.spacing(4),

              borderRadius: theme.shape.borderRadius,

              border: "1px solid",

              borderColor: theme.palette.divider,

              backgroundColor: theme.palette.background.paper,

              color: theme.palette.text.secondary,

              "&:focus-visible": {
                outline: "2px solid",

                outlineColor: theme.palette.primary.main,
              },
            })}
          >
            <LockOutlinedIcon aria-hidden="true" fontSize="small" />
          </Box>
        </Tooltip>
      )}
    </Box>
  );
});

/* =========================================================
 * 17. Metadata field
 * ======================================================= */

const ProjectMetadataField = memo(function ProjectMetadataField({
  icon: Icon,

  label,

  value,

  compact = false,

  sx,
}) {
  const displayValue = normalizeDisplayValue(value) || DEFAULTS.emptyValue;

  return (
    <Stack
      direction="row"
      alignItems="flex-start"
      spacing={1}
      sx={[
        {
          minWidth: 0,
        },

        ...normalizeSx(sx),
      ]}
    >
      {Icon && (
        <Box
          sx={{
            display: "grid",

            placeItems: "center",

            flexShrink: 0,

            width: compact ? 28 : 32,

            height: compact ? 28 : 32,

            borderRadius: 1,

            backgroundColor: "action.hover",

            color: "text.secondary",
          }}
        >
          <Icon
            aria-hidden="true"
            sx={{
              fontSize: "1rem",
            }}
          />
        </Box>
      )}

      <Box
        sx={{
          flex: 1,

          minWidth: 0,
        }}
      >
        <Typography
          component="div"
          variant="caption"
          color="text.secondary"
          sx={{
            lineHeight: 1.4,
          }}
        >
          {label}
        </Typography>

        <Tooltip
          title={displayValue}
          arrow
          disableHoverListener={displayValue === DEFAULTS.emptyValue}
        >
          <Typography
            component="div"
            variant="body2"
            fontWeight={500}
            noWrap
            sx={{
              minWidth: 0,

              lineHeight: 1.6,
            }}
          >
            {displayValue}
          </Typography>
        </Tooltip>
      </Box>
    </Stack>
  );
});

/* =========================================================
 * 18. Gemstone presentation
 * ======================================================= */

const ProjectGemstoneSummary = memo(function ProjectGemstoneSummary({
  gemstones,

  maximumVisible = 2,

  compact = false,
}) {
  const visibleCount = normalizeVisibleGemstoneCount(maximumVisible);

  const visibleGemstones = gemstones.slice(0, visibleCount);

  const remainingCount = Math.max(
    0,
    gemstones.length - visibleGemstones.length,
  );

  return (
    <Stack
      direction="row"
      spacing={1}
      alignItems="flex-start"
      sx={{
        minWidth: 0,
      }}
    >
      <Box
        sx={{
          display: "grid",

          placeItems: "center",

          flexShrink: 0,

          width: compact ? 28 : 32,

          height: compact ? 28 : 32,

          borderRadius: 1,

          backgroundColor: "action.hover",

          color: "text.secondary",
        }}
      >
        <DiamondOutlinedIcon
          aria-hidden="true"
          sx={{
            fontSize: "1rem",
          }}
        />
      </Box>

      <Box
        sx={{
          flex: 1,

          minWidth: 0,
        }}
      >
        <Typography component="div" variant="caption" color="text.secondary">
          Gemstones
        </Typography>

        {visibleGemstones.length === 0 ? (
          <Typography variant="body2" color="text.secondary">
            {DEFAULTS.emptyValue}
          </Typography>
        ) : (
          <Stack
            direction="row"
            alignItems="center"
            flexWrap="wrap"
            useFlexGap
            spacing={0.5}
            sx={{
              mt: 0.5,

              minWidth: 0,
            }}
          >
            {visibleGemstones.map((gemstone) => (
              <Chip
                key={gemstone}
                label={gemstone}
                size="small"
                variant="outlined"
                sx={{
                  maxWidth: "100%",

                  minWidth: 0,

                  height: 22,

                  fontSize: "0.6875rem",

                  "& .MuiChip-label": {
                    overflow: "hidden",

                    textOverflow: "ellipsis",
                  },
                }}
              />
            ))}

            {remainingCount > 0 && (
              <Tooltip title={gemstones.slice(visibleCount).join(", ")} arrow>
                <Chip
                  component="span"
                  label={`+${remainingCount}`}
                  size="small"
                  tabIndex={0}
                  aria-label={`${remainingCount} additional gemstones`}
                  sx={{
                    height: 22,

                    fontSize: "0.6875rem",
                  }}
                />
              </Tooltip>
            )}
          </Stack>
        )}
      </Box>
    </Stack>
  );
});

/* =========================================================
 * 19. Project revision and version details
 * ======================================================= */

function ProjectRevisionSummary({
  model,

  compact,

  showRevision,

  showVersion,
}) {
  if (!showRevision && !showVersion) {
    return null;
  }

  return (
    <Box
      sx={{
        display: "grid",

        gridTemplateColumns:
          showRevision && showVersion
            ? "repeat(2, minmax(0, 1fr))"
            : "minmax(0, 1fr)",

        gap: 1.25,

        minWidth: 0,
      }}
    >
      {showRevision && (
        <ProjectMetadataField
          icon={HistoryOutlinedIcon}
          label="Revision"
          value={model.revisionLabel}
          compact={compact}
        />
      )}

      {showVersion && (
        <ProjectMetadataField
          icon={LayersOutlinedIcon}
          label="Version"
          value={model.versionLabel}
          compact={compact}
        />
      )}
    </Box>
  );
}

/* =========================================================
 * 20. Project date details
 *
 * Date labels are supplied by the centralized
 * project presentation utilities.
 *
 * No duplicate date formatter is introduced.
 * ======================================================= */

function ProjectDateSummary({
  model,

  compact,

  showCreatedDate,

  showUpdatedDate,
}) {
  if (!showCreatedDate && !showUpdatedDate) {
    return null;
  }

  return (
    <Box
      sx={{
        display: "grid",

        gridTemplateColumns:
          showCreatedDate && showUpdatedDate
            ? {
                xs: "minmax(0, 1fr)",

                sm: "repeat(2, minmax(0, 1fr))",
              }
            : "minmax(0, 1fr)",

        gap: 1.25,
      }}
    >
      {showCreatedDate && (
        <ProjectMetadataField
          icon={CalendarTodayOutlinedIcon}
          label="Created"
          value={model.createdAtLabel}
          compact={compact}
        />
      )}

      {showUpdatedDate && (
        <ProjectMetadataField
          icon={UpdateOutlinedIcon}
          label="Last modified"
          value={model.updatedAtLabel}
          compact={compact}
        />
      )}
    </Box>
  );
}

/* =========================================================
 * 21. Read-only action button
 *
 * Native Material UI Button preserves keyboard
 * activation and accessible disabled semantics.
 *
 * Disabled action reasons remain available through
 * a keyboard-focusable tooltip wrapper.
 * ======================================================= */

function ProjectCardActionButton({
  decision,

  label,

  icon,

  onClick,

  variant = "outlined",

  compact = false,
}) {
  if (!decision.visible) {
    return null;
  }

  const button = (
    <Button
      type="button"
      variant={variant}
      size={compact ? "small" : "medium"}
      startIcon={icon}
      disabled={!decision.allowed}
      onClick={decision.allowed ? onClick : undefined}
      fullWidth
      sx={{
        minHeight: compact ? 36 : 40,

        textTransform: "none",

        whiteSpace: "normal",

        lineHeight: 1.4,
      }}
    >
      {label}
    </Button>
  );

  if (decision.allowed) {
    return (
      <Box
        sx={{
          flex: 1,

          minWidth: 0,
        }}
      >
        {button}
      </Box>
    );
  }

  return (
    <Tooltip title={decision.reason} arrow describeChild>
      <Box
        component="span"
        tabIndex={0}
        aria-label={`${label}. Unavailable. ${decision.reason}`}
        sx={{
          display: "block",

          flex: 1,

          minWidth: 0,

          borderRadius: 1,

          "&:focus-visible": {
            outline: "2px solid",

            outlineColor: "primary.main",

            outlineOffset: 2,
          },
        }}
      >
        {button}
      </Box>
    </Tooltip>
  );
}

/* =========================================================
 * 22. Project card actions
 *
 * No route paths are hardcoded.
 *
 * No navigation is performed internally.
 *
 * Parent callbacks receive the normalized project ID.
 * ======================================================= */

function ProjectCardFooter({
  model,

  actions,

  onViewDetails,

  onOpenWorkspace,

  compact,
}) {
  if (!actions.details.visible && !actions.workspace.visible) {
    return null;
  }

  function handleViewDetails(event) {
    event.stopPropagation();

    if (actions.details.allowed && typeof onViewDetails === "function") {
      onViewDetails(model.id);
    }
  }

  function handleOpenWorkspace(event) {
    event.stopPropagation();

    if (actions.workspace.allowed && typeof onOpenWorkspace === "function") {
      onOpenWorkspace(model.id);
    }
  }

  return (
    <>
      <Divider />

      <CardActions
        sx={{
          px: compact ? 1.5 : 2,

          py: compact ? 1.25 : 1.5,
        }}
      >
        <Stack
          direction={{
            xs: "column",

            sm: "row",
          }}
          spacing={1}
          sx={{
            width: "100%",
          }}
        >
          <ProjectCardActionButton
            decision={actions.details}
            label="View details"
            icon={<VisibilityOutlinedIcon aria-hidden="true" />}
            variant="contained"
            onClick={handleViewDetails}
            compact={compact}
          />

          <ProjectCardActionButton
            decision={actions.workspace}
            label="Open workspace"
            icon={<ArchitectureOutlinedIcon aria-hidden="true" />}
            variant="outlined"
            onClick={handleOpenWorkspace}
            compact={compact}
          />
        </Stack>
      </CardActions>
    </>
  );
}

/* =========================================================
 * 23. Project card loading skeleton
 *
 * No project data or enabled actions are exposed
 * while the card is loading.
 * ======================================================= */

export const ProjectCardSkeleton = memo(function ProjectCardSkeleton({
  variant = VARIANTS.STANDARD,

  showPreview = true,

  showActions = true,

  sx,
}) {
  const normalizedVariant = normalizeVariant(variant);

  const compact = normalizedVariant === VARIANTS.COMPACT;

  const animationSx = {
    "@media (prefers-reduced-motion: reduce)": {
      "&::after": {
        animation: "none",
      },
    },
  };

  return (
    <Card
      component="article"
      aria-busy="true"
      aria-label="Loading project"
      elevation={0}
      sx={[
        createProjectCardStyles({
          variant: normalizedVariant,
        }),

        {
          "&:hover": {
            transform: "none",
          },
        },

        ...normalizeSx(sx),
      ]}
    >
      {showPreview && (
        <Skeleton
          variant="rectangular"
          animation="wave"
          sx={{
            width: "100%",

            height: "auto",

            aspectRatio: compact
              ? DEFAULTS.compactPreviewAspectRatio
              : DEFAULTS.previewAspectRatio,

            ...animationSx,
          }}
        />
      )}

      <CardContent
        sx={{
          flex: 1,

          p: compact ? 1.5 : 2,
        }}
      >
        <Stack spacing={1.5}>
          <Skeleton variant="text" width="75%" height={30} sx={animationSx} />

          <Stack direction="row" spacing={1}>
            <Skeleton
              variant="rounded"
              width={72}
              height={24}
              sx={animationSx}
            />

            <Skeleton
              variant="rounded"
              width={90}
              height={24}
              sx={animationSx}
            />
          </Stack>

          <Box>
            <Skeleton variant="text" width="100%" sx={animationSx} />

            <Skeleton variant="text" width="82%" sx={animationSx} />
          </Box>

          <Divider />

          {Array.from(
            { length: 3 },

            (_, index) => (
              <Stack
                key={index}
                direction="row"
                spacing={1}
                alignItems="center"
              >
                <Skeleton
                  variant="rounded"
                  width={32}
                  height={32}
                  sx={animationSx}
                />

                <Box
                  sx={{
                    flex: 1,
                  }}
                >
                  <Skeleton variant="text" width="35%" sx={animationSx} />

                  <Skeleton variant="text" width="65%" sx={animationSx} />
                </Box>
              </Stack>
            ),
          )}
        </Stack>
      </CardContent>

      {showActions && (
        <>
          <Divider />

          <CardActions
            sx={{
              p: 2,

              gap: 1,
            }}
          >
            <Skeleton
              variant="rounded"
              height={40}
              sx={{
                flex: 1,

                ...animationSx,
              }}
            />

            <Skeleton
              variant="rounded"
              height={40}
              sx={{
                flex: 1,

                ...animationSx,
              }}
            />
          </CardActions>
        </>
      )}
    </Card>
  );
});

/* =========================================================
 * 24. Missing or unavailable project card
 *
 * Invalid models are not rendered as authorized
 * project records.
 * ======================================================= */

export const ProjectCardUnavailable = memo(function ProjectCardUnavailable({
  variant = VARIANTS.STANDARD,

  sx,
}) {
  return (
    <Card
      component="article"
      elevation={0}
      aria-label="Project unavailable"
      sx={[
        createProjectCardStyles({
          variant: normalizeVariant(variant),
        }),

        {
          minHeight: 240,

          "&:hover": {
            transform: "none",
          },
        },

        ...normalizeSx(sx),
      ]}
    >
      <CardContent
        sx={{
          flex: 1,

          display: "grid",

          placeItems: "center",

          p: 3,
        }}
      >
        <Stack spacing={1.5} alignItems="center" textAlign="center">
          <Box
            sx={{
              display: "grid",

              placeItems: "center",

              width: 56,

              height: 56,

              borderRadius: "50%",

              backgroundColor: "action.hover",

              color: "text.secondary",
            }}
          >
            <ImageNotSupportedOutlinedIcon
              aria-hidden="true"
              fontSize="large"
            />
          </Box>

          <Typography variant="subtitle1" fontWeight={600}>
            Project unavailable
          </Typography>

          <Typography variant="body2" color="text.secondary">
            Project presentation data could not be resolved.
          </Typography>
        </Stack>
      </CardContent>
    </Card>
  );
});

/* =========================================================
 * 25. Main ProjectCard component
 *
 * Props:
 *
 * model:
 *   Normalized authorized project presentation model.
 *
 * project:
 *   Optional raw authorized project record.
 *
 * resolveModel:
 *   Existing utility integration function used when
 *   a raw project record is supplied.
 *
 * statusAdapter:
 *   Existing ProjectStatusChip presentation adapter.
 *
 * categoryAdapter:
 *   Existing ProjectCategoryChip presentation adapter.
 *
 * actionDecisions:
 *   Upstream permission/capability presentation decisions.
 *
 * onViewDetails:
 *   Callback receiving the normalized project ID.
 *
 * onOpenWorkspace:
 *   Reserved navigation callback. Workspace remains
 *   disabled during the current development phase.
 *
 * loading:
 *   Displays a skeleton without exposing project data.
 *
 * selected:
 *   Visual selection state only.
 *
 * variant:
 *   standard | compact | outlined
 * ======================================================= */

const ProjectCard = memo(
  forwardRef(function ProjectCard(
    {
      project = null,

      model = null,

      resolveModel = null,

      statusAdapter = null,

      categoryAdapter = null,

      actionDecisions = {},

      onViewDetails,

      onOpenWorkspace,

      loading = false,

      selected = false,

      variant = DEFAULTS.variant,

      showPreview = DEFAULTS.showPreview,

      showDescription = DEFAULTS.showDescription,

      showMaterial = DEFAULTS.showMaterial,

      showGemstones = DEFAULTS.showGemstones,

      showRevision = DEFAULTS.showRevision,

      showVersion = DEFAULTS.showVersion,

      showCreatedDate = DEFAULTS.showCreatedDate,

      showUpdatedDate = DEFAULTS.showUpdatedDate,

      showActions = DEFAULTS.showActions,

      showMockIndicator = DEFAULTS.showMockIndicator,

      showDisabledActions = DEFAULTS.showDisabledActions,

      maximumVisibleGemstones = DEFAULTS.maximumVisibleGemstones,

      sx,

      contentSx,
    },

    ref,
  ) {
    const titleId = useId();

    const descriptionId = useId();

    const normalizedVariant = normalizeVariant(variant);

    const compact = normalizedVariant === VARIANTS.COMPACT;

    if (loading === true) {
      return (
        <ProjectCardSkeleton
          variant={normalizedVariant}
          showPreview={showPreview}
          showActions={showActions}
          sx={sx}
        />
      );
    }

    const presentation = resolveProjectCardModel({
      project,

      model,

      resolveModel,
    });

    if (!presentation) {
      return <ProjectCardUnavailable variant={normalizedVariant} sx={sx} />;
    }

    const actions = resolveProjectCardActions({
      model: presentation,

      actionDecisions,

      onViewDetails,

      onOpenWorkspace,

      showDisabledActions,
    });

    const hasDescription = showDescription && Boolean(presentation.description);

    const hasMetadata =
      showMaterial ||
      showGemstones ||
      showRevision ||
      showVersion ||
      showCreatedDate ||
      showUpdatedDate;

    function handleTitleClick() {
      if (actions.details.allowed && typeof onViewDetails === "function") {
        onViewDetails(presentation.id);
      }
    }

    return (
      <Card
        ref={ref}
        component="article"
        elevation={0}
        aria-labelledby={titleId}
        aria-describedby={hasDescription ? descriptionId : undefined}
        data-project-id={presentation.id}
        data-project-source={presentation.dataSource}
        data-project-read-only={presentation.readOnly ? "true" : "false"}
        data-project-card-state={PROJECT_CARD_STATES.READY}
        sx={[
          createProjectCardStyles({
            variant: normalizedVariant,

            selected: selected === true,
          }),

          ...normalizeSx(sx),
        ]}
      >
        {showPreview && (
          <ProjectCardPreview
            model={presentation}
            compact={compact}
            showMockIndicator={showMockIndicator}
          />
        )}

        <CardContent
          sx={[
            {
              display: "flex",

              flexDirection: "column",

              flex: 1,

              minWidth: 0,

              p: compact ? 1.5 : 2,

              "&:last-child": {
                pb: compact ? 1.5 : 2,
              },
            },

            ...normalizeSx(contentSx),
          ]}
        >
          <Stack
            spacing={compact ? 1.25 : 1.75}
            sx={{
              flex: 1,

              minWidth: 0,
            }}
          >
            {/* Project title */}

            <Box
              sx={{
                minWidth: 0,
              }}
            >
              <Typography
                id={titleId}
                component="h3"
                variant={compact ? "subtitle1" : "h6"}
                fontWeight={600}
                sx={{
                  minWidth: 0,

                  lineHeight: 1.4,
                }}
              >
                {actions.details.allowed ? (
                  <Box
                    component="button"
                    type="button"
                    onClick={handleTitleClick}
                    sx={{
                      display: "flex",

                      alignItems: "center",

                      gap: 0.75,

                      width: "100%",

                      minWidth: 0,

                      p: 0,

                      border: 0,

                      background: "none",

                      color: "inherit",

                      font: "inherit",

                      textAlign: "left",

                      cursor: "pointer",

                      "&:hover": {
                        color: "primary.main",
                      },

                      "&:focus-visible": {
                        outline: "2px solid",

                        outlineColor: "primary.main",

                        outlineOffset: 3,

                        borderRadius: 0.5,
                      },
                    }}
                  >
                    <Box
                      component="span"
                      sx={{
                        flex: 1,

                        minWidth: 0,

                        overflow: "hidden",

                        textOverflow: "ellipsis",

                        whiteSpace: "nowrap",
                      }}
                    >
                      {presentation.name}
                    </Box>

                    <ArrowForwardRoundedIcon
                      aria-hidden="true"
                      sx={{
                        flexShrink: 0,

                        fontSize: "1rem",
                      }}
                    />
                  </Box>
                ) : (
                  <Box
                    component="span"
                    sx={{
                      display: "block",

                      overflow: "hidden",

                      textOverflow: "ellipsis",

                      whiteSpace: "nowrap",
                    }}
                  >
                    {presentation.name}
                  </Box>
                )}
              </Typography>
            </Box>

            {/* Category and status */}

            <Stack
              direction="row"
              alignItems="center"
              flexWrap="wrap"
              useFlexGap
              spacing={0.75}
              sx={{
                minWidth: 0,
              }}
            >
              <ProjectCategoryChip
                category={presentation.category}
                type={presentation.type}
                adapter={categoryAdapter}
                variant="compact"
                showType
                typeDisplay="separate"
              />

              <ProjectStatusChip
                status={presentation.status}
                adapter={statusAdapter}
                variant="compact"
                readOnly={presentation.readOnly}
                immutableRevision={presentation.immutableRevision}
              />

              {!showPreview && showMockIndicator && presentation.isMock && (
                <Chip
                  icon={<ScienceOutlinedIcon aria-hidden="true" />}
                  label="Demo"
                  size="small"
                  variant="outlined"
                />
              )}
            </Stack>

            {/* Project description */}

            {showDescription && (
              <Typography
                id={hasDescription ? descriptionId : undefined}
                variant="body2"
                color="text.secondary"
                sx={{
                  display: "-webkit-box",

                  WebkitBoxOrient: "vertical",

                  WebkitLineClamp: compact ? 2 : 3,

                  overflow: "hidden",

                  overflowWrap: "anywhere",

                  lineHeight: 1.6,

                  minHeight: compact ? "3.2em" : "4.8em",
                }}
              >
                {presentation.description || "No description available."}
              </Typography>
            )}

            {hasMetadata && <Divider />}

            {/* Material and gemstone metadata */}

            {(showMaterial || showGemstones) && (
              <Stack
                spacing={1.5}
                sx={{
                  minWidth: 0,
                }}
              >
                {showMaterial && (
                  <ProjectMetadataField
                    icon={LayersOutlinedIcon}
                    label="Material"
                    value={presentation.materialLabel}
                    compact={compact}
                  />
                )}

                {showGemstones && (
                  <ProjectGemstoneSummary
                    gemstones={presentation.gemstoneLabels}
                    maximumVisible={maximumVisibleGemstones}
                    compact={compact}
                  />
                )}
              </Stack>
            )}

            {/* Revision and version */}

            <ProjectRevisionSummary
              model={presentation}
              compact={compact}
              showRevision={showRevision}
              showVersion={showVersion}
            />

            {/* Creation and modification dates */}

            <Box
              sx={{
                mt: "auto",
              }}
            >
              <ProjectDateSummary
                model={presentation}
                compact={compact}
                showCreatedDate={showCreatedDate}
                showUpdatedDate={showUpdatedDate}
              />
            </Box>
          </Stack>
        </CardContent>

        {showActions && (
          <ProjectCardFooter
            model={presentation}
            actions={actions}
            onViewDetails={onViewDetails}
            onOpenWorkspace={onOpenWorkspace}
            compact={compact}
          />
        )}
      </Card>
    );
  }),
);

ProjectCard.displayName = "ProjectCard";

/* =========================================================
 * 26. Compact project card
 * ======================================================= */

export const CompactProjectCard = memo(function CompactProjectCard(props) {
  return <ProjectCard {...props} variant={VARIANTS.COMPACT} />;
});

/* =========================================================
 * 27. Outlined project card
 * ======================================================= */

export const OutlinedProjectCard = memo(function OutlinedProjectCard(props) {
  return <ProjectCard {...props} variant={VARIANTS.OUTLINED} />;
});

/* =========================================================
 * 28. Source contract diagnostics
 *
 * Export availability does not establish signature
 * compatibility or successful integration.
 * ======================================================= */

export function inspectProjectCardSourceContracts() {
  return Object.freeze({
    constants: Object.freeze(Object.keys(ProjectConstants).sort()),

    config: Object.freeze(Object.keys(ProjectConfig).sort()),

    utils: Object.freeze(Object.keys(ProjectUtils).sort()),

    permissions: Object.freeze(Object.keys(ProjectPermissions).sort()),

    projectStatusChipAvailable: Boolean(ProjectStatusChip),

    projectCategoryChipAvailable: Boolean(ProjectCategoryChip),

    localUtilitySignaturesVerified: false,

    localPermissionSignaturesVerified: false,
  });
}

/* =========================================================
 * 29. Integration blockers
 * ======================================================= */

export const PROJECT_CARD_INTEGRATION_BLOCKERS = Object.freeze([
  Object.freeze({
    id: "project-record-mapping",

    path: "web/src/features/projects/utils/projectUtils.js",

    severity: "blocking",

    message:
      "Authorized project records must be mapped into the card presentation model using verified existing utilities.",
  }),

  Object.freeze({
    id: "project-action-decisions",

    path: "web/src/features/projects/utils/projectPermissions.js",

    severity: "blocking",

    message:
      "Project details action decisions require verified upstream permission and capability evaluation.",
  }),

  Object.freeze({
    id: "project-status-adapter",

    path: "web/src/features/projects/components/ProjectStatusChip.jsx",

    severity: "integration",

    message: "Centralized project status presentation adapter remains pending.",
  }),

  Object.freeze({
    id: "project-category-adapter",

    path: "web/src/features/projects/components/ProjectCategoryChip.jsx",

    severity: "integration",

    message:
      "Category/type compatibility and label mapping require verified integration.",
  }),

  Object.freeze({
    id: "preview-authorization",

    path: null,

    severity: "integration",

    message:
      "Preview URLs require authorized upstream resource resolution. URL validation alone does not authorize preview access.",
  }),

  Object.freeze({
    id: "project-schema",

    path: "web/src/schemas/project.schema.js",

    severity: "blocking",

    message: "Step 3.1.3 remains deferred.",
  }),

  Object.freeze({
    id: "repository-availability",

    path: "web/src/features/projects/services/projectService.js",

    severity: "blocking",

    message:
      "Default project service availability and trusted session integration remain unresolved.",
  }),

  Object.freeze({
    id: "project-routes",

    path: "web/src/routes/AppRoutes.jsx",

    severity: "integration",

    message:
      "Project details navigation requires verified registered routes and destination authorization.",
  }),

  Object.freeze({
    id: "cad-workspace",

    path: null,

    severity: "pending",

    message:
      "CAD workspace navigation is intentionally disabled during this UI-only phase.",
  }),

  Object.freeze({
    id: "runtime-verification",

    path: null,

    severity: "verification",

    message:
      "Component rendering, accessibility, image behavior, responsive layout and production build remain unverified.",
  }),
]);

/* =========================================================
 * 30. Component diagnostics
 * ======================================================= */

export function getProjectCardDiagnostics({
  resolveModel = null,

  statusAdapter = null,

  categoryAdapter = null,
} = {}) {
  return Object.freeze({
    id: PROJECT_CARD_ID,

    version: PROJECT_CARD_VERSION,

    defaults: PROJECT_CARD_DEFAULTS,

    variants: PROJECT_CARD_VARIANTS,

    policy: PROJECT_CARD_POLICY,

    contracts: inspectProjectCardSourceContracts(),

    integration: Object.freeze({
      projectModelResolverConfigured: typeof resolveModel === "function",

      statusAdapterProvided: statusAdapter !== null,

      categoryAdapterProvided: categoryAdapter !== null,

      centralizedThemeReused: true,

      categoryIllustrationsReused: true,

      projectStatusChipReused: true,

      projectCategoryChipReused: true,

      rawRecordMappingVerified: false,

      upstreamPermissionMappingVerified: false,

      workspaceNavigationEnabled: false,

      repositoryCallsImplemented: false,

      projectMutationsImplemented: false,

      cadGeometryGenerated: false,

      manufacturingCertified: false,
    }),

    verification: Object.freeze({
      localSourceContractsInspected: false,

      projectSchemaVerified: false,

      authorizedProjectRetrievalVerified: false,

      previewAuthorizationVerified: false,

      lightModeRuntimeVerified: false,

      darkModeRuntimeVerified: false,

      responsiveLayoutRuntimeVerified: false,

      keyboardNavigationRuntimeVerified: false,

      reducedMotionRuntimeVerified: false,

      productionBuildVerified: false,
    }),

    blockers: PROJECT_CARD_INTEGRATION_BLOCKERS,
  });
}

/* =========================================================
 * 31. Named and default exports
 * ======================================================= */

export { ProjectCard };

export default ProjectCard;

/* =========================================================
 * 32. Implementation decisions and limitations
 *
 * 01. Introduces a normalized UI presentation model.
 *     It does not replace the centralized project schema.
 *
 * 02. Existing utility and permission modules are
 *     imported as namespaces because their exact local
 *     source contracts remain unavailable.
 *
 * 03. Raw project record mapping is delegated to the
 *     parent through resolveModel.
 *
 * 04. No repository calls are made by this component.
 *
 * 05. Passing a model does not authorize project access.
 *     The parent must supply authorized records only.
 *
 * 06. Missing or inconsistent source markers cause
 *     the project card to display an unavailable state.
 *
 * 07. Mock projects must remain read-only.
 *
 * 08. Missing read-only information is treated
 *     conservatively as read-only.
 *
 * 09. Read-only and immutable revision indicators
 *     do not independently enforce permissions.
 *
 * 10. Project status and category presentation reuse
 *     Steps 3.3.1 and 3.3.2.
 *
 * 11. Existing unresolved status/category adapters
 *     may still display unavailable labels.
 *
 * 12. Jewellery fallback illustrations reuse existing
 *     decorative category icons, not generated CAD.
 *
 * 13. Preview images require explicit upstream approval.
 *
 * 14. Preview URL hygiene is not resource authorization.
 *
 * 15. Remote preview URLs are disabled by default.
 *
 * 16. Preview object URL creation and cleanup remain
 *     the responsibility of the caller.
 *
 * 17. Project details navigation requires an explicit
 *     upstream decision and a navigation callback.
 *
 * 18. Destination routes must independently enforce
 *     access and feature availability.
 *
 * 19. CAD workspace navigation is intentionally blocked.
 *
 * 20. ProjectActionMenu.jsx is not implemented here.
 *
 * 21. The forwarded ref targets the ready-state card.
 *     Loading and unavailable variants do not expose
 *     that ref.
 *
 * 22. Date, material, gemstone, revision and version
 *     formatting remain delegated to existing utilities.
 *
 * 23. Component spacing, preview proportions and
 *     animation behavior are UI presentation defaults.
 *
 * 24. No hardcoded theme color palette.
 *
 * 25. No additional npm dependencies.
 *
 * 26. No backend implementation.
 *
 * 27. No test or spec files.
 *
 * 28. Step 3.1.3 remains deferred.
 *
 * 29. Previous source files remain unchanged.
 *
 * 30. Verification commands have not been executed.
 *
 * ======================================================= */

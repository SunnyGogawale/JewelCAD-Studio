/**
 * JewelCAD Studio
 * Phase 3 — Step 3.4.5
 * ProjectTemplatePicker.jsx
 *
 * Read-only jewellery template selection interface.
 *
 * IMPLEMENTATION LIMITATIONS:
 * - Existing application source files were unavailable
 *   for inspection.
 * - No verified centralized template registry was found.
 * - Template definitions must be supplied by the parent
 *   using verified centralized configuration.
 * - Native Material UI components are used instead of
 *   assuming unverified shared component contracts.
 * - Decorative illustrations are not CAD geometry.
 * - Project creation, template application and workspace
 *   navigation remain disabled.
 * - Runtime verification remains pending.
 */

import { memo, useEffect, useId, useMemo, useState } from "react";

import {
  Alert,
  Box,
  Button,
  Card,
  CardActions,
  CardContent,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  InputAdornment,
  LinearProgress,
  MenuItem,
  Paper,
  Skeleton,
  Stack,
  TextField,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";

import AddRoundedIcon from "@mui/icons-material/AddRounded";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import DiamondOutlinedIcon from "@mui/icons-material/DiamondOutlined";
import DashboardCustomizeOutlinedIcon from "@mui/icons-material/DashboardCustomizeOutlined";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import CheckCircleOutlineRoundedIcon from "@mui/icons-material/CheckCircleOutlineRounded";
import RefreshRoundedIcon from "@mui/icons-material/RefreshRounded";
import FilterAltOffOutlinedIcon from "@mui/icons-material/FilterAltOffOutlined";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import FolderOpenOutlinedIcon from "@mui/icons-material/FolderOpenOutlined";
import ScienceOutlinedIcon from "@mui/icons-material/ScienceOutlined";
import ViewInArOutlinedIcon from "@mui/icons-material/ViewInArOutlined";

import * as ProjectConstants from "../../features/projects/constants/projectConstants.js";
import * as ProjectConfig from "../../features/projects/config/projectConfig.js";
import * as ProjectUtils from "../../features/projects/utils/projectUtils.js";
import * as ProjectPermissions from "../../features/projects/utils/projectPermissions.js";

/* =========================================================
 * 1. Page metadata
 * ======================================================= */

export const PROJECT_TEMPLATE_PICKER_VERSION = "1.0.0";

export const PROJECT_TEMPLATE_PICKER_ID = "jewelcad-project-template-picker";

export const PROJECT_TEMPLATE_STATES = Object.freeze({
  READY: "ready",
  LOADING: "loading",
  REFRESHING: "refreshing",
  EMPTY: "empty",
  ERROR: "error",
  CANCELLED: "cancelled",
  UNAVAILABLE: "unavailable",
  ACCESS_REQUIRED: "access-required",
  DISABLED: "disabled",
});

export const PROJECT_TEMPLATE_POLICY = Object.freeze({
  readOnly: true,
  projectCreationEnabled: false,
  templateApplicationEnabled: false,
  workspaceNavigationEnabled: false,
  fabricateTemplates: false,
  fabricateCompatibility: false,
  fabricateGeometry: false,
  automaticSourceFallback: false,
  manufacturingCertification: false,
  centralizedTheme: true,
});

const STATES = PROJECT_TEMPLATE_STATES;

const EMPTY_ARRAY = Object.freeze([]);

const SOURCE_MODULES = Object.freeze({
  constants: ProjectConstants,
  config: ProjectConfig,
  utils: ProjectUtils,
  permissions: ProjectPermissions,
});

export function getProjectTemplateSourceModules() {
  return SOURCE_MODULES;
}

/* =========================================================
 * 2. Decorative category presentation
 *
 * These are display identifiers only.
 *
 * They do not establish available templates,
 * repository categories or modelling capabilities.
 * ======================================================= */

export const PROJECT_TEMPLATE_ILLUSTRATIONS = Object.freeze({
  BLANK: "blank",
  RING: "ring",
  EARRINGS: "earrings",
  PENDANT: "pendant",
  NECKLACE: "necklace",
  BRACELET: "bracelet",
  BANGLE: "bangle",
  GENERIC: "generic",
});

export const PROJECT_TEMPLATE_CATEGORY_PRESENTATIONS = Object.freeze([
  Object.freeze({
    illustration: "ring",
    label: "Ring",
  }),
  Object.freeze({
    illustration: "earrings",
    label: "Earrings",
  }),
  Object.freeze({
    illustration: "pendant",
    label: "Pendant",
  }),
  Object.freeze({
    illustration: "necklace",
    label: "Necklace",
  }),
  Object.freeze({
    illustration: "bracelet",
    label: "Bracelet",
  }),
  Object.freeze({
    illustration: "bangle",
    label: "Bangle",
  }),
]);

/* =========================================================
 * 3. Utilities
 * ======================================================= */

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function isIdentifier(value) {
  return (
    typeof value === "string" &&
    value.length > 0 &&
    value.length <= 256 &&
    value.trim() === value
  );
}

function isCallback(value) {
  return typeof value === "function";
}

function optionalText(value) {
  return typeof value === "string" ? value.trim() : "";
}

function normalizeSx(value) {
  if (!value) {
    return [];
  }

  return Array.isArray(value) ? value : [value];
}

function normalizeSearch(value) {
  return optionalText(value)
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .toLocaleLowerCase();
}

function normalizeLabels(values) {
  if (!Array.isArray(values)) {
    return null;
  }

  const labels = values.map(optionalText);

  if (labels.some((label) => !label)) {
    return null;
  }

  return Object.freeze([...new Set(labels)]);
}

function resolveSafely(callback, context) {
  if (!isCallback(callback)) {
    return null;
  }

  try {
    return callback(context) ?? null;
  } catch {
    return null;
  }
}

/* =========================================================
 * 4. Verified preview URL
 *
 * Only explicitly verified same-origin asset paths
 * are accepted.
 *
 * No remote URL, blob URL, data URL or generated
 * CAD preview is assumed to be valid.
 * ======================================================= */

export function resolveTemplatePreviewUrl(record) {
  if (
    record?.previewVerified !== true ||
    typeof record.previewUrl !== "string"
  ) {
    return null;
  }

  const url = record.previewUrl;

  if (
    !url.startsWith("/") ||
    url.startsWith("//") ||
    /[\s\\?#%]/u.test(url) ||
    url.split("/").some((segment) => segment === ".." || segment === ".")
  ) {
    return null;
  }

  return url;
}

/* =========================================================
 * 5. Template presentation model
 *
 * This is a UI contract, not a database schema.
 *
 * Parent-supplied records must originate from verified
 * centralized template definitions.
 *
 * Required presentation fields:
 *
 * {
 *   id: string,
 *   name: string,
 *   definitionVerified: true,
 *   visibilityVerified: true,
 *   visible: true,
 *   authorizationScope: string,
 *   source: 'mock' | 'local' | 'api',
 *   isMock: boolean,
 *   readOnly: true,
 *   kind: 'blank' | 'template',
 *   category: string,
 *   categoryLabel: string
 * }
 *
 * Compatibility and capability information must
 * be independently verified.
 * ======================================================= */

export function normalizeProjectTemplate(record, authorizationScope) {
  if (
    !isRecord(record) ||
    !isIdentifier(record.id) ||
    !optionalText(record.name) ||
    !isIdentifier(authorizationScope) ||
    record.authorizationScope !== authorizationScope ||
    record.definitionVerified !== true ||
    record.visibilityVerified !== true ||
    record.visible !== true ||
    record.readOnly !== true ||
    !["mock", "local", "api"].includes(record.source) ||
    typeof record.isMock !== "boolean" ||
    record.isMock !== (record.source === "mock") ||
    !["blank", "template"].includes(record.kind)
  ) {
    return null;
  }

  if (
    record.kind === "template" &&
    (!isIdentifier(record.category) || !optionalText(record.categoryLabel))
  ) {
    return null;
  }

  const illustration =
    record.kind === "blank"
      ? "blank"
      : Object.values(PROJECT_TEMPLATE_ILLUSTRATIONS).includes(
            record.illustration,
          )
        ? record.illustration
        : "generic";

  return Object.freeze({
    id: record.id,

    name: optionalText(record.name),

    description: optionalText(record.description),

    kind: record.kind,

    category: record.kind === "blank" ? null : record.category,

    categoryLabel:
      record.kind === "blank"
        ? "Blank CAD project"
        : optionalText(record.categoryLabel),

    typeLabel: optionalText(record.typeLabel),

    illustration,

    previewUrl: resolveTemplatePreviewUrl(record),

    materialLabels:
      record.materialCompatibilityVerified === true
        ? normalizeLabels(record.materialLabels)
        : null,

    gemstoneLabels:
      record.gemstoneCompatibilityVerified === true
        ? normalizeLabels(record.gemstoneLabels)
        : null,

    capabilityLabels:
      record.capabilitiesVerified === true
        ? normalizeLabels(record.capabilityLabels)
        : null,

    source: record.source,

    isMock: record.isMock,

    readOnly: true,

    authorizationScope,

    definitionVerified: true,

    visibilityVerified: true,
  });
}

/* =========================================================
 * 6. Catalog normalization
 *
 * Rejects malformed records, duplicate identifiers
 * and mixed repository sources.
 *
 * Explicitly hidden records are excluded.
 * ======================================================= */

export function normalizeProjectTemplateCatalog({
  templates,
  authorizationScope,
  catalogVerified = false,
} = {}) {
  if (
    catalogVerified !== true ||
    !Array.isArray(templates) ||
    !isIdentifier(authorizationScope)
  ) {
    return null;
  }

  const records = [];

  const identifiers = new Set();

  let source = null;

  let blankCount = 0;

  for (const rawRecord of templates) {
    if (
      rawRecord?.visibilityVerified === true &&
      rawRecord?.visible === false &&
      rawRecord?.authorizationScope === authorizationScope
    ) {
      continue;
    }

    const record = normalizeProjectTemplate(rawRecord, authorizationScope);

    if (!record || identifiers.has(record.id)) {
      return null;
    }

    if (source !== null && source !== record.source) {
      return null;
    }

    if (record.kind === "blank") {
      blankCount += 1;

      if (blankCount > 1) {
        return null;
      }
    }

    source = record.source;

    identifiers.add(record.id);

    records.push(record);
  }

  return Object.freeze(records);
}

/* =========================================================
 * 7. Category filter options
 *
 * Derived only from the verified visible catalog.
 * No repository category identifiers are invented.
 * ======================================================= */

export function getTemplateCategoryOptions(templates = EMPTY_ARRAY) {
  const categories = new Map();

  for (const template of templates) {
    if (template.kind === "blank") {
      continue;
    }

    const existing = categories.get(template.category);

    if (existing && existing.label !== template.categoryLabel) {
      return null;
    }

    if (!existing) {
      categories.set(template.category, {
        value: template.category,
        label: template.categoryLabel,
        count: 1,
      });
    } else {
      existing.count += 1;
    }
  }

  return Object.freeze(
    [...categories.values()]
      .sort((first, second) => first.label.localeCompare(second.label))
      .map(Object.freeze),
  );
}

/* =========================================================
 * 8. Read-only catalog search
 *
 * This is local presentation filtering over an
 * already authorized template catalog.
 *
 * It does not query or mutate the repository.
 * ======================================================= */

export function filterProjectTemplates(
  templates,
  { search = "", category = "" } = {},
) {
  if (!Array.isArray(templates)) {
    return EMPTY_ARRAY;
  }

  const tokens = normalizeSearch(search).split(/\s+/u).filter(Boolean);

  return templates.filter((template) => {
    if (category && template.category !== category) {
      return false;
    }

    const searchable = normalizeSearch(
      [
        template.name,
        template.description,
        template.categoryLabel,
        template.typeLabel,
      ].join(" "),
    );

    return tokens.every((token) => searchable.includes(token));
  });
}

/* =========================================================
 * 9. Permission-based presentation actions
 *
 * Selection is only a local UI preference.
 *
 * No action creates a project, applies geometry,
 * changes a revision or opens the CAD workspace.
 *
 * Permission decisions must be supplied by the
 * verified centralized permission implementation.
 * ======================================================= */

export function resolveTemplateActionAvailability({
  template,
  decision,
  authorizationScope,
  disabled = false,
} = {}) {
  const verified = Boolean(
    template &&
    isIdentifier(authorizationScope) &&
    template.authorizationScope === authorizationScope &&
    decision?.decisionVerified === true &&
    decision?.templateId === template.id &&
    decision?.authorizationScope === authorizationScope &&
    decision?.permissionGranted === true &&
    decision?.sourceAllowed === true &&
    decision?.readOnlySafe === true &&
    (!template.isMock || decision?.mockSafe === true),
  );

  return Object.freeze({
    canViewDetails: verified && !disabled && decision.canViewDetails === true,

    canSelect: verified && !disabled && decision.canSelect === true,

    canCreateProject: false,

    canApplyTemplate: false,

    canOpenWorkspace: false,
  });
}

/* =========================================================
 * 10. Catalog state
 * ======================================================= */

export function resolveProjectTemplateState({
  state,
  catalog,
  authorizationScope,
  catalogVerified,
  enabled = true,
} = {}) {
  if (!enabled) {
    return STATES.DISABLED;
  }

  if (!isIdentifier(authorizationScope) || state === STATES.ACCESS_REQUIRED) {
    return STATES.ACCESS_REQUIRED;
  }

  if (
    [
      STATES.LOADING,
      STATES.REFRESHING,
      STATES.ERROR,
      STATES.CANCELLED,
      STATES.DISABLED,
      STATES.UNAVAILABLE,
    ].includes(state)
  ) {
    return state;
  }

  if (
    ![STATES.READY, STATES.EMPTY].includes(state) ||
    catalogVerified !== true ||
    !Array.isArray(catalog)
  ) {
    return STATES.UNAVAILABLE;
  }

  return catalog.length === 0 ? STATES.EMPTY : STATES.READY;
}

/* =========================================================
 * 11. Centralized theme styles
 * ======================================================= */

const PAGE_STYLES = {
  width: "100%",
  minWidth: 0,
  color: "text.primary",

  "@media (prefers-reduced-motion: reduce)": {
    scrollBehavior: "auto",

    "& *, & *::before, & *::after": {
      animationDuration: "0.01ms",
      animationIterationCount: 1,
      transitionDuration: "0.01ms",
    },
  },
};

const PANEL_STYLES = {
  minWidth: 0,
  borderRadius: 3,
  borderColor: "divider",
  bgcolor: "background.paper",
};

const BUTTON_STYLES = {
  minHeight: 44,
  textTransform: "none",
};

const TEMPLATE_GRID_STYLES = {
  display: "grid",

  gridTemplateColumns: {
    xs: "minmax(0, 1fr)",
    sm: "repeat(2, minmax(0, 1fr))",
    lg: "repeat(3, minmax(0, 1fr))",
    xl: "repeat(4, minmax(0, 1fr))",
  },

  gap: 2.5,
};

/* =========================================================
 * 12. Decorative jewellery illustrations
 *
 * SVG artwork only.
 *
 * These illustrations have no CAD topology,
 * dimensions, manufacturing tolerances or geometry
 * validation.
 * ======================================================= */

export const ProjectTemplateIllustration = memo(
  function ProjectTemplateIllustration({ illustration = "generic", sx }) {
    function renderIllustration() {
      switch (illustration) {
        case "blank":
          return (
            <>
              <path d="M60 28 98 50 60 72 22 50Z" />
              <path d="M22 50V92L60 114 98 92V50" />
              <path d="M60 72V114" />
              <path
                d="M60 28V8M98 50L114 40M22 50 6 40"
                strokeDasharray="4 5"
              />
            </>
          );

        case "ring":
          return (
            <>
              <ellipse cx="60" cy="79" rx="34" ry="35" />

              <ellipse cx="60" cy="79" rx="25" ry="26" />

              <path d="M38 34 49 18H71L82 34 60 53Z" />

              <path d="M38 34H82M49 18 60 53 71 18" />
            </>
          );

        case "earrings":
          return (
            <>
              {[38, 82].map((x) => (
                <g key={x} transform={`translate(${x - 60} 0)`}>
                  <circle cx="60" cy="25" r="10" />

                  <path d="M60 35V49" />

                  <path
                    d="M60 49C50 65 43 76 43 89
                    A17 17 0 0 0 77 89
                    C77 76 70 65 60 49Z"
                  />

                  <path d="M60 61V103" />
                </g>
              ))}
            </>
          );

        case "pendant":
          return (
            <>
              <path d="M18 12 52 38M102 12 68 38" />

              <ellipse cx="60" cy="43" rx="8" ry="12" />

              <path
                d="M60 55C47 43 28 55 28 72
                C28 88 48 103 60 113
                C72 103 92 88 92 72
                C92 55 73 43 60 55Z"
              />

              <path d="M60 65 45 79 60 97 75 79Z" />
            </>
          );

        case "necklace":
          return (
            <>
              <path
                d="M15 18C17 64 31 89 60 100
                C89 89 103 64 105 18"
              />

              <path
                d="M23 18C25 57 37 77 60 88
                C83 77 95 57 97 18"
              />

              {[0, 1, 2, 3, 4].map((index) => (
                <circle
                  key={index}
                  cx={30 + index * 15}
                  cy={62 + Math.sin((index * Math.PI) / 4) * 23}
                  r="5"
                />
              ))}

              <path d="M60 91 51 105 60 117 69 105Z" />
            </>
          );

        case "bracelet":
          return (
            <>
              <ellipse cx="60" cy="60" rx="45" ry="37" />

              {Array.from({ length: 12 }, (_, index) => {
                const angle = (index * Math.PI) / 6;

                return (
                  <circle
                    key={index}
                    cx={60 + Math.cos(angle) * 45}
                    cy={60 + Math.sin(angle) * 37}
                    r="7"
                  />
                );
              })}
            </>
          );

        case "bangle":
          return (
            <>
              <ellipse cx="60" cy="60" rx="46" ry="39" />

              <ellipse cx="60" cy="60" rx="34" ry="27" />

              <path d="M19 44C35 63 85 63 101 44" />

              <path d="M19 76C35 57 85 57 101 76" />
            </>
          );

        default:
          return (
            <>
              <path d="M25 43 42 20H78L95 43 60 103Z" />

              <path d="M25 43H95M42 20 60 103 78 20" />

              <path d="M42 20 60 43 78 20" />
            </>
          );
      }
    }

    return (
      <Box
        aria-hidden="true"
        sx={[
          {
            width: "100%",
            height: "100%",
            display: "grid",
            placeItems: "center",
            color: "primary.main",
          },
          ...normalizeSx(sx),
        ]}
      >
        <Box
          component="svg"
          viewBox="0 0 120 120"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          sx={{
            width: "min(55%, 150px)",
            maxHeight: "85%",
          }}
        >
          {renderIllustration()}
        </Box>
      </Box>
    );
  },
);

/* =========================================================
 * 13. Template preview
 * ======================================================= */

function TemplatePreview({ template, height = 190 }) {
  const [failedUrl, setFailedUrl] = useState(null);

  const showPreview = Boolean(
    template.previewUrl && failedUrl !== template.previewUrl,
  );

  return (
    <Box
      sx={{
        height,
        position: "relative",
        overflow: "hidden",
        bgcolor: "action.hover",
        borderBottom: "1px solid",
        borderColor: "divider",
      }}
    >
      {showPreview ? (
        <Box
          component="img"
          src={template.previewUrl}
          alt={`${template.name} template preview`}
          loading="lazy"
          onError={() => setFailedUrl(template.previewUrl)}
          sx={{
            width: "100%",
            height: "100%",
            objectFit: "contain",
            p: 2,
          }}
        />
      ) : (
        <ProjectTemplateIllustration illustration={template.illustration} />
      )}

      <Chip
        size="small"
        label={showPreview ? "Template preview" : "Decorative illustration"}
        sx={{
          position: "absolute",
          left: 12,
          bottom: 12,
          bgcolor: "background.paper",
          maxWidth: "calc(100% - 24px)",
        }}
      />
    </Box>
  );
}

/* =========================================================
 * 14. Read-only context indicators
 * ======================================================= */

function TemplateContextIndicators({ template }) {
  return (
    <Stack direction="row" flexWrap="wrap" useFlexGap gap={0.75}>
      <Chip
        size="small"
        variant="outlined"
        icon={<LockOutlinedIcon />}
        label="Read-only"
      />

      {template.isMock && (
        <Chip
          size="small"
          variant="outlined"
          color="info"
          icon={<ScienceOutlinedIcon />}
          label="Mock data"
        />
      )}
    </Stack>
  );
}

/* =========================================================
 * 15. Template card
 * ======================================================= */

export const ProjectTemplateCard = memo(function ProjectTemplateCard({
  template,
  selected = false,
  availability,
  onSelect,
  onViewDetails,
}) {
  const titleId = useId();

  return (
    <Card
      component="article"
      variant="outlined"
      aria-labelledby={titleId}
      sx={{
        ...PANEL_STYLES,

        height: "100%",
        display: "flex",
        flexDirection: "column",

        borderColor: selected ? "primary.main" : "divider",

        outline: selected ? "1px solid" : "none",

        outlineColor: "primary.main",

        transition: "border-color 150ms ease, box-shadow 150ms ease",

        "&:hover": {
          boxShadow: 2,
        },
      }}
    >
      <TemplatePreview template={template} />

      <CardContent
        sx={{
          flexGrow: 1,
          p: 2.5,
        }}
      >
        <Stack spacing={1.5}>
          <Stack
            direction="row"
            alignItems="flex-start"
            justifyContent="space-between"
            spacing={1}
          >
            <Typography
              id={titleId}
              component="h3"
              variant="subtitle1"
              fontWeight={700}
              sx={{
                overflowWrap: "anywhere",
              }}
            >
              {template.name}
            </Typography>

            {selected && (
              <CheckCircleOutlineRoundedIcon
                color="primary"
                aria-label="Selected template"
              />
            )}
          </Stack>

          <Stack direction="row" flexWrap="wrap" useFlexGap gap={0.75}>
            <Chip
              size="small"
              variant="outlined"
              label={template.categoryLabel}
            />

            {template.typeLabel && (
              <Chip size="small" label={template.typeLabel} />
            )}
          </Stack>

          <Typography
            variant="body2"
            color="text.secondary"
            sx={{
              minHeight: 42,
              overflowWrap: "anywhere",
            }}
          >
            {template.description || "Template description unavailable."}
          </Typography>

          <TemplateContextIndicators template={template} />
        </Stack>
      </CardContent>

      <Divider />

      <CardActions
        sx={{
          p: 2,
          gap: 1,
          flexWrap: "wrap",
          "& > :not(style) ~ :not(style)": {
            ml: 0,
          },
        }}
      >
        <Button
          variant="outlined"
          startIcon={<VisibilityOutlinedIcon />}
          disabled={!availability.canViewDetails || !isCallback(onViewDetails)}
          onClick={() => onViewDetails(template.id)}
          aria-label={`View details for ${template.name}`}
          sx={{
            ...BUTTON_STYLES,
            flex: "1 1 100px",
          }}
        >
          Details
        </Button>

        <Button
          variant={selected ? "outlined" : "contained"}
          startIcon={
            selected ? <CheckCircleOutlineRoundedIcon /> : <AddRoundedIcon />
          }
          disabled={!availability.canSelect || !isCallback(onSelect)}
          aria-pressed={selected}
          aria-label={`Select ${template.name}`}
          onClick={() => onSelect(template.id)}
          sx={{
            ...BUTTON_STYLES,
            flex: "1 1 100px",
          }}
        >
          {selected ? "Selected" : "Select"}
        </Button>
      </CardActions>
    </Card>
  );
});

/* =========================================================
 * 16. Unavailable blank CAD project option
 *
 * Presentation placeholder only.
 * It is not included in the verified catalog.
 * ======================================================= */

function UnavailableBlankTemplate() {
  return (
    <Card
      component="article"
      variant="outlined"
      sx={{
        ...PANEL_STYLES,
        borderStyle: "dashed",
        height: "100%",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <Box
        sx={{
          height: 190,
          bgcolor: "action.hover",
          borderBottom: "1px solid",
          borderColor: "divider",
        }}
      >
        <ProjectTemplateIllustration illustration="blank" />
      </Box>

      <CardContent sx={{ flexGrow: 1 }}>
        <Stack spacing={1.5}>
          <Typography component="h3" variant="subtitle1" fontWeight={700}>
            Blank CAD project
          </Typography>

          <Chip
            size="small"
            variant="outlined"
            label="Unavailable"
            sx={{ alignSelf: "flex-start" }}
          />

          <Typography variant="body2" color="text.secondary">
            Blank project creation requires verified project creation and CAD
            workspace support.
          </Typography>
        </Stack>
      </CardContent>

      <CardActions sx={{ p: 2 }}>
        <Button
          fullWidth
          disabled
          variant="outlined"
          startIcon={<AddRoundedIcon />}
          sx={BUTTON_STYLES}
        >
          Create blank project
        </Button>
      </CardActions>
    </Card>
  );
}

/* =========================================================
 * 17. Compatibility presentation
 *
 * null means unverified.
 * An empty verified list means no entries are listed.
 * Neither state implies universal compatibility.
 * ======================================================= */

function TemplateCompatibilitySection({ title, values }) {
  return (
    <Stack spacing={1}>
      <Typography component="h3" variant="subtitle2" fontWeight={700}>
        {title}
      </Typography>

      {values === null ? (
        <Typography variant="body2" color="text.secondary">
          Compatibility information has not been verified.
        </Typography>
      ) : values.length === 0 ? (
        <Typography variant="body2" color="text.secondary">
          No entries are listed in the verified definition.
        </Typography>
      ) : (
        <Stack direction="row" flexWrap="wrap" useFlexGap gap={0.75}>
          {values.map((value) => (
            <Chip key={value} size="small" variant="outlined" label={value} />
          ))}
        </Stack>
      )}
    </Stack>
  );
}

/* =========================================================
 * 18. Template details dialog
 * ======================================================= */

export const ProjectTemplateDetailsDialog = memo(
  function ProjectTemplateDetailsDialog({
    template,
    availability,
    selected,
    onSelect,
    onClose,
  }) {
    const theme = useTheme();

    const fullScreen = useMediaQuery(theme.breakpoints.down("sm"));

    const titleId = useId();

    if (!template || !availability.canViewDetails) {
      return null;
    }

    return (
      <Dialog
        open
        fullWidth
        fullScreen={fullScreen}
        maxWidth="md"
        onClose={onClose}
        aria-labelledby={titleId}
      >
        <DialogTitle id={titleId}>Template details</DialogTitle>

        <DialogContent dividers>
          <Stack spacing={3}>
            <Paper
              variant="outlined"
              sx={{
                ...PANEL_STYLES,
                overflow: "hidden",
              }}
            >
              <TemplatePreview template={template} height={240} />
            </Paper>

            <Stack spacing={1.5}>
              <Typography component="h2" variant="h5" fontWeight={700}>
                {template.name}
              </Typography>

              <Stack direction="row" flexWrap="wrap" useFlexGap gap={1}>
                <Chip
                  size="small"
                  label={template.categoryLabel}
                  variant="outlined"
                />

                {template.typeLabel && (
                  <Chip size="small" label={template.typeLabel} />
                )}
              </Stack>

              <TemplateContextIndicators template={template} />

              <Typography
                variant="body2"
                color="text.secondary"
                sx={{
                  whiteSpace: "pre-wrap",
                  overflowWrap: "anywhere",
                  lineHeight: 1.8,
                }}
              >
                {template.description || "Template description unavailable."}
              </Typography>
            </Stack>

            <Divider />

            <TemplateCompatibilitySection
              title="Material compatibility"
              values={template.materialLabels}
            />

            <TemplateCompatibilitySection
              title="Gemstone compatibility"
              values={template.gemstoneLabels}
            />

            <Divider />

            <TemplateCompatibilitySection
              title="Declared modelling capabilities"
              values={template.capabilityLabels}
            />

            <Alert
              severity="info"
              variant="outlined"
              icon={<InfoOutlinedIcon />}
            >
              Template information does not establish CAD kernel availability,
              geometry validity or manufacturing readiness.
            </Alert>

            <Alert severity="warning" variant="outlined">
              Project creation and template application are currently disabled.
            </Alert>
          </Stack>
        </DialogContent>

        <DialogActions
          sx={{
            flexWrap: "wrap",
            gap: 1,
            p: 2,
          }}
        >
          <Button onClick={onClose} sx={BUTTON_STYLES}>
            Close
          </Button>

          <Button
            variant="contained"
            disabled={!availability.canSelect || !isCallback(onSelect)}
            aria-pressed={selected}
            onClick={() => onSelect(template.id)}
            startIcon={
              selected ? <CheckCircleOutlineRoundedIcon /> : <AddRoundedIcon />
            }
            sx={BUTTON_STYLES}
          >
            {selected ? "Selected" : "Select template"}
          </Button>
        </DialogActions>
      </Dialog>
    );
  },
);

/* =========================================================
 * 19. Page header
 * ======================================================= */

function TemplatePickerHeader({ titleId, refreshing, onRefresh, disabled }) {
  return (
    <Paper
      variant="outlined"
      sx={{
        ...PANEL_STYLES,
        p: { xs: 2, sm: 3 },
      }}
    >
      <Stack
        direction={{
          xs: "column",
          sm: "row",
        }}
        alignItems={{
          xs: "stretch",
          sm: "center",
        }}
        justifyContent="space-between"
        spacing={2}
      >
        <Stack direction="row" spacing={2} alignItems="center">
          <Box
            sx={{
              width: 56,
              height: 56,
              flexShrink: 0,
              display: "grid",
              placeItems: "center",
              borderRadius: 3,
              color: "primary.main",
              bgcolor: "action.selected",
            }}
          >
            <DashboardCustomizeOutlinedIcon
              aria-hidden="true"
              sx={{ fontSize: 28 }}
            />
          </Box>

          <Box sx={{ minWidth: 0 }}>
            <Typography
              id={titleId}
              component="h1"
              variant="h5"
              fontWeight={700}
            >
              Project templates
            </Typography>

            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              Explore jewellery design templates and their declared
              capabilities.
            </Typography>
          </Box>
        </Stack>

        <Button
          variant="outlined"
          startIcon={<RefreshRoundedIcon />}
          disabled={disabled || refreshing || !isCallback(onRefresh)}
          onClick={onRefresh}
          sx={BUTTON_STYLES}
        >
          {refreshing ? "Refreshing..." : "Refresh"}
        </Button>
      </Stack>
    </Paper>
  );
}

/* =========================================================
 * 20. Category overview
 *
 * Categories shown here are decorative design families,
 * not assertions of implemented modelling support.
 * ======================================================= */

function TemplateCategoryOverview() {
  return (
    <Paper
      variant="outlined"
      sx={{
        ...PANEL_STYLES,
        p: { xs: 2, sm: 3 },
      }}
    >
      <Stack spacing={2}>
        <Box>
          <Typography component="h2" variant="h6" fontWeight={700}>
            Jewellery design categories
          </Typography>

          <Typography variant="body2" color="text.secondary">
            Design families only. Template availability and CAD support require
            verification.
          </Typography>
        </Box>

        <Box
          sx={{
            display: "grid",

            gridTemplateColumns: {
              xs: "repeat(2, minmax(0, 1fr))",
              sm: "repeat(3, minmax(0, 1fr))",
              lg: "repeat(6, minmax(0, 1fr))",
            },

            gap: 1.5,
          }}
        >
          {PROJECT_TEMPLATE_CATEGORY_PRESENTATIONS.map((category) => (
            <Paper
              key={category.illustration}
              variant="outlined"
              sx={{
                ...PANEL_STYLES,
                p: 1.5,
                textAlign: "center",
                bgcolor: "action.hover",
              }}
            >
              <Box sx={{ height: 85 }}>
                <ProjectTemplateIllustration
                  illustration={category.illustration}
                />
              </Box>

              <Typography variant="body2" fontWeight={600}>
                {category.label}
              </Typography>
            </Paper>
          ))}
        </Box>
      </Stack>
    </Paper>
  );
}

/* =========================================================
 * 21. Search and category filters
 * ======================================================= */

function TemplatePickerFilters({
  search,
  category,
  categories,
  onSearchChange,
  onCategoryChange,
  onClear,
  disabled,
}) {
  return (
    <Paper
      variant="outlined"
      sx={{
        ...PANEL_STYLES,
        p: 2.5,
      }}
    >
      <Box
        sx={{
          display: "grid",

          gridTemplateColumns: {
            xs: "minmax(0, 1fr)",
            md: "2fr 1fr auto",
          },

          gap: 2,
          alignItems: "center",
        }}
      >
        <TextField
          fullWidth
          size="small"
          label="Search templates"
          placeholder="Search by name or category"
          value={search}
          disabled={disabled}
          onChange={(event) => onSearchChange(event.target.value)}
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <SearchRoundedIcon fontSize="small" />
                </InputAdornment>
              ),
            },

            htmlInput: {
              maxLength: 200,
            },
          }}
        />

        <TextField
          select
          fullWidth
          size="small"
          label="Jewellery category"
          value={category}
          disabled={disabled}
          onChange={(event) => onCategoryChange(event.target.value)}
        >
          <MenuItem value="">All categories</MenuItem>

          {categories.map((option) => (
            <MenuItem key={option.value} value={option.value}>
              {option.label} ({option.count})
            </MenuItem>
          ))}
        </TextField>

        <Button
          color="inherit"
          variant="outlined"
          startIcon={<FilterAltOffOutlinedIcon />}
          disabled={disabled || (!search && !category)}
          onClick={onClear}
          sx={BUTTON_STYLES}
        >
          Clear filters
        </Button>
      </Box>
    </Paper>
  );
}

/* =========================================================
 * 22. Loading skeleton
 * ======================================================= */

function TemplatePickerSkeleton({ count = 4 }) {
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");

  return (
    <Box
      role="status"
      aria-label="Loading project templates"
      sx={TEMPLATE_GRID_STYLES}
    >
      {Array.from({ length: count }, (_, index) => (
        <Paper
          key={index}
          variant="outlined"
          aria-hidden="true"
          sx={{
            ...PANEL_STYLES,
            overflow: "hidden",
          }}
        >
          <Skeleton
            variant="rectangular"
            height={190}
            animation={reducedMotion ? false : "wave"}
          />

          <Stack spacing={1.5} sx={{ p: 2.5 }}>
            <Skeleton
              width="75%"
              height={28}
              animation={reducedMotion ? false : "wave"}
            />

            <Skeleton
              width="45%"
              height={24}
              animation={reducedMotion ? false : "wave"}
            />

            <Skeleton width="100%" animation={reducedMotion ? false : "wave"} />

            <Skeleton width="80%" animation={reducedMotion ? false : "wave"} />

            <Skeleton
              variant="rounded"
              height={44}
              animation={reducedMotion ? false : "wave"}
            />
          </Stack>
        </Paper>
      ))}
    </Box>
  );
}

/* =========================================================
 * 23. State presentation
 *
 * Generic shared project empty-state copy is not reused
 * for templates until its actual contract is verified.
 * ======================================================= */

const STATE_PRESENTATIONS = Object.freeze({
  [STATES.EMPTY]: Object.freeze({
    title: "No templates available",
    description: "The verified template catalog contains no visible templates.",
    icon: FolderOpenOutlinedIcon,
    severity: "info",
  }),

  [STATES.ERROR]: Object.freeze({
    title: "Unable to load templates",
    description: "The template catalog could not be loaded. Try refreshing.",
    icon: InfoOutlinedIcon,
    severity: "error",
  }),

  [STATES.CANCELLED]: Object.freeze({
    title: "Template loading cancelled",
    description: "The previous catalog request was cancelled.",
    icon: InfoOutlinedIcon,
    severity: "info",
  }),

  [STATES.UNAVAILABLE]: Object.freeze({
    title: "Template catalog unavailable",
    description:
      "Verified template definitions and catalog integration are required.",
    icon: DiamondOutlinedIcon,
    severity: "info",
  }),

  [STATES.ACCESS_REQUIRED]: Object.freeze({
    title: "Access required",
    description:
      "Template visibility requires a verified authorization context.",
    icon: LockOutlinedIcon,
    severity: "warning",
  }),

  [STATES.DISABLED]: Object.freeze({
    title: "Template selection disabled",
    description: "The template selection interface is currently disabled.",
    icon: LockOutlinedIcon,
    severity: "info",
  }),
});

function TemplatePickerState({
  state,
  filteredEmpty = false,
  onClear,
  onRefresh,
  disabled,
}) {
  if (state === STATES.LOADING || state === STATES.REFRESHING) {
    return (
      <Stack spacing={2}>
        {state === STATES.REFRESHING && (
          <LinearProgress aria-label="Refreshing template catalog" />
        )}

        <TemplatePickerSkeleton />
      </Stack>
    );
  }

  const presentation = filteredEmpty
    ? {
        title: "No matching templates",
        description: "Try another search term or jewellery category.",
        icon: SearchRoundedIcon,
        severity: "info",
      }
    : (STATE_PRESENTATIONS[state] ?? STATE_PRESENTATIONS[STATES.UNAVAILABLE]);

  const Icon = presentation.icon;

  const canRetry =
    !disabled &&
    [STATES.ERROR, STATES.CANCELLED, STATES.EMPTY].includes(state) &&
    isCallback(onRefresh);

  return (
    <Paper
      variant="outlined"
      role={state === STATES.ERROR ? "alert" : "status"}
      sx={{
        ...PANEL_STYLES,
        minHeight: 300,
        p: 3,
        display: "grid",
        placeItems: "center",
      }}
    >
      <Stack
        spacing={2}
        alignItems="center"
        textAlign="center"
        sx={{ maxWidth: 440 }}
      >
        <Box
          sx={{
            width: 76,
            height: 76,
            display: "grid",
            placeItems: "center",
            borderRadius: 4,
            bgcolor: "action.selected",

            color:
              presentation.severity === "error" ? "error.main" : "primary.main",
          }}
        >
          <Icon aria-hidden="true" sx={{ fontSize: 38 }} />
        </Box>

        <Typography component="h2" variant="h6" fontWeight={700}>
          {presentation.title}
        </Typography>

        <Typography variant="body2" color="text.secondary">
          {presentation.description}
        </Typography>

        {filteredEmpty ? (
          <Button
            variant="outlined"
            disabled={disabled || !isCallback(onClear)}
            onClick={onClear}
            sx={BUTTON_STYLES}
          >
            Clear filters
          </Button>
        ) : canRetry ? (
          <Button
            variant="outlined"
            startIcon={<RefreshRoundedIcon />}
            onClick={onRefresh}
            sx={BUTTON_STYLES}
          >
            Refresh templates
          </Button>
        ) : null}
      </Stack>
    </Paper>
  );
}

/* =========================================================
 * 24. Selected template summary
 *
 * Selection does not create or modify any project.
 * ======================================================= */

function SelectedTemplateSummary({ template, onClearSelection, disabled }) {
  return (
    <Paper
      variant="outlined"
      sx={{
        ...PANEL_STYLES,
        p: 2.5,
        borderColor: "primary.main",
      }}
    >
      <Stack spacing={2}>
        <Stack
          direction={{
            xs: "column",
            md: "row",
          }}
          alignItems={{
            xs: "stretch",
            md: "center",
          }}
          justifyContent="space-between"
          spacing={2}
        >
          <Stack direction="row" spacing={1.5} alignItems="center">
            <CheckCircleOutlineRoundedIcon
              color="primary"
              aria-hidden="true"
              sx={{ fontSize: 32 }}
            />

            <Box>
              <Typography variant="caption" color="text.secondary">
                Selected template
              </Typography>

              <Typography variant="subtitle1" fontWeight={700} role="status">
                {template.name}
              </Typography>

              <Typography variant="body2" color="text.secondary">
                {template.categoryLabel}
              </Typography>
            </Box>
          </Stack>

          <Button
            color="inherit"
            disabled={disabled}
            onClick={onClearSelection}
            sx={BUTTON_STYLES}
          >
            Clear selection
          </Button>
        </Stack>

        <Divider />

        <Stack
          direction={{
            xs: "column",
            sm: "row",
          }}
          spacing={1}
        >
          <Button
            disabled
            variant="contained"
            startIcon={<AddRoundedIcon />}
            sx={BUTTON_STYLES}
          >
            Create project
          </Button>

          <Button
            disabled
            variant="outlined"
            startIcon={<DiamondOutlinedIcon />}
            sx={BUTTON_STYLES}
          >
            Apply template
          </Button>

          <Button
            disabled
            variant="outlined"
            startIcon={<ViewInArOutlinedIcon />}
            sx={BUTTON_STYLES}
          >
            Open CAD workspace
          </Button>
        </Stack>

        <Typography variant="caption" color="text.secondary">
          Selection is temporary and local to this interface. No project has
          been created.
        </Typography>
      </Stack>
    </Paper>
  );
}

/* =========================================================
 * 25. Main catalog presentation
 *
 * Parent owns:
 * - trusted session
 * - verified catalog
 * - centralized permission decisions
 * - catalog loading and refresh lifecycle
 *
 * This component owns:
 * - local search
 * - category filter
 * - temporary selection
 * - details dialog
 * ======================================================= */

function ProjectTemplatePickerContent({
  templates = EMPTY_ARRAY,

  state = STATES.UNAVAILABLE,

  catalogVerified = false,

  authorizationScope,

  getTemplateDecision = null,

  onRefresh = null,

  showCategoryOverview = true,

  showUnavailableBlankOption = true,

  enabled = true,

  disabled = false,

  sx,
}) {
  const titleId = useId();

  const [search, setSearch] = useState("");

  const [category, setCategory] = useState("");

  const [selectedId, setSelectedId] = useState(null);

  const [detailsId, setDetailsId] = useState(null);

  const catalog = useMemo(() => {
    if (!enabled || ![STATES.READY, STATES.EMPTY].includes(state)) {
      return null;
    }

    return normalizeProjectTemplateCatalog({
      templates,
      authorizationScope,
      catalogVerified,
    });
  }, [templates, authorizationScope, catalogVerified, state, enabled]);

  const categories = useMemo(
    () => (catalog ? getTemplateCategoryOptions(catalog) : null),
    [catalog],
  );

  const resolvedState = resolveProjectTemplateState({
    state,
    catalog: categories === null ? null : catalog,
    authorizationScope,
    catalogVerified,
    enabled,
  });

  const catalogReady = resolvedState === STATES.READY;

  const catalogEmpty = resolvedState === STATES.EMPTY;

  const effectiveCategory = categories?.some(
    (option) => option.value === category,
  )
    ? category
    : "";

  const visibleTemplates = useMemo(
    () =>
      catalogReady
        ? filterProjectTemplates(catalog, {
            search,
            category: effectiveCategory,
          })
        : EMPTY_ARRAY,
    [catalogReady, catalog, search, effectiveCategory],
  );

  function getAvailability(template) {
    const decision = resolveSafely(getTemplateDecision, {
      template,
      authorizationScope,
      sourceModules: SOURCE_MODULES,
    });

    return resolveTemplateActionAvailability({
      template,
      decision,
      authorizationScope,
      disabled: disabled || !catalogReady,
    });
  }

  const selectedTemplate = catalogReady
    ? (catalog.find((template) => template.id === selectedId) ?? null)
    : null;

  const detailsTemplate = catalogReady
    ? (catalog.find((template) => template.id === detailsId) ?? null)
    : null;

  const selectedAvailability = selectedTemplate
    ? getAvailability(selectedTemplate)
    : null;

  const detailsAvailability = detailsTemplate
    ? getAvailability(detailsTemplate)
    : null;

  const selectionAllowed = selectedAvailability?.canSelect === true;

  const detailsAllowed = detailsAvailability?.canViewDetails === true;

  useEffect(() => {
    if (selectedId && !selectionAllowed) {
      setSelectedId(null);
    }
  }, [selectedId, selectionAllowed]);

  useEffect(() => {
    if (detailsId && !detailsAllowed) {
      setDetailsId(null);
    }
  }, [detailsId, detailsAllowed]);

  useEffect(() => {
    if (
      categories &&
      category &&
      !categories.some((option) => option.value === category)
    ) {
      setCategory("");
    }
  }, [categories, category]);

  function handleClearFilters() {
    setSearch("");
    setCategory("");
  }

  function handleSelect(templateId) {
    if (!catalogReady || disabled) {
      return;
    }

    const template = catalog.find((record) => record.id === templateId);

    if (!template || !getAvailability(template).canSelect) {
      return;
    }

    setSelectedId((current) => (current === templateId ? null : templateId));
  }

  function handleViewDetails(templateId) {
    if (!catalogReady || disabled) {
      return;
    }

    const template = catalog.find((record) => record.id === templateId);

    if (template && getAvailability(template).canViewDetails) {
      setDetailsId(templateId);
    }
  }

  const canRefresh =
    enabled &&
    !disabled &&
    [STATES.READY, STATES.EMPTY, STATES.ERROR, STATES.CANCELLED].includes(
      resolvedState,
    ) &&
    isCallback(onRefresh);

  const refreshing = resolvedState === STATES.REFRESHING;

  const loading = resolvedState === STATES.LOADING;

  const refreshCallback = canRefresh ? onRefresh : null;

  const hasBlankTemplate =
    catalogReady && catalog.some((template) => template.kind === "blank");

  const hasFilters = Boolean(optionalText(search) || effectiveCategory);

  const showBlankPlaceholder =
    showUnavailableBlankOption &&
    (catalogReady || catalogEmpty) &&
    !hasBlankTemplate &&
    !hasFilters;

  const filteredEmpty = catalogReady && visibleTemplates.length === 0;

  const canShowCategoryOverview =
    showCategoryOverview &&
    ![STATES.ACCESS_REQUIRED, STATES.DISABLED].includes(resolvedState);

  return (
    <Box
      component="section"
      aria-labelledby={titleId}
      aria-busy={loading || refreshing}
      data-project-template-picker={PROJECT_TEMPLATE_PICKER_ID}
      data-template-picker-state={resolvedState}
      sx={[PAGE_STYLES, ...normalizeSx(sx)]}
    >
      <Stack spacing={{ xs: 2, md: 3 }}>
        <TemplatePickerHeader
          titleId={titleId}
          refreshing={refreshing}
          onRefresh={refreshCallback}
          disabled={disabled}
        />

        {canShowCategoryOverview && <TemplateCategoryOverview />}

        {(catalogReady || catalogEmpty) && (
          <Alert severity="info" variant="outlined" icon={<LockOutlinedIcon />}>
            This template catalog is read-only. Selecting a template does not
            create a project or generate CAD geometry.
          </Alert>
        )}

        {catalogReady && (
          <TemplatePickerFilters
            search={search}
            category={effectiveCategory}
            categories={categories}
            onSearchChange={setSearch}
            onCategoryChange={setCategory}
            onClear={handleClearFilters}
            disabled={disabled}
          />
        )}

        {catalogReady && (
          <Stack
            direction="row"
            justifyContent="space-between"
            alignItems="center"
            spacing={2}
          >
            <Typography component="h2" variant="h6" fontWeight={700}>
              Available templates
            </Typography>

            <Typography role="status" variant="body2" color="text.secondary">
              {visibleTemplates.length} of {catalog.length}
            </Typography>
          </Stack>
        )}

        {catalogReady && !filteredEmpty ? (
          <Box sx={TEMPLATE_GRID_STYLES}>
            {showBlankPlaceholder && <UnavailableBlankTemplate />}

            {visibleTemplates.map((template) => (
              <ProjectTemplateCard
                key={template.id}
                template={template}
                selected={selectionAllowed && selectedId === template.id}
                availability={getAvailability(template)}
                onSelect={handleSelect}
                onViewDetails={handleViewDetails}
              />
            ))}
          </Box>
        ) : (
          <TemplatePickerState
            state={resolvedState}
            filteredEmpty={filteredEmpty}
            onClear={handleClearFilters}
            onRefresh={refreshCallback}
            disabled={disabled}
          />
        )}

        {catalogEmpty && showBlankPlaceholder && (
          <Box sx={TEMPLATE_GRID_STYLES}>
            <UnavailableBlankTemplate />
          </Box>
        )}

        {selectionAllowed && (
          <SelectedTemplateSummary
            template={selectedTemplate}
            onClearSelection={() => setSelectedId(null)}
            disabled={disabled}
          />
        )}
      </Stack>

      {detailsAllowed && (
        <ProjectTemplateDetailsDialog
          key={detailsTemplate.id}
          template={detailsTemplate}
          availability={detailsAvailability}
          selected={selectionAllowed && selectedId === detailsTemplate.id}
          onSelect={handleSelect}
          onClose={() => setDetailsId(null)}
        />
      )}
    </Box>
  );
}

/* =========================================================
 * 26. Main page
 *
 * Changing the authorization scope resets temporary
 * selection, filters and dialog state.
 *
 * authorizationScope is an opaque UI isolation key.
 * It is not an authentication credential.
 * ======================================================= */

export const ProjectTemplatePicker = memo(function ProjectTemplatePicker({
  authorizationScope = null,

  catalogVersion = null,

  templates = EMPTY_ARRAY,

  catalogVerified = false,

  state = STATES.UNAVAILABLE,

  enabled = true,

  disabled = false,

  ...props
}) {
  const scopeKey = JSON.stringify([
    isIdentifier(authorizationScope) ? authorizationScope : null,

    isIdentifier(catalogVersion) ? catalogVersion : null,
  ]);

  return (
    <ProjectTemplatePickerContent
      key={scopeKey}
      {...props}
      authorizationScope={authorizationScope}
      templates={templates}
      catalogVerified={catalogVerified}
      state={state}
      enabled={enabled}
      disabled={disabled}
    />
  );
});

ProjectTemplatePicker.displayName = "ProjectTemplatePicker";

/* =========================================================
 * 27. Integration diagnostics
 * ======================================================= */

export function getProjectTemplatePickerDiagnostics({
  authorizationScope = null,

  templates = null,

  catalogVerified = false,

  getTemplateDecision = null,
} = {}) {
  return Object.freeze({
    id: PROJECT_TEMPLATE_PICKER_ID,

    version: PROJECT_TEMPLATE_PICKER_VERSION,

    policy: PROJECT_TEMPLATE_POLICY,

    configuration: Object.freeze({
      authorizationScopeConfigured: isIdentifier(authorizationScope),

      catalogProvided: Array.isArray(templates),

      catalogVerificationDeclared: catalogVerified === true,

      permissionResolverConfigured: isCallback(getTemplateDecision),
    }),

    verification: Object.freeze({
      localSourceInspected: false,

      centralizedTemplateRegistryVerified: false,

      templateSchemaVerified: false,

      categoryMappingVerified: false,

      blankTemplateDefinitionVerified: false,

      materialCompatibilityVerified: false,

      gemstoneCompatibilityVerified: false,

      modellingCapabilitiesVerified: false,

      permissionMappingVerified: false,

      trustedSessionVerified: false,

      pageHeaderIntegrationVerified: false,

      searchFieldIntegrationVerified: false,

      filterBarIntegrationVerified: false,

      projectCategoryChipIntegrationVerified: false,

      projectCardIntegrationVerified: false,

      projectEmptyStateIntegrationVerified: false,

      loadingSkeletonIntegrationVerified: false,

      errorStateIntegrationVerified: false,

      actualCadPreviewVerified: false,

      responsiveLayoutVerified: false,

      keyboardNavigationVerified: false,

      reducedMotionVerified: false,

      lightModeVerified: false,

      darkModeVerified: false,

      productionBuildVerified: false,
    }),

    blockers: Object.freeze([
      "Step 3.1.3 remains deferred.",

      "Step 3.4.1 remains blocked.",

      "Existing application source contracts remain unavailable.",

      "A verified centralized template catalog is required.",

      "Centralized template visibility and selection permissions require integration.",

      "Shared UI component contracts require verification.",

      "Parent-provided verification flags do not establish authentication.",

      "Project creation remains disabled.",

      "Template application remains disabled.",

      "CAD workspace navigation remains disabled.",

      "Runtime verification remains pending.",
    ]),
  });
}

/* =========================================================
 * 28. Default export
 * ======================================================= */

export default ProjectTemplatePicker;

/* =========================================================
 * IMPLEMENTATION STATUS
 * =========================================================
 *
 * Source code delivered.
 *
 * Native Material UI presentation is implemented.
 *
 * No template records have been fabricated.
 *
 * Six decorative jewellery categories are included.
 *
 * The blank CAD option is an unavailable placeholder
 * unless a verified blank template is supplied.
 *
 * No direct repository access or additional queries.
 *
 * No new template registry or duplicate business logic.
 *
 * Existing centralized configuration modules are
 * exposed for future verified integration.
 *
 * Shared components are not wired because their
 * actual source contracts remain unavailable.
 *
 * Catalog verification and permission flags must be
 * established by the existing trusted application layer.
 *
 * The default page does not expose template records.
 *
 * The refresh lifecycle remains parent-controlled.
 *
 * No project creation, template application,
 * geometry generation or workspace navigation.
 *
 * Decorative illustrations are not CAD previews.
 *
 * No manufacturing readiness claims.
 *
 * No backend implementation.
 *
 * No additional dependencies.
 *
 * No test or spec files.
 *
 * No existing source files modified.
 *
 * Runtime verification has not been executed.
 * ======================================================= */

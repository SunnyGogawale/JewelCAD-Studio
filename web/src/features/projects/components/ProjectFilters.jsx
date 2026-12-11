/**
 * JewelCAD Studio
 * Phase 3 — Step 3.3.5
 *
 * Controlled project filtering interface.
 *
 * Integration limitations:
 * - Actual local source files were not available for inspection.
 * - Existing useProjectListController callback contracts were
 *   recovered from previous development steps.
 * - FilterBar and SearchField prop contracts remain unverified.
 * - Shared components can be integrated through render callbacks.
 * - Filter values, options and active chips must originate from
 *   the existing centralized configuration and utilities.
 * - Search debouncing belongs exclusively to the parent hook.
 * - Category/type compatibility and dependent type resets must
 *   be handled atomically by the existing query controller.
 * - Unsupported controls remain disabled.
 * - Step 3.1.3 remains deferred.
 * - Local lint, build and runtime verification remain pending.
 */

import { memo, useId, useRef, useState } from "react";

import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Divider,
  Drawer,
  FormControl,
  IconButton,
  InputAdornment,
  InputLabel,
  LinearProgress,
  MenuItem,
  Paper,
  Select,
  Stack,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  Typography,
  useMediaQuery,
} from "@mui/material";

import { alpha, useTheme } from "@mui/material/styles";

import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import FilterAltOutlinedIcon from "@mui/icons-material/FilterAltOutlined";
import FilterAltOffOutlinedIcon from "@mui/icons-material/FilterAltOffOutlined";
import RestartAltRoundedIcon from "@mui/icons-material/RestartAltRounded";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import GridViewRoundedIcon from "@mui/icons-material/GridViewRounded";
import ViewListRoundedIcon from "@mui/icons-material/ViewListRounded";
import SortRoundedIcon from "@mui/icons-material/SortRounded";
import CategoryOutlinedIcon from "@mui/icons-material/CategoryOutlined";
import DiamondOutlinedIcon from "@mui/icons-material/DiamondOutlined";
import CalendarTodayOutlinedIcon from "@mui/icons-material/CalendarTodayOutlined";
import TuneRoundedIcon from "@mui/icons-material/TuneRounded";

import * as SharedFilterBar from "../../../components/common/FilterBar.jsx";
import * as SharedSearchField from "../../../components/common/SearchField.jsx";

import * as ProjectStatusChipModule from "./ProjectStatusChip.jsx";
import * as ProjectCategoryChipModule from "./ProjectCategoryChip.jsx";

import * as ProjectConstants from "../constants/projectConstants.js";
import * as ProjectConfig from "../config/projectConfig.js";
import * as ProjectUtils from "../utils/projectUtils.js";
import * as ProjectHooks from "../hooks/useProjects.js";

/* =========================================================
 * 1. Component metadata
 * ======================================================= */

export const PROJECT_FILTERS_VERSION = "1.0.0";

export const PROJECT_FILTERS_ID = "jewelcad-project-filters";

/* =========================================================
 * 2. Presentation defaults
 *
 * These are UI defaults only.
 * Actual query defaults remain centralized upstream.
 * ======================================================= */

export const PROJECT_FILTERS_DEFAULTS = Object.freeze({
  title: "Project filters",

  searchLabel: "Search projects",

  searchPlaceholder: "Search by project name, material or gemstone",

  mobileDrawerTitle: "Filter projects",

  showSearch: true,

  showSort: true,

  showViewToggle: true,

  showActiveFilters: true,

  showClearFilters: true,

  showReset: true,
});

/* =========================================================
 * 3. Presentation policy
 * ======================================================= */

export const PROJECT_FILTERS_POLICY = Object.freeze({
  presentationOnly: true,

  controlledQueryState: true,

  independentRepositoryCalls: false,

  independentSearchDebounce: false,

  independentFiltering: false,

  independentSorting: false,

  independentBusinessValidation: false,

  duplicateCategoryRegistry: false,

  fabricateFilterOptions: false,

  automaticQueryMutation: false,

  centralizedTheme: true,

  unsupportedControlsDisabled: true,
});

/* =========================================================
 * 4. Existing source modules
 *
 * Namespace imports avoid assuming unavailable named
 * exports. Their presence does not verify compatibility.
 * ======================================================= */

const SOURCE_MODULES = Object.freeze({
  constants: ProjectConstants,

  config: ProjectConfig,

  utils: ProjectUtils,

  hooks: ProjectHooks,

  filterBar: SharedFilterBar,

  searchField: SharedSearchField,

  statusChip: ProjectStatusChipModule,

  categoryChip: ProjectCategoryChipModule,
});

export function getProjectFiltersSourceModules() {
  return SOURCE_MODULES;
}

/* =========================================================
 * 5. Filter presentation fields
 *
 * These identifiers describe UI controls only.
 * They are not repository query field names.
 * ======================================================= */

export const PROJECT_FILTER_FIELDS = Object.freeze({
  CATEGORY: "category",

  TYPE: "type",

  STATUS: "status",

  MATERIAL: "material",

  GEMSTONE: "gemstone",

  CREATED_FROM: "createdFrom",

  CREATED_TO: "createdTo",

  UPDATED_FROM: "updatedFrom",

  UPDATED_TO: "updatedTo",
});

const FIELDS = PROJECT_FILTER_FIELDS;

const DEFAULTS = PROJECT_FILTERS_DEFAULTS;

const SELECT_FIELDS = Object.freeze([
  Object.freeze({
    id: FIELDS.CATEGORY,
    label: "Category",
    emptyLabel: "All categories",
  }),

  Object.freeze({
    id: FIELDS.TYPE,
    label: "Project type",
    emptyLabel: "All types",
  }),

  Object.freeze({
    id: FIELDS.STATUS,
    label: "Status",
    emptyLabel: "All statuses",
  }),

  Object.freeze({
    id: FIELDS.MATERIAL,
    label: "Material",
    emptyLabel: "All materials",
  }),

  Object.freeze({
    id: FIELDS.GEMSTONE,
    label: "Gemstone",
    emptyLabel: "All gemstones",
  }),
]);

const DATE_FIELDS = Object.freeze([
  Object.freeze({
    id: FIELDS.CREATED_FROM,
    label: "Created from",
  }),

  Object.freeze({
    id: FIELDS.CREATED_TO,
    label: "Created to",
  }),

  Object.freeze({
    id: FIELDS.UPDATED_FROM,
    label: "Modified from",
  }),

  Object.freeze({
    id: FIELDS.UPDATED_TO,
    label: "Modified to",
  }),
]);

/* =========================================================
 * 6. Presentation normalization
 *
 * No domain values, categories or default query values
 * are generated here.
 * ======================================================= */

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function normalizeText(value) {
  return typeof value === "string" ? value : "";
}

function normalizeSx(value) {
  if (!value) {
    return [];
  }

  return Array.isArray(value) ? value : [value];
}

function hasCallback(callback) {
  return typeof callback === "function";
}

/**
 * Expected upstream option:
 *
 * {
 *   value: string,
 *   label: string,
 *   disabled?: boolean
 * }
 *
 * No labels are generated from raw identifiers.
 */

export function normalizeProjectFilterOptions(options) {
  if (!Array.isArray(options)) {
    return null;
  }

  const seen = new Set();

  const normalized = [];

  for (const option of options) {
    if (
      !isRecord(option) ||
      typeof option.value !== "string" ||
      !option.value.trim() ||
      typeof option.label !== "string" ||
      !option.label.trim() ||
      seen.has(option.value)
    ) {
      return null;
    }

    seen.add(option.value);

    normalized.push(
      Object.freeze({
        value: option.value,

        label: option.label,

        disabled: option.disabled === true,
      }),
    );
  }

  return Object.freeze(normalized);
}

/**
 * Active filters must be supplied by the parent.
 *
 * Expected entry:
 *
 * {
 *   id: string,
 *   label: string,
 *   removable?: boolean
 * }
 *
 * No active-filter calculations are performed here.
 */

export function normalizeProjectActiveFilters(filters) {
  if (!Array.isArray(filters)) {
    return null;
  }

  const seen = new Set();

  const normalized = [];

  for (const filter of filters) {
    if (
      !isRecord(filter) ||
      typeof filter.id !== "string" ||
      !filter.id.trim() ||
      typeof filter.label !== "string" ||
      !filter.label.trim() ||
      seen.has(filter.id)
    ) {
      return null;
    }

    seen.add(filter.id);

    normalized.push(
      Object.freeze({
        id: filter.id,

        label: filter.label,

        removable: filter.removable === true,
      }),
    );
  }

  return Object.freeze(normalized);
}

/* =========================================================
 * 7. Controlled filter presentation model
 *
 * Expected model:
 *
 * {
 *   search: {
 *     value: string,
 *     enabled: boolean
 *   },
 *
 *   fields: {
 *     category: {
 *       value: string,
 *       enabled: boolean,
 *       options: [{ value, label, disabled }],
 *       error?: string,
 *       helperText?: string
 *     },
 *
 *     type: {
 *       value: string,
 *       enabled: boolean,
 *       options: [...]
 *     },
 *
 *     status: {...},
 *     material: {...},
 *     gemstone: {...},
 *
 *     createdFrom: {
 *       value: 'YYYY-MM-DD',
 *       enabled: boolean,
 *       error?: string
 *     },
 *
 *     createdTo: {...},
 *     updatedFrom: {...},
 *     updatedTo: {...}
 *   },
 *
 *   sort: {
 *     value: string,
 *     enabled: boolean,
 *     options: [...]
 *   },
 *
 *   view: {
 *     value: 'grid' | 'list',
 *     enabled: boolean,
 *     options: [...]
 *   },
 *
 *   activeFilters: [{ id, label, removable }],
 *
 *   canClearFilters: boolean,
 *   canReset: boolean
 * }
 *
 * This model is a presentation boundary only.
 * The existing query controller remains the source of truth.
 * ======================================================= */

function normalizeControl(control, requiresOptions = false) {
  const source = isRecord(control) ? control : {};

  const validValue = typeof source.value === "string";

  const value = validValue ? source.value : "";

  const options = requiresOptions
    ? normalizeProjectFilterOptions(source.options)
    : null;

  const recognizedValue =
    !requiresOptions ||
    value === "" ||
    options?.some((option) => option.value === value) === true;

  return Object.freeze({
    value,

    options,

    recognizedValue,

    enabled:
      source.enabled === true &&
      validValue &&
      recognizedValue &&
      (!requiresOptions || options !== null),

    error: normalizeText(source.error),

    helperText: normalizeText(source.helperText),
  });
}

export function normalizeProjectFiltersModel(model) {
  if (!isRecord(model)) {
    return null;
  }

  const sourceFields = isRecord(model.fields) ? model.fields : {};

  const fields = {};

  for (const field of SELECT_FIELDS) {
    fields[field.id] = normalizeControl(sourceFields[field.id], true);
  }

  for (const field of DATE_FIELDS) {
    fields[field.id] = normalizeControl(sourceFields[field.id]);
  }

  return Object.freeze({
    search: normalizeControl(model.search),

    fields: Object.freeze(fields),

    sort: normalizeControl(model.sort, true),

    view: normalizeControl(model.view, true),

    activeFilters: normalizeProjectActiveFilters(model.activeFilters),

    canClearFilters: model.canClearFilters === true,

    canReset: model.canReset === true,
  });
}

/* =========================================================
 * 8. Resolve the existing controller presentation model
 *
 * The resolver must use verified centralized utilities.
 * No query field mapping is assumed by this component.
 * ======================================================= */

export function resolveProjectFiltersModel({
  model = null,

  controller = null,

  resolveModel = null,
} = {}) {
  try {
    if (controller !== null) {
      if (!hasCallback(resolveModel)) {
        return null;
      }

      return normalizeProjectFiltersModel(
        resolveModel({
          query: controller.query,

          controller,

          sourceModules: SOURCE_MODULES,
        }),
      );
    }

    return normalizeProjectFiltersModel(model);
  } catch {
    return null;
  }
}

/* =========================================================
 * 9. Controller callback integration
 *
 * Recovered useProjectListController callbacks:
 *
 * setSearch(value)
 * setFilters(value)
 * setSort(value)
 * reset()
 *
 * Exact query structures remain unverified.
 *
 * Filter changes and sort changes therefore require
 * explicit upstream mappings rather than guessed fields.
 * ======================================================= */

export function resolveProjectFiltersActions({
  controller = null,

  onSearchChange = null,

  onFilterChange = null,

  onSortChange = null,

  onViewChange = null,

  onRemoveFilter = null,

  onClearFilters = null,

  onReset = null,
} = {}) {
  return {
    search: hasCallback(onSearchChange)
      ? onSearchChange
      : hasCallback(controller?.setSearch)
        ? (value) => controller.setSearch(value)
        : null,

    filter: hasCallback(onFilterChange) ? onFilterChange : null,

    sort: hasCallback(onSortChange) ? onSortChange : null,

    view: hasCallback(onViewChange) ? onViewChange : null,

    remove: hasCallback(onRemoveFilter) ? onRemoveFilter : null,

    clear: hasCallback(onClearFilters) ? onClearFilters : null,

    reset: hasCallback(onReset)
      ? onReset
      : hasCallback(controller?.reset)
        ? () => controller.reset()
        : null,
  };
}

/* =========================================================
 * 10. Centralized theme styles
 * ======================================================= */

const FILTER_SURFACE_SX = (theme) => ({
  minWidth: 0,

  border: "1px solid",

  borderColor: theme.palette.divider,

  borderRadius: theme.shape.borderRadius * 1.5,

  backgroundColor: theme.palette.background.paper,

  transition: theme.transitions.create(["border-color", "box-shadow"]),

  "@media (prefers-reduced-motion: reduce)": {
    transition: "none",

    "& *, & *::before, & *::after": {
      animationDuration: "0.01ms !important",

      transitionDuration: "0.01ms !important",
    },
  },
});

const FILTER_GRID_SX = {
  display: "grid",

  gridTemplateColumns: {
    xs: "minmax(0, 1fr)",

    sm: "repeat(2, minmax(0, 1fr))",

    lg: "repeat(3, minmax(0, 1fr))",
  },

  gap: 2,

  alignItems: "start",
};

const CONTROL_SX = {
  width: "100%",

  minWidth: 0,

  "& .MuiInputBase-root": {
    minHeight: 44,
  },
};

/* =========================================================
 * 11. Section heading
 * ======================================================= */

function FilterSectionHeading({
  Icon,

  title,

  description,
}) {
  return (
    <Stack direction="row" spacing={1.25} alignItems="center">
      <Box
        sx={(theme) => ({
          width: 36,

          height: 36,

          flexShrink: 0,

          display: "grid",

          placeItems: "center",

          borderRadius: 2,

          color: theme.palette.primary.main,

          backgroundColor: alpha(
            theme.palette.primary.main,
            theme.palette.mode === "dark" ? 0.16 : 0.08,
          ),
        })}
      >
        <Icon fontSize="small" aria-hidden="true" />
      </Box>

      <Box sx={{ minWidth: 0 }}>
        <Typography component="h3" variant="subtitle2" fontWeight={600}>
          {title}
        </Typography>

        {description && (
          <Typography variant="caption" color="text.secondary">
            {description}
          </Typography>
        )}
      </Box>
    </Stack>
  );
}

/* =========================================================
 * 12. Controlled search field
 *
 * No local search state.
 * No timer.
 * No debounce implementation.
 *
 * Existing useProjectListController owns debouncing
 * and multi-keyword search processing.
 *
 * A verified shared SearchField renderer can be supplied
 * through renderSearchField.
 * ======================================================= */

export const ProjectFilterSearch = memo(function ProjectFilterSearch({
  control,

  onChange,

  disabled = false,

  isDebouncing = false,

  placeholder = DEFAULTS.searchPlaceholder,

  renderSearchField = null,
}) {
  const unavailable = control?.enabled !== true || !hasCallback(onChange);

  const isDisabled = disabled || unavailable;

  const value = control?.value ?? "";

  function handleChange(nextValue) {
    if (isDisabled || typeof nextValue !== "string") {
      return;
    }

    onChange(nextValue);
  }

  if (hasCallback(renderSearchField)) {
    return renderSearchField({
      component: SharedSearchField.default,

      value,

      onChange: handleChange,

      disabled: isDisabled,

      isDebouncing,

      label: DEFAULTS.searchLabel,

      placeholder,

      error: control?.error ?? "",

      helperText: control?.helperText ?? "",
    });
  }

  return (
    <TextField
      fullWidth
      size="small"
      type="search"
      label={DEFAULTS.searchLabel}
      placeholder={placeholder}
      value={value}
      disabled={isDisabled}
      error={Boolean(control?.error)}
      helperText={
        control?.error ||
        control?.helperText ||
        (unavailable ? "Search is currently unavailable." : undefined)
      }
      onChange={(event) => {
        handleChange(event.target.value);
      }}
      slotProps={{
        input: {
          startAdornment: (
            <InputAdornment position="start">
              <SearchRoundedIcon
                fontSize="small"
                color="action"
                aria-hidden="true"
              />
            </InputAdornment>
          ),

          endAdornment: (
            <InputAdornment position="end">
              {isDebouncing && (
                <CircularProgress size={16} aria-label="Preparing search" />
              )}

              {value && (
                <IconButton
                  size="small"
                  disabled={isDisabled}
                  aria-label="Clear project search"
                  onClick={() => handleChange("")}
                >
                  <CloseRoundedIcon fontSize="small" />
                </IconButton>
              )}
            </InputAdornment>
          ),
        },
      }}
      sx={CONTROL_SX}
    />
  );
});

/* =========================================================
 * 13. Controlled select field
 *
 * Options originate exclusively from the parent.
 * Unknown selected values are not silently cleared.
 * ======================================================= */

export const ProjectFilterSelect = memo(function ProjectFilterSelect({
  label,

  emptyLabel = "All",

  control,

  onChange,

  disabled = false,

  allowEmpty = true,

  renderOption = null,
}) {
  const id = useId();

  const options = control?.options ?? [];

  const value = control?.value ?? "";

  const recognized = control?.recognizedValue === true;

  const unavailable =
    control?.enabled !== true || !hasCallback(onChange) || options.length === 0;

  const isDisabled = disabled || unavailable;

  const helperText =
    control?.error ||
    control?.helperText ||
    (!recognized
      ? "Selected value is unavailable."
      : unavailable
        ? "Filter unavailable."
        : "");

  function handleChange(event) {
    if (isDisabled) {
      return;
    }

    const nextValue = event.target.value;

    const validOption =
      (allowEmpty && nextValue === "") ||
      options.some((option) => option.value === nextValue && !option.disabled);

    if (validOption) {
      onChange(nextValue);
    }
  }

  return (
    <FormControl
      fullWidth
      size="small"
      disabled={isDisabled}
      error={Boolean(control?.error)}
      sx={CONTROL_SX}
    >
      <InputLabel id={`${id}-label`} shrink>
        {label}
      </InputLabel>

      <Select
        id={`${id}-select`}
        labelId={`${id}-label`}
        label={label}
        value={recognized ? value : ""}
        displayEmpty
        onChange={handleChange}
        aria-describedby={helperText ? `${id}-helper` : undefined}
        renderValue={(selected) => {
          if (!recognized) {
            return "Unavailable selection";
          }

          if (selected === "") {
            return emptyLabel;
          }

          return (
            options.find((option) => option.value === selected)?.label ??
            "Unavailable selection"
          );
        }}
      >
        {allowEmpty && (
          <MenuItem value="">
            <Typography variant="body2" color="text.secondary">
              {emptyLabel}
            </Typography>
          </MenuItem>
        )}

        {options.map((option) => (
          <MenuItem
            key={option.value}
            value={option.value}
            disabled={option.disabled}
          >
            {hasCallback(renderOption) ? renderOption(option) : option.label}
          </MenuItem>
        ))}
      </Select>

      {helperText && (
        <Typography
          id={`${id}-helper`}
          variant="caption"
          color={control?.error ? "error.main" : "text.secondary"}
          sx={{
            mt: 0.5,

            mx: 1.5,
          }}
        >
          {helperText}
        </Typography>
      )}
    </FormControl>
  );
});

/* =========================================================
 * 14. Controlled date field
 *
 * Date-range business validation remains upstream.
 * No date conversion or timezone adjustment occurs here.
 * ======================================================= */

export const ProjectFilterDateField = memo(function ProjectFilterDateField({
  label,

  control,

  onChange,

  disabled = false,
}) {
  const unavailable = control?.enabled !== true || !hasCallback(onChange);

  const isDisabled = disabled || unavailable;

  return (
    <TextField
      fullWidth
      size="small"
      type="date"
      label={label}
      value={control?.value ?? ""}
      disabled={isDisabled}
      error={Boolean(control?.error)}
      helperText={
        control?.error ||
        control?.helperText ||
        (unavailable ? "Date filter unavailable." : undefined)
      }
      onChange={(event) => {
        if (!isDisabled) {
          onChange(event.target.value);
        }
      }}
      slotProps={{
        inputLabel: {
          shrink: true,
        },
      }}
      sx={CONTROL_SX}
    />
  );
});

/* =========================================================
 * 15. Sort selector
 *
 * Sort definitions must come from centralized configuration.
 * No sort expression or comparator is implemented here.
 * ======================================================= */

export const ProjectSortSelect = memo(function ProjectSortSelect({
  control,

  onChange,

  disabled = false,
}) {
  return (
    <Stack
      direction="row"
      spacing={1}
      alignItems="flex-start"
      sx={{ minWidth: 0 }}
    >
      <SortRoundedIcon color="action" aria-hidden="true" sx={{ mt: 1.25 }} />

      <ProjectFilterSelect
        label="Sort by"
        emptyLabel="Select sorting"
        control={control}
        onChange={onChange}
        disabled={disabled}
        allowEmpty={false}
      />
    </Stack>
  );
});

/* =========================================================
 * 16. Grid/list view toggle
 *
 * View availability is supplied by the parent.
 * This component does not modify query state or storage.
 * ======================================================= */

export const ProjectViewToggle = memo(function ProjectViewToggle({
  control,

  onChange,

  disabled = false,
}) {
  const options = control?.options ?? [];

  const gridOption = options.find((option) => option.value === "grid");

  const listOption = options.find((option) => option.value === "list");

  const isDisabled =
    disabled || control?.enabled !== true || !hasCallback(onChange);

  function handleChange(event, value) {
    if (isDisabled || value === null) {
      return;
    }

    const option = options.find((entry) => entry.value === value);

    if (option && !option.disabled) {
      onChange(value);
    }
  }

  return (
    <ToggleButtonGroup
      exclusive
      size="small"
      value={control?.value ?? ""}
      onChange={handleChange}
      disabled={isDisabled}
      aria-label="Project display mode"
      sx={{
        flexShrink: 0,

        "& .MuiToggleButton-root": {
          minWidth: 44,

          minHeight: 44,
        },
      }}
    >
      <ToggleButton
        value="grid"
        disabled={isDisabled || !gridOption || gridOption.disabled}
        aria-label="Grid view"
      >
        <Tooltip title="Grid view">
          <GridViewRoundedIcon fontSize="small" />
        </Tooltip>
      </ToggleButton>

      <ToggleButton
        value="list"
        disabled={isDisabled || !listOption || listOption.disabled}
        aria-label="List view"
      >
        <Tooltip title="List view">
          <ViewListRoundedIcon fontSize="small" />
        </Tooltip>
      </ToggleButton>
    </ToggleButtonGroup>
  );
});

/* =========================================================
 * 17. Active filter chips
 *
 * Removal is delegated using the upstream filter ID.
 * No query fields are deleted locally.
 * ======================================================= */

export const ProjectActiveFilters = memo(function ProjectActiveFilters({
  filters = null,

  onRemove,

  onClear,

  canClear = false,

  disabled = false,
}) {
  if (filters === null) {
    return (
      <Typography variant="caption" color="text.secondary">
        Active filter information is unavailable.
      </Typography>
    );
  }

  if (filters.length === 0) {
    return (
      <Typography variant="caption" color="text.secondary">
        No active filters
      </Typography>
    );
  }

  return (
    <Stack spacing={1} aria-label="Active project filters">
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        spacing={1}
      >
        <Typography variant="caption" fontWeight={600} color="text.secondary">
          Active filters ({filters.length})
        </Typography>

        {canClear && hasCallback(onClear) && (
          <Button
            size="small"
            color="inherit"
            disabled={disabled}
            onClick={onClear}
            startIcon={<FilterAltOffOutlinedIcon />}
          >
            Clear all
          </Button>
        )}
      </Stack>

      <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
        {filters.map((filter) => (
          <Chip
            key={filter.id}
            label={filter.label}
            size="small"
            variant="outlined"
            color="primary"
            disabled={disabled}
            onDelete={
              filter.removable && hasCallback(onRemove) && !disabled
                ? () => onRemove(filter.id)
                : undefined
            }
            sx={{
              maxWidth: "100%",

              "& .MuiChip-label": {
                overflow: "hidden",

                textOverflow: "ellipsis",
              },
            }}
          />
        ))}
      </Stack>
    </Stack>
  );
});

/* =========================================================
 * 18. Filter fields
 *
 * Category-dependent type options must be resolved
 * upstream before being supplied to this component.
 *
 * A category change is dispatched once. The parent
 * must validate compatibility and reset invalid type
 * values atomically.
 * ======================================================= */

export const ProjectFilterFields = memo(function ProjectFilterFields({
  model,

  onChange,

  disabled = false,

  renderCategoryOption = null,

  renderStatusOption = null,
}) {
  const fields = model?.fields ?? {};

  const canChange = hasCallback(onChange);

  function changeField(id, value) {
    if (disabled || !canChange || fields[id]?.enabled !== true) {
      return;
    }

    onChange(id, value);
  }

  function renderSelect(definition) {
    let renderOption = null;

    if (
      definition.id === FIELDS.CATEGORY &&
      hasCallback(renderCategoryOption)
    ) {
      renderOption = (option) =>
        renderCategoryOption({
          option,

          component: ProjectCategoryChipModule.default,
        });
    }

    if (definition.id === FIELDS.STATUS && hasCallback(renderStatusOption)) {
      renderOption = (option) =>
        renderStatusOption({
          option,

          component: ProjectStatusChipModule.default,
        });
    }

    return (
      <ProjectFilterSelect
        key={definition.id}
        label={definition.label}
        emptyLabel={definition.emptyLabel}
        control={fields[definition.id]}
        disabled={disabled || !canChange}
        renderOption={renderOption}
        onChange={(value) => {
          changeField(definition.id, value);
        }}
      />
    );
  }

  return (
    <Stack spacing={2.5}>
      <Stack spacing={1.5}>
        <FilterSectionHeading
          Icon={CategoryOutlinedIcon}
          title="Project classification"
          description="Category, project type and lifecycle status"
        />

        <Box sx={FILTER_GRID_SX}>
          {SELECT_FIELDS.slice(0, 3).map(renderSelect)}
        </Box>
      </Stack>

      <Divider />

      <Stack spacing={1.5}>
        <FilterSectionHeading
          Icon={DiamondOutlinedIcon}
          title="Jewellery specifications"
          description="Material and gemstone references"
        />

        <Box
          sx={{
            ...FILTER_GRID_SX,

            gridTemplateColumns: {
              xs: "minmax(0, 1fr)",

              sm: "repeat(2, minmax(0, 1fr))",
            },
          }}
        >
          {SELECT_FIELDS.slice(3).map(renderSelect)}
        </Box>
      </Stack>

      <Divider />

      <Stack spacing={1.5}>
        <FilterSectionHeading
          Icon={CalendarTodayOutlinedIcon}
          title="Date ranges"
          description="Creation and last modification dates"
        />

        <Box
          sx={{
            ...FILTER_GRID_SX,

            gridTemplateColumns: {
              xs: "minmax(0, 1fr)",

              sm: "repeat(2, minmax(0, 1fr))",

              xl: "repeat(4, minmax(0, 1fr))",
            },
          }}
        >
          {DATE_FIELDS.map((definition) => (
            <ProjectFilterDateField
              key={definition.id}
              label={definition.label}
              control={fields[definition.id]}
              disabled={disabled || !canChange}
              onChange={(value) => {
                changeField(definition.id, value);
              }}
            />
          ))}
        </Box>
      </Stack>
    </Stack>
  );
});

/* =========================================================
 * 19. Filter footer actions
 *
 * Clear filters and restore defaults are separate
 * upstream operations.
 * ======================================================= */

function ProjectFilterActions({
  model,

  actions,

  disabled,

  showClearFilters,

  showReset,
}) {
  const canClear =
    model?.canClearFilters === true && hasCallback(actions.clear);

  const canReset = model?.canReset === true && hasCallback(actions.reset);

  if (!showClearFilters && !showReset) {
    return null;
  }

  return (
    <Stack
      direction={{
        xs: "column",
        sm: "row",
      }}
      spacing={1}
      justifyContent="flex-end"
    >
      {showClearFilters && (
        <Button
          type="button"
          variant="outlined"
          color="inherit"
          disabled={disabled || !canClear}
          onClick={actions.clear ?? undefined}
          startIcon={<FilterAltOffOutlinedIcon />}
          sx={{ minHeight: 40 }}
        >
          Clear filters
        </Button>
      )}

      {showReset && (
        <Button
          type="button"
          variant="outlined"
          disabled={disabled || !canReset}
          onClick={actions.reset ?? undefined}
          startIcon={<RestartAltRoundedIcon />}
          sx={{ minHeight: 40 }}
        >
          Restore defaults
        </Button>
      )}
    </Stack>
  );
}

/* =========================================================
 * 20. Responsive mobile filter drawer
 *
 * The drawer edits the same controlled values as desktop.
 * No temporary or duplicate filter query state.
 *
 * Changes are dispatched immediately.
 * Done closes the drawer without a second query mutation.
 * ======================================================= */

export const ProjectMobileFilterDrawer = memo(
  function ProjectMobileFilterDrawer({
    open = false,

    onClose,

    model,

    actions,

    disabled = false,

    showClearFilters = true,

    showReset = true,

    renderCategoryOption = null,

    renderStatusOption = null,
  }) {
    const theme = useTheme();

    const headingId = useId();

    const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");

    return (
      <Drawer
        anchor="right"
        open={open}
        onClose={onClose}
        transitionDuration={reducedMotion ? 0 : undefined}
        slotProps={{
          paper: {
            role: "dialog",

            "aria-modal": true,

            "aria-labelledby": headingId,

            sx: {
              width: {
                xs: "100%",
                sm: 420,
              },

              maxWidth: "100vw",

              backgroundColor: theme.palette.background.paper,
            },
          },
        }}
      >
        <Stack
          sx={{
            height: "100%",

            minHeight: 0,
          }}
        >
          <Stack
            direction="row"
            alignItems="center"
            justifyContent="space-between"
            spacing={1}
            sx={{ p: 2 }}
          >
            <Stack direction="row" alignItems="center" spacing={1}>
              <TuneRoundedIcon color="primary" aria-hidden="true" />

              <Typography
                id={headingId}
                component="h2"
                variant="h6"
                fontWeight={600}
              >
                {DEFAULTS.mobileDrawerTitle}
              </Typography>
            </Stack>

            <IconButton aria-label="Close project filters" onClick={onClose}>
              <CloseRoundedIcon />
            </IconButton>
          </Stack>

          <Divider />

          <Box
            sx={{
              flex: 1,

              minHeight: 0,

              overflowY: "auto",

              overscrollBehavior: "contain",

              p: 2,
            }}
          >
            <Stack spacing={2}>
              <Typography variant="body2" color="text.secondary">
                Filter changes are applied immediately.
              </Typography>

              <ProjectFilterFields
                model={model}
                onChange={actions.filter}
                disabled={disabled}
                renderCategoryOption={renderCategoryOption}
                renderStatusOption={renderStatusOption}
              />
            </Stack>
          </Box>

          <Divider />

          <Stack
            spacing={1.5}
            sx={{
              p: 2,

              pb: "max(16px, env(safe-area-inset-bottom))",
            }}
          >
            <ProjectFilterActions
              model={model}
              actions={actions}
              disabled={disabled}
              showClearFilters={showClearFilters}
              showReset={showReset}
            />

            <Button
              fullWidth
              variant="contained"
              onClick={onClose}
              sx={{ minHeight: 44 }}
            >
              Done
            </Button>
          </Stack>
        </Stack>
      </Drawer>
    );
  },
);

/* =========================================================
 * 21. Main ProjectFilters component
 *
 * Controlled integration modes:
 *
 * A. Parent supplies controller and resolveModel.
 *
 * B. Parent supplies a normalized presentation model
 *    and explicit controlled callbacks.
 *
 * Only UI visibility and action feedback are local state.
 * No project query values are stored locally.
 * ======================================================= */

const ProjectFilters = memo(function ProjectFilters({
  controller = null,

  model = null,

  resolveModel = null,

  onSearchChange = null,

  onFilterChange = null,

  onSortChange = null,

  onViewChange = null,

  onRemoveFilter = null,

  onClearFilters = null,

  onReset = null,

  renderSearchField = null,

  renderFilterBar = null,

  renderCategoryOption = null,

  renderStatusOption = null,

  title = DEFAULTS.title,

  searchPlaceholder = DEFAULTS.searchPlaceholder,

  showSearch = DEFAULTS.showSearch,

  showSort = DEFAULTS.showSort,

  showViewToggle = DEFAULTS.showViewToggle,

  showActiveFilters = DEFAULTS.showActiveFilters,

  showClearFilters = DEFAULTS.showClearFilters,

  showReset = DEFAULTS.showReset,

  disabled = false,

  loading = false,

  isDebouncing = false,

  error = null,

  sx,
}) {
  const theme = useTheme();

  const headingId = useId();

  const desktopPanelId = useId();

  const mobile = useMediaQuery(theme.breakpoints.down("md"));

  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");

  const [drawerOpen, setDrawerOpen] = useState(false);

  const [expanded, setExpanded] = useState(false);

  const [actionPending, setActionPending] = useState(false);

  const [actionError, setActionError] = useState(false);

  const actionLock = useRef(false);

  const presentation = resolveProjectFiltersModel({
    model,

    controller,

    resolveModel,
  });

  const rawActions = resolveProjectFiltersActions({
    controller,

    onSearchChange,

    onFilterChange,

    onSortChange,

    onViewChange,

    onRemoveFilter,

    onClearFilters,

    onReset,
  });

  const accessUnavailable =
    controller?.isAccessRequired === true ||
    controller?.isUnavailable === true ||
    controller?.state === "access-required" ||
    controller?.state === "unavailable";

  const unavailable = presentation === null || accessUnavailable;

  const busy = loading || controller?.isLoading === true;

  const debouncing = isDebouncing || controller?.isDebouncing === true;

  const controlsDisabled = disabled || unavailable || actionPending;

  const hasQueryError = Boolean(error || controller?.queryError);

  /*
   * Callback execution feedback only.
   * Does not perform filtering or query transformations.
   *
   * The parent remains responsible for validation,
   * atomic query updates and asynchronous cancellation.
   */

  function wrapAction(callback) {
    if (!hasCallback(callback)) {
      return null;
    }

    return (...args) => {
      if (controlsDisabled || actionLock.current) {
        return;
      }

      setActionError(false);

      try {
        const result = callback(...args);

        if (result && typeof result.then === "function") {
          actionLock.current = true;

          setActionPending(true);

          Promise.resolve(result)
            .then((outcome) => {
              if (outcome === false || outcome?.success === false) {
                setActionError(true);
              }
            })
            .catch(() => {
              setActionError(true);
            })
            .finally(() => {
              actionLock.current = false;

              setActionPending(false);
            });

          return;
        }

        if (result === false || result?.success === false) {
          setActionError(true);
        }
      } catch {
        setActionError(true);
      }
    };
  }

  const actions = {
    search: wrapAction(rawActions.search),

    filter: wrapAction(rawActions.filter),

    sort: wrapAction(rawActions.sort),

    view: wrapAction(rawActions.view),

    remove: wrapAction(rawActions.remove),

    clear: wrapAction(rawActions.clear),

    reset: wrapAction(rawActions.reset),
  };

  const activeFilterCount = presentation?.activeFilters?.length ?? null;

  function handleFilterToggle() {
    if (mobile) {
      setDrawerOpen(true);

      return;
    }

    setExpanded((previous) => !previous);
  }

  function handleDrawerClose() {
    setDrawerOpen(false);
  }

  const searchControl = (
    <ProjectFilterSearch
      control={presentation?.search}
      onChange={actions.search}
      disabled={controlsDisabled}
      isDebouncing={debouncing}
      placeholder={searchPlaceholder}
      renderSearchField={renderSearchField}
    />
  );

  const sortControl = (
    <ProjectSortSelect
      control={presentation?.sort}
      onChange={actions.sort}
      disabled={controlsDisabled}
    />
  );

  const viewControl = (
    <ProjectViewToggle
      control={presentation?.view}
      onChange={actions.view}
      disabled={controlsDisabled}
    />
  );

  const filterButton = (
    <Button
      type="button"
      variant={expanded && !mobile ? "contained" : "outlined"}
      startIcon={<FilterAltOutlinedIcon />}
      onClick={handleFilterToggle}
      aria-expanded={mobile ? drawerOpen : expanded}
      aria-controls={mobile ? undefined : desktopPanelId}
      aria-haspopup={mobile ? "dialog" : undefined}
      sx={{
        minHeight: 44,

        whiteSpace: "nowrap",
      }}
    >
      Filters
      {activeFilterCount !== null && activeFilterCount > 0 && (
        <Box
          component="span"
          sx={(currentTheme) => ({
            ml: 1,

            px: 0.75,

            py: 0.25,

            minWidth: 20,

            borderRadius: 1,

            fontSize: "0.75rem",

            backgroundColor: alpha(currentTheme.palette.text.primary, 0.08),
          })}
        >
          {activeFilterCount}
        </Box>
      )}
    </Button>
  );

  /*
   * Shared FilterBar integration is available through
   * a verified renderer. Its undocumented props are
   * not assumed by this component.
   */

  const toolbar = hasCallback(renderFilterBar) ? (
    renderFilterBar({
      component: SharedFilterBar.default,

      search: showSearch ? searchControl : null,

      sort: showSort ? sortControl : null,

      view: showViewToggle ? viewControl : null,

      filterButton,

      disabled: controlsDisabled,

      loading: busy,
    })
  ) : (
    <Stack
      direction={{
        xs: "column",

        lg: "row",
      }}
      spacing={1.5}
      alignItems={{
        xs: "stretch",

        lg: "flex-start",
      }}
    >
      {showSearch && (
        <Box
          sx={{
            flex: 1,

            minWidth: 0,
          }}
        >
          {searchControl}
        </Box>
      )}

      <Stack
        direction={{
          xs: "column",

          sm: "row",
        }}
        spacing={1}
        alignItems={{
          xs: "stretch",

          sm: "flex-start",
        }}
      >
        {showSort && (
          <Box
            sx={{
              flex: 1,

              minWidth: {
                xs: 0,

                sm: 210,
              },
            }}
          >
            {sortControl}
          </Box>
        )}

        <Stack
          direction="row"
          spacing={1}
          alignItems="center"
          justifyContent="space-between"
        >
          {filterButton}

          {showViewToggle && viewControl}
        </Stack>
      </Stack>
    </Stack>
  );

  return (
    <Paper
      component="section"
      elevation={0}
      aria-labelledby={headingId}
      aria-busy={busy || debouncing || actionPending}
      data-project-filters-state={
        unavailable ? "unavailable" : busy ? "loading" : "ready"
      }
      sx={[
        FILTER_SURFACE_SX,

        {
          overflow: "hidden",
        },

        ...normalizeSx(sx),
      ]}
    >
      {(busy || actionPending) && (
        <LinearProgress
          aria-label="Updating project filters"
          sx={{
            height: 3,

            "@media (prefers-reduced-motion: reduce)": {
              "& .MuiLinearProgress-bar": {
                animation: "none",
              },
            },
          }}
        />
      )}

      <Stack
        spacing={2}
        sx={{
          p: {
            xs: 1.5,

            sm: 2,
          },
        }}
      >
        {/* Filter header */}

        <Stack direction="row" spacing={1} alignItems="center">
          <TuneRoundedIcon color="primary" aria-hidden="true" />

          <Typography
            id={headingId}
            component="h2"
            variant="subtitle1"
            fontWeight={600}
          >
            {title}
          </Typography>
        </Stack>

        {/* Unavailable state */}

        {unavailable && (
          <Alert severity="info" variant="outlined">
            Project filtering is unavailable until the required query and
            presentation contracts are configured.
          </Alert>
        )}

        {/* Validation and action feedback */}

        {hasQueryError && !unavailable && (
          <Alert severity="warning" variant="outlined">
            The current filter query could not be validated. Review the selected
            filters.
          </Alert>
        )}

        {actionError && !unavailable && (
          <Alert
            severity="error"
            variant="outlined"
            onClose={() => setActionError(false)}
          >
            The requested filter change could not be applied.
          </Alert>
        )}

        {/* Search, sorting and display controls */}

        {toolbar}

        {/* Existing hook owns search debouncing */}

        {debouncing && (
          <Typography role="status" variant="caption" color="text.secondary">
            Preparing project search…
          </Typography>
        )}

        {/* Active filters */}

        {showActiveFilters && !unavailable && (
          <ProjectActiveFilters
            filters={presentation.activeFilters}
            onRemove={actions.remove}
            onClear={actions.clear}
            canClear={showClearFilters && presentation.canClearFilters}
            disabled={controlsDisabled}
          />
        )}

        {/* Desktop expanded filter panel */}

        {!mobile && (
          <Box id={desktopPanelId} hidden={!expanded}>
            {expanded && (
              <Stack spacing={2.5}>
                <Divider />

                <ProjectFilterFields
                  model={unavailable ? null : presentation}
                  onChange={actions.filter}
                  disabled={controlsDisabled}
                  renderCategoryOption={renderCategoryOption}
                  renderStatusOption={renderStatusOption}
                />

                <Divider />

                <ProjectFilterActions
                  model={presentation}
                  actions={actions}
                  disabled={controlsDisabled}
                  showClearFilters={showClearFilters}
                  showReset={showReset}
                />
              </Stack>
            )}
          </Box>
        )}
      </Stack>

      {/* Mobile drawer */}

      {mobile && (
        <ProjectMobileFilterDrawer
          open={drawerOpen}
          onClose={handleDrawerClose}
          model={unavailable ? null : presentation}
          actions={actions}
          disabled={controlsDisabled}
          showClearFilters={showClearFilters}
          showReset={showReset}
          renderCategoryOption={renderCategoryOption}
          renderStatusOption={renderStatusOption}
        />
      )}

      {reducedMotion && <Box hidden data-reduced-motion="true" />}
    </Paper>
  );
});

ProjectFilters.displayName = "ProjectFilters";

/* =========================================================
 * 22. Compact filter presentation
 * ======================================================= */

export const CompactProjectFilters = memo(
  function CompactProjectFilters(props) {
    return (
      <ProjectFilters
        {...props}
        showViewToggle={false}
        showActiveFilters={false}
        showReset={false}
      />
    );
  },
);

/* =========================================================
 * 23. Source contract diagnostics
 *
 * Export presence is not proof of compatibility.
 * ======================================================= */

export function inspectProjectFiltersSourceContracts() {
  return Object.freeze({
    filterBarAvailable: Boolean(SharedFilterBar.default),

    searchFieldAvailable: Boolean(SharedSearchField.default),

    statusChipAvailable: Boolean(ProjectStatusChipModule.default),

    categoryChipAvailable: Boolean(ProjectCategoryChipModule.default),

    useProjectListControllerAvailable:
      typeof ProjectHooks.useProjectListController === "function",

    useDebouncedProjectQueryAvailable:
      typeof ProjectHooks.useDebouncedProjectQuery === "function",

    centralizedSearchUtilityAvailable:
      typeof ProjectUtils.searchProjects === "function",

    centralizedFilterUtilityAvailable:
      typeof ProjectUtils.filterProjects === "function",

    centralizedSortUtilityAvailable:
      typeof ProjectUtils.sortProjects === "function",

    categoryRegistryUtilityAvailable:
      typeof ProjectUtils.getProjectCategoryRegistry === "function",

    categoryTypeValidationAvailable:
      typeof ProjectUtils.isProjectCategoryTypeValid === "function",

    configuredDefaultsAvailable:
      typeof ProjectConfig.createConfiguredProjectListDefaults === "function",

    constantsAvailable: Object.keys(ProjectConstants).length > 0,

    configurationAvailable: Object.keys(ProjectConfig).length > 0,

    localSourceContractsVerified: false,
  });
}

/* =========================================================
 * 24. Integration blockers
 * ======================================================= */

export const PROJECT_FILTERS_INTEGRATION_BLOCKERS = Object.freeze([
  Object.freeze({
    id: "query-presentation-mapping",

    path: "web/src/features/projects/hooks/useProjects.js",

    severity: "blocking",

    message:
      "Map the existing controller query to the controlled filter presentation model.",
  }),

  Object.freeze({
    id: "filter-query-mapping",

    path: "web/src/features/projects/utils/projectUtils.js",

    severity: "blocking",

    message:
      "Verify filter update, removal, sorting and clear-filter mappings.",
  }),

  Object.freeze({
    id: "dependent-type-options",

    path: "web/src/features/projects/constants/projectConstants.js",

    severity: "integration",

    message:
      "Resolve category-specific type options and reset incompatible types upstream.",
  }),

  Object.freeze({
    id: "material-gemstone-options",

    path: "web/src/features/projects/config/projectConfig.js",

    severity: "integration",

    message:
      "Supply authorized material and gemstone filter options from existing sources.",
  }),

  Object.freeze({
    id: "shared-filter-bar",

    path: "web/src/components/common/FilterBar.jsx",

    severity: "verification",

    message: "Verify shared FilterBar props before configuring its renderer.",
  }),

  Object.freeze({
    id: "shared-search-field",

    path: "web/src/components/common/SearchField.jsx",

    severity: "verification",

    message:
      "Verify SearchField props and disable any duplicate internal debounce.",
  }),

  Object.freeze({
    id: "shared-project-chips",

    path: "web/src/features/projects/components/",

    severity: "integration",

    message: "Configure verified category and status chip renderers.",
  }),

  Object.freeze({
    id: "project-schema",

    path: "web/src/schemas/project.schema.js",

    severity: "pending",

    message: "Step 3.1.3 remains deferred.",
  }),

  Object.freeze({
    id: "trusted-session-repository",

    path: "web/src/features/projects/services/projectService.js",

    severity: "blocking",

    message: "Trusted session and repository integration remain pending.",
  }),

  Object.freeze({
    id: "runtime-verification",

    path: null,

    severity: "verification",

    message:
      "Local lint, build, mounted controls and responsive behavior remain unverified.",
  }),
]);

/* =========================================================
 * 25. Integration diagnostics
 * ======================================================= */

export function getProjectFiltersDiagnostics({
  controller = null,

  model = null,

  resolveModel = null,

  onFilterChange = null,

  onSortChange = null,

  onViewChange = null,

  onRemoveFilter = null,

  onClearFilters = null,

  renderSearchField = null,

  renderFilterBar = null,

  renderCategoryOption = null,

  renderStatusOption = null,
} = {}) {
  const presentation = resolveProjectFiltersModel({
    controller,

    model,

    resolveModel,
  });

  return Object.freeze({
    id: PROJECT_FILTERS_ID,

    version: PROJECT_FILTERS_VERSION,

    policy: PROJECT_FILTERS_POLICY,

    contracts: inspectProjectFiltersSourceContracts(),

    integration: Object.freeze({
      controllerProvided: controller !== null,

      presentationResolverConfigured: hasCallback(resolveModel),

      presentationModelAvailable: presentation !== null,

      filterCallbackConfigured: hasCallback(onFilterChange),

      sortCallbackConfigured: hasCallback(onSortChange),

      viewCallbackConfigured: hasCallback(onViewChange),

      removeCallbackConfigured: hasCallback(onRemoveFilter),

      clearCallbackConfigured: hasCallback(onClearFilters),

      sharedSearchRendererConfigured: hasCallback(renderSearchField),

      sharedFilterBarRendererConfigured: hasCallback(renderFilterBar),

      categoryRendererConfigured: hasCallback(renderCategoryOption),

      statusRendererConfigured: hasCallback(renderStatusOption),

      localSearchDebounce: false,

      localQueryState: false,

      repositoryCalls: false,

      localCategoryRegistry: false,

      fabricatedFilterOptions: false,

      centralizedTheme: true,
    }),

    verification: Object.freeze({
      localSourceInspected: false,

      queryMappingVerified: false,

      sharedComponentPropsVerified: false,

      dependentTypeResetVerified: false,

      dateRangeValidationVerified: false,

      searchDebounceVerified: false,

      mobileDrawerVerified: false,

      keyboardNavigationVerified: false,

      lightModeVerified: false,

      darkModeVerified: false,

      productionBuildVerified: false,
    }),

    blockers: PROJECT_FILTERS_INTEGRATION_BLOCKERS,
  });
}

/* =========================================================
 * 26. Exports
 * ======================================================= */

export { ProjectFilters };

export default ProjectFilters;

/* =========================================================
 * 27. Implementation decisions and limitations
 *
 * 01. All filter values remain controlled by the parent.
 *
 * 02. Only drawer visibility, desktop expansion and
 *     action feedback are maintained locally.
 *
 * 03. No repository query is executed by this component.
 *
 * 04. Search debouncing is delegated to the existing hook.
 *
 * 05. Filter options must come from centralized sources.
 *
 * 06. Category/type compatibility is validated upstream.
 *
 * 07. Dependent type changes must be handled atomically
 *     by the existing controller mapping.
 *
 * 08. Date ranges are passed upstream without conversion.
 *
 * 09. Sort values are passed upstream without implementing
 *     independent sorting rules.
 *
 * 10. Active filter chips are supplied by the parent.
 *
 * 11. Clear filters and restore defaults are distinct
 *     operations.
 *
 * 12. Mobile filters apply immediately; Done only closes
 *     the drawer.
 *
 * 13. Shared FilterBar, SearchField and project chip
 *     contracts could not be verified. Native Material UI
 *     controls are used until verified renderers are wired.
 *
 * 14. Shared render callbacks must be synchronous,
 *     side-effect-free and must not call hooks directly.
 *
 * 15. No actual query mapping or category options have
 *     been fabricated.
 *
 * 16. Unsupported filters remain disabled.
 *
 * 17. Async action callbacks temporarily disable controls.
 *     Cancellation and session changes remain the parent's
 *     responsibility.
 *
 * 18. A presentation model is not proof of authorization.
 *
 * 19. Existing centralized theme colors are reused.
 *
 * 20. No additional dependencies.
 *
 * 21. No backend implementation.
 *
 * 22. No test or spec files.
 *
 * 23. Step 3.1.3 remains deferred.
 *
 * 24. Previous source files remain unchanged.
 *
 * 25. Actual controller wiring, shared component integration,
 *     lint, production build and runtime verification
 *     remain pending.
 *
 * ======================================================= */

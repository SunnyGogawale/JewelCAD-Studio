/**
 * JewelCAD Studio
 * Phase 2 — Advanced Reusable Filter Bar
 *
 * File: web/src/components/common/FilterBar.jsx
 *
 * React JSX + Material UI
 * No additional dependencies.
 */

import {
  forwardRef,
  memo,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  Alert,
  Autocomplete,
  Badge,
  Box,
  Button,
  Checkbox,
  Chip,
  CircularProgress,
  Collapse,
  Divider,
  Drawer,
  FormControl,
  FormControlLabel,
  FormGroup,
  FormHelperText,
  IconButton,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  Switch,
  TextField,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";

import {
  CheckRounded,
  CloseRounded,
  ExpandLessRounded,
  ExpandMoreRounded,
  FilterAltOffOutlined,
  FilterAltOutlined,
  RestartAltRounded,
  TuneRounded,
} from "@mui/icons-material";

import { alpha } from "@mui/material/styles";

import SearchField from "./SearchField.jsx";
import StatusChip from "./StatusChip.jsx";

import { useOptionalNotification } from "./NotificationProvider.jsx";

/* =========================================================
 * 1. Constants
 * ======================================================= */

export const FILTER_BAR_VERSION = "1.0.0";

export const FILTER_TYPES = Object.freeze({
  TEXT: "text",
  SEARCH: "search",
  SELECT: "select",
  MULTI_SELECT: "multi-select",
  AUTOCOMPLETE: "autocomplete",
  MULTI_AUTOCOMPLETE: "multi-autocomplete",
  CHECKBOX: "checkbox",
  CHECKBOX_GROUP: "checkbox-group",
  BOOLEAN: "boolean",
  SWITCH: "switch",
  DATE: "date",
  DATE_RANGE: "date-range",
  NUMBER: "number",
  NUMBER_RANGE: "number-range",
});

export const FILTER_BAR_VARIANTS = Object.freeze({
  STANDARD: "standard",
  COMPACT: "compact",
  OUTLINED: "outlined",
  ELEVATED: "elevated",
  WORKSPACE: "workspace",
});

export const FILTER_APPLY_MODES = Object.freeze({
  IMMEDIATE: "immediate",
  MANUAL: "manual",
});

export const FILTER_DATA_MODES = Object.freeze({
  CLIENT: "client",
  SERVER: "server",
});

export const FILTER_CHANGE_REASONS = Object.freeze({
  CHANGE: "change",
  SEARCH: "search",
  APPLY: "apply",
  RESET: "reset",
  CLEAR: "clear",
  REMOVE: "remove",
  DEPENDENCY: "dependency",
  INITIAL: "initial",
});

export const FILTER_BAR_DEFAULTS = Object.freeze({
  variant: "standard",
  applyMode: "immediate",
  dataMode: "client",

  debounceMs: 350,

  mobileBreakpoint: "sm",
  drawerWidth: 380,

  minimumTouchTarget: 44,
  minimumFieldWidth: 180,

  maximumSearchLength: 250,
  maximumTextLength: 500,

  showSearch: true,
  showActiveFilters: true,
  showFilterCount: true,
  showResetButton: true,
  showClearButton: true,
  showAdvancedToggle: true,

  defaultAdvancedExpanded: false,
  applyOnMount: false,
  closeDrawerOnApply: true,

  caseSensitive: false,
  ignoreDiacritics: true,
  searchOperator: "and",

  searchPlaceholder: "Search records...",
  applyLabel: "Apply filters",
  resetLabel: "Reset",
  clearLabel: "Clear all",
  mobileTitle: "Filters",

  validationMessage: "Review the highlighted filters before continuing.",

  errorMessage: "Unable to apply filters. Please try again.",
});

export const FILTER_BAR_TEST_IDS = Object.freeze({
  root: "filter-bar",
  search: "filter-bar-search",
  fields: "filter-bar-fields",
  advanced: "filter-bar-advanced",
  activeFilters: "filter-bar-active-filters",
  apply: "filter-bar-apply",
  reset: "filter-bar-reset",
  clear: "filter-bar-clear",
  drawer: "filter-bar-drawer",
  mobileTrigger: "filter-bar-mobile-trigger",
  error: "filter-bar-error",
});

const EMPTY_OBJECT = Object.freeze({});

const EMPTY_ARRAY = Object.freeze([]);

const BLOCKED_KEYS = new Set(["__proto__", "constructor", "prototype"]);

const MULTIPLE_TYPES = new Set([
  FILTER_TYPES.MULTI_SELECT,
  FILTER_TYPES.MULTI_AUTOCOMPLETE,
  FILTER_TYPES.CHECKBOX_GROUP,
]);

const RANGE_TYPES = new Set([
  FILTER_TYPES.DATE_RANGE,
  FILTER_TYPES.NUMBER_RANGE,
]);

const OPTION_TYPES = new Set([
  FILTER_TYPES.SELECT,
  FILTER_TYPES.MULTI_SELECT,
  FILTER_TYPES.AUTOCOMPLETE,
  FILTER_TYPES.MULTI_AUTOCOMPLETE,
  FILTER_TYPES.CHECKBOX_GROUP,
]);

const VISUALLY_HIDDEN = {
  position: "absolute",
  width: "1px",
  height: "1px",
  padding: 0,
  margin: "-1px",
  overflow: "hidden",
  clip: "rect(0, 0, 0, 0)",
  whiteSpace: "nowrap",
  border: 0,
};

/* =========================================================
 * 2. General utilities
 * ======================================================= */

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function hasOwn(object, key) {
  return Object.prototype.hasOwnProperty.call(object, key);
}

function normalizeText(value, fallback = "", maximumLength = 500) {
  if (typeof value !== "string") {
    return fallback;
  }

  return value.replaceAll("\u0000", "").slice(0, maximumLength);
}

function normalizeIdentifier(value) {
  if (typeof value !== "string") {
    return null;
  }

  const id = value.trim();

  if (!/^[a-zA-Z][a-zA-Z0-9_-]{0,79}$/.test(id) || BLOCKED_KEYS.has(id)) {
    return null;
  }

  return id;
}

function normalizeNumber(value, fallback, minimum, maximum) {
  if (!Number.isFinite(value)) {
    return fallback;
  }

  return Math.min(maximum, Math.max(minimum, value));
}

function normalizeNumericInput(value) {
  if (value === "" || value === null || value === undefined) {
    return "";
  }

  if (typeof value !== "number" && typeof value !== "string") {
    return "";
  }

  if (typeof value === "string" && !value.trim()) {
    return "";
  }

  const number = Number(value);

  return Number.isFinite(number) ? number : "";
}

function isValidDateString(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const date = new Date(`${value}T00:00:00.000Z`);

  return (
    Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value
  );
}

function normalizeDateInput(value) {
  return isValidDateString(value) ? value : "";
}

function isEmptyValue(value) {
  if (value === undefined || value === null || value === "") {
    return true;
  }

  if (Array.isArray(value)) {
    return value.length === 0;
  }

  if (isRecord(value)) {
    return Object.values(value).every(isEmptyValue);
  }

  return false;
}

function areValuesEqual(first, second) {
  if (Object.is(first, second)) {
    return true;
  }

  if (Array.isArray(first) && Array.isArray(second)) {
    return (
      first.length === second.length &&
      first.every((value, index) => areValuesEqual(value, second[index]))
    );
  }

  if (isRecord(first) && isRecord(second)) {
    const firstKeys = Object.keys(first);
    const secondKeys = Object.keys(second);

    return (
      firstKeys.length === secondKeys.length &&
      firstKeys.every(
        (key) => hasOwn(second, key) && areValuesEqual(first[key], second[key]),
      )
    );
  }

  return false;
}

function cloneValue(value) {
  if (Array.isArray(value)) {
    return value.map(cloneValue);
  }

  if (isRecord(value)) {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [key, cloneValue(item)]),
    );
  }

  return value;
}

export function mergeFilterBarSx(...styles) {
  return styles
    .flat(Infinity)
    .filter((style) => typeof style === "function" || isRecord(style));
}

/* =========================================================
 * 3. Configuration normalization
 * ======================================================= */

export function normalizeFilterType(type) {
  return Object.values(FILTER_TYPES).includes(type) ? type : FILTER_TYPES.TEXT;
}

export function normalizeFilterBarVariant(variant) {
  return Object.values(FILTER_BAR_VARIANTS).includes(variant)
    ? variant
    : FILTER_BAR_DEFAULTS.variant;
}

export function normalizeFilterApplyMode(mode) {
  return Object.values(FILTER_APPLY_MODES).includes(mode)
    ? mode
    : FILTER_BAR_DEFAULTS.applyMode;
}

export function normalizeFilterDataMode(mode) {
  return Object.values(FILTER_DATA_MODES).includes(mode)
    ? mode
    : FILTER_BAR_DEFAULTS.dataMode;
}

export function normalizeFilterOption(option) {
  if (
    typeof option === "string" ||
    typeof option === "number" ||
    typeof option === "boolean"
  ) {
    if (typeof option === "number" && !Number.isFinite(option)) {
      return null;
    }

    if (option === "") {
      return null;
    }

    return {
      value: option,
      label: String(option),
      disabled: false,
      status: null,
    };
  }

  if (!isRecord(option)) {
    return null;
  }

  const value = option.value ?? option.id;

  if (
    !["string", "number", "boolean"].includes(typeof value) ||
    value === "" ||
    (typeof value === "number" && !Number.isFinite(value))
  ) {
    return null;
  }

  return {
    value,

    label: normalizeText(option.label ?? option.name, String(value), 150),

    disabled: option.disabled === true,

    description: normalizeText(option.description, "", 250),

    status: typeof option.status === "string" ? option.status : null,

    original: option,
  };
}

export function normalizeFilterOptions(options = EMPTY_ARRAY) {
  if (!Array.isArray(options)) {
    return [];
  }

  const seen = new Set();

  return options.map(normalizeFilterOption).filter((option) => {
    if (!option || seen.has(option.value)) {
      return false;
    }

    seen.add(option.value);

    return true;
  });
}

export function normalizeFilterDefinition(definition, index = 0) {
  if (!isRecord(definition)) {
    return null;
  }

  const id = normalizeIdentifier(definition.id ?? definition.name);

  if (!id) {
    return null;
  }

  const type = normalizeFilterType(definition.type);

  const dependencies = Array.isArray(definition.dependsOn)
    ? definition.dependsOn
    : definition.dependsOn
      ? [definition.dependsOn]
      : [];

  return {
    id,

    name: id,

    type,

    label: normalizeText(definition.label, id, 120),

    placeholder: normalizeText(definition.placeholder, "", 150),

    helperText: normalizeText(definition.helperText, "", 250),

    tooltip: normalizeText(definition.tooltip, "", 250),

    field: definition.field ?? id,

    options:
      typeof definition.options === "function"
        ? definition.options
        : normalizeFilterOptions(definition.options),

    defaultValue: definition.defaultValue,

    required: definition.required === true,

    disabled: definition.disabled === true,

    hidden: definition.hidden === true,

    advanced: definition.advanced === true,

    readOnly: definition.readOnly === true,

    clearable: definition.clearable !== false,

    resetOnDependencyChange: definition.resetOnDependencyChange !== false,

    disableUntilDependencies: definition.disableUntilDependencies === true,

    dependsOn: [
      ...new Set(dependencies.map(normalizeIdentifier).filter(Boolean)),
    ],

    visibleWhen:
      typeof definition.visibleWhen === "function"
        ? definition.visibleWhen
        : null,

    disabledWhen:
      typeof definition.disabledWhen === "function"
        ? definition.disabledWhen
        : null,

    validate:
      typeof definition.validate === "function" ? definition.validate : null,

    predicate:
      typeof definition.predicate === "function" ? definition.predicate : null,

    getValue:
      typeof definition.getValue === "function" ? definition.getValue : null,

    formatValue:
      typeof definition.formatValue === "function"
        ? definition.formatValue
        : null,

    render: typeof definition.render === "function" ? definition.render : null,

    min: definition.min,

    max: definition.max,

    step:
      Number.isFinite(definition.step) && definition.step > 0
        ? definition.step
        : "any",

    maxLength: normalizeNumber(
      definition.maxLength,
      FILTER_BAR_DEFAULTS.maximumTextLength,
      1,
      5000,
    ),

    minWidth: normalizeNumber(
      definition.minWidth,
      FILTER_BAR_DEFAULTS.minimumFieldWidth,
      100,
      1000,
    ),

    width: definition.width,

    fullWidth: definition.fullWidth === true,

    debounce: definition.debounce !== false,

    matchMode: definition.matchMode === "exact" ? "exact" : "contains",

    order: Number.isFinite(definition.order) ? definition.order : index,

    sx: definition.sx,

    original: definition,
  };
}

export function normalizeFilterDefinitions(definitions = EMPTY_ARRAY) {
  if (!Array.isArray(definitions)) {
    return [];
  }

  const seen = new Set();

  return definitions
    .map(normalizeFilterDefinition)
    .filter((definition) => {
      if (!definition || seen.has(definition.id)) {
        return false;
      }

      seen.add(definition.id);

      return true;
    })
    .sort((first, second) => first.order - second.order);
}

/* =========================================================
 * 4. Filter values
 * ======================================================= */

export function getEmptyFilterValue(definition) {
  const type = definition.type;

  if (MULTIPLE_TYPES.has(type)) {
    return [];
  }

  if (RANGE_TYPES.has(type)) {
    return {
      from: "",
      to: "",
    };
  }

  if (type === FILTER_TYPES.CHECKBOX || type === FILTER_TYPES.SWITCH) {
    return false;
  }

  return "";
}

export function normalizeFilterValue(definition, value) {
  if (MULTIPLE_TYPES.has(definition.type)) {
    if (!Array.isArray(value)) {
      return [];
    }

    return [
      ...new Set(
        value.filter(
          (item) =>
            ["string", "number", "boolean"].includes(typeof item) &&
            item !== "" &&
            (typeof item !== "number" || Number.isFinite(item)),
        ),
      ),
    ];
  }

  switch (definition.type) {
    case FILTER_TYPES.CHECKBOX:
    case FILTER_TYPES.SWITCH:
      return value === true;

    case FILTER_TYPES.BOOLEAN:
      if (value === true || value === "true") {
        return true;
      }

      if (value === false || value === "false") {
        return false;
      }

      return "";

    case FILTER_TYPES.NUMBER:
      return normalizeNumericInput(value);

    case FILTER_TYPES.DATE:
      return normalizeDateInput(value);

    case FILTER_TYPES.NUMBER_RANGE:
      return {
        from: normalizeNumericInput(value?.from ?? value?.min),

        to: normalizeNumericInput(value?.to ?? value?.max),
      };

    case FILTER_TYPES.DATE_RANGE:
      return {
        from: normalizeDateInput(value?.from ?? value?.start),

        to: normalizeDateInput(value?.to ?? value?.end),
      };

    case FILTER_TYPES.SELECT:
    case FILTER_TYPES.AUTOCOMPLETE:
      return ["string", "number", "boolean"].includes(typeof value) &&
        (typeof value !== "number" || Number.isFinite(value))
        ? value
        : "";

    default:
      return normalizeText(value, "", definition.maxLength);
  }
}

export function getDefaultFilterValues(definitions, overrides = EMPTY_OBJECT) {
  return Object.fromEntries(
    definitions.map((definition) => [
      definition.id,

      normalizeFilterValue(
        definition,

        hasOwn(overrides, definition.id)
          ? overrides[definition.id]
          : (definition.defaultValue ?? getEmptyFilterValue(definition)),
      ),
    ]),
  );
}

export function getEmptyFilterValues(definitions) {
  return Object.fromEntries(
    definitions.map((definition) => [
      definition.id,
      getEmptyFilterValue(definition),
    ]),
  );
}

export function normalizeFilterValues(definitions, values = EMPTY_OBJECT) {
  const source = isRecord(values) ? values : EMPTY_OBJECT;

  return Object.fromEntries(
    definitions.map((definition) => [
      definition.id,

      normalizeFilterValue(
        definition,

        hasOwn(source, definition.id)
          ? source[definition.id]
          : (definition.defaultValue ?? getEmptyFilterValue(definition)),
      ),
    ]),
  );
}

export function isFilterActive(definition, value) {
  if (
    definition.type === FILTER_TYPES.CHECKBOX ||
    definition.type === FILTER_TYPES.SWITCH
  ) {
    return value === true;
  }

  if (typeof value === "string") {
    return value.trim().length > 0;
  }

  return !isEmptyValue(value);
}

/* =========================================================
 * 5. Dependent filters
 * ======================================================= */

export function isFilterVisible(definition, values) {
  if (definition.hidden) {
    return false;
  }

  if (!definition.visibleWhen) {
    return true;
  }

  try {
    return definition.visibleWhen(values) !== false;
  } catch {
    return false;
  }
}

export function isFilterDisabled(definition, values) {
  if (definition.disabled) {
    return true;
  }

  if (
    definition.disableUntilDependencies &&
    definition.dependsOn.some(
      (id) => isEmptyValue(values[id]) || values[id] === false,
    )
  ) {
    return true;
  }

  if (definition.disabledWhen) {
    try {
      return definition.disabledWhen(values) === true;
    } catch {
      return true;
    }
  }

  return false;
}

export function resolveFilterOptions(definition, values) {
  if (typeof definition.options !== "function") {
    return definition.options;
  }

  try {
    return normalizeFilterOptions(definition.options(values));
  } catch {
    return [];
  }
}

export function resolveDependentFilterValues(definitions, values, changedId) {
  const next = {
    ...values,
  };

  const visited = new Set([changedId]);

  const queue = [changedId];

  while (queue.length > 0) {
    const dependency = queue.shift();

    definitions.forEach((definition) => {
      if (
        visited.has(definition.id) ||
        !definition.dependsOn.includes(dependency)
      ) {
        return;
      }

      visited.add(definition.id);

      queue.push(definition.id);

      if (definition.resetOnDependencyChange) {
        next[definition.id] = getEmptyFilterValue(definition);
      }
    });
  }

  definitions.forEach((definition) => {
    if (
      !isFilterVisible(definition, next) ||
      isFilterDisabled(definition, next)
    ) {
      next[definition.id] = getEmptyFilterValue(definition);

      return;
    }

    if (!OPTION_TYPES.has(definition.type)) {
      return;
    }

    const options = resolveFilterOptions(definition, next);

    const allowed = new Set(
      options
        .filter((option) => !option.disabled)
        .map((option) => option.value),
    );

    const value = next[definition.id];

    if (Array.isArray(value)) {
      next[definition.id] = value.filter((item) => allowed.has(item));
    } else if (!isEmptyValue(value) && !allowed.has(value)) {
      next[definition.id] = getEmptyFilterValue(definition);
    }
  });

  return next;
}

/* =========================================================
 * 6. Search utilities
 * ======================================================= */

export function normalizeFilterSearchText(
  value,
  { caseSensitive = false, ignoreDiacritics = true } = {},
) {
  let text = String(value ?? "");

  if (ignoreDiacritics) {
    text = text.normalize("NFD").replace(/\p{M}/gu, "");
  }

  if (!caseSensitive) {
    text = text.toLocaleLowerCase();
  }

  return text.trim();
}

export function tokenizeFilterSearch(query, options = EMPTY_OBJECT) {
  const source = normalizeText(
    query,
    "",
    FILTER_BAR_DEFAULTS.maximumSearchLength,
  );

  const matches = source.match(/"[^"]*"|'[^']*'|[^\s,;]+/g) ?? [];

  return [
    ...new Set(
      matches
        .map((token) =>
          normalizeFilterSearchText(token.replace(/^["']|["']$/g, ""), options),
        )
        .filter(Boolean),
    ),
  ].slice(0, 25);
}

export function getFilterFieldValue(record, path) {
  if (typeof path === "function") {
    return path(record);
  }

  if (!record || typeof path !== "string") {
    return undefined;
  }

  const segments = path.split(".");

  if (segments.some((segment) => !segment || BLOCKED_KEYS.has(segment))) {
    return undefined;
  }

  return segments.reduce(
    (current, segment) =>
      current !== null &&
      current !== undefined &&
      hasOwn(Object(current), segment)
        ? current[segment]
        : undefined,

    record,
  );
}

function flattenSearchValue(value) {
  if (Array.isArray(value)) {
    return value.map(flattenSearchValue).join(" ");
  }

  if (
    typeof value === "string" ||
    typeof value === "number" ||
    typeof value === "boolean"
  ) {
    return String(value);
  }

  return "";
}

export function matchesFilterSearch(
  record,
  query,
  searchFields = EMPTY_ARRAY,
  options = EMPTY_OBJECT,
) {
  const keywords = tokenizeFilterSearch(query, options);

  if (!keywords.length) {
    return true;
  }

  const fields = searchFields.length
    ? searchFields.map((field) => getFilterFieldValue(record, field))
    : Object.values(record ?? {});

  const text = normalizeFilterSearchText(
    fields.map(flattenSearchValue).join(" "),
    options,
  );

  const matches = (keyword) => text.includes(keyword);

  return options.searchOperator === "or"
    ? keywords.some(matches)
    : keywords.every(matches);
}

/* =========================================================
 * 7. Filter validation
 * ======================================================= */

export function validateFilterValue(definition, value, values) {
  if (
    !isFilterVisible(definition, values) ||
    isFilterDisabled(definition, values)
  ) {
    return null;
  }

  const active = isFilterActive(definition, value);

  if (definition.required && !active) {
    return `${definition.label} is required.`;
  }

  if (!active) {
    return null;
  }

  if (OPTION_TYPES.has(definition.type)) {
    const allowed = new Set(
      resolveFilterOptions(definition, values)
        .filter((option) => !option.disabled)
        .map((option) => option.value),
    );

    const selected = Array.isArray(value) ? value : [value];

    if (selected.some((item) => !allowed.has(item))) {
      return "Select a valid available option.";
    }
  }

  if (RANGE_TYPES.has(definition.type)) {
    if (
      !isEmptyValue(value.from) &&
      !isEmptyValue(value.to) &&
      value.from > value.to
    ) {
      return "The starting value must not exceed the ending value.";
    }
  }

  if (
    definition.type === FILTER_TYPES.NUMBER ||
    definition.type === FILTER_TYPES.NUMBER_RANGE ||
    definition.type === FILTER_TYPES.DATE ||
    definition.type === FILTER_TYPES.DATE_RANGE
  ) {
    const candidates = RANGE_TYPES.has(definition.type)
      ? [value.from, value.to]
      : [value];

    for (const candidate of candidates) {
      if (isEmptyValue(candidate)) {
        continue;
      }

      if (definition.min !== undefined && candidate < definition.min) {
        return `Minimum allowed value: ${definition.min}.`;
      }

      if (definition.max !== undefined && candidate > definition.max) {
        return `Maximum allowed value: ${definition.max}.`;
      }
    }
  }

  if (definition.validate) {
    try {
      const result = definition.validate(value, values);

      if (result === false) {
        return `${definition.label} is invalid.`;
      }

      if (typeof result === "string" && result.trim()) {
        return result;
      }

      if (result && typeof result.then === "function") {
        return "Filter validation must be synchronous.";
      }
    } catch {
      return "Unable to validate this filter.";
    }
  }

  return null;
}

export function validateFilterValues(definitions, values) {
  const errors = {};

  definitions.forEach((definition) => {
    const error = validateFilterValue(
      definition,
      values[definition.id],
      values,
    );

    if (error) {
      errors[definition.id] = error;
    }
  });

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

/* =========================================================
 * 8. Active filters
 * ======================================================= */

export function formatFilterValue(definition, value, values) {
  if (definition.formatValue) {
    try {
      return String(definition.formatValue(value, values));
    } catch {
      return String(value ?? "");
    }
  }

  const options = resolveFilterOptions(definition, values);

  const getLabel = (item) =>
    options.find((option) => Object.is(option.value, item))?.label ??
    String(item);

  if (Array.isArray(value)) {
    return value.map(getLabel).join(", ");
  }

  if (RANGE_TYPES.has(definition.type)) {
    const from = isEmptyValue(value.from) ? null : value.from;

    const to = isEmptyValue(value.to) ? null : value.to;

    if (from !== null && to !== null) {
      return `${from} – ${to}`;
    }

    if (from !== null) {
      return `From ${from}`;
    }

    if (to !== null) {
      return `Up to ${to}`;
    }

    return "";
  }

  if (typeof value === "boolean") {
    return value ? "Yes" : "No";
  }

  return getLabel(value);
}

export function getActiveFilterValues(definitions, values) {
  return Object.fromEntries(
    definitions
      .filter(
        (definition) =>
          isFilterVisible(definition, values) &&
          !isFilterDisabled(definition, values) &&
          isFilterActive(definition, values[definition.id]),
      )
      .map((definition) => [definition.id, cloneValue(values[definition.id])]),
  );
}

export function getActiveFilters(definitions, values) {
  const activeValues = getActiveFilterValues(definitions, values);

  return definitions
    .filter((definition) => hasOwn(activeValues, definition.id))
    .map((definition) => ({
      id: definition.id,

      type: definition.type,

      label: definition.label,

      value: activeValues[definition.id],

      displayValue: formatFilterValue(
        definition,
        activeValues[definition.id],
        values,
      ),

      removable:
        definition.clearable && !definition.readOnly && !definition.required,
    }));
}

/* =========================================================
 * 9. Client-side filtering
 * ======================================================= */

export function matchesFilterValue(
  record,
  definition,
  filterValue,
  values,
  options = EMPTY_OBJECT,
) {
  if (
    !isFilterVisible(definition, values) ||
    isFilterDisabled(definition, values) ||
    !isFilterActive(definition, filterValue)
  ) {
    return true;
  }

  if (definition.predicate) {
    return definition.predicate(record, filterValue, values) === true;
  }

  const recordValue = definition.getValue
    ? definition.getValue(record)
    : getFilterFieldValue(record, definition.field);

  if (MULTIPLE_TYPES.has(definition.type)) {
    const candidates = Array.isArray(recordValue) ? recordValue : [recordValue];

    return filterValue.some((selected) =>
      candidates.some((candidate) => Object.is(candidate, selected)),
    );
  }

  if (
    definition.type === FILTER_TYPES.SELECT ||
    definition.type === FILTER_TYPES.AUTOCOMPLETE ||
    definition.type === FILTER_TYPES.BOOLEAN ||
    definition.type === FILTER_TYPES.CHECKBOX ||
    definition.type === FILTER_TYPES.SWITCH
  ) {
    return Array.isArray(recordValue)
      ? recordValue.includes(filterValue)
      : Object.is(recordValue, filterValue);
  }

  if (
    definition.type === FILTER_TYPES.NUMBER ||
    definition.type === FILTER_TYPES.NUMBER_RANGE
  ) {
    const number = normalizeNumericInput(recordValue);

    if (number === "") {
      return false;
    }

    if (definition.type === FILTER_TYPES.NUMBER) {
      return number === filterValue;
    }

    return (
      (filterValue.from === "" || number >= filterValue.from) &&
      (filterValue.to === "" || number <= filterValue.to)
    );
  }

  if (
    definition.type === FILTER_TYPES.DATE ||
    definition.type === FILTER_TYPES.DATE_RANGE
  ) {
    /*
     * Date-only comparison uses the ISO calendar date
     * supplied by the record, not browser-local time.
     */

    const rawDate =
      recordValue instanceof Date && Number.isFinite(recordValue.getTime())
        ? recordValue.toISOString().slice(0, 10)
        : typeof recordValue === "string"
          ? recordValue.slice(0, 10)
          : "";

    const date = normalizeDateInput(rawDate);

    if (!date) {
      return false;
    }

    if (definition.type === FILTER_TYPES.DATE) {
      return date === filterValue;
    }

    return (
      (filterValue.from === "" || date >= filterValue.from) &&
      (filterValue.to === "" || date <= filterValue.to)
    );
  }

  const actual = normalizeFilterSearchText(
    flattenSearchValue(recordValue),
    options,
  );

  const expected = normalizeFilterSearchText(filterValue, options);

  return definition.matchMode === "exact"
    ? actual === expected
    : actual.includes(expected);
}

export function filterRecords(
  records,
  {
    definitions = EMPTY_ARRAY,
    values = EMPTY_OBJECT,
    search = "",
    searchFields = EMPTY_ARRAY,
    caseSensitive = false,
    ignoreDiacritics = true,
    searchOperator = "and",
  } = {},
) {
  if (!Array.isArray(records)) {
    return [];
  }

  const options = {
    caseSensitive,
    ignoreDiacritics,
    searchOperator,
  };

  return records.filter(
    (record) =>
      matchesFilterSearch(record, search, searchFields, options) &&
      definitions.every((definition) =>
        matchesFilterValue(
          record,
          definition,
          values[definition.id],
          values,
          options,
        ),
      ),
  );
}

/* =========================================================
 * 10. Filter payload
 * ======================================================= */

export function createFilterPayload({
  definitions = EMPTY_ARRAY,
  values = EMPTY_OBJECT,
  search = "",
  reason = FILTER_CHANGE_REASONS.CHANGE,
  changedId = null,
  dataMode = FILTER_DATA_MODES.CLIENT,
  searchOptions = EMPTY_OBJECT,
} = {}) {
  const activeFilters = getActiveFilterValues(definitions, values);

  const query = normalizeText(
    search,
    "",
    FILTER_BAR_DEFAULTS.maximumSearchLength,
  ).trim();

  return {
    filters: activeFilters,

    values: cloneValue(values),

    search: query,

    query,

    keywords: tokenizeFilterSearch(query, searchOptions),

    activeFilterCount: Object.keys(activeFilters).length,

    hasFilters: Object.keys(activeFilters).length > 0 || query.length > 0,

    reason,

    changedId,

    dataMode,

    /*
     * Consumers should reset DataTable pagination
     * when an applied filter payload changes.
     */

    page: 0,

    resetPage: true,
  };
}

export function serializeFilterPayload(payload) {
  const parameters = new URLSearchParams();

  if (payload.search) {
    parameters.set("search", payload.search);
  }

  Object.entries(payload.filters ?? EMPTY_OBJECT).forEach(([key, value]) => {
    if (!normalizeIdentifier(key)) {
      return;
    }

    if (Array.isArray(value)) {
      value.forEach((item) => {
        parameters.append(`filters[${key}][]`, String(item));
      });

      return;
    }

    if (isRecord(value)) {
      Object.entries(value).forEach(([rangeKey, rangeValue]) => {
        if (["from", "to"].includes(rangeKey) && !isEmptyValue(rangeValue)) {
          parameters.set(`filters[${key}][${rangeKey}]`, String(rangeValue));
        }
      });

      return;
    }

    if (!isEmptyValue(value)) {
      parameters.set(`filters[${key}]`, String(value));
    }
  });

  return parameters.toString();
}

/* =========================================================
 * 11. Centralized theme integration
 * ======================================================= */

export function resolveFilterBarThemeTokens(theme, reducedMotion = false) {
  const jewelcad = theme.jewelcad ?? {};

  const layout = jewelcad.layout ?? jewelcad.tokens?.layout ?? EMPTY_OBJECT;

  const accessibility =
    jewelcad.accessibility ?? jewelcad.tokens?.accessibility ?? EMPTY_OBJECT;

  return {
    mode: theme.palette.mode,

    direction: theme.direction ?? "ltr",

    surface: theme.palette.background.paper,

    background: theme.palette.background.default,

    text: theme.palette.text.primary,

    secondaryText: theme.palette.text.secondary,

    divider: theme.palette.divider,

    primary: theme.palette.primary.main,

    radius: normalizeNumber(layout.panelRadius, 8, 0, 32),

    minimumTouchTarget: normalizeNumber(
      accessibility.minimumTouchTarget ?? accessibility.minTouchTarget,
      FILTER_BAR_DEFAULTS.minimumTouchTarget,
      44,
      80,
    ),

    focusRingWidth: normalizeNumber(accessibility.focusRingWidth, 2, 1, 6),

    reducedMotion:
      reducedMotion ||
      jewelcad.reducedMotion === true ||
      jewelcad.metadata?.reducedMotion === true,

    highContrast:
      jewelcad.highContrast === true ||
      jewelcad.metadata?.highContrast === true,
  };
}

export function createFilterBarStyles(
  theme,
  { variant = "standard", reducedMotion = false } = {},
) {
  const tokens = resolveFilterBarThemeTokens(theme, reducedMotion);

  const compact = variant === "compact";

  const workspace = variant === "workspace";

  const outlined = variant === "outlined" || variant === "workspace";

  return {
    root: {
      width: "100%",

      minWidth: 0,

      position: "relative",

      boxSizing: "border-box",

      color: "text.primary",

      backgroundColor: "background.paper",

      borderRadius: `${tokens.radius}px`,

      p: {
        xs: compact ? 1 : 1.5,
        sm: compact ? 1.5 : 2,
      },

      border: outlined ? "1px solid" : "none",

      borderColor: "divider",

      boxShadow: variant === "elevated" ? theme.shadows[3] : "none",

      ...(workspace
        ? {
            backgroundImage: `linear-gradient(${alpha(tokens.primary, 0.025)}, ${alpha(tokens.primary, 0.025)})`,
          }
        : {}),

      "& .MuiButtonBase-root.Mui-focusVisible": {
        outline: `${tokens.focusRingWidth}px solid ${tokens.primary}`,

        outlineOffset: "2px",
      },

      ...(tokens.reducedMotion
        ? {
            "& *": {
              animationDuration: "0ms !important",
              transitionDuration: "0ms !important",
            },
          }
        : {}),

      "@media (forced-colors: active)": {
        border: "1px solid CanvasText",
        backgroundImage: "none",
      },
    },

    toolbar: {
      display: "flex",

      flexWrap: "wrap",

      alignItems: "center",

      gap: 1.5,

      minWidth: 0,
    },

    search: {
      flex: "1 1 260px",

      minWidth: 0,

      maxWidth: {
        xs: "100%",
        md: 480,
      },
    },

    fields: {
      display: "grid",

      gridTemplateColumns: {
        xs: "minmax(0, 1fr)",
        sm: "repeat(auto-fit, minmax(min(180px, 100%), 1fr))",
      },

      alignItems: "start",

      gap: 1.5,

      minWidth: 0,
    },

    field: {
      minWidth: 0,

      "& .MuiInputBase-root": {
        minHeight: `${tokens.minimumTouchTarget}px`,
      },
    },

    actions: {
      display: "flex",

      flexWrap: "wrap",

      alignItems: "center",

      gap: 1,
    },

    actionButton: {
      minHeight: `${tokens.minimumTouchTarget}px`,

      textTransform: "none",

      whiteSpace: "nowrap",

      fontWeight: 600,
    },

    advanced: {
      borderTop: "1px solid",

      borderColor: "divider",

      pt: 2,

      mt: 1.5,
    },

    activeFilters: {
      display: "flex",

      flexWrap: "wrap",

      alignItems: "center",

      gap: 0.75,

      minWidth: 0,
    },

    activeChip: {
      maxWidth: "100%",

      height: "auto",

      minHeight: 36,

      "& .MuiChip-label": {
        whiteSpace: "normal",

        overflowWrap: "anywhere",

        py: 0.5,
      },

      "& .MuiChip-deleteIcon": {
        width: 24,
        height: 24,
        flexShrink: 0,
      },
    },

    range: {
      display: "grid",

      gridTemplateColumns: {
        xs: "minmax(0, 1fr)",
        sm: "repeat(2, minmax(0, 1fr))",
      },

      gap: 1,
    },

    drawerHeader: {
      display: "flex",

      alignItems: "center",

      justifyContent: "space-between",

      gap: 1,

      p: 2,

      borderBottom: "1px solid",

      borderColor: "divider",
    },

    drawerContent: {
      flex: 1,

      minHeight: 0,

      overflowY: "auto",

      overscrollBehavior: "contain",

      p: 2,
    },

    drawerFooter: {
      p: 2,

      borderTop: "1px solid",

      borderColor: "divider",

      paddingBottom: "calc(16px + env(safe-area-inset-bottom, 0px))",
    },

    closeButton: {
      minWidth: `${tokens.minimumTouchTarget}px`,

      minHeight: `${tokens.minimumTouchTarget}px`,
    },
  };
}

/* =========================================================
 * 12. Controlled and uncontrolled state
 * ======================================================= */

export function useFilterBarState({
  definitions,

  values,

  defaultValues = EMPTY_OBJECT,

  search,

  defaultSearch = "",

  onChange,

  onSearchChange,
}) {
  const controlledValues = values !== undefined;

  const controlledSearch = search !== undefined;

  const [internalValues, setInternalValues] = useState(() =>
    getDefaultFilterValues(definitions, defaultValues),
  );

  const [internalSearch, setInternalSearch] = useState(defaultSearch);

  const currentValues = useMemo(
    () =>
      normalizeFilterValues(
        definitions,
        controlledValues ? values : internalValues,
      ),
    [definitions, controlledValues, values, internalValues],
  );

  const currentSearch = normalizeText(
    controlledSearch ? search : internalSearch,
    "",
    FILTER_BAR_DEFAULTS.maximumSearchLength,
  );

  const updateValues = useCallback(
    (next, context) => {
      if (!controlledValues) {
        setInternalValues(next);
      }

      onChange?.(cloneValue(next), context);
    },
    [controlledValues, onChange],
  );

  const updateSearch = useCallback(
    (next, context) => {
      const normalized = normalizeText(
        next,
        "",
        FILTER_BAR_DEFAULTS.maximumSearchLength,
      );

      if (!controlledSearch) {
        setInternalSearch(normalized);
      }

      onSearchChange?.(normalized, context);
    },
    [controlledSearch, onSearchChange],
  );

  return {
    values: currentValues,

    search: currentSearch,

    updateValues,

    updateSearch,

    controlledValues,

    controlledSearch,
  };
}

/* =========================================================
 * 13. Asynchronous apply controller
 * ======================================================= */

export function useFilterApplyController({
  definitions,

  dataMode,

  records,

  searchFields,

  searchOptions,

  onApply,

  onFilteredRecords,

  onApplyError,

  onApplyComplete,

  onValidationError,

  notifyOnError = false,
}) {
  const notification = useOptionalNotification();

  const mountedRef = useRef(false);

  const requestRef = useRef(null);

  const requestSequenceRef = useRef(0);

  const [pending, setPending] = useState(false);

  const [errors, setErrors] = useState(EMPTY_OBJECT);

  const [applyError, setApplyError] = useState("");

  const [appliedPayload, setAppliedPayload] = useState(null);

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;

      requestRef.current?.controller.abort();

      requestRef.current = null;
    };
  }, []);

  const cancel = useCallback(() => {
    requestRef.current?.controller.abort();

    requestRef.current = null;

    if (mountedRef.current) {
      setPending(false);
    }
  }, []);

  const clearErrors = useCallback(() => {
    setErrors(EMPTY_OBJECT);

    setApplyError("");
  }, []);

  const apply = useCallback(
    async (
      values,
      search,
      { reason = FILTER_CHANGE_REASONS.APPLY, changedId = null } = {},
    ) => {
      if (!mountedRef.current) {
        return false;
      }

      const validation = validateFilterValues(definitions, values);

      setErrors(validation.errors);

      setApplyError("");

      if (!validation.valid) {
        cancel();

        try {
          onValidationError?.(validation.errors);
        } catch {
          // Validation observers cannot block cleanup.
        }

        return false;
      }

      const payload = createFilterPayload({
        definitions,
        values,
        search,
        reason,
        changedId,
        dataMode,
        searchOptions,
      });

      const signature = JSON.stringify([
        payload.filters,
        payload.search,
        dataMode,
      ]);

      if (requestRef.current?.signature === signature) {
        return false;
      }

      requestRef.current?.controller.abort();

      const controller = new AbortController();

      const requestId = ++requestSequenceRef.current;

      const request = {
        controller,
        requestId,
        signature,
      };

      requestRef.current = request;

      setPending(true);

      const isCurrent = () =>
        mountedRef.current &&
        requestRef.current === request &&
        !controller.signal.aborted;

      const context = {
        ...payload,

        signal: controller.signal,

        requestId,

        queryString: serializeFilterPayload(payload),
      };

      try {
        const filteredRecords =
          dataMode === FILTER_DATA_MODES.CLIENT && Array.isArray(records)
            ? filterRecords(records, {
                definitions,
                values,
                search,
                searchFields,
                ...searchOptions,
              })
            : undefined;

        const result = await onApply?.(payload, context);

        if (!isCurrent() || result === false) {
          return false;
        }

        if (filteredRecords !== undefined) {
          await onFilteredRecords?.(filteredRecords, context);
        }

        if (!isCurrent()) {
          return false;
        }

        setAppliedPayload(payload);

        try {
          Promise.resolve(onApplyComplete?.(result, context)).catch(() => {});
        } catch {
          // Completion observers do not change results.
        }

        return true;
      } catch (error) {
        if (!isCurrent()) {
          return false;
        }

        const aborted =
          error?.name === "AbortError" || error?.code === "ERR_CANCELED";

        if (!aborted) {
          const message = FILTER_BAR_DEFAULTS.errorMessage;

          setApplyError(message);

          if (notifyOnError) {
            notification?.error(message);
          }

          try {
            Promise.resolve(onApplyError?.(error, context)).catch(() => {});
          } catch {
            // Error observers cannot block cleanup.
          }
        }

        return false;
      } finally {
        if (requestRef.current === request) {
          requestRef.current = null;

          if (mountedRef.current) {
            setPending(false);
          }
        }
      }
    },
    [
      definitions,
      dataMode,
      records,
      searchFields,
      searchOptions,
      onApply,
      onFilteredRecords,
      onApplyError,
      onApplyComplete,
      onValidationError,
      notifyOnError,
      notification,
      cancel,
    ],
  );

  return {
    apply,

    cancel,

    clearErrors,

    pending,

    errors,

    applyError,

    appliedPayload,
  };
}

/* =========================================================
 * 14. Debounced filter application
 * ======================================================= */

export function useDebouncedFilterApply(
  apply,
  debounceMs = FILTER_BAR_DEFAULTS.debounceMs,
) {
  const timerRef = useRef(null);

  const applyRef = useRef(apply);

  useEffect(() => {
    applyRef.current = apply;
  }, [apply]);

  const cancel = useCallback(() => {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);

      timerRef.current = null;
    }
  }, []);

  useEffect(() => cancel, [cancel]);

  const schedule = useCallback(
    (values, search, context, immediate = false) => {
      cancel();

      const duration = normalizeNumber(
        debounceMs,
        FILTER_BAR_DEFAULTS.debounceMs,
        0,
        5000,
      );

      if (immediate || duration === 0) {
        return applyRef.current(values, search, context);
      }

      timerRef.current = setTimeout(() => {
        timerRef.current = null;

        void applyRef.current(values, search, context);
      }, duration);

      return undefined;
    },
    [cancel, debounceMs],
  );

  return {
    schedule,

    cancel,
  };
}

/* =========================================================
 * 15. Main filter controller
 * ======================================================= */

export function useFilterBarController({
  definitions,

  values,

  defaultValues,

  search,

  defaultSearch,

  applyMode,

  dataMode,

  debounceMs,

  records,

  searchFields,

  searchOptions,

  disabled,

  applyOnMount,

  onChange,

  onSearchChange,

  onApply,

  onReset,

  onClear,

  onRemove,

  onFilteredRecords,

  onApplyError,

  onApplyComplete,

  onValidationError,

  notifyOnError,
}) {
  const state = useFilterBarState({
    definitions,
    values,
    defaultValues,
    search,
    defaultSearch,
    onChange,
    onSearchChange,
  });

  const application = useFilterApplyController({
    definitions,
    dataMode,
    records,
    searchFields,
    searchOptions,
    onApply,
    onFilteredRecords,
    onApplyError,
    onApplyComplete,
    onValidationError,
    notifyOnError,
  });

  const { apply, cancel: cancelApplication, clearErrors } = application;

  const { schedule, cancel: cancelScheduled } = useDebouncedFilterApply(
    apply,
    debounceMs,
  );

  const latestRef = useRef({
    values: state.values,
    search: state.search,
  });

  useEffect(() => {
    latestRef.current = {
      values: state.values,
      search: state.search,
    };
  }, [state.values, state.search]);

  const initialApplyRef = useRef(false);

  useEffect(() => {
    if (!applyOnMount || disabled || initialApplyRef.current) {
      return;
    }

    initialApplyRef.current = true;

    /*
     * Scheduling allows StrictMode cleanup to cancel
     * the first development-only effect.
     */

    const timer = setTimeout(() => {
      void apply(latestRef.current.values, latestRef.current.search, {
        reason: FILTER_CHANGE_REASONS.INITIAL,
      });
    }, 0);

    return () => {
      clearTimeout(timer);

      initialApplyRef.current = false;
    };
  }, [applyOnMount, disabled, apply]);

  useEffect(() => {
    if (disabled) {
      cancelScheduled();

      cancelApplication();
    }
  }, [disabled, cancelScheduled, cancelApplication]);

  const updateDraft = useCallback(
    (
      nextValues,
      nextSearch,
      context,
      { updateValues = true, updateSearch = false, immediate = false } = {},
    ) => {
      if (disabled) {
        return;
      }

      cancelScheduled();

      cancelApplication();

      clearErrors();

      latestRef.current = {
        values: nextValues,
        search: nextSearch,
      };

      if (updateValues) {
        state.updateValues(nextValues, context);
      }

      if (updateSearch) {
        state.updateSearch(nextSearch, context);
      }

      if (applyMode === FILTER_APPLY_MODES.IMMEDIATE) {
        schedule(nextValues, nextSearch, context, immediate);
      }
    },
    [
      disabled,
      cancelScheduled,
      cancelApplication,
      clearErrors,
      state.updateValues,
      state.updateSearch,
      applyMode,
      schedule,
    ],
  );

  const changeFilter = useCallback(
    (id, value) => {
      const definition = definitions.find((item) => item.id === id);

      const current = latestRef.current;

      if (
        !definition ||
        definition.readOnly ||
        isFilterDisabled(definition, current.values)
      ) {
        return;
      }

      const normalized = normalizeFilterValue(definition, value);

      if (areValuesEqual(current.values[id], normalized)) {
        return;
      }

      const next = resolveDependentFilterValues(
        definitions,
        {
          ...current.values,
          [id]: normalized,
        },
        id,
      );

      updateDraft(
        next,
        current.search,
        {
          reason: FILTER_CHANGE_REASONS.CHANGE,
          changedId: id,
        },
        {
          immediate:
            !definition.debounce ||
            ![
              FILTER_TYPES.TEXT,
              FILTER_TYPES.SEARCH,
              FILTER_TYPES.NUMBER,
              FILTER_TYPES.NUMBER_RANGE,
            ].includes(definition.type),
        },
      );
    },
    [definitions, updateDraft],
  );

  const changeSearch = useCallback(
    (query) => {
      const normalized = normalizeText(
        query,
        "",
        FILTER_BAR_DEFAULTS.maximumSearchLength,
      );

      if (normalized === latestRef.current.search) {
        return;
      }

      updateDraft(
        latestRef.current.values,
        normalized,
        {
          reason: FILTER_CHANGE_REASONS.SEARCH,
        },
        {
          updateValues: false,
          updateSearch: true,
        },
      );
    },
    [updateDraft],
  );

  const applyNow = useCallback(
    (reason = FILTER_CHANGE_REASONS.APPLY) => {
      if (disabled) {
        return Promise.resolve(false);
      }

      cancelScheduled();

      return apply(latestRef.current.values, latestRef.current.search, {
        reason,
      });
    },
    [disabled, cancelScheduled, apply],
  );

  const reset = useCallback(() => {
    if (disabled) {
      return;
    }

    const next = getDefaultFilterValues(definitions, defaultValues);

    const nextSearch = defaultSearch ?? "";

    const context = {
      reason: FILTER_CHANGE_REASONS.RESET,
    };

    updateDraft(next, nextSearch, context, {
      updateSearch: true,
      immediate: true,
    });

    onReset?.(cloneValue(next), context);
  }, [
    disabled,
    definitions,
    defaultValues,
    defaultSearch,
    updateDraft,
    onReset,
  ]);

  const clear = useCallback(() => {
    if (disabled) {
      return;
    }

    const next = getEmptyFilterValues(definitions);

    /*
     * Preserve explicitly non-clearable and
     * read-only filters.
     */

    definitions.forEach((definition) => {
      if (!definition.clearable || definition.readOnly) {
        next[definition.id] = latestRef.current.values[definition.id];
      }
    });

    const context = {
      reason: FILTER_CHANGE_REASONS.CLEAR,
    };

    updateDraft(next, "", context, {
      updateSearch: true,
      immediate: true,
    });

    onClear?.(cloneValue(next), context);
  }, [disabled, definitions, updateDraft, onClear]);

  const remove = useCallback(
    (id) => {
      if (disabled) {
        return;
      }

      const definition = definitions.find((item) => item.id === id);

      if (
        !definition ||
        !definition.clearable ||
        definition.readOnly ||
        definition.required
      ) {
        return;
      }

      const current = latestRef.current;

      const next = resolveDependentFilterValues(
        definitions,
        {
          ...current.values,

          [id]: getEmptyFilterValue(definition),
        },
        id,
      );

      const context = {
        reason: FILTER_CHANGE_REASONS.REMOVE,
        changedId: id,
      };

      updateDraft(next, current.search, context, {
        immediate: true,
      });

      onRemove?.(id, context);
    },
    [disabled, definitions, updateDraft, onRemove],
  );

  const activeFilters = useMemo(
    () => getActiveFilters(definitions, state.values),
    [definitions, state.values],
  );

  const activeFilterCount = activeFilters.length;

  const dirty = application.appliedPayload
    ? !areValuesEqual(application.appliedPayload.values, state.values) ||
      application.appliedPayload.search !== state.search.trim()
    : activeFilterCount > 0 || state.search.trim().length > 0;

  return {
    ...state,

    ...application,

    activeFilters,

    activeFilterCount,

    hasFilters: activeFilterCount > 0 || state.search.trim().length > 0,

    dirty,

    changeFilter,

    changeSearch,

    applyNow,

    reset,

    clear,

    remove,
  };
}

/* =========================================================
 * 16. Select filter
 * ======================================================= */

export const FilterSelect = memo(function FilterSelect({
  definition,

  value,

  values,

  onChange,

  disabled,

  error,

  size = "small",
}) {
  const id = useId();

  const multiple = definition.type === FILTER_TYPES.MULTI_SELECT;

  const options = resolveFilterOptions(definition, values);

  /*
   * Use generated option keys to preserve distinctions
   * between numeric, boolean and string values.
   */

  const getKey = (optionValue) =>
    `${typeof optionValue}:${String(optionValue)}`;

  const optionMap = new Map(
    options.map((option) => [getKey(option.value), option]),
  );

  const selectedValue = multiple
    ? value.map(getKey).filter((key) => optionMap.has(key))
    : isEmptyValue(value)
      ? ""
      : optionMap.has(getKey(value))
        ? getKey(value)
        : "";

  return (
    <FormControl
      fullWidth
      size={size}
      error={Boolean(error)}
      disabled={disabled}
      required={definition.required}
    >
      <InputLabel id={`${id}-label`}>{definition.label}</InputLabel>

      <Select
        id={`${id}-select`}
        labelId={`${id}-label`}
        label={definition.label}
        multiple={multiple}
        value={selectedValue}
        readOnly={definition.readOnly}
        inputProps={{
          "aria-describedby": `${id}-helper`,
        }}
        onChange={(event) => {
          const selected = event.target.value;

          if (multiple) {
            const keys = Array.isArray(selected) ? selected : [selected];

            onChange(
              keys
                .map((key) => optionMap.get(key)?.value)
                .filter((item) => item !== undefined),
            );

            return;
          }

          onChange(
            selected === "" ? "" : (optionMap.get(selected)?.value ?? ""),
          );
        }}
        renderValue={(selected) => {
          if (multiple) {
            return (
              <Box
                sx={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: 0.5,
                }}
              >
                {selected.map((key) => (
                  <Chip
                    key={key}
                    size="small"
                    label={optionMap.get(key)?.label ?? key}
                  />
                ))}
              </Box>
            );
          }

          return optionMap.get(selected)?.label ?? "";
        }}
        MenuProps={{
          PaperProps: {
            sx: {
              maxHeight: 320,
            },
          },
        }}
      >
        {!multiple && definition.clearable && (
          <MenuItem value="">
            <em>All</em>
          </MenuItem>
        )}

        {options.map((option) => {
          const key = getKey(option.value);

          return (
            <MenuItem key={key} value={key} disabled={option.disabled}>
              {multiple && (
                <Checkbox
                  checked={selectedValue.includes(key)}
                  tabIndex={-1}
                  disableRipple
                  inputProps={{
                    "aria-hidden": true,
                  }}
                />
              )}

              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 1,
                  width: "100%",
                  minWidth: 0,
                }}
              >
                <Box sx={{ minWidth: 0 }}>
                  <Typography
                    variant="body2"
                    sx={{
                      overflowWrap: "anywhere",
                    }}
                  >
                    {option.label}
                  </Typography>

                  {option.description && (
                    <Typography variant="caption" color="text.secondary">
                      {option.description}
                    </Typography>
                  )}
                </Box>

                {option.status && (
                  <StatusChip
                    status={option.status}
                    size="small"
                    variant="soft"
                  />
                )}
              </Box>
            </MenuItem>
          );
        })}
      </Select>

      {(error || definition.helperText) && (
        <FormHelperText id={`${id}-helper`}>
          {error || definition.helperText}
        </FormHelperText>
      )}
    </FormControl>
  );
});

/* =========================================================
 * 17. Autocomplete filter
 * ======================================================= */

export const FilterAutocomplete = memo(function FilterAutocomplete({
  definition,

  value,

  values,

  onChange,

  disabled,

  error,

  size = "small",
}) {
  const multiple = definition.type === FILTER_TYPES.MULTI_AUTOCOMPLETE;

  const options = resolveFilterOptions(definition, values);

  const selected = multiple
    ? options.filter((option) => value.includes(option.value))
    : (options.find((option) => Object.is(option.value, value)) ?? null);

  return (
    <Autocomplete
      fullWidth
      size={size}
      multiple={multiple}
      options={options}
      value={selected}
      disabled={disabled}
      readOnly={definition.readOnly}
      disableClearable={!definition.clearable}
      disableCloseOnSelect={multiple}
      getOptionLabel={(option) => option.label ?? ""}
      getOptionDisabled={(option) => option.disabled}
      isOptionEqualToValue={(option, selectedOption) =>
        Object.is(option.value, selectedOption.value)
      }
      onChange={(_, selectedOptions) => {
        onChange(
          multiple
            ? selectedOptions.map((option) => option.value)
            : (selectedOptions?.value ?? ""),
        );
      }}
      renderOption={(props, option, state) => {
        const { key, ...optionProps } = props;

        return (
          <li
            key={key ?? `${typeof option.value}:${option.value}`}
            {...optionProps}
          >
            {multiple && (
              <Checkbox
                checked={state.selected}
                tabIndex={-1}
                disableRipple
                inputProps={{
                  "aria-hidden": true,
                }}
                sx={{ mr: 1 }}
              />
            )}

            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 1,
                width: "100%",
                minWidth: 0,
              }}
            >
              <Box>
                <Typography variant="body2">{option.label}</Typography>

                {option.description && (
                  <Typography variant="caption" color="text.secondary">
                    {option.description}
                  </Typography>
                )}
              </Box>

              {option.status && (
                <StatusChip
                  status={option.status}
                  size="small"
                  variant="soft"
                />
              )}
            </Box>
          </li>
        );
      }}
      renderInput={(params) => (
        <TextField
          {...params}
          label={definition.label}
          placeholder={definition.placeholder}
          error={Boolean(error)}
          helperText={error || definition.helperText}
          required={
            definition.required &&
            (multiple ? selected.length === 0 : selected === null)
          }
        />
      )}
    />
  );
});

/* =========================================================
 * 18. Boolean filter
 * ======================================================= */

export const FilterBoolean = memo(function FilterBoolean({
  definition,

  value,

  onChange,

  disabled,

  error,

  size = "small",
}) {
  const id = useId();

  return (
    <FormControl
      fullWidth
      size={size}
      disabled={disabled}
      error={Boolean(error)}
      required={definition.required}
    >
      <InputLabel id={`${id}-label`}>{definition.label}</InputLabel>

      <Select
        id={`${id}-select`}
        labelId={`${id}-label`}
        label={definition.label}
        value={value === "" ? "" : String(value)}
        readOnly={definition.readOnly}
        inputProps={{
          "aria-describedby": `${id}-helper`,
        }}
        onChange={(event) => {
          const next = event.target.value;

          onChange(next === "" ? "" : next === "true");
        }}
      >
        <MenuItem value="">All</MenuItem>

        <MenuItem value="true">Yes</MenuItem>

        <MenuItem value="false">No</MenuItem>
      </Select>

      {(error || definition.helperText) && (
        <FormHelperText id={`${id}-helper`}>
          {error || definition.helperText}
        </FormHelperText>
      )}
    </FormControl>
  );
});

/* =========================================================
 * 19. Checkbox and switch filters
 * ======================================================= */

export const FilterToggle = memo(function FilterToggle({
  definition,

  value,

  onChange,

  disabled,

  error,
}) {
  const id = useId();

  const Control = definition.type === FILTER_TYPES.SWITCH ? Switch : Checkbox;

  return (
    <FormControl
      error={Boolean(error)}
      disabled={disabled}
      required={definition.required}
      fullWidth
    >
      <FormControlLabel
        label={definition.label}
        sx={{
          minHeight: 44,
          marginInlineStart: 0,
          marginInlineEnd: 0,
        }}
        control={
          <Control
            checked={value === true}
            disabled={disabled || definition.readOnly}
            inputProps={{
              "aria-describedby": `${id}-helper`,
            }}
            onChange={(_, checked) => onChange(checked)}
          />
        }
      />

      {(error || definition.helperText) && (
        <FormHelperText id={`${id}-helper`}>
          {error || definition.helperText}
        </FormHelperText>
      )}
    </FormControl>
  );
});

export const FilterCheckboxGroup = memo(function FilterCheckboxGroup({
  definition,

  value,

  values,

  onChange,

  disabled,

  error,
}) {
  const id = useId();

  const options = resolveFilterOptions(definition, values);

  return (
    <FormControl
      component="fieldset"
      fullWidth
      disabled={disabled}
      error={Boolean(error)}
    >
      <Typography
        component="legend"
        variant="body2"
        fontWeight={600}
        id={`${id}-label`}
      >
        {definition.label}

        {definition.required && " *"}
      </Typography>

      <FormGroup
        aria-labelledby={`${id}-label`}
        aria-describedby={`${id}-helper`}
      >
        {options.map((option) => (
          <FormControlLabel
            key={`${typeof option.value}:${option.value}`}
            label={option.label}
            disabled={disabled || option.disabled || definition.readOnly}
            sx={{
              minHeight: 44,
              marginInlineStart: 0,
              marginInlineEnd: 0,
            }}
            control={
              <Checkbox
                checked={value.includes(option.value)}
                onChange={(_, checked) => {
                  onChange(
                    checked
                      ? [...value, option.value]
                      : value.filter((item) => !Object.is(item, option.value)),
                  );
                }}
              />
            }
          />
        ))}
      </FormGroup>

      {!options.length && (
        <Typography variant="caption" color="text.secondary">
          No available options.
        </Typography>
      )}

      {(error || definition.helperText) && (
        <FormHelperText id={`${id}-helper`}>
          {error || definition.helperText}
        </FormHelperText>
      )}
    </FormControl>
  );
});

/* =========================================================
 * 20. Date and number range filters
 * ======================================================= */

export const FilterRange = memo(function FilterRange({
  definition,

  value,

  onChange,

  disabled,

  error,

  size = "small",

  styles,
}) {
  const id = useId();

  const isDate = definition.type === FILTER_TYPES.DATE_RANGE;

  const type = isDate ? "date" : "number";

  return (
    <FormControl
      component="fieldset"
      fullWidth
      error={Boolean(error)}
      disabled={disabled}
    >
      <Typography
        component="legend"
        variant="body2"
        fontWeight={600}
        sx={{ mb: 1 }}
      >
        {definition.label}

        {definition.required && " *"}
      </Typography>

      <Box sx={styles.range}>
        {["from", "to"].map((boundary) => (
          <TextField
            key={boundary}
            fullWidth
            size={size}
            type={type}
            label={
              boundary === "from"
                ? isDate
                  ? "From date"
                  : "Minimum"
                : isDate
                  ? "To date"
                  : "Maximum"
            }
            value={value?.[boundary] ?? ""}
            disabled={disabled}
            error={Boolean(error)}
            onChange={(event) => {
              onChange({
                ...value,

                [boundary]: event.target.value,
              });
            }}
            slotProps={{
              inputLabel: {
                shrink: true,
              },

              input: {
                readOnly: definition.readOnly,
              },

              htmlInput: {
                min: definition.min,

                max: definition.max,

                step: isDate ? undefined : definition.step,

                "aria-label": `${definition.label} ${boundary}`,

                "aria-describedby": `${id}-helper`,
              },
            }}
          />
        ))}
      </Box>

      {(error || definition.helperText) && (
        <FormHelperText id={`${id}-helper`}>
          {error || definition.helperText}
        </FormHelperText>
      )}
    </FormControl>
  );
});

/* =========================================================
 * 21. Text, date and numeric filters
 * ======================================================= */

export const FilterTextInput = memo(function FilterTextInput({
  definition,

  value,

  onChange,

  disabled,

  error,

  size = "small",
}) {
  const type =
    definition.type === FILTER_TYPES.DATE
      ? "date"
      : definition.type === FILTER_TYPES.NUMBER
        ? "number"
        : "text";

  return (
    <TextField
      fullWidth
      size={size}
      type={type}
      label={definition.label}
      placeholder={definition.placeholder}
      value={value ?? ""}
      disabled={disabled}
      required={definition.required}
      error={Boolean(error)}
      helperText={error || definition.helperText}
      onChange={(event) => onChange(event.target.value)}
      slotProps={{
        inputLabel: {
          shrink: type === "date" ? true : undefined,
        },

        input: {
          readOnly: definition.readOnly,
        },

        htmlInput: {
          min: definition.min,

          max: definition.max,

          step: type === "number" ? definition.step : undefined,

          maxLength: type === "text" ? definition.maxLength : undefined,
        },
      }}
    />
  );
});

/* =========================================================
 * 22. Dynamic filter field renderer
 * ======================================================= */

export const FilterField = memo(function FilterField({
  definition,

  values,

  onChange,

  disabled = false,

  error,

  size = "small",

  styles,
}) {
  if (!isFilterVisible(definition, values)) {
    return null;
  }

  const fieldDisabled = disabled || isFilterDisabled(definition, values);

  const props = {
    definition,

    value: values[definition.id],

    values,

    disabled: fieldDisabled,

    error,

    size,

    styles,

    onChange: (next) => onChange(definition.id, next),
  };

  let content;

  if (definition.render) {
    content = definition.render(props);
  } else {
    switch (definition.type) {
      case FILTER_TYPES.SELECT:
      case FILTER_TYPES.MULTI_SELECT:
        content = <FilterSelect {...props} />;
        break;

      case FILTER_TYPES.AUTOCOMPLETE:
      case FILTER_TYPES.MULTI_AUTOCOMPLETE:
        content = <FilterAutocomplete {...props} />;
        break;

      case FILTER_TYPES.BOOLEAN:
        content = <FilterBoolean {...props} />;
        break;

      case FILTER_TYPES.CHECKBOX:
      case FILTER_TYPES.SWITCH:
        content = <FilterToggle {...props} />;
        break;

      case FILTER_TYPES.CHECKBOX_GROUP:
        content = <FilterCheckboxGroup {...props} />;
        break;

      case FILTER_TYPES.DATE_RANGE:
      case FILTER_TYPES.NUMBER_RANGE:
        content = <FilterRange {...props} />;
        break;

      default:
        content = <FilterTextInput {...props} />;
    }
  }

  return (
    <Box
      data-filter-id={definition.id}
      data-filter-type={definition.type}
      sx={mergeFilterBarSx(
        styles.field,

        {
          width: definition.width ?? "100%",

          minWidth: {
            xs: 0,
            sm: `min(${definition.minWidth}px, 100%)`,
          },

          gridColumn: definition.fullWidth ? "1 / -1" : undefined,
        },

        definition.sx,
      )}
    >
      {definition.tooltip && (
        <Typography
          variant="caption"
          color="text.secondary"
          sx={{
            display: "block",
            mb: 0.5,
          }}
        >
          {definition.tooltip}
        </Typography>
      )}

      {content}
    </Box>
  );
});

/* =========================================================
 * 23. Filter fields collection
 * ======================================================= */

export const FilterFields = memo(function FilterFields({
  definitions,

  values,

  errors,

  onChange,

  disabled,

  size,

  styles,

  sx,
}) {
  const visibleDefinitions = definitions.filter((definition) =>
    isFilterVisible(definition, values),
  );

  if (!visibleDefinitions.length) {
    return null;
  }

  return (
    <Box
      data-testid={FILTER_BAR_TEST_IDS.fields}
      sx={mergeFilterBarSx(styles.fields, sx)}
    >
      {visibleDefinitions.map((definition) => (
        <FilterField
          key={definition.id}
          definition={definition}
          values={values}
          error={errors[definition.id]}
          onChange={onChange}
          disabled={disabled}
          size={size}
          styles={styles}
        />
      ))}
    </Box>
  );
});

/* =========================================================
 * 24. SearchField integration
 * ======================================================= */

export const FilterBarSearch = memo(function FilterBarSearch({
  value,

  onChange,

  onSubmit,

  disabled,

  loading,

  placeholder,

  searchProps = EMPTY_OBJECT,

  styles,

  sx,
}) {
  return (
    <Box
      data-testid={FILTER_BAR_TEST_IDS.search}
      sx={mergeFilterBarSx(styles.search, sx)}
    >
      <SearchField
        {...searchProps}
        value={value}
        placeholder={placeholder}
        disabled={disabled}
        loading={loading}
        debounceMs={0}
        searchOnMount={false}
        searchOnFilterChange={false}
        showFilterButton={false}
        showActiveFilters={false}
        enableHistory={false}
        persistHistory={false}
        onChange={(query, context) => {
          onChange(query);

          searchProps.onChange?.(query, context);
        }}
        onSearch={undefined}
        onSubmit={(query, context) => {
          const result = searchProps.onSubmit?.(query, context);

          if (result === false) {
            return false;
          }

          onChange(query);

          void onSubmit?.();

          return true;
        }}
      />
    </Box>
  );
});

/* =========================================================
 * 25. Active filter chips
 * ======================================================= */

export const FilterActiveChips = memo(function FilterActiveChips({
  filters = EMPTY_ARRAY,

  search = "",

  onRemove,

  onClearSearch,

  disabled,

  showSearchChip = false,

  styles,

  sx,
}) {
  if (!filters.length && !(showSearchChip && search.trim())) {
    return null;
  }

  return (
    <Box
      role="group"
      aria-label="Active filters"
      data-testid={FILTER_BAR_TEST_IDS.activeFilters}
      sx={mergeFilterBarSx(styles.activeFilters, sx)}
    >
      <Typography variant="caption" color="text.secondary" fontWeight={600}>
        Active filters:
      </Typography>

      {showSearchChip && search.trim() && (
        <Chip
          size="small"
          variant="outlined"
          color="primary"
          label={`Search: ${search}`}
          disabled={disabled}
          onDelete={disabled ? undefined : onClearSearch}
          sx={styles.activeChip}
        />
      )}

      {filters.map((filter) => (
        <Chip
          key={filter.id}
          size="small"
          variant="outlined"
          label={`${filter.label}: ${filter.displayValue}`}
          disabled={disabled}
          onDelete={
            !disabled && filter.removable
              ? () => onRemove(filter.id)
              : undefined
          }
          sx={styles.activeChip}
        />
      ))}
    </Box>
  );
});

/* =========================================================
 * 26. Filter action buttons
 * ======================================================= */

export const FilterActions = memo(function FilterActions({
  applyMode,

  pending,

  disabled,

  hasFilters,

  dirty,

  showResetButton,

  showClearButton,

  showApplyButton,

  applyLabel,

  resetLabel,

  clearLabel,

  onApply,

  onReset,

  onClear,

  styles,

  fullWidth = false,

  sx,
}) {
  const manual = applyMode === FILTER_APPLY_MODES.MANUAL;

  const displayApply = showApplyButton ?? manual;

  return (
    <Box
      sx={mergeFilterBarSx(
        styles.actions,
        {
          width: fullWidth ? "100%" : "auto",
        },
        sx,
      )}
    >
      {showResetButton && (
        <Button
          type="button"
          variant="text"
          color="inherit"
          disabled={disabled}
          startIcon={<RestartAltRounded />}
          onClick={onReset}
          data-testid={FILTER_BAR_TEST_IDS.reset}
          sx={styles.actionButton}
        >
          {resetLabel}
        </Button>
      )}

      {showClearButton && (
        <Button
          type="button"
          variant="text"
          color="inherit"
          disabled={disabled || !hasFilters}
          startIcon={<FilterAltOffOutlined />}
          onClick={onClear}
          data-testid={FILTER_BAR_TEST_IDS.clear}
          sx={styles.actionButton}
        >
          {clearLabel}
        </Button>
      )}

      {displayApply && (
        <Button
          type="button"
          variant="contained"
          color="primary"
          disabled={disabled || pending}
          aria-busy={pending}
          startIcon={
            pending ? (
              <CircularProgress size={17} color="inherit" aria-hidden="true" />
            ) : (
              <CheckRounded />
            )
          }
          onClick={onApply}
          data-testid={FILTER_BAR_TEST_IDS.apply}
          sx={mergeFilterBarSx(
            styles.actionButton,

            fullWidth ? { flex: "1 1 auto" } : null,
          )}
        >
          {pending ? "Applying..." : applyLabel}
        </Button>
      )}

      {manual && dirty && (
        <Typography variant="caption" color="text.secondary" role="status">
          Unapplied changes
        </Typography>
      )}
    </Box>
  );
});

/* =========================================================
 * 27. Advanced filter section
 * ======================================================= */

export const FilterAdvancedSection = memo(function FilterAdvancedSection({
  definitions,

  controller,

  expanded,

  onToggle,

  showToggle,

  disabled,

  size,

  styles,

  reducedMotion,

  advancedSlot,
}) {
  const id = useId();

  const advancedDefinitions = definitions.filter(
    (definition) =>
      definition.advanced && isFilterVisible(definition, controller.values),
  );

  if (!advancedDefinitions.length && !advancedSlot) {
    return null;
  }

  const open = showToggle ? expanded : true;

  const activeCount = controller.activeFilters.filter((filter) =>
    advancedDefinitions.some((definition) => definition.id === filter.id),
  ).length;

  return (
    <Box data-testid={FILTER_BAR_TEST_IDS.advanced}>
      {showToggle && (
        <Button
          type="button"
          variant="text"
          color="inherit"
          disabled={disabled}
          startIcon={<TuneRounded />}
          endIcon={open ? <ExpandLessRounded /> : <ExpandMoreRounded />}
          aria-expanded={open}
          aria-controls={`${id}-content`}
          onClick={onToggle}
          sx={styles.actionButton}
        >
          Advanced filters
          {activeCount > 0 && ` (${activeCount})`}
        </Button>
      )}

      <Collapse in={open} timeout={reducedMotion ? 0 : 180} unmountOnExit>
        <Box id={`${id}-content`} sx={styles.advanced}>
          <FilterFields
            definitions={advancedDefinitions}
            values={controller.values}
            errors={controller.errors}
            onChange={controller.changeFilter}
            disabled={disabled}
            size={size}
            styles={styles}
          />

          {typeof advancedSlot === "function"
            ? advancedSlot(controller)
            : advancedSlot}
        </Box>
      </Collapse>
    </Box>
  );
});

/* =========================================================
 * 28. Responsive mobile filter drawer
 * ======================================================= */

export const FilterMobileDrawer = memo(function FilterMobileDrawer({
  open,

  onClose,

  onApply,

  definitions,

  controller,

  title,

  width,

  disabled,

  loading,

  size,

  styles,

  reducedMotion,

  actionProps,

  drawerContentSlot,

  drawerFooterSlot,

  drawerSx,
}) {
  const theme = useTheme();

  const titleId = useId();

  const anchor = theme.direction === "rtl" ? "left" : "right";

  return (
    <Drawer
      open={open}
      anchor={anchor}
      onClose={onClose}
      transitionDuration={reducedMotion ? 0 : undefined}
      data-testid={FILTER_BAR_TEST_IDS.drawer}
      slotProps={{
        paper: {
          role: "dialog",

          "aria-modal": true,

          "aria-labelledby": titleId,

          sx: mergeFilterBarSx(
            {
              width: `min(${width}px, 100vw)`,

              maxWidth: "100%",

              display: "flex",

              flexDirection: "column",

              backgroundColor: "background.paper",
            },

            drawerSx,
          ),
        },
      }}
    >
      <Box sx={styles.drawerHeader}>
        <Box>
          <Typography id={titleId} component="h2" variant="h6" fontWeight={700}>
            {title}
          </Typography>

          <Typography variant="caption" color="text.secondary">
            {controller.activeFilterCount} active filters
          </Typography>
        </Box>

        <IconButton
          aria-label="Close filters"
          onClick={onClose}
          sx={styles.closeButton}
        >
          <CloseRounded />
        </IconButton>
      </Box>

      <Box sx={styles.drawerContent}>
        <Stack spacing={2}>
          <FilterFields
            definitions={definitions}
            values={controller.values}
            errors={controller.errors}
            onChange={controller.changeFilter}
            disabled={disabled}
            size={size}
            styles={styles}
            sx={{
              gridTemplateColumns: "minmax(0, 1fr)",
            }}
          />

          {Object.keys(controller.errors).length > 0 && (
            <Alert severity="warning">
              {FILTER_BAR_DEFAULTS.validationMessage}
            </Alert>
          )}

          {controller.applyError && (
            <Alert severity="error">{controller.applyError}</Alert>
          )}

          {typeof drawerContentSlot === "function"
            ? drawerContentSlot(controller)
            : drawerContentSlot}
        </Stack>
      </Box>

      <Box sx={styles.drawerFooter}>
        <FilterActions
          {...actionProps}
          fullWidth
          showApplyButton
          pending={loading || controller.pending}
          onApply={onApply}
        />

        {typeof drawerFooterSlot === "function"
          ? drawerFooterSlot(controller)
          : drawerFooterSlot}
      </Box>
    </Drawer>
  );
});

/* =========================================================
 * 29. Main FilterBar component
 * ======================================================= */

export const FilterBar = memo(
  forwardRef(function FilterBar(
    {
      definitions,

      filters,

      values,

      defaultValues = EMPTY_OBJECT,

      search,

      defaultSearch = "",

      records,

      searchFields = EMPTY_ARRAY,

      variant = FILTER_BAR_DEFAULTS.variant,

      applyMode = FILTER_BAR_DEFAULTS.applyMode,

      dataMode = FILTER_BAR_DEFAULTS.dataMode,

      debounceMs = FILTER_BAR_DEFAULTS.debounceMs,

      size = "small",

      disabled = false,

      loading = false,

      refreshing = false,

      applyOnMount = FILTER_BAR_DEFAULTS.applyOnMount,

      showSearch = FILTER_BAR_DEFAULTS.showSearch,

      showActiveFilters = FILTER_BAR_DEFAULTS.showActiveFilters,

      showFilterCount = FILTER_BAR_DEFAULTS.showFilterCount,

      showResetButton = FILTER_BAR_DEFAULTS.showResetButton,

      showClearButton = FILTER_BAR_DEFAULTS.showClearButton,

      showAdvancedToggle = FILTER_BAR_DEFAULTS.showAdvancedToggle,

      showApplyButton,

      showSearchChip = false,

      showDivider = false,

      showValidationSummary = true,

      advancedExpanded,

      defaultAdvancedExpanded = FILTER_BAR_DEFAULTS.defaultAdvancedExpanded,

      onAdvancedExpandedChange,

      mobileDrawerOpen,

      defaultMobileDrawerOpen = false,

      onMobileDrawerOpenChange,

      mobileBreakpoint = FILTER_BAR_DEFAULTS.mobileBreakpoint,

      drawerWidth = FILTER_BAR_DEFAULTS.drawerWidth,

      mobileTitle = FILTER_BAR_DEFAULTS.mobileTitle,

      closeDrawerOnApply = FILTER_BAR_DEFAULTS.closeDrawerOnApply,

      enableMobileDrawer = true,

      reducedMotion = false,

      caseSensitive = false,

      ignoreDiacritics = true,

      searchOperator = "and",

      searchPlaceholder = FILTER_BAR_DEFAULTS.searchPlaceholder,

      applyLabel = FILTER_BAR_DEFAULTS.applyLabel,

      resetLabel = FILTER_BAR_DEFAULTS.resetLabel,

      clearLabel = FILTER_BAR_DEFAULTS.clearLabel,

      ariaLabel = "Record filters",

      notifyOnError = false,

      onChange,

      onSearchChange,

      onApply,

      onReset,

      onClear,

      onRemove,

      onFilteredRecords,

      onApplyError,

      onApplyComplete,

      onValidationError,

      searchProps = EMPTY_OBJECT,

      headerSlot,

      searchSlot,

      beforeFilters,

      afterFilters,

      toolbarSlot,

      actionSlot,

      advancedSlot,

      activeFiltersSlot,

      footerSlot,

      drawerContentSlot,

      drawerFooterSlot,

      children,

      sx,

      toolbarSx,

      searchSx,

      fieldsSx,

      actionsSx,

      activeFiltersSx,

      drawerSx,

      ...rest
    },

    ref,
  ) {
    const theme = useTheme();

    const normalizedDefinitions = useMemo(
      () => normalizeFilterDefinitions(definitions ?? filters ?? EMPTY_ARRAY),
      [definitions, filters],
    );

    const resolvedVariant = normalizeFilterBarVariant(variant);

    const resolvedApplyMode = normalizeFilterApplyMode(applyMode);

    const resolvedDataMode = normalizeFilterDataMode(dataMode);

    const mobile = useMediaQuery(theme.breakpoints.down(mobileBreakpoint), {
      noSsr: true,
    });

    const systemReducedMotion = useMediaQuery(
      "(prefers-reduced-motion: reduce)",
      { noSsr: true },
    );

    const tokens = resolveFilterBarThemeTokens(
      theme,
      reducedMotion || systemReducedMotion,
    );

    const styles = useMemo(
      () =>
        createFilterBarStyles(theme, {
          variant: resolvedVariant,

          reducedMotion: tokens.reducedMotion,
        }),
      [theme, resolvedVariant, tokens.reducedMotion],
    );

    const searchOptions = useMemo(
      () => ({
        caseSensitive,

        ignoreDiacritics,

        searchOperator: searchOperator === "or" ? "or" : "and",
      }),
      [caseSensitive, ignoreDiacritics, searchOperator],
    );

    const controller = useFilterBarController({
      definitions: normalizedDefinitions,

      values,
      defaultValues,
      search,
      defaultSearch,

      applyMode: resolvedApplyMode,

      dataMode: resolvedDataMode,

      debounceMs,

      records,
      searchFields,
      searchOptions,

      disabled,
      applyOnMount,

      onChange,
      onSearchChange,
      onApply,
      onReset,
      onClear,
      onRemove,
      onFilteredRecords,
      onApplyError,
      onApplyComplete,
      onValidationError,
      notifyOnError,
    });

    const [internalExpanded, setInternalExpanded] = useState(
      defaultAdvancedExpanded,
    );

    const [internalDrawerOpen, setInternalDrawerOpen] = useState(
      defaultMobileDrawerOpen,
    );

    const expanded =
      advancedExpanded !== undefined ? advancedExpanded : internalExpanded;

    const drawerOpen =
      mobileDrawerOpen !== undefined ? mobileDrawerOpen : internalDrawerOpen;

    const setDrawerOpen = useCallback(
      (next, reason) => {
        const result = onMobileDrawerOpenChange?.(next, { reason });

        if (result === false) {
          return;
        }

        if (mobileDrawerOpen === undefined) {
          setInternalDrawerOpen(next);
        }
      },
      [mobileDrawerOpen, onMobileDrawerOpenChange],
    );

    useEffect(() => {
      if ((!mobile || !enableMobileDrawer) && drawerOpen) {
        setDrawerOpen(false, "breakpointChange");
      }
    }, [mobile, enableMobileDrawer, drawerOpen, setDrawerOpen]);

    const toggleAdvanced = () => {
      const next = !expanded;

      const result = onAdvancedExpandedChange?.(next);

      if (result === false) {
        return;
      }

      if (advancedExpanded === undefined) {
        setInternalExpanded(next);
      }
    };

    const handleApply = async () => {
      const success = await controller.applyNow();

      if (success && closeDrawerOnApply) {
        setDrawerOpen(false, "apply");
      }

      return success;
    };

    const renderSlot = (slot) =>
      typeof slot === "function" ? slot(controller) : slot;

    const visibleDefinitions = normalizedDefinitions.filter((definition) =>
      isFilterVisible(definition, controller.values),
    );

    const basicDefinitions = visibleDefinitions.filter(
      (definition) => !definition.advanced,
    );

    const useDrawer =
      mobile && enableMobileDrawer && visibleDefinitions.length > 0;

    const actionProps = {
      applyMode: resolvedApplyMode,

      pending: loading || controller.pending,

      disabled,

      hasFilters: controller.hasFilters,

      dirty: controller.dirty,

      showResetButton,

      showClearButton,

      showApplyButton,

      applyLabel,

      resetLabel,

      clearLabel,

      onApply: handleApply,

      onReset: controller.reset,

      onClear: controller.clear,

      styles,

      sx: actionsSx,
    };

    const validationCount = Object.keys(controller.errors).length;

    return (
      <Paper
        {...rest}
        ref={ref}
        component="section"
        elevation={0}
        aria-label={ariaLabel}
        aria-busy={loading || refreshing || controller.pending}
        data-testid={FILTER_BAR_TEST_IDS.root}
        data-variant={resolvedVariant}
        data-apply-mode={resolvedApplyMode}
        data-data-mode={resolvedDataMode}
        data-theme={tokens.mode}
        dir={tokens.direction}
        sx={mergeFilterBarSx(styles.root, sx)}
      >
        <Stack spacing={1.5}>
          {renderSlot(headerSlot)}

          <Box sx={mergeFilterBarSx(styles.toolbar, toolbarSx)}>
            {showSearch &&
              (searchSlot !== undefined ? (
                renderSlot(searchSlot)
              ) : (
                <FilterBarSearch
                  value={controller.search}
                  onChange={controller.changeSearch}
                  onSubmit={controller.applyNow}
                  disabled={disabled}
                  loading={loading || controller.pending}
                  placeholder={searchPlaceholder}
                  searchProps={searchProps}
                  styles={styles}
                  sx={searchSx}
                />
              ))}

            {useDrawer && (
              <Button
                type="button"
                variant="outlined"
                disabled={disabled}
                aria-haspopup="dialog"
                aria-expanded={drawerOpen}
                aria-label={`Open filters, ${controller.activeFilterCount} active`}
                onClick={() => setDrawerOpen(true, "trigger")}
                data-testid={FILTER_BAR_TEST_IDS.mobileTrigger}
                startIcon={
                  <Badge
                    color="primary"
                    badgeContent={controller.activeFilterCount}
                    max={99}
                    invisible={controller.activeFilterCount === 0}
                  >
                    <FilterAltOutlined />
                  </Badge>
                }
                sx={styles.actionButton}
              >
                Filters
              </Button>
            )}

            {showFilterCount && !useDrawer && (
              <Tooltip title="Number of active filters">
                <Chip
                  size="small"
                  variant="outlined"
                  color={
                    controller.activeFilterCount > 0 ? "primary" : "default"
                  }
                  icon={<FilterAltOutlined />}
                  label={`${controller.activeFilterCount} filters`}
                />
              </Tooltip>
            )}

            {(refreshing || controller.pending) && (
              <Stack
                direction="row"
                alignItems="center"
                spacing={0.75}
                role="status"
              >
                <CircularProgress
                  size={16}
                  variant={
                    tokens.reducedMotion ? "determinate" : "indeterminate"
                  }
                  value={tokens.reducedMotion ? 75 : undefined}
                  aria-hidden="true"
                />

                <Typography variant="caption" color="text.secondary">
                  {refreshing ? "Refreshing..." : "Applying filters..."}
                </Typography>
              </Stack>
            )}

            {renderSlot(toolbarSlot)}

            {!useDrawer &&
              (actionSlot !== undefined ? (
                renderSlot(actionSlot)
              ) : (
                <FilterActions {...actionProps} />
              ))}
          </Box>

          {showDivider && <Divider />}

          {renderSlot(beforeFilters)}

          {!useDrawer && (
            <>
              <FilterFields
                definitions={basicDefinitions}
                values={controller.values}
                errors={controller.errors}
                onChange={controller.changeFilter}
                disabled={disabled}
                size={size}
                styles={styles}
                sx={fieldsSx}
              />

              <FilterAdvancedSection
                definitions={visibleDefinitions}
                controller={controller}
                expanded={expanded}
                onToggle={toggleAdvanced}
                showToggle={showAdvancedToggle}
                disabled={disabled}
                size={size}
                styles={styles}
                reducedMotion={tokens.reducedMotion}
                advancedSlot={advancedSlot}
              />
            </>
          )}

          {renderSlot(afterFilters)}

          {showActiveFilters &&
            (activeFiltersSlot !== undefined ? (
              renderSlot(activeFiltersSlot)
            ) : (
              <FilterActiveChips
                filters={controller.activeFilters}
                search={controller.search}
                onRemove={controller.remove}
                onClearSearch={() => controller.changeSearch("")}
                disabled={disabled}
                showSearchChip={showSearchChip}
                styles={styles}
                sx={activeFiltersSx}
              />
            ))}

          {showValidationSummary && validationCount > 0 && (
            <Alert severity="warning">
              {FILTER_BAR_DEFAULTS.validationMessage}
            </Alert>
          )}

          {controller.applyError && (
            <Alert
              severity="error"
              data-testid={FILTER_BAR_TEST_IDS.error}
              onClose={controller.clearErrors}
            >
              {controller.applyError}
            </Alert>
          )}

          {children}

          {renderSlot(footerSlot)}
        </Stack>

        <Box
          role="status"
          aria-live="polite"
          aria-atomic="true"
          sx={VISUALLY_HIDDEN}
        >
          {controller.activeFilterCount} active filters.
        </Box>

        {useDrawer && (
          <FilterMobileDrawer
            open={drawerOpen}
            onClose={() => setDrawerOpen(false, "dismiss")}
            onApply={handleApply}
            definitions={visibleDefinitions}
            controller={controller}
            title={mobileTitle}
            width={normalizeNumber(
              drawerWidth,
              FILTER_BAR_DEFAULTS.drawerWidth,
              240,
              640,
            )}
            disabled={disabled}
            loading={loading}
            size={size}
            styles={styles}
            reducedMotion={tokens.reducedMotion}
            actionProps={actionProps}
            drawerContentSlot={drawerContentSlot}
            drawerFooterSlot={drawerFooterSlot}
            drawerSx={drawerSx}
          />
        )}
      </Paper>
    );
  }),
);

FilterBar.displayName = "FilterBar";

/* =========================================================
 * 30. Variant wrappers
 * ======================================================= */

export const StandardFilterBar = forwardRef(
  function StandardFilterBar(props, ref) {
    return <FilterBar {...props} ref={ref} variant="standard" />;
  },
);

export const CompactFilterBar = forwardRef(
  function CompactFilterBar(props, ref) {
    return <FilterBar {...props} ref={ref} variant="compact" />;
  },
);

export const OutlinedFilterBar = forwardRef(
  function OutlinedFilterBar(props, ref) {
    return <FilterBar {...props} ref={ref} variant="outlined" />;
  },
);

export const ElevatedFilterBar = forwardRef(
  function ElevatedFilterBar(props, ref) {
    return <FilterBar {...props} ref={ref} variant="elevated" />;
  },
);

export const WorkspaceFilterBar = forwardRef(
  function WorkspaceFilterBar(props, ref) {
    return <FilterBar {...props} ref={ref} variant="workspace" />;
  },
);

export const ServerFilterBar = forwardRef(function ServerFilterBar(props, ref) {
  return <FilterBar {...props} ref={ref} dataMode="server" />;
});

export const ClientFilterBar = forwardRef(function ClientFilterBar(props, ref) {
  return <FilterBar {...props} ref={ref} dataMode="client" />;
});

export const ManualFilterBar = forwardRef(function ManualFilterBar(props, ref) {
  return <FilterBar {...props} ref={ref} applyMode="manual" />;
});

/* =========================================================
 * 31. Domain filter configuration factories
 *
 * These are optional UI presets.
 * Field names must be mapped to the actual module schema.
 * No backend enums or CAD validation rules are established
 * by these definitions.
 * ======================================================= */

function createStatusOptions(statuses) {
  return statuses.map(([value, label]) => ({
    value,
    label,
    status: value,
  }));
}

export function createProjectFilterDefinitions({
  statusOptions = createStatusOptions([
    ["draft", "Draft"],
    ["review", "Under review"],
    ["approved", "Approved"],
    ["rejected", "Rejected"],
    ["archived", "Archived"],
  ]),

  categoryOptions = [
    { value: "ring", label: "Ring" },
    { value: "earring", label: "Earring" },
    { value: "pendant", label: "Pendant" },
    { value: "necklace", label: "Necklace" },
    { value: "bracelet", label: "Bracelet" },
    { value: "bangle", label: "Bangle" },
  ],

  designerOptions = EMPTY_ARRAY,
} = {}) {
  return [
    {
      id: "status",
      label: "Project status",
      type: "multi-select",
      field: "status",
      options: statusOptions,
    },

    {
      id: "category",
      label: "Jewellery category",
      type: "select",
      field: "category",
      options: categoryOptions,
    },

    {
      id: "designer",
      label: "Designer",
      type: "autocomplete",
      field: "designerId",
      options: designerOptions,
      advanced: true,
    },

    {
      id: "createdAt",
      label: "Created date",
      type: "date-range",
      field: "createdAt",
      advanced: true,
    },

    {
      id: "updatedAt",
      label: "Last modified",
      type: "date-range",
      field: "updatedAt",
      advanced: true,
    },
  ];
}

export function createGemstoneFilterDefinitions({
  gemstoneOptions = EMPTY_ARRAY,

  shapeOptions = [
    { value: "round", label: "Round" },
    { value: "oval", label: "Oval" },
    { value: "princess", label: "Princess" },
    { value: "emerald", label: "Emerald" },
    { value: "pear", label: "Pear" },
    { value: "marquise", label: "Marquise" },
    { value: "cushion", label: "Cushion" },
    { value: "heart", label: "Heart" },
  ],

  colorOptions = EMPTY_ARRAY,

  clarityOptions = EMPTY_ARRAY,
} = {}) {
  return [
    {
      id: "gemstoneType",
      label: "Gemstone type",
      type: "autocomplete",
      field: "type",
      options: gemstoneOptions,
    },

    {
      id: "shape",
      label: "Stone shape",
      type: "multi-select",
      field: "shape",
      options: shapeOptions,
    },

    {
      id: "active",
      label: "Active status",
      type: "boolean",
      field: "active",
    },

    {
      id: "caratWeight",
      label: "Carat weight (ct)",
      type: "number-range",
      field: "caratWeight",
      min: 0,
      step: 0.01,
      advanced: true,
    },

    {
      id: "diameter",
      label: "Diameter (mm)",
      type: "number-range",
      field: "diameter",
      min: 0,
      step: 0.01,
      advanced: true,
    },

    {
      id: "color",
      label: "Color",
      type: "multi-autocomplete",
      field: "color",
      options: colorOptions,
      advanced: true,
    },

    {
      id: "clarity",
      label: "Clarity",
      type: "multi-select",
      field: "clarity",
      options: clarityOptions,
      advanced: true,
    },
  ];
}

export function createMaterialFilterDefinitions({
  materialOptions = [
    { value: "gold", label: "Gold" },
    { value: "silver", label: "Silver" },
    { value: "platinum", label: "Platinum" },
    { value: "palladium", label: "Palladium" },
  ],

  purityOptions = EMPTY_ARRAY,
} = {}) {
  return [
    {
      id: "materialType",
      label: "Material type",
      type: "select",
      field: "type",
      options: materialOptions,
    },

    {
      id: "purity",
      label: "Purity",
      type: "multi-select",
      field: "purity",
      options: purityOptions,
      dependsOn: "materialType",
      disableUntilDependencies: true,
    },

    {
      id: "active",
      label: "Active status",
      type: "boolean",
      field: "active",
    },

    {
      id: "density",
      label: "Density (g/cm³)",
      type: "number-range",
      field: "density",
      min: 0,
      step: 0.001,
      advanced: true,
    },

    {
      id: "pricePerGram",
      label: "Price per gram",
      type: "number-range",
      field: "pricePerGram",
      min: 0,
      step: 0.01,
      advanced: true,
    },
  ];
}

export function createManufacturingFilterDefinitions({
  validationOptions = createStatusOptions([
    ["unverified", "Unverified"],
    ["pending", "Pending"],
    ["processing", "Processing"],
    ["valid", "Valid"],
    ["invalid", "Invalid"],
    ["warning", "Warning"],
    ["failed", "Failed"],
  ]),

  projectOptions = EMPTY_ARRAY,
} = {}) {
  return [
    {
      id: "project",
      label: "Project",
      type: "autocomplete",
      field: "projectId",
      options: projectOptions,
    },

    {
      id: "validationStatus",
      label: "Validation status",
      type: "multi-select",
      field: "status",
      options: validationOptions,
    },

    {
      id: "issueCount",
      label: "Issue count",
      type: "number-range",
      field: "issueCount",
      min: 0,
      step: 1,
      advanced: true,
    },

    {
      id: "validatedAt",
      label: "Validation date",
      type: "date-range",
      field: "validatedAt",
      advanced: true,
    },
  ];
}

export function createExportFilterDefinitions({
  formatOptions = [
    { value: "stl", label: "STL" },
    { value: "step", label: "STEP" },
    { value: "obj", label: "OBJ" },
    { value: "3dm", label: "3DM" },
  ],

  statusOptions = createStatusOptions([
    ["pending", "Pending"],
    ["processing", "Processing"],
    ["completed", "Completed"],
    ["failed", "Failed"],
    ["cancelled", "Cancelled"],
  ]),

  projectOptions = EMPTY_ARRAY,
} = {}) {
  return [
    {
      id: "format",
      label: "Export format",
      type: "multi-select",
      field: "format",
      options: formatOptions,
    },

    {
      id: "status",
      label: "Export status",
      type: "multi-select",
      field: "status",
      options: statusOptions,
    },

    {
      id: "project",
      label: "Project",
      type: "autocomplete",
      field: "projectId",
      options: projectOptions,
      advanced: true,
    },

    {
      id: "createdAt",
      label: "Export date",
      type: "date-range",
      field: "createdAt",
      advanced: true,
    },
  ];
}

/* =========================================================
 * 32. Domain filter wrappers
 * ======================================================= */

export const ProjectFilterBar = forwardRef(function ProjectFilterBar(
  { definitions, configuration, ...props },
  ref,
) {
  const resolved = useMemo(
    () => definitions ?? createProjectFilterDefinitions(configuration),
    [definitions, configuration],
  );

  return (
    <FilterBar
      searchPlaceholder="Search projects..."
      searchFields={["name", "projectCode", "description"]}
      {...props}
      ref={ref}
      definitions={resolved}
    />
  );
});

export const GemstoneFilterBar = forwardRef(function GemstoneFilterBar(
  { definitions, configuration, ...props },
  ref,
) {
  const resolved = useMemo(
    () => definitions ?? createGemstoneFilterDefinitions(configuration),
    [definitions, configuration],
  );

  return (
    <FilterBar
      searchPlaceholder="Search gemstones..."
      searchFields={["name", "code", "type", "shape"]}
      {...props}
      ref={ref}
      definitions={resolved}
    />
  );
});

export const MaterialFilterBar = forwardRef(function MaterialFilterBar(
  { definitions, configuration, ...props },
  ref,
) {
  const resolved = useMemo(
    () => definitions ?? createMaterialFilterDefinitions(configuration),
    [definitions, configuration],
  );

  return (
    <FilterBar
      searchPlaceholder="Search materials..."
      searchFields={["name", "code", "type", "purity"]}
      {...props}
      ref={ref}
      definitions={resolved}
    />
  );
});

export const ManufacturingFilterBar = forwardRef(
  function ManufacturingFilterBar(
    { definitions, configuration, ...props },
    ref,
  ) {
    const resolved = useMemo(
      () => definitions ?? createManufacturingFilterDefinitions(configuration),
      [definitions, configuration],
    );

    return (
      <FilterBar
        searchPlaceholder="Search validation records..."
        searchFields={["projectName", "reference", "status"]}
        {...props}
        ref={ref}
        definitions={resolved}
      />
    );
  },
);

export const ExportHistoryFilterBar = forwardRef(
  function ExportHistoryFilterBar(
    { definitions, configuration, ...props },
    ref,
  ) {
    const resolved = useMemo(
      () => definitions ?? createExportFilterDefinitions(configuration),
      [definitions, configuration],
    );

    return (
      <FilterBar
        searchPlaceholder="Search export history..."
        searchFields={["fileName", "projectName", "format", "status"]}
        {...props}
        ref={ref}
        definitions={resolved}
      />
    );
  },
);

/* =========================================================
 * 33. DataTable integration
 *
 * The adapter uses callback-based integration.
 * It does not assume undocumented DataTable prop names.
 * ======================================================= */

export function useDataTableFilters({
  definitions = EMPTY_ARRAY,

  defaultValues = EMPTY_OBJECT,

  defaultSearch = "",

  initialPage = 0,

  onQueryChange,
} = {}) {
  const normalizedDefinitions = useMemo(
    () => normalizeFilterDefinitions(definitions),
    [definitions],
  );

  const [values, setValues] = useState(() =>
    getDefaultFilterValues(normalizedDefinitions, defaultValues),
  );

  const [search, setSearch] = useState(defaultSearch);

  const [page, setPage] = useState(initialPage);

  const [appliedQuery, setAppliedQuery] = useState(() =>
    createFilterPayload({
      definitions: normalizedDefinitions,
      values: getDefaultFilterValues(normalizedDefinitions, defaultValues),
      search: defaultSearch,
      dataMode: "server",
    }),
  );

  const handleApply = useCallback(
    async (payload, context) => {
      const result = await onQueryChange?.(payload, context);

      if (context.signal?.aborted || result === false) {
        return false;
      }

      setAppliedQuery(payload);

      setPage(0);

      return result;
    },
    [onQueryChange],
  );

  const filterBarProps = useMemo(
    () => ({
      definitions,

      values,

      defaultValues,

      search,

      defaultSearch,

      dataMode: "server",

      onChange: setValues,

      onSearchChange: setSearch,

      onApply: handleApply,
    }),
    [definitions, values, defaultValues, search, defaultSearch, handleApply],
  );

  return {
    values,

    setValues,

    search,

    setSearch,

    page,

    setPage,

    appliedQuery,

    filters: appliedQuery.filters,

    appliedSearch: appliedQuery.search,

    filterBarProps,
  };
}

/* =========================================================
 * 34. Client-side filtered records hook
 * ======================================================= */

export function useFilteredRecords(
  records,
  {
    definitions = EMPTY_ARRAY,

    values = EMPTY_OBJECT,

    search = "",

    searchFields = EMPTY_ARRAY,

    caseSensitive = false,

    ignoreDiacritics = true,

    searchOperator = "and",
  } = {},
) {
  const normalizedDefinitions = useMemo(
    () => normalizeFilterDefinitions(definitions),
    [definitions],
  );

  return useMemo(
    () =>
      filterRecords(records, {
        definitions: normalizedDefinitions,

        values: normalizeFilterValues(normalizedDefinitions, values),

        search,

        searchFields,

        caseSensitive,

        ignoreDiacritics,

        searchOperator,
      }),
    [
      records,
      normalizedDefinitions,
      values,
      search,
      searchFields,
      caseSensitive,
      ignoreDiacritics,
      searchOperator,
    ],
  );
}

/* =========================================================
 * 35. Configuration validation
 * ======================================================= */

export function validateFilterBarConfiguration(configuration = EMPTY_OBJECT) {
  const errors = [];

  const warnings = [];

  if (!isRecord(configuration)) {
    return {
      valid: false,
      errors: ["Configuration must be an object."],
      warnings,
    };
  }

  const rawDefinitions =
    configuration.definitions ?? configuration.filters ?? EMPTY_ARRAY;

  if (!Array.isArray(rawDefinitions)) {
    errors.push("Filter definitions must be an array.");

    return {
      valid: false,
      errors,
      warnings,
    };
  }

  const seen = new Set();

  rawDefinitions.forEach((definition, index) => {
    if (!isRecord(definition)) {
      errors.push(`Filter at index ${index} must be an object.`);

      return;
    }

    const id = normalizeIdentifier(definition.id ?? definition.name);

    if (!id) {
      errors.push(`Filter at index ${index} has an invalid identifier.`);

      return;
    }

    if (seen.has(id)) {
      errors.push(`Duplicate filter identifier: ${id}.`);
    }

    seen.add(id);

    if (
      definition.type !== undefined &&
      !Object.values(FILTER_TYPES).includes(definition.type)
    ) {
      errors.push(`Unsupported filter type for ${id}.`);
    }

    if (definition.required && definition.hidden) {
      warnings.push(`Required filter ${id} is hidden.`);
    }

    if (
      OPTION_TYPES.has(definition.type) &&
      !Array.isArray(definition.options) &&
      typeof definition.options !== "function"
    ) {
      errors.push(`Filter ${id} requires an options array or function.`);
    }
  });

  const normalized = normalizeFilterDefinitions(rawDefinitions);

  const dependencyMap = new Map(
    normalized.map((definition) => [definition.id, definition.dependsOn]),
  );

  normalized.forEach((definition) => {
    definition.dependsOn.forEach((dependency) => {
      if (!seen.has(dependency)) {
        errors.push(
          `Filter ${definition.id} depends on unknown filter ${dependency}.`,
        );
      }

      if (dependency === definition.id) {
        errors.push(`Filter ${definition.id} cannot depend on itself.`);
      }
    });
  });

  const visiting = new Set();

  const visited = new Set();

  const visit = (id) => {
    if (visiting.has(id)) {
      errors.push(`Circular filter dependency detected at ${id}.`);

      return;
    }

    if (visited.has(id)) {
      return;
    }

    visiting.add(id);

    (dependencyMap.get(id) ?? EMPTY_ARRAY).forEach(visit);

    visiting.delete(id);

    visited.add(id);
  };

  normalized.forEach((definition) => visit(definition.id));

  if (
    configuration.applyMode !== undefined &&
    !Object.values(FILTER_APPLY_MODES).includes(configuration.applyMode)
  ) {
    errors.push("Unsupported apply mode.");
  }

  if (
    configuration.dataMode !== undefined &&
    !Object.values(FILTER_DATA_MODES).includes(configuration.dataMode)
  ) {
    errors.push("Unsupported data mode.");
  }

  if (
    configuration.variant !== undefined &&
    !Object.values(FILTER_BAR_VARIANTS).includes(configuration.variant)
  ) {
    errors.push("Unsupported FilterBar variant.");
  }

  if (
    configuration.debounceMs !== undefined &&
    (!Number.isFinite(configuration.debounceMs) ||
      configuration.debounceMs < 0 ||
      configuration.debounceMs > 5000)
  ) {
    errors.push("debounceMs must be between 0 and 5000.");
  }

  return {
    valid: errors.length === 0,

    errors: [...new Set(errors)],

    warnings: [...new Set(warnings)],
  };
}

/* =========================================================
 * 36. Diagnostics
 * ======================================================= */

export function getFilterBarDiagnostics() {
  return Object.freeze({
    component: "FilterBar",

    version: FILTER_BAR_VERSION,

    framework: "React JSX",

    designSystem: "Material UI",

    supportedFilterTypes: Object.values(FILTER_TYPES),

    supportedVariants: Object.values(FILTER_BAR_VARIANTS),

    applyModes: Object.values(FILTER_APPLY_MODES),

    dataModes: Object.values(FILTER_DATA_MODES),

    capabilities: Object.freeze({
      dynamicConfiguration: true,

      multiKeywordSearch: true,

      searchFieldIntegration: true,

      statusChipIntegration: true,

      notificationProviderCompatibility: true,

      singleSelect: true,

      multiSelect: true,

      autocomplete: true,

      multiAutocomplete: true,

      checkbox: true,

      checkboxGroup: true,

      boolean: true,

      switch: true,

      date: true,

      dateRange: true,

      number: true,

      numberRange: true,

      dependentFilters: true,

      customValidation: true,

      customPredicates: true,

      controlledState: true,

      uncontrolledState: true,

      activeFilterChips: true,

      debouncedFiltering: true,

      manualApply: true,

      immediateApply: true,

      clientFiltering: true,

      serverFilterPayloads: true,

      querySerialization: true,

      requestCancellation: true,

      staleRequestProtection: true,

      duplicateRequestPrevention: true,

      mobileDrawer: true,

      advancedFilters: true,

      customContentSlots: true,

      centralizedTheme: true,

      rtlAwareLayout: true,

      reducedMotion: true,

      keyboardAccessibleControls: true,

      dataTableAdapter: true,

      domainFilterPresets: true,

      additionalDependencies: false,

      automaticBackendRequests: false,
    }),

    verification: Object.freeze({
      sourceCodeDelivered: true,

      localImplementationVerified: false,

      dependencyResolutionVerified: false,

      runtimeVerified: false,

      integrationVerified: false,

      accessibilityCertified: false,

      automatedTestingDeferred: true,
    }),
  });
}

/* =========================================================
 * 37. Compatibility aliases
 * ======================================================= */

export const AdvancedFilterBar = FilterBar;

export const ResponsiveFilterBar = FilterBar;

export const DataTableFilterBar = FilterBar;

export const DashboardFilterBar = FilterBar;

export const useFilters = useFilterBarController;

export const useTableFilters = useDataTableFilters;

/* =========================================================
 * 38. Centralized filter service
 * ======================================================= */

export const filterBarService = Object.freeze({
  version: FILTER_BAR_VERSION,

  defaults: FILTER_BAR_DEFAULTS,

  types: FILTER_TYPES,

  variants: FILTER_BAR_VARIANTS,

  applyModes: FILTER_APPLY_MODES,

  dataModes: FILTER_DATA_MODES,

  changeReasons: FILTER_CHANGE_REASONS,

  normalizeType: normalizeFilterType,

  normalizeVariant: normalizeFilterBarVariant,

  normalizeDefinition: normalizeFilterDefinition,

  normalizeDefinitions: normalizeFilterDefinitions,

  normalizeOption: normalizeFilterOption,

  normalizeOptions: normalizeFilterOptions,

  normalizeValue: normalizeFilterValue,

  normalizeValues: normalizeFilterValues,

  getDefaultValues: getDefaultFilterValues,

  getEmptyValues: getEmptyFilterValues,

  isActive: isFilterActive,

  isVisible: isFilterVisible,

  isDisabled: isFilterDisabled,

  resolveOptions: resolveFilterOptions,

  resolveDependencies: resolveDependentFilterValues,

  tokenizeSearch: tokenizeFilterSearch,

  normalizeSearchText: normalizeFilterSearchText,

  getFieldValue: getFilterFieldValue,

  matchesSearch: matchesFilterSearch,

  matchesValue: matchesFilterValue,

  validateValue: validateFilterValue,

  validateValues: validateFilterValues,

  formatValue: formatFilterValue,

  getActiveValues: getActiveFilterValues,

  getActiveFilters,

  filterRecords,

  createPayload: createFilterPayload,

  serializePayload: serializeFilterPayload,

  resolveThemeTokens: resolveFilterBarThemeTokens,

  createStyles: createFilterBarStyles,

  createProjectDefinitions: createProjectFilterDefinitions,

  createGemstoneDefinitions: createGemstoneFilterDefinitions,

  createMaterialDefinitions: createMaterialFilterDefinitions,

  createManufacturingDefinitions: createManufacturingFilterDefinitions,

  createExportDefinitions: createExportFilterDefinitions,

  validateConfiguration: validateFilterBarConfiguration,

  getDiagnostics: getFilterBarDiagnostics,
});

/* =========================================================
 * 39. Implementation decisions and verification status
 *
 * Source code delivered: Yes.
 * Existing files modified: None.
 * Additional dependencies: None.
 * Local execution: Not verified.
 * Automated tests: Deferred.
 *
 * 1. Immediate mode applies discrete filters immediately
 *    and debounces text and numeric input.
 *
 * 2. Manual mode maintains draft values until Apply.
 *    Reset and Clear also remain draft operations.
 *
 * 3. Controlled parents must accept proposed values.
 *    Rejected controlled updates are not automatically
 *    reconciled with already scheduled applications.
 *
 * 4. External controlled value changes do not automatically
 *    trigger filtering. The consumer owns that workflow.
 *
 * 5. Server mode produces filter payloads and AbortSignals.
 *    The consuming module performs its own API requests.
 *
 * 6. Server cancellation is cooperative. Consumers must
 *    honor AbortSignal and requestId before committing data.
 *
 * 7. Query serialization uses bracket notation. The backend
 *    must explicitly support that format or adapt the payload.
 *
 * 8. Client filtering compares canonical field values.
 *    Numeric and string identifiers are intentionally distinct.
 *
 * 9. Date filtering uses ISO calendar dates. It does not
 *    perform timezone-specific business-day conversion.
 *
 * 10. Dependent options are synchronous. Async options must
 *     be loaded by the consuming module.
 *
 * 11. Disabled and hidden filters are excluded from applied
 *     payloads. Dependency changes may clear their values.
 *
 * 12. Configuration validation is available as an exported
 *     utility. Consumers should validate dynamic definitions
 *     before rendering, particularly dependency graphs.
 *
 * 13. Domain presets contain provisional field names and
 *     status values. They must be mapped to the final schemas.
 *
 * 14. Export format options describe filterable records.
 *     They do not establish native CAD export support.
 *
 * 15. StatusChip displays caller-supplied statuses. It does
 *     not validate geometry or certify manufacturing readiness.
 *
 * 16. SearchField and StatusChip integration contracts require
 *     verification against the actual existing source files.
 *
 * 17. NotificationProvider integration is optional. Global
 *     notifications require the provider to be mounted.
 *
 * 18. DataTable integration uses a callback adapter.
 *     Existing DataTable source code remains unchanged.
 *
 * 19. Mobile drawer dismissal preserves draft values.
 *     Immediate mode does not roll back applied changes.
 *
 * 20. Numeric inputs normalize directly to numbers. Partial
 *     decimal and negative-number typing may require a
 *     separate raw-input buffer after browser verification.
 *
 * 21. Initial filter application and asynchronous observer
 *     behavior require React StrictMode verification.
 *
 * 22. Custom render functions, slots and predicates are
 *     trusted application code. Consumers own their behavior.
 *
 * 23. Reduced motion and RTL use the centralized MUI theme.
 *     Full RTL rendering depends on application configuration.
 *
 * 24. Accessibility, keyboard focus restoration, chip touch
 *     targets and screen-reader announcements require testing.
 *
 * 25. No backend, geometry, CAD kernel, manufacturing or
 *     existing business logic has been modified.
 * ======================================================= */

export default FilterBar;

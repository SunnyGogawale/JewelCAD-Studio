/**
 * JewelCAD Studio
 * Phase 2 — Reusable UI Components
 *
 * File: web/src/components/common/SearchField.jsx
 *
 * Dependencies:
 * - React
 * - Material UI
 * - Material UI Icons
 * - Centralized JewelCAD Material UI theme
 *
 * No additional npm dependencies required.
 */

import {
  forwardRef,
  isValidElement,
  memo,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  Autocomplete,
  Box,
  Button,
  Chip,
  CircularProgress,
  Divider,
  IconButton,
  InputAdornment,
  MenuItem,
  Paper,
  Popover,
  Stack,
  TextField,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";

import {
  AccessTimeRounded,
  CloseRounded,
  DeleteOutlineRounded,
  FilterAltOutlined,
  SearchRounded,
  TuneRounded,
} from "@mui/icons-material";

import { alpha } from "@mui/material/styles";

/* =========================================================
 * 1. Component constants
 * ======================================================= */

export const SEARCH_FIELD_VERSION = "1.0.0";

export const SEARCH_FIELD_VARIANTS = Object.freeze({
  STANDARD: "standard",
  COMPACT: "compact",
  OUTLINED: "outlined",
  WORKSPACE: "workspace",
});

export const SEARCH_FIELD_REASONS = Object.freeze({
  INPUT: "input",
  CLEAR: "clear",
  ESCAPE: "escape",
  SUBMIT: "submit",
  SUGGESTION: "suggestion",
  HISTORY: "history",
  FILTER: "filter",
  INITIAL: "initial",
});

export const SEARCH_FIELD_DEFAULTS = Object.freeze({
  variant: SEARCH_FIELD_VARIANTS.STANDARD,

  placeholder: "Search...",

  ariaLabel: "Search",

  debounceMs: 350,

  minimumLength: 1,

  maximumLength: 250,

  maximumSuggestions: 10,

  maximumHistoryItems: 8,

  maximumKeywords: 25,

  historyStorageKey: "jewelcad-studio:search:recent:v1",

  enableHistory: false,

  persistHistory: false,

  enableSuggestions: true,

  enableMultiKeyword: true,

  enableKeyboardShortcut: false,

  keyboardShortcut: "k",

  clearOnEscape: true,

  clearOnSubmit: false,

  trimSearchValue: true,

  searchOnMount: false,

  searchOnFilterChange: true,

  showSearchIcon: true,

  showClearButton: true,

  showSearchButton: false,

  showFilterButton: true,

  showActiveFilters: true,

  showCharacterCount: false,

  showKeyboardShortcut: false,

  minimumTouchTarget: 44,

  fullWidth: true,

  disabled: false,

  readOnly: false,

  loading: false,

  noOptionsText: "No matching suggestions",

  loadingText: "Searching...",

  historyLabel: "Recent searches",

  suggestionsLabel: "Suggestions",

  clearHistoryLabel: "Clear recent searches",

  clearLabel: "Clear search",

  filterLabel: "Search filters",

  searchLabel: "Search",
});

export const SEARCH_FIELD_TEST_IDS = Object.freeze({
  root: "search-field",

  input: "search-field-input",

  searchIcon: "search-field-icon",

  clearButton: "search-field-clear",

  searchButton: "search-field-submit",

  loading: "search-field-loading",

  suggestions: "search-field-suggestions",

  suggestion: "search-field-suggestion",

  history: "search-field-history",

  historyItem: "search-field-history-item",

  clearHistory: "search-field-clear-history",

  filterButton: "search-field-filter-button",

  filterPopover: "search-field-filter-popover",

  filterControl: "search-field-filter-control",

  activeFilters: "search-field-active-filters",

  activeFilter: "search-field-active-filter",

  resetFilters: "search-field-reset-filters",

  helperText: "search-field-helper-text",

  characterCount: "search-field-character-count",

  shortcut: "search-field-shortcut",

  error: "search-field-error",
});

/* =========================================================
 * 2. General utilities
 * ======================================================= */

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function isFiniteNumber(value) {
  return typeof value === "number" && Number.isFinite(value);
}

function normalizeText(value, fallback = "") {
  if (typeof value === "string") {
    return value;
  }

  if (isFiniteNumber(value)) {
    return String(value);
  }

  return fallback;
}

function normalizeInteger(value, fallback, minimum, maximum) {
  if (!isFiniteNumber(value)) {
    return fallback;
  }

  return Math.min(maximum, Math.max(minimum, Math.floor(value)));
}

function normalizeIdentifier(value) {
  return normalizeText(value).trim();
}

function isSafeIdentifier(value) {
  return (
    typeof value === "string" &&
    /^[a-zA-Z0-9_-]{1,100}$/.test(value) &&
    !["__proto__", "prototype", "constructor"].includes(value)
  );
}

function renderIcon(icon, props = {}) {
  if (isValidElement(icon)) {
    return icon;
  }

  if (typeof icon === "function" || (isRecord(icon) && icon.$$typeof)) {
    const IconComponent = icon;

    return <IconComponent aria-hidden="true" {...props} />;
  }

  return null;
}

export function mergeSearchFieldSx(...styles) {
  return styles
    .flat(Infinity)
    .filter((style) => typeof style === "function" || isRecord(style));
}

/* =========================================================
 * 3. Configuration normalization
 * ======================================================= */

export function normalizeSearchFieldVariant(value) {
  return Object.values(SEARCH_FIELD_VARIANTS).includes(value)
    ? value
    : SEARCH_FIELD_DEFAULTS.variant;
}

export function normalizeSearchFieldOptions(options = {}) {
  const maximumLength = normalizeInteger(
    options.maximumLength,
    SEARCH_FIELD_DEFAULTS.maximumLength,
    1,
    5000,
  );

  const minimumLength = normalizeInteger(
    options.minimumLength,
    SEARCH_FIELD_DEFAULTS.minimumLength,
    0,
    maximumLength,
  );

  return Object.freeze({
    variant: normalizeSearchFieldVariant(options.variant),

    minimumLength,

    maximumLength,

    debounceMs: normalizeInteger(
      options.debounceMs,
      SEARCH_FIELD_DEFAULTS.debounceMs,
      0,
      10000,
    ),

    maximumSuggestions: normalizeInteger(
      options.maximumSuggestions,
      SEARCH_FIELD_DEFAULTS.maximumSuggestions,
      1,
      100,
    ),

    maximumHistoryItems: normalizeInteger(
      options.maximumHistoryItems,
      SEARCH_FIELD_DEFAULTS.maximumHistoryItems,
      1,
      50,
    ),

    maximumKeywords: normalizeInteger(
      options.maximumKeywords,
      SEARCH_FIELD_DEFAULTS.maximumKeywords,
      1,
      100,
    ),

    enableMultiKeyword: options.enableMultiKeyword !== false,

    trimSearchValue: options.trimSearchValue !== false,

    caseSensitive: options.caseSensitive === true,

    ignoreDiacritics: options.ignoreDiacritics !== false,
  });
}

/* =========================================================
 * 4. Search value normalization
 * ======================================================= */

export function normalizeSearchFieldValue(value, options = {}) {
  const configuration = normalizeSearchFieldOptions(options);

  const text = normalizeText(value).slice(0, configuration.maximumLength);

  return configuration.trimSearchValue ? text.trim() : text;
}

export function normalizeSearchComparisonText(value, options = {}) {
  let text = normalizeText(value).normalize("NFKC");

  if (options.ignoreDiacritics !== false) {
    text = text.normalize("NFD").replace(/\p{M}/gu, "");
  }

  if (options.caseSensitive !== true) {
    text = text.toLowerCase();
  }

  return text.replace(/\s+/g, " ").trim();
}

/* =========================================================
 * 5. Multi-keyword search
 *
 * Examples:
 *
 * gold ring
 * ["gold", "ring"]
 *
 * "round diamond" gold
 * ["round diamond", "gold"]
 *
 * ring, pendant
 * ["ring", "pendant"]
 * ======================================================= */

export function tokenizeSearchQuery(value, options = {}) {
  const configuration = normalizeSearchFieldOptions(options);

  const query = normalizeSearchFieldValue(value, configuration);

  if (!query) {
    return [];
  }

  if (!configuration.enableMultiKeyword) {
    return [normalizeSearchComparisonText(query, configuration)];
  }

  const matches = query.match(/"([^"]+)"|'([^']+)'|[^\s,;]+/g) ?? [];

  const uniqueKeywords = new Set();

  for (const match of matches) {
    const keyword = normalizeSearchComparisonText(
      match.replace(/^["']|["']$/g, ""),
      configuration,
    );

    if (keyword) {
      uniqueKeywords.add(keyword);
    }

    if (uniqueKeywords.size >= configuration.maximumKeywords) {
      break;
    }
  }

  return Array.from(uniqueKeywords);
}

export function matchesSearchKeywords(searchableText, keywords, options = {}) {
  if (!Array.isArray(keywords) || keywords.length === 0) {
    return true;
  }

  const normalizedText = normalizeSearchComparisonText(searchableText, options);

  const matchMode = options.matchMode === "any" ? "any" : "all";

  const matcher = (keyword) =>
    normalizedText.includes(normalizeSearchComparisonText(keyword, options));

  return matchMode === "any" ? keywords.some(matcher) : keywords.every(matcher);
}

/* =========================================================
 * 6. Search validation
 * ======================================================= */

export function validateSearchFieldValue(value, options = {}) {
  const configuration = normalizeSearchFieldOptions(options);

  const rawValue = normalizeText(value);

  const query = configuration.trimSearchValue ? rawValue.trim() : rawValue;

  if (rawValue.length > configuration.maximumLength) {
    return {
      valid: false,

      empty: false,

      reason: "maximum-length",

      message:
        `Enter no more than ` + `${configuration.maximumLength} characters.`,
    };
  }

  if (!query) {
    return {
      valid: true,

      empty: true,

      reason: null,

      message: "",
    };
  }

  if (query.length < configuration.minimumLength) {
    return {
      valid: false,

      empty: false,

      reason: "minimum-length",

      message: `Enter at least ` + `${configuration.minimumLength} characters.`,
    };
  }

  if (typeof options.validate === "function") {
    try {
      const result = options.validate(query);

      if (
        result === false ||
        (typeof result === "string" && result.length > 0)
      ) {
        return {
          valid: false,

          empty: false,

          reason: "custom-validation",

          message:
            typeof result === "string" ? result : "Invalid search query.",
        };
      }
    } catch {
      return {
        valid: false,

        empty: false,

        reason: "validation-error",

        message: "Unable to validate search query.",
      };
    }
  }

  return {
    valid: true,

    empty: false,

    reason: null,

    message: "",
  };
}

/* =========================================================
 * 7. Search suggestion normalization
 * ======================================================= */

export function normalizeSearchSuggestion(suggestion, index = 0) {
  const source =
    typeof suggestion === "string" || isFiniteNumber(suggestion)
      ? {
          label: String(suggestion),

          value: String(suggestion),
        }
      : isRecord(suggestion)
        ? suggestion
        : null;

  if (!source) {
    return null;
  }

  const label = normalizeText(
    source.label ?? source.name ?? source.value,
  ).trim();

  const value = normalizeText(
    source.value ?? source.label ?? source.name,
  ).trim();

  if (!label || !value) {
    return null;
  }

  const keywords = Array.isArray(source.keywords)
    ? source.keywords
        .filter((keyword) => typeof keyword === "string")
        .slice(0, 50)
    : [];

  return {
    id: normalizeIdentifier(source.id) || `suggestion-${index}-${value}`,

    label,

    value,

    description: normalizeText(source.description),

    category: normalizeText(source.category),

    keywords,

    icon: source.icon,

    disabled: source.disabled === true,

    type: "suggestion",

    metadata: source.metadata,

    original: suggestion,
  };
}

export function normalizeSearchSuggestions(suggestions) {
  if (!Array.isArray(suggestions)) {
    return [];
  }

  const seen = new Set();

  const normalized = [];

  suggestions.forEach((suggestion, index) => {
    const item = normalizeSearchSuggestion(suggestion, index);

    if (!item) {
      return;
    }

    const key = normalizeSearchComparisonText(item.value);

    if (seen.has(key)) {
      return;
    }

    seen.add(key);

    normalized.push(item);
  });

  return normalized;
}

/* =========================================================
 * 8. Suggestion search ranking
 * ======================================================= */

export function scoreSearchSuggestion(suggestion, query, options = {}) {
  const normalizedQuery = normalizeSearchComparisonText(query, options);

  if (!normalizedQuery) {
    return 1;
  }

  const label = normalizeSearchComparisonText(suggestion.label, options);

  const value = normalizeSearchComparisonText(suggestion.value, options);

  const searchableText = [
    label,

    value,

    suggestion.description,

    suggestion.category,

    ...(suggestion.keywords ?? []),
  ]
    .filter(Boolean)
    .join(" ");

  const keywords = tokenizeSearchQuery(query, options);

  if (!matchesSearchKeywords(searchableText, keywords, options)) {
    return 0;
  }

  let score = 10;

  if (label === normalizedQuery || value === normalizedQuery) {
    score += 100;
  }

  if (label.startsWith(normalizedQuery)) {
    score += 60;
  }

  if (value.startsWith(normalizedQuery)) {
    score += 40;
  }

  if (label.includes(normalizedQuery)) {
    score += 30;
  }

  for (const keyword of keywords) {
    if (label.includes(keyword)) {
      score += 10;
    }
  }

  return score;
}

export function filterSearchSuggestions(suggestions, query, options = {}) {
  const configuration = normalizeSearchFieldOptions(options);

  const normalized = normalizeSearchSuggestions(suggestions);

  return normalized
    .map((suggestion, index) => ({
      suggestion,

      index,

      score: scoreSearchSuggestion(suggestion, query, options),
    }))
    .filter((item) => item.score > 0)
    .sort(
      (first, second) =>
        second.score - first.score || first.index - second.index,
    )
    .slice(0, configuration.maximumSuggestions)
    .map((item) => item.suggestion);
}

/* =========================================================
 * 9. Recent search history
 *
 * History is disabled by default.
 * Persistence requires explicit opt-in.
 * ======================================================= */

export function normalizeSearchHistory(history, options = {}) {
  if (!Array.isArray(history)) {
    return [];
  }

  const configuration = normalizeSearchFieldOptions(options);

  const normalized = [];

  const seen = new Set();

  for (const entry of history) {
    const source =
      typeof entry === "string"
        ? {
            value: entry,
          }
        : isRecord(entry)
          ? entry
          : null;

    if (!source) {
      continue;
    }

    const value = normalizeSearchFieldValue(source.value, configuration);

    if (!value) {
      continue;
    }

    const key = normalizeSearchComparisonText(value, configuration);

    if (seen.has(key)) {
      continue;
    }

    seen.add(key);

    normalized.push({
      value,

      timestamp:
        isFiniteNumber(source.timestamp) && source.timestamp >= 0
          ? source.timestamp
          : 0,
    });

    if (normalized.length >= configuration.maximumHistoryItems) {
      break;
    }
  }

  return normalized;
}

export function addSearchHistoryItem(history, value, options = {}) {
  const normalizedValue = normalizeSearchFieldValue(value, options);

  if (!normalizedValue) {
    return normalizeSearchHistory(history, options);
  }

  return normalizeSearchHistory(
    [
      {
        value: normalizedValue,

        timestamp: Date.now(),
      },

      ...normalizeSearchHistory(history, options),
    ],
    options,
  );
}

export function removeSearchHistoryItem(history, value, options = {}) {
  const target = normalizeSearchComparisonText(value, options);

  return normalizeSearchHistory(history, options).filter(
    (item) => normalizeSearchComparisonText(item.value, options) !== target,
  );
}

/* =========================================================
 * 10. Safe browser storage
 * ======================================================= */

function resolveHistoryStorageKey(value) {
  const key = normalizeText(
    value,
    SEARCH_FIELD_DEFAULTS.historyStorageKey,
  ).trim();

  return key && key.length <= 250
    ? key
    : SEARCH_FIELD_DEFAULTS.historyStorageKey;
}

export function readSearchHistory(storageKey, options = {}) {
  if (typeof window === "undefined") {
    return [];
  }

  try {
    const raw = window.localStorage.getItem(
      resolveHistoryStorageKey(storageKey),
    );

    if (!raw) {
      return [];
    }

    const parsed = JSON.parse(raw);

    if (!isRecord(parsed) || parsed.version !== 1) {
      return [];
    }

    return normalizeSearchHistory(parsed.items, options);
  } catch {
    return [];
  }
}

export function writeSearchHistory(storageKey, history, options = {}) {
  if (typeof window === "undefined") {
    return false;
  }

  try {
    window.localStorage.setItem(
      resolveHistoryStorageKey(storageKey),

      JSON.stringify({
        version: 1,

        items: normalizeSearchHistory(history, options),
      }),
    );

    return true;
  } catch {
    return false;
  }
}

export function clearSearchHistoryStorage(storageKey) {
  if (typeof window === "undefined") {
    return false;
  }

  try {
    window.localStorage.removeItem(resolveHistoryStorageKey(storageKey));

    return true;
  } catch {
    return false;
  }
}

/* =========================================================
 * 11. Search history hook
 * ======================================================= */

export function useSearchFieldHistory({
  enabled = false,

  persist = false,

  storageKey = SEARCH_FIELD_DEFAULTS.historyStorageKey,

  maximumHistoryItems = SEARCH_FIELD_DEFAULTS.maximumHistoryItems,

  maximumLength = SEARCH_FIELD_DEFAULTS.maximumLength,

  initialHistory = [],

  onHistoryChange,
} = {}) {
  const configuration = useMemo(
    () => ({
      maximumHistoryItems,

      maximumLength,
    }),
    [maximumHistoryItems, maximumLength],
  );

  const [history, setHistory] = useState(() =>
    enabled ? normalizeSearchHistory(initialHistory, configuration) : [],
  );

  const historyRef = useRef(history);

  const initialHistoryRef = useRef(initialHistory);

  useEffect(() => {
    const nextHistory = !enabled
      ? []
      : persist
        ? readSearchHistory(storageKey, configuration)
        : normalizeSearchHistory(initialHistoryRef.current, configuration);

    historyRef.current = nextHistory;

    setHistory(nextHistory);
  }, [enabled, persist, storageKey, configuration]);

  const updateHistory = useCallback(
    (nextHistory) => {
      if (!enabled) {
        return;
      }

      const normalized = normalizeSearchHistory(nextHistory, configuration);

      historyRef.current = normalized;

      setHistory(normalized);

      if (persist) {
        writeSearchHistory(storageKey, normalized, configuration);
      }

      onHistoryChange?.(normalized);
    },
    [enabled, persist, storageKey, configuration, onHistoryChange],
  );

  const add = useCallback(
    (value) => {
      updateHistory(
        addSearchHistoryItem(historyRef.current, value, configuration),
      );
    },
    [configuration, updateHistory],
  );

  const remove = useCallback(
    (value) => {
      updateHistory(
        removeSearchHistoryItem(historyRef.current, value, configuration),
      );
    },
    [configuration, updateHistory],
  );

  const clear = useCallback(() => {
    updateHistory([]);

    if (enabled && persist) {
      clearSearchHistoryStorage(storageKey);
    }
  }, [enabled, persist, storageKey, updateHistory]);

  return {
    history: enabled ? history : [],

    add,

    remove,

    clear,
  };
}

/* =========================================================
 * 12. Filter definitions
 *
 * Supported filter types:
 * - select
 * - text
 * - boolean
 * ======================================================= */

export const SEARCH_FILTER_TYPES = Object.freeze({
  SELECT: "select",

  TEXT: "text",

  BOOLEAN: "boolean",
});

function normalizeFilterOption(option) {
  const source =
    typeof option === "string" || isFiniteNumber(option)
      ? {
          label: String(option),

          value: String(option),
        }
      : isRecord(option)
        ? option
        : null;

  if (!source) {
    return null;
  }

  const value = normalizeText(source.value);

  const label = normalizeText(source.label, value);

  if (!label) {
    return null;
  }

  return {
    value,

    label,

    disabled: source.disabled === true,
  };
}

export function normalizeSearchFilterDefinitions(filters) {
  if (!Array.isArray(filters)) {
    return [];
  }

  const definitions = [];

  const seen = new Set();

  for (const filter of filters) {
    if (!isRecord(filter)) {
      continue;
    }

    const id = normalizeIdentifier(filter.id);

    const label = normalizeText(filter.label).trim();

    if (
      !isSafeIdentifier(id) ||
      !label ||
      seen.has(id) ||
      filter.hidden === true
    ) {
      continue;
    }

    seen.add(id);

    const type = Object.values(SEARCH_FILTER_TYPES).includes(filter.type)
      ? filter.type
      : SEARCH_FILTER_TYPES.SELECT;

    const optionValues = new Set();

    const options = Array.isArray(filter.options)
      ? filter.options
          .map(normalizeFilterOption)
          .filter(Boolean)
          .filter((option) => {
            if (optionValues.has(option.value)) {
              return false;
            }

            optionValues.add(option.value);

            return true;
          })
      : [];

    definitions.push({
      id,

      label,

      type,

      options,

      placeholder: normalizeText(filter.placeholder, "All"),

      defaultValue:
        filter.defaultValue ??
        (type === SEARCH_FILTER_TYPES.BOOLEAN ? null : ""),

      disabled: filter.disabled === true,

      maximumLength: normalizeInteger(filter.maximumLength, 100, 1, 1000),
    });
  }

  return definitions;
}

/* =========================================================
 * 13. Filter value normalization
 * ======================================================= */

export function normalizeSearchFilterValue(value, definition) {
  if (!definition) {
    return undefined;
  }

  switch (definition.type) {
    case SEARCH_FILTER_TYPES.BOOLEAN:
      if (value === true || value === "true") {
        return true;
      }

      if (value === false || value === "false") {
        return false;
      }

      return null;

    case SEARCH_FILTER_TYPES.TEXT:
      return normalizeText(value).slice(0, definition.maximumLength);

    case SEARCH_FILTER_TYPES.SELECT: {
      const normalized = normalizeText(value);

      if (!normalized) {
        return "";
      }

      const option = definition.options.find(
        (item) => item.value === normalized && !item.disabled,
      );

      return option ? option.value : "";
    }

    default:
      return undefined;
  }
}

export function normalizeSearchFilterValues(values, definitions) {
  const source = isRecord(values) ? values : {};

  return Object.fromEntries(
    definitions.map((definition) => [
      definition.id,

      normalizeSearchFilterValue(
        Object.hasOwn(source, definition.id)
          ? source[definition.id]
          : definition.defaultValue,

        definition,
      ),
    ]),
  );
}

export function getDefaultSearchFilterValues(definitions) {
  return normalizeSearchFilterValues({}, definitions);
}

export function getActiveSearchFilters(values, definitions) {
  return definitions
    .map((definition) => {
      const value = values[definition.id];

      const defaultValue = normalizeSearchFilterValue(
        definition.defaultValue,
        definition,
      );

      if (
        value === undefined ||
        value === null ||
        value === "" ||
        value === defaultValue
      ) {
        return null;
      }

      const option = definition.options.find((item) => item.value === value);

      return {
        id: definition.id,

        label: definition.label,

        value,

        displayValue:
          option?.label ??
          (typeof value === "boolean" ? (value ? "Yes" : "No") : String(value)),

        disabled: definition.disabled,
      };
    })
    .filter(Boolean);
}

/* =========================================================
 * 14. Search payload
 *
 * Consumers receive normalized query information.
 * No database or backend logic is implemented here.
 * ======================================================= */

export function createSearchFieldPayload(value, options = {}) {
  const query = normalizeSearchFieldValue(value, options);

  return {
    query,

    keywords: tokenizeSearchQuery(query, options),

    filters: isRecord(options.filters)
      ? {
          ...options.filters,
        }
      : {},

    reason: options.reason ?? SEARCH_FIELD_REASONS.INPUT,

    empty: query.length === 0,
  };
}

/* =========================================================
 * 15. Centralized theme integration
 * ======================================================= */

export function resolveSearchFieldThemeTokens(theme, options = {}) {
  const jewelcad = theme.jewelcad ?? {};

  const accessibility = jewelcad.accessibility ?? {};

  const layout = jewelcad.layout ?? {};

  const metadata = jewelcad.metadata ?? {};

  return {
    mode: theme.palette.mode,

    direction: theme.direction ?? "ltr",

    reducedMotion:
      options.reducedMotion === true ||
      jewelcad.reducedMotion === true ||
      metadata.reducedMotion === true ||
      accessibility.reducedMotion === true,

    radius: isFiniteNumber(layout.panelRadius)
      ? Math.max(0, layout.panelRadius)
      : 8,

    minimumTouchTarget: normalizeInteger(
      accessibility.minimumTouchTarget ?? accessibility.minTouchTarget,

      SEARCH_FIELD_DEFAULTS.minimumTouchTarget,

      44,

      64,
    ),

    focusRingWidth: normalizeInteger(accessibility.focusRingWidth, 2, 2, 4),

    focusRingOffset: normalizeInteger(accessibility.focusRingOffset, 2, 1, 6),

    colors: {
      primary: theme.palette.primary.main,

      surface: theme.palette.background.paper,

      background: theme.palette.background.default,

      text: theme.palette.text.primary,

      secondaryText: theme.palette.text.secondary,

      divider: theme.palette.divider,

      disabled: theme.palette.action.disabled,

      hover: theme.palette.action.hover,

      selected: theme.palette.action.selected,

      error: theme.palette.error.main,
    },
  };
}

/* =========================================================
 * 16. Responsive dimensions
 * ======================================================= */

export function resolveSearchFieldDimensions(variant, options = {}) {
  const normalizedVariant = normalizeSearchFieldVariant(variant);

  const compact =
    normalizedVariant === SEARCH_FIELD_VARIANTS.COMPACT ||
    normalizedVariant === SEARCH_FIELD_VARIANTS.WORKSPACE;

  const minimumTouchTarget = normalizeInteger(
    options.minimumTouchTarget,
    44,
    44,
    64,
  );

  return {
    height: Math.max(
      minimumTouchTarget,

      normalizeInteger(options.height, compact ? 44 : 48, 44, 80),
    ),

    minimumTouchTarget,

    iconSize: compact ? 19 : 21,

    gap: compact ? 0.5 : 1,

    fontSize: compact ? "0.8125rem" : "0.875rem",

    dropdownMaximumHeight: normalizeInteger(
      options.dropdownMaximumHeight,
      320,
      120,
      640,
    ),

    filterPopoverWidth: normalizeInteger(
      options.filterPopoverWidth,
      320,
      240,
      480,
    ),
  };
}

/* =========================================================
 * 17. Component styles
 * ======================================================= */

export function createSearchFieldStyles(theme, options = {}) {
  const variant = normalizeSearchFieldVariant(options.variant);

  const tokens = resolveSearchFieldThemeTokens(theme, options);

  const dimensions = resolveSearchFieldDimensions(variant, {
    minimumTouchTarget: tokens.minimumTouchTarget,

    ...options.dimensions,
  });

  const workspace = variant === SEARCH_FIELD_VARIANTS.WORKSPACE;

  const outlined = variant === SEARCH_FIELD_VARIANTS.OUTLINED;

  const transition = tokens.reducedMotion
    ? "none"
    : theme.transitions.create(
        ["background-color", "border-color", "box-shadow"],
        {
          duration: 160,
        },
      );

  const focusStyles = {
    "&:focus-visible, &.Mui-focusVisible": {
      outline: `${tokens.focusRingWidth}px solid ` + tokens.colors.primary,

      outlineOffset: `${tokens.focusRingOffset}px`,
    },
  };

  return {
    root: {
      display: "flex",

      flexDirection: "column",

      gap: dimensions.gap,

      minWidth: 0,

      maxWidth: "100%",

      width: options.fullWidth === false ? "auto" : "100%",
    },

    controlRow: {
      display: "flex",

      alignItems: "flex-start",

      gap: dimensions.gap,

      flexWrap: {
        xs: "wrap",
        sm: "nowrap",
      },

      minWidth: 0,

      width: "100%",
    },

    autocomplete: {
      flex: "1 1 180px",

      minWidth: 0,

      maxWidth: "100%",

      "& .MuiAutocomplete-inputRoot": {
        minHeight: dimensions.height,

        borderRadius: `${tokens.radius}px`,

        backgroundColor: workspace
          ? tokens.colors.background
          : tokens.colors.surface,

        transition,

        paddingInlineStart: 1,

        paddingInlineEnd: 0.5,

        "&:hover": {
          backgroundColor: alpha(tokens.colors.primary, 0.025),
        },

        "&.Mui-focused": {
          boxShadow: outlined
            ? "none"
            : `0 0 0 3px ${alpha(tokens.colors.primary, 0.12)}`,
        },
      },

      "& .MuiOutlinedInput-notchedOutline": {
        borderColor: tokens.colors.divider,
      },

      "& .Mui-focused .MuiOutlinedInput-notchedOutline": {
        borderColor: tokens.colors.primary,
      },

      "& .Mui-error .MuiOutlinedInput-notchedOutline": {
        borderColor: tokens.colors.error,
      },

      "& .MuiAutocomplete-input": {
        minWidth: "0 !important",

        fontSize: dimensions.fontSize,
      },

      "& .MuiAutocomplete-endAdornment": {
        position: "static",

        display: "flex",

        alignItems: "center",
      },

      "@media (prefers-reduced-motion: reduce)": {
        "& .MuiAutocomplete-inputRoot": {
          transition: "none",
        },
      },
    },

    searchIcon: {
      color: tokens.colors.secondaryText,

      fontSize: dimensions.iconSize,

      flexShrink: 0,
    },

    iconButton: {
      width: dimensions.minimumTouchTarget,

      height: dimensions.minimumTouchTarget,

      flexShrink: 0,

      borderRadius: `${tokens.radius}px`,

      color: tokens.colors.secondaryText,

      ...focusStyles,
    },

    filterButton: {
      minWidth: dimensions.minimumTouchTarget,

      minHeight: dimensions.height,

      flexShrink: 0,

      border: `1px solid ${tokens.colors.divider}`,

      borderRadius: `${tokens.radius}px`,

      backgroundColor: tokens.colors.surface,

      ...focusStyles,
    },

    activeFilterButton: {
      color: tokens.colors.primary,

      borderColor: tokens.colors.primary,

      backgroundColor: alpha(tokens.colors.primary, 0.08),
    },

    submitButton: {
      minHeight: dimensions.height,

      flexShrink: 0,

      px: 2,

      borderRadius: `${tokens.radius}px`,

      textTransform: "none",

      fontWeight: 600,

      ...focusStyles,
    },

    adornment: {
      display: "flex",

      alignItems: "center",

      gap: 0.25,

      flexShrink: 0,
    },

    shortcut: {
      display: {
        xs: "none",
        md: "inline-flex",
      },

      alignItems: "center",

      justifyContent: "center",

      px: 0.75,

      py: 0.25,

      border: `1px solid ${tokens.colors.divider}`,

      borderRadius: 1,

      color: tokens.colors.secondaryText,

      fontFamily: "monospace",

      fontSize: "0.6875rem",

      whiteSpace: "nowrap",
    },

    dropdownPaper: {
      mt: 0.75,

      border: `1px solid ${tokens.colors.divider}`,

      borderRadius: `${tokens.radius}px`,

      backgroundColor: tokens.colors.surface,

      backgroundImage: "none",

      boxShadow: theme.shadows[6],

      overflow: "hidden",
    },

    listbox: {
      p: 0.5,

      maxHeight: dimensions.dropdownMaximumHeight,

      "& .MuiAutocomplete-option": {
        minHeight: dimensions.minimumTouchTarget,

        borderRadius: 1,

        alignItems: "center",

        gap: 1,

        px: 1.25,

        py: 1,

        "&.Mui-focused": {
          backgroundColor: tokens.colors.hover,
        },

        '&[aria-selected="true"]': {
          backgroundColor: tokens.colors.selected,
        },
      },
    },

    optionIcon: {
      display: "inline-flex",

      alignItems: "center",

      justifyContent: "center",

      flexShrink: 0,

      width: 30,

      height: 30,

      color: tokens.colors.secondaryText,

      borderRadius: 1,

      backgroundColor: tokens.colors.hover,

      "& .MuiSvgIcon-root": {
        fontSize: 18,
      },
    },

    optionContent: {
      display: "flex",

      flexDirection: "column",

      flex: "1 1 auto",

      minWidth: 0,

      gap: 0.25,
    },

    optionLabel: {
      fontSize: "0.875rem",

      fontWeight: 500,

      overflowWrap: "anywhere",
    },

    optionDescription: {
      color: tokens.colors.secondaryText,

      fontSize: "0.75rem",

      overflowWrap: "anywhere",
    },

    groupLabel: {
      px: 1.5,

      py: 1,

      color: tokens.colors.secondaryText,

      fontSize: "0.6875rem",

      fontWeight: 700,

      letterSpacing: "0.04em",

      textTransform: "uppercase",
    },

    historyFooter: {
      display: "flex",

      justifyContent: "flex-end",

      px: 1,

      py: 0.5,
    },

    filterPopover: {
      width: dimensions.filterPopoverWidth,

      maxWidth: "calc(100vw - 32px)",

      border: `1px solid ${tokens.colors.divider}`,

      borderRadius: `${tokens.radius}px`,

      backgroundImage: "none",
    },

    filterContent: {
      p: 2,

      minWidth: 0,
    },

    filterHeader: {
      display: "flex",

      alignItems: "center",

      justifyContent: "space-between",

      gap: 1,
    },

    filterActions: {
      display: "flex",

      alignItems: "center",

      justifyContent: "space-between",

      flexWrap: "wrap",

      gap: 1,
    },

    activeFilters: {
      display: "flex",

      alignItems: "center",

      flexWrap: "wrap",

      gap: 0.75,

      minWidth: 0,
    },

    activeFilter: {
      maxWidth: "100%",

      minHeight: 32,

      height: "auto",

      "& .MuiChip-label": {
        py: 0.5,

        whiteSpace: "normal",

        overflowWrap: "anywhere",
      },

      "& .MuiChip-deleteIcon": {
        fontSize: 18,
      },
    },

    helperRow: {
      display: "flex",

      alignItems: "flex-start",

      justifyContent: "space-between",

      gap: 1,

      minWidth: 0,
    },

    helperText: {
      color: tokens.colors.secondaryText,

      fontSize: "0.75rem",

      overflowWrap: "anywhere",
    },

    characterCount: {
      color: tokens.colors.secondaryText,

      fontSize: "0.6875rem",

      fontVariantNumeric: "tabular-nums",

      whiteSpace: "nowrap",

      flexShrink: 0,
    },

    customActions: {
      display: "flex",

      alignItems: "center",

      flexWrap: "wrap",

      gap: 0.75,

      minWidth: 0,
    },

    visuallyHidden: {
      position: "absolute",

      width: 1,

      height: 1,

      padding: 0,

      margin: "-1px",

      overflow: "hidden",

      clip: "rect(0, 0, 0, 0)",

      whiteSpace: "nowrap",

      border: 0,
    },
  };
}

/* =========================================================
 * 18. Latest callback hook
 * ======================================================= */

function useLatestCallback(callback) {
  const callbackRef = useRef(callback);

  useEffect(() => {
    callbackRef.current = callback;
  }, [callback]);

  return useCallback(
    (...args) => callbackRef.current?.(...args),

    [],
  );
}

/* =========================================================
 * 19. Debounced search controller
 *
 * Supports:
 * - Cancellation
 * - Immediate execution
 * - Stale request protection
 * - AbortController
 * - Async loading state
 * - Error handling
 *
 * onSearch receives:
 *
 * onSearch(query, {
 *   keywords,
 *   filters,
 *   reason,
 *   empty,
 *   signal,
 *   requestId
 * })
 * ======================================================= */

export function useDebouncedSearch({
  debounceMs = SEARCH_FIELD_DEFAULTS.debounceMs,

  onSearch,

  onSearchError,

  onSearchComplete,

  disabled = false,
} = {}) {
  const timerRef = useRef(null);

  const controllerRef = useRef(null);

  const requestIdRef = useRef(0);

  const mountedRef = useRef(false);

  const [pending, setPending] = useState(false);

  const [searching, setSearching] = useState(false);

  const [error, setError] = useState(null);

  const executeSearch = useLatestCallback(onSearch);

  const reportError = useLatestCallback(onSearchError);

  const reportComplete = useLatestCallback(onSearchComplete);

  const cancel = useCallback(({ resetState = true } = {}) => {
    requestIdRef.current += 1;

    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);

      timerRef.current = null;
    }

    controllerRef.current?.abort();

    controllerRef.current = null;

    if (resetState && mountedRef.current) {
      setPending(false);

      setSearching(false);
    }
  }, []);

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;

      cancel({
        resetState: false,
      });
    };
  }, [cancel]);

  useEffect(() => {
    if (disabled) {
      cancel();
    }
  }, [disabled, cancel]);

  const run = useCallback(
    async (payload) => {
      if (disabled || !mountedRef.current) {
        return undefined;
      }

      cancel();

      const requestId = requestIdRef.current;

      const controller = new AbortController();

      controllerRef.current = controller;

      setPending(false);

      setSearching(true);

      setError(null);

      const context = {
        ...payload,

        signal: controller.signal,

        requestId,
      };

      try {
        const result = await executeSearch(payload.query, context);

        if (
          !mountedRef.current ||
          controller.signal.aborted ||
          requestId !== requestIdRef.current
        ) {
          return undefined;
        }

        await reportComplete(result, context);

        return result;
      } catch (searchError) {
        if (
          controller.signal.aborted ||
          searchError?.name === "AbortError" ||
          requestId !== requestIdRef.current ||
          !mountedRef.current
        ) {
          return undefined;
        }

        setError("Unable to complete search.");

        try {
          await reportError(searchError, context);
        } catch {
          // Reporting failures must not create
          // unhandled promise rejections.
        }

        return undefined;
      } finally {
        if (mountedRef.current && requestId === requestIdRef.current) {
          controllerRef.current = null;

          setSearching(false);
        }
      }
    },
    [disabled, cancel, executeSearch, reportComplete, reportError],
  );

  const schedule = useCallback(
    (payload, options = {}) => {
      cancel();

      if (disabled || !mountedRef.current) {
        return;
      }

      setError(null);

      const delay = normalizeInteger(
        options.delay ?? debounceMs,
        SEARCH_FIELD_DEFAULTS.debounceMs,
        0,
        10000,
      );

      if (options.immediate === true || delay === 0) {
        void run(payload);

        return;
      }

      setPending(true);

      timerRef.current = setTimeout(() => {
        timerRef.current = null;

        void run(payload);
      }, delay);
    },
    [cancel, disabled, debounceMs, run],
  );

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    pending,

    searching,

    error,

    schedule,

    run,

    cancel,

    clearError,
  };
}

/* =========================================================
 * 20. Asynchronous suggestions controller
 *
 * Remote suggestions are separate from the
 * main search callback.
 * ======================================================= */

export function useAsyncSearchSuggestions({
  query,

  enabled = false,

  loadSuggestions,

  debounceMs = 250,

  minimumLength = 1,

  filters,

  onSuggestionError,
} = {}) {
  const [suggestions, setSuggestions] = useState([]);

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState(null);

  const load = useLatestCallback(loadSuggestions);

  const reportError = useLatestCallback(onSuggestionError);

  const filterSignature = JSON.stringify(filters ?? {});

  const filtersRef = useRef(filters);

  useEffect(() => {
    filtersRef.current = filters;
  }, [filters]);

  const hasLoader = typeof loadSuggestions === "function";

  useEffect(() => {
    if (!enabled || !hasLoader || !query || query.length < minimumLength) {
      setSuggestions([]);

      setLoading(false);

      setError(null);

      return undefined;
    }

    const controller = new AbortController();

    let active = true;

    setSuggestions([]);

    setLoading(true);

    setError(null);

    const timer = setTimeout(
      async () => {
        try {
          const result = await load(query, {
            signal: controller.signal,

            filters: filtersRef.current ?? {},
          });

          if (active && !controller.signal.aborted) {
            setSuggestions(Array.isArray(result) ? result : []);
          }
        } catch (suggestionError) {
          if (
            !active ||
            controller.signal.aborted ||
            suggestionError?.name === "AbortError"
          ) {
            return;
          }

          setSuggestions([]);

          setError("Unable to load suggestions.");

          try {
            await reportError(suggestionError, {
              query,

              signal: controller.signal,
            });
          } catch {
            // Prevent unhandled reporting errors.
          }
        } finally {
          if (active && !controller.signal.aborted) {
            setLoading(false);
          }
        }
      },
      normalizeInteger(debounceMs, 250, 0, 10000),
    );

    return () => {
      active = false;

      clearTimeout(timer);

      controller.abort();
    };
  }, [
    query,
    enabled,
    hasLoader,
    debounceMs,
    minimumLength,
    filterSignature,
    load,
    reportError,
  ]);

  return {
    suggestions,

    loading,

    error,
  };
}

/* =========================================================
 * 21. Keyboard shortcut hook
 *
 * Global shortcut is opt-in.
 * Does not override active editable elements.
 * ======================================================= */

export function useSearchFieldKeyboardShortcut({
  enabled = false,

  shortcut = "k",

  inputRef,

  disabled = false,
} = {}) {
  useEffect(() => {
    if (!enabled || disabled || typeof window === "undefined") {
      return undefined;
    }

    const handleKeyDown = (event) => {
      if (event.defaultPrevented || event.isComposing || event.repeat) {
        return;
      }

      const modifierPressed = event.metaKey || event.ctrlKey;

      if (
        !modifierPressed ||
        event.altKey ||
        event.shiftKey ||
        event.key.toLowerCase() !== shortcut.toLowerCase()
      ) {
        return;
      }

      const target = event.target;

      const editable =
        target instanceof HTMLElement &&
        (target.isContentEditable ||
          Boolean(
            target.closest(
              "input, textarea, select, " +
                '[contenteditable="true"], ' +
                '[role="textbox"]',
            ),
          ));

      if (editable && target !== inputRef.current) {
        return;
      }

      if (!inputRef.current) {
        return;
      }

      event.preventDefault();

      inputRef.current.focus();

      inputRef.current.select();
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [enabled, shortcut, inputRef, disabled]);
}

/* =========================================================
 * 22. Search suggestion option
 * ======================================================= */

export const SearchSuggestionOption = memo(function SearchSuggestionOption({
  option,

  styles,

  renderSuggestion,

  ...listItemProps
}) {
  const historyItem = option.type === "history";

  const customContent =
    typeof renderSuggestion === "function" ? renderSuggestion(option) : null;

  return (
    <Box
      component="li"
      {...listItemProps}
      data-testid={
        historyItem
          ? SEARCH_FIELD_TEST_IDS.historyItem
          : SEARCH_FIELD_TEST_IDS.suggestion
      }
    >
      {customContent ?? (
        <>
          <Box aria-hidden="true" sx={styles.optionIcon}>
            {historyItem ? (
              <AccessTimeRounded />
            ) : (
              (renderIcon(option.icon) ?? <SearchRounded />)
            )}
          </Box>

          <Box sx={styles.optionContent}>
            <Typography component="span" sx={styles.optionLabel}>
              {option.label}
            </Typography>

            {option.description && (
              <Typography component="span" sx={styles.optionDescription}>
                {option.description}
              </Typography>
            )}
          </Box>
        </>
      )}
    </Box>
  );
});

/* =========================================================
 * 23. Suggestions dropdown
 * ======================================================= */

export const SearchSuggestionsPaper = forwardRef(
  function SearchSuggestionsPaper(
    {
      children,

      historyEnabled = false,

      hasHistory = false,

      onClearHistory,

      clearHistoryLabel = SEARCH_FIELD_DEFAULTS.clearHistoryLabel,

      searchStyles,

      ...paperProps
    },
    ref,
  ) {
    return (
      <Paper
        {...paperProps}
        ref={ref}
        data-testid={SEARCH_FIELD_TEST_IDS.suggestions}
        sx={mergeSearchFieldSx(searchStyles?.dropdownPaper, paperProps.sx)}
      >
        {children}

        {historyEnabled && hasHistory && (
          <>
            <Divider />

            <Box sx={searchStyles?.historyFooter}>
              <Button
                size="small"
                type="button"
                color="inherit"
                startIcon={<DeleteOutlineRounded />}
                onMouseDown={(event) => {
                  event.preventDefault();
                }}
                onClick={onClearHistory}
                data-testid={SEARCH_FIELD_TEST_IDS.clearHistory}
                sx={{
                  minHeight: 44,

                  textTransform: "none",
                }}
              >
                {clearHistoryLabel}
              </Button>
            </Box>
          </>
        )}
      </Paper>
    );
  },
);

/* =========================================================
 * 24. Filter input component
 * ======================================================= */

export const SearchFilterControl = memo(function SearchFilterControl({
  definition,

  value,

  onChange,

  disabled = false,
}) {
  const generatedId = useId();

  const controlId = `search-filter-${definition.id}-${generatedId}`;

  const isDisabled = disabled || definition.disabled;

  if (definition.type === SEARCH_FILTER_TYPES.BOOLEAN) {
    const selectedValue =
      value === true ? "true" : value === false ? "false" : "";

    return (
      <TextField
        id={controlId}
        select
        fullWidth
        size="small"
        label={definition.label}
        value={selectedValue}
        disabled={isDisabled}
        onChange={(event) => {
          onChange(
            definition.id,

            normalizeSearchFilterValue(event.target.value, definition),
          );
        }}
        data-testid={SEARCH_FIELD_TEST_IDS.filterControl}
      >
        <MenuItem value="">{definition.placeholder}</MenuItem>

        <MenuItem value="true">Yes</MenuItem>

        <MenuItem value="false">No</MenuItem>
      </TextField>
    );
  }

  if (definition.type === SEARCH_FILTER_TYPES.TEXT) {
    return (
      <TextField
        id={controlId}
        fullWidth
        size="small"
        label={definition.label}
        placeholder={definition.placeholder}
        value={value ?? ""}
        disabled={isDisabled}
        onChange={(event) => {
          onChange(
            definition.id,

            normalizeSearchFilterValue(event.target.value, definition),
          );
        }}
        slotProps={{
          htmlInput: {
            maxLength: definition.maximumLength,
          },
        }}
        data-testid={SEARCH_FIELD_TEST_IDS.filterControl}
      />
    );
  }

  return (
    <TextField
      id={controlId}
      select
      fullWidth
      size="small"
      label={definition.label}
      value={value ?? ""}
      disabled={isDisabled}
      onChange={(event) => {
        onChange(
          definition.id,

          normalizeSearchFilterValue(event.target.value, definition),
        );
      }}
      data-testid={SEARCH_FIELD_TEST_IDS.filterControl}
    >
      <MenuItem value="">{definition.placeholder}</MenuItem>

      {definition.options
        .filter((option) => option.value !== "")
        .map((option) => (
          <MenuItem
            key={option.value}
            value={option.value}
            disabled={option.disabled}
          >
            {option.label}
          </MenuItem>
        ))}
    </TextField>
  );
});

/* =========================================================
 * 25. Search filter popover
 * ======================================================= */

export const SearchFilterPopover = memo(function SearchFilterPopover({
  id,

  anchorEl,

  open,

  definitions,

  values,

  onChange,

  onReset,

  onClose,

  disabled = false,

  reducedMotion = false,

  direction = "ltr",

  title = "Search filters",

  filterSlot,

  styles,
}) {
  const titleId = `${id}-title`;

  const horizontal = direction === "rtl" ? "left" : "right";

  return (
    <Popover
      id={id}
      open={open}
      anchorEl={anchorEl}
      onClose={onClose}
      anchorOrigin={{
        vertical: "bottom",

        horizontal,
      }}
      transformOrigin={{
        vertical: "top",

        horizontal,
      }}
      transitionDuration={reducedMotion ? 0 : "auto"}
      slotProps={{
        paper: {
          role: "dialog",

          "aria-labelledby": titleId,

          "data-testid": SEARCH_FIELD_TEST_IDS.filterPopover,

          sx: styles.filterPopover,
        },
      }}
    >
      <Stack spacing={2} sx={styles.filterContent}>
        <Box sx={styles.filterHeader}>
          <Stack direction="row" spacing={1} alignItems="center">
            <TuneRounded color="primary" aria-hidden="true" />

            <Typography
              id={titleId}
              component="h2"
              variant="subtitle1"
              fontWeight={700}
            >
              {title}
            </Typography>
          </Stack>

          <IconButton
            type="button"
            aria-label="Close search filters"
            onClick={onClose}
            disableRipple={reducedMotion}
            sx={styles.iconButton}
          >
            <CloseRounded />
          </IconButton>
        </Box>

        <Divider />

        {definitions.map((definition) => (
          <SearchFilterControl
            key={definition.id}
            definition={definition}
            value={values[definition.id]}
            onChange={onChange}
            disabled={disabled}
          />
        ))}

        {filterSlot}

        <Divider />

        <Box sx={styles.filterActions}>
          <Button
            type="button"
            color="inherit"
            disabled={disabled}
            onClick={onReset}
            data-testid={SEARCH_FIELD_TEST_IDS.resetFilters}
            sx={{
              minHeight: 44,

              textTransform: "none",
            }}
          >
            Reset filters
          </Button>

          <Button
            type="button"
            variant="contained"
            onClick={onClose}
            sx={{
              minHeight: 44,

              textTransform: "none",
            }}
          >
            Done
          </Button>
        </Box>
      </Stack>
    </Popover>
  );
});

/* =========================================================
 * 26. Active filter chips
 * ======================================================= */

export const SearchActiveFilters = memo(function SearchActiveFilters({
  filters,

  onRemove,

  disabled = false,

  styles,
}) {
  if (!filters.length) {
    return null;
  }

  return (
    <Box
      role="group"
      aria-label="Active search filters"
      data-testid={SEARCH_FIELD_TEST_IDS.activeFilters}
      sx={styles.activeFilters}
    >
      {filters.map((filter) => (
        <Chip
          key={filter.id}
          size="small"
          variant="outlined"
          color="primary"
          label={`${filter.label}: ` + filter.displayValue}
          disabled={disabled || filter.disabled}
          onDelete={
            disabled || filter.disabled ? undefined : () => onRemove(filter.id)
          }
          data-testid={SEARCH_FIELD_TEST_IDS.activeFilter}
          sx={styles.activeFilter}
        />
      ))}
    </Box>
  );
});

/* =========================================================
 * 27. Search loading indicator
 * ======================================================= */

export const SearchLoadingIndicator = memo(function SearchLoadingIndicator({
  loading,

  reducedMotion = false,

  label = SEARCH_FIELD_DEFAULTS.loadingText,

  styles,
}) {
  if (!loading) {
    return null;
  }

  return (
    <Box
      role="status"
      aria-label={label}
      data-testid={SEARCH_FIELD_TEST_IDS.loading}
      sx={{
        display: "inline-flex",

        alignItems: "center",

        justifyContent: "center",

        width: 24,

        height: 24,

        flexShrink: 0,
      }}
    >
      {reducedMotion ? (
        <Typography aria-hidden="true" color="primary" fontWeight={700}>
          …
        </Typography>
      ) : (
        <CircularProgress size={17} thickness={4.5} aria-hidden="true" />
      )}

      <Box component="span" sx={styles.visuallyHidden}>
        {label}
      </Box>
    </Box>
  );
});

/* =========================================================
 * 28. Main SearchField controller
 * ======================================================= */

export function useSearchFieldController(options = {}) {
  const configuration = useMemo(
    () =>
      normalizeSearchFieldOptions({
        variant: options.variant,

        minimumLength: options.minimumLength,

        maximumLength: options.maximumLength,

        debounceMs: options.debounceMs,

        maximumSuggestions: options.maximumSuggestions,

        maximumHistoryItems: options.maximumHistoryItems,

        maximumKeywords: options.maximumKeywords,

        enableMultiKeyword: options.enableMultiKeyword,

        trimSearchValue: options.trimSearchValue,

        caseSensitive: options.caseSensitive,

        ignoreDiacritics: options.ignoreDiacritics,
      }),
    [
      options.variant,
      options.minimumLength,
      options.maximumLength,
      options.debounceMs,
      options.maximumSuggestions,
      options.maximumHistoryItems,
      options.maximumKeywords,
      options.enableMultiKeyword,
      options.trimSearchValue,
      options.caseSensitive,
      options.ignoreDiacritics,
    ],
  );

  const controlled = options.value !== undefined;

  const [internalValue, setInternalValue] = useState(() =>
    normalizeText(options.defaultValue).slice(0, configuration.maximumLength),
  );

  const value = controlled ? normalizeText(options.value) : internalValue;

  const query = normalizeSearchFieldValue(value, configuration);

  const validation = validateSearchFieldValue(value, {
    ...configuration,

    validate: options.validate,
  });

  const [touched, setTouched] = useState(false);

  const [submitted, setSubmitted] = useState(false);

  const [open, setOpen] = useState(false);

  const inputRef = useRef(null);

  const composingRef = useRef(false);

  const disabled = options.disabled === true;

  const readOnly = options.readOnly === true;

  const blocked = disabled || readOnly;

  const definitions = useMemo(
    () => normalizeSearchFilterDefinitions(options.filters),
    [options.filters],
  );

  const filtersControlled = options.filterValues !== undefined;

  const [internalFilters, setInternalFilters] = useState(() =>
    normalizeSearchFilterValues(options.defaultFilterValues, definitions),
  );

  const filterValues = useMemo(
    () =>
      normalizeSearchFilterValues(
        filtersControlled ? options.filterValues : internalFilters,

        definitions,
      ),
    [filtersControlled, options.filterValues, internalFilters, definitions],
  );

  const activeFilters = useMemo(
    () => getActiveSearchFilters(filterValues, definitions),
    [filterValues, definitions],
  );

  const history = useSearchFieldHistory({
    enabled: options.enableHistory === true,

    persist: options.persistHistory === true,

    storageKey: options.historyStorageKey,

    maximumHistoryItems: configuration.maximumHistoryItems,

    maximumLength: configuration.maximumLength,

    initialHistory: options.initialHistory,

    onHistoryChange: options.onHistoryChange,
  });

  const search = useDebouncedSearch({
    debounceMs: configuration.debounceMs,

    onSearch: options.onSearch,

    onSearchError: options.onSearchError,

    onSearchComplete: options.onSearchComplete,

    disabled: blocked,
  });

  const remoteSuggestions = useAsyncSearchSuggestions({
    query,

    enabled:
      !blocked &&
      open &&
      options.enableSuggestions !== false &&
      validation.valid,

    loadSuggestions: options.loadSuggestions,

    debounceMs: options.suggestionDebounceMs,

    minimumLength: configuration.minimumLength,

    filters: filterValues,

    onSuggestionError: options.onSuggestionError,
  });

  const emitChange = useLatestCallback(options.onChange);

  const emitSubmit = useLatestCallback(options.onSubmit);

  const emitClear = useLatestCallback(options.onClear);

  const emitFilterChange = useLatestCallback(options.onFilterChange);

  const emitSuggestionSelect = useLatestCallback(options.onSuggestionSelect);

  const emitValidationError = useLatestCallback(options.onValidationError);

  const scheduleSearch = search.schedule;

  const cancelSearch = search.cancel;

  const clearSearchError = search.clearError;

  const requestSearch = useCallback(
    (
      nextValue,
      reason,
      {
        immediate = false,

        nextFilters = filterValues,
      } = {},
    ) => {
      if (blocked) {
        return false;
      }

      const result = validateSearchFieldValue(nextValue, {
        ...configuration,

        validate: options.validate,
      });

      if (!result.valid) {
        cancelSearch();

        return false;
      }

      const payload = createSearchFieldPayload(nextValue, {
        ...configuration,

        filters: nextFilters,

        reason,
      });

      scheduleSearch(payload, {
        immediate,
      });

      return true;
    },
    [
      blocked,
      configuration,
      filterValues,
      options.validate,
      scheduleSearch,
      cancelSearch,
    ],
  );

  const updateValue = useCallback(
    (nextValue, reason = SEARCH_FIELD_REASONS.INPUT) => {
      if (blocked) {
        return;
      }

      const normalized = normalizeText(nextValue).slice(
        0,
        configuration.maximumLength,
      );

      if (!controlled) {
        setInternalValue(normalized);
      }

      emitChange(
        normalized,
        createSearchFieldPayload(normalized, {
          ...configuration,

          filters: filterValues,

          reason,
        }),
      );
    },
    [blocked, controlled, configuration, filterValues, emitChange],
  );

  const handleInputChange = useCallback(
    (event, nextValue, reason) => {
      if (blocked || reason !== "input") {
        return;
      }

      const normalized = normalizeText(nextValue).slice(
        0,
        configuration.maximumLength,
      );

      setSubmitted(false);

      clearSearchError();

      updateValue(normalized, SEARCH_FIELD_REASONS.INPUT);

      if (composingRef.current || event?.nativeEvent?.isComposing) {
        return;
      }

      requestSearch(normalized, SEARCH_FIELD_REASONS.INPUT);

      if (
        options.enableSuggestions !== false ||
        options.enableHistory === true
      ) {
        setOpen(true);
      }
    },
    [
      blocked,
      configuration.maximumLength,
      clearSearchError,
      updateValue,
      requestSearch,
      options.enableSuggestions,
      options.enableHistory,
    ],
  );

  const clear = useCallback(
    (reason = SEARCH_FIELD_REASONS.CLEAR) => {
      if (blocked) {
        return;
      }

      cancelSearch();

      clearSearchError();

      setTouched(false);

      setSubmitted(false);

      updateValue("", reason);

      requestSearch("", reason, {
        immediate: true,
      });

      emitClear({
        reason,

        filters: filterValues,
      });

      inputRef.current?.focus();
    },
    [
      blocked,
      cancelSearch,
      clearSearchError,
      updateValue,
      requestSearch,
      emitClear,
      filterValues,
    ],
  );

  const submit = useCallback(
    (
      nextValue = value,

      reason = SEARCH_FIELD_REASONS.SUBMIT,
    ) => {
      if (blocked) {
        return false;
      }

      setTouched(true);

      setSubmitted(true);

      const result = validateSearchFieldValue(nextValue, {
        ...configuration,

        validate: options.validate,
      });

      if (!result.valid) {
        cancelSearch();

        emitValidationError(result);

        return false;
      }

      const payload = createSearchFieldPayload(nextValue, {
        ...configuration,

        filters: filterValues,

        reason,
      });

      if (emitSubmit(payload.query, payload) === false) {
        cancelSearch();

        return false;
      }

      if (payload.query && options.enableHistory === true) {
        history.add(payload.query);
      }

      requestSearch(nextValue, reason, {
        immediate: true,
      });

      setOpen(false);

      if (options.clearOnSubmit === true) {
        updateValue("", reason);
      }

      return true;
    },
    [
      value,
      blocked,
      configuration,
      options.validate,
      options.enableHistory,
      options.clearOnSubmit,
      filterValues,
      cancelSearch,
      emitValidationError,
      emitSubmit,
      history.add,
      requestSearch,
      updateValue,
    ],
  );

  const handleSelection = useCallback(
    (event, selected, reason) => {
      if (blocked || !selected) {
        return;
      }

      if (reason === "createOption" && typeof selected === "string") {
        submit(selected);

        return;
      }

      if (reason !== "selectOption" || selected.disabled) {
        return;
      }

      const selectionReason =
        selected.type === "history"
          ? SEARCH_FIELD_REASONS.HISTORY
          : SEARCH_FIELD_REASONS.SUGGESTION;

      if (
        emitSuggestionSelect(selected.original ?? selected, {
          reason: selectionReason,

          query: selected.value,
        }) === false
      ) {
        return;
      }

      updateValue(selected.value, selectionReason);

      submit(selected.value, selectionReason);
    },
    [blocked, emitSuggestionSelect, updateValue, submit],
  );

  const updateFilters = useCallback(
    (nextValues, changedId = null) => {
      if (blocked) {
        return;
      }

      const normalized = normalizeSearchFilterValues(nextValues, definitions);

      if (!filtersControlled) {
        setInternalFilters(normalized);
      }

      emitFilterChange(normalized, {
        changedId,

        query,
      });

      if (options.searchOnFilterChange !== false) {
        requestSearch(value, SEARCH_FIELD_REASONS.FILTER, {
          immediate: true,

          nextFilters: normalized,
        });
      }
    },
    [
      blocked,
      definitions,
      filtersControlled,
      emitFilterChange,
      query,
      value,
      options.searchOnFilterChange,
      requestSearch,
    ],
  );

  const changeFilter = useCallback(
    (filterId, nextValue) => {
      const definition = definitions.find((item) => item.id === filterId);

      if (!definition || definition.disabled) {
        return;
      }

      updateFilters(
        {
          ...filterValues,

          [filterId]: normalizeSearchFilterValue(nextValue, definition),
        },

        filterId,
      );
    },
    [definitions, filterValues, updateFilters],
  );

  const resetFilters = useCallback(() => {
    const defaults = getDefaultSearchFilterValues(definitions);

    for (const definition of definitions) {
      if (definition.disabled) {
        defaults[definition.id] = filterValues[definition.id];
      }
    }

    updateFilters(defaults);
  }, [definitions, filterValues, updateFilters]);

  const removeFilter = useCallback(
    (filterId) => {
      const definition = definitions.find((item) => item.id === filterId);

      if (definition) {
        changeFilter(filterId, definition.defaultValue);
      }
    },
    [definitions, changeFilter],
  );

  const suggestions = useMemo(() => {
    const local = Array.isArray(options.suggestions) ? options.suggestions : [];

    const remote = remoteSuggestions.suggestions;

    const combined = [...remote, ...local];

    const availableSuggestions =
      options.enableSuggestions === false
        ? []
        : options.filterSuggestions === false
          ? normalizeSearchSuggestions(combined).slice(
              0,
              configuration.maximumSuggestions,
            )
          : filterSearchSuggestions(combined, query, configuration);

    const existingValues = new Set(
      availableSuggestions.map((item) =>
        normalizeSearchComparisonText(item.value, configuration),
      ),
    );

    const historyOptions =
      options.enableHistory === true
        ? history.history
            .filter((item) => {
              const normalized = normalizeSearchComparisonText(
                item.value,
                configuration,
              );

              return (
                !existingValues.has(normalized) &&
                matchesSearchKeywords(
                  item.value,
                  tokenizeSearchQuery(query, configuration),
                  configuration,
                )
              );
            })
            .map((item) => ({
              id: `history-${item.value}`,

              label: item.value,

              value: item.value,

              description: "",

              type: "history",

              disabled: false,
            }))
        : [];

    return [...historyOptions, ...availableSuggestions].slice(
      0,
      configuration.maximumSuggestions,
    );
  }, [
    options.suggestions,
    options.enableSuggestions,
    options.enableHistory,
    options.filterSuggestions,
    remoteSuggestions.suggestions,
    configuration,
    query,
    history.history,
  ]);

  const handleCompositionStart = useCallback(() => {
    composingRef.current = true;

    cancelSearch();
  }, [cancelSearch]);

  const handleCompositionEnd = useCallback(
    (event) => {
      composingRef.current = false;

      requestSearch(event.currentTarget.value, SEARCH_FIELD_REASONS.INPUT);
    },
    [requestSearch],
  );

  const handleKeyDown = useCallback(
    (event) => {
      if (
        event.isComposing ||
        event.nativeEvent?.isComposing ||
        composingRef.current
      ) {
        return;
      }

      if (
        event.key === "Escape" &&
        !open &&
        value &&
        options.clearOnEscape !== false
      ) {
        event.preventDefault();

        event.stopPropagation();

        event.defaultMuiPrevented = true;

        clear(SEARCH_FIELD_REASONS.ESCAPE);
      }
    },
    [open, value, options.clearOnEscape, clear],
  );

  useSearchFieldKeyboardShortcut({
    enabled: options.enableKeyboardShortcut === true,

    shortcut: options.keyboardShortcut ?? "k",

    inputRef,

    disabled: blocked,
  });

  const initialSearchRef = useRef({
    enabled: options.searchOnMount === true,

    value,
  });

  useEffect(
    () => {
      if (!initialSearchRef.current.enabled) {
        return;
      }

      initialSearchRef.current.enabled = false;

      requestSearch(
        initialSearchRef.current.value,
        SEARCH_FIELD_REASONS.INITIAL,
      );
    },
    [requestSearch],
  );

  const visibleError =
    options.error === true ||
    typeof options.error === "string" ||
    (!validation.valid && (touched || submitted)) ||
    Boolean(search.error);

  const errorMessage =
    typeof options.error === "string"
      ? options.error
      : (search.error ??
        (!validation.valid && (touched || submitted)
          ? validation.message
          : ""));

  return {
    configuration,

    value,

    query,

    validation,

    touched,

    setTouched,

    visibleError,

    errorMessage,

    disabled,

    readOnly,

    blocked,

    inputRef,

    open,

    setOpen,

    definitions,

    filterValues,

    activeFilters,

    history,

    suggestions,

    suggestionError: remoteSuggestions.error,

    loading:
      options.loading === true || search.searching || remoteSuggestions.loading,

    pending: search.pending,

    clear,

    submit,

    updateValue,

    requestSearch,

    cancelSearch,

    handleInputChange,

    handleSelection,

    handleCompositionStart,

    handleCompositionEnd,

    handleKeyDown,

    changeFilter,

    resetFilters,

    removeFilter,
  };
}

/* =========================================================
 * 29. Main SearchField component
 * ======================================================= */

const SearchField = memo(
  forwardRef(function SearchField(
    {
      id,

      name,

      label,

      ariaLabel = SEARCH_FIELD_DEFAULTS.ariaLabel,

      placeholder = SEARCH_FIELD_DEFAULTS.placeholder,

      value,

      defaultValue = "",

      onChange,

      onSearch,

      onSubmit,

      onClear,

      onFocus,

      onBlur,

      onSearchError,

      onSearchComplete,

      onValidationError,

      onSuggestionSelect,

      onSuggestionError,

      onHistoryChange,

      variant = SEARCH_FIELD_DEFAULTS.variant,

      debounceMs = SEARCH_FIELD_DEFAULTS.debounceMs,

      minimumLength = SEARCH_FIELD_DEFAULTS.minimumLength,

      maximumLength = SEARCH_FIELD_DEFAULTS.maximumLength,

      maximumKeywords = SEARCH_FIELD_DEFAULTS.maximumKeywords,

      maximumSuggestions = SEARCH_FIELD_DEFAULTS.maximumSuggestions,

      enableMultiKeyword = SEARCH_FIELD_DEFAULTS.enableMultiKeyword,

      trimSearchValue = SEARCH_FIELD_DEFAULTS.trimSearchValue,

      caseSensitive = false,

      ignoreDiacritics = true,

      validate,

      searchOnMount = SEARCH_FIELD_DEFAULTS.searchOnMount,

      searchOnFilterChange = SEARCH_FIELD_DEFAULTS.searchOnFilterChange,

      enableSuggestions = SEARCH_FIELD_DEFAULTS.enableSuggestions,

      suggestions = [],

      loadSuggestions,

      suggestionDebounceMs = 250,

      filterSuggestions = true,

      renderSuggestion,

      enableHistory = SEARCH_FIELD_DEFAULTS.enableHistory,

      persistHistory = SEARCH_FIELD_DEFAULTS.persistHistory,

      historyStorageKey = SEARCH_FIELD_DEFAULTS.historyStorageKey,

      maximumHistoryItems = SEARCH_FIELD_DEFAULTS.maximumHistoryItems,

      initialHistory = [],

      historyLabel = SEARCH_FIELD_DEFAULTS.historyLabel,

      suggestionsLabel = SEARCH_FIELD_DEFAULTS.suggestionsLabel,

      clearHistoryLabel = SEARCH_FIELD_DEFAULTS.clearHistoryLabel,

      enableKeyboardShortcut = SEARCH_FIELD_DEFAULTS.enableKeyboardShortcut,

      keyboardShortcut = SEARCH_FIELD_DEFAULTS.keyboardShortcut,

      keyboardShortcutLabel = "Ctrl / ⌘ K",

      clearOnEscape = SEARCH_FIELD_DEFAULTS.clearOnEscape,

      clearOnSubmit = SEARCH_FIELD_DEFAULTS.clearOnSubmit,

      showKeyboardShortcut = SEARCH_FIELD_DEFAULTS.showKeyboardShortcut,

      showSearchIcon = SEARCH_FIELD_DEFAULTS.showSearchIcon,

      showClearButton = SEARCH_FIELD_DEFAULTS.showClearButton,

      showSearchButton = SEARCH_FIELD_DEFAULTS.showSearchButton,

      showFilterButton = SEARCH_FIELD_DEFAULTS.showFilterButton,

      showActiveFilters = SEARCH_FIELD_DEFAULTS.showActiveFilters,

      showCharacterCount = SEARCH_FIELD_DEFAULTS.showCharacterCount,

      searchLabel = SEARCH_FIELD_DEFAULTS.searchLabel,

      clearLabel = SEARCH_FIELD_DEFAULTS.clearLabel,

      filterLabel = SEARCH_FIELD_DEFAULTS.filterLabel,

      loadingText = SEARCH_FIELD_DEFAULTS.loadingText,

      noOptionsText = SEARCH_FIELD_DEFAULTS.noOptionsText,

      filters = [],

      filterValues,

      defaultFilterValues,

      onFilterChange,

      loading = SEARCH_FIELD_DEFAULTS.loading,

      disabled = SEARCH_FIELD_DEFAULTS.disabled,

      readOnly = SEARCH_FIELD_DEFAULTS.readOnly,

      fullWidth = SEARCH_FIELD_DEFAULTS.fullWidth,

      required = false,

      autoFocus = false,

      error = false,

      helperText,

      reducedMotion = false,

      disablePortal = false,

      dimensions,

      searchIcon,

      clearIcon,

      filterIcon,

      startAdornment,

      endAdornment,

      actionSlot,

      filterSlot,

      helperSlot,

      loadingSlot,

      children,

      inputRef: externalInputRef,

      inputSx,

      filterButtonSx,

      searchButtonSx,

      actionsSx,

      helperSx,

      sx,
    },
    ref,
  ) {
    const theme = useTheme();

    const generatedId = useId();

    const fieldId = id ?? `jewelcad-search-${generatedId}`;

    const helperId = `${fieldId}-helper`;

    const filterPopoverId = `${fieldId}-filters`;

    const systemReducedMotion = useMediaQuery(
      "(prefers-reduced-motion: reduce)",
      {
        noSsr: true,
      },
    );

    const tokens = resolveSearchFieldThemeTokens(theme, {
      reducedMotion: reducedMotion || systemReducedMotion,
    });

    const resolvedDimensions = resolveSearchFieldDimensions(variant, {
      minimumTouchTarget: tokens.minimumTouchTarget,

      ...dimensions,
    });

    const styles = useMemo(
      () =>
        createSearchFieldStyles(theme, {
          variant,

          fullWidth,

          reducedMotion: tokens.reducedMotion,

          dimensions,
        }),
      [theme, variant, fullWidth, tokens.reducedMotion, dimensions],
    );

    const controller = useSearchFieldController({
      value,

      defaultValue,

      onChange,

      onSearch,

      onSubmit,

      onClear,

      onSearchError,

      onSearchComplete,

      onValidationError,

      onSuggestionSelect,

      onSuggestionError,

      onHistoryChange,

      variant,

      debounceMs,

      minimumLength,

      maximumLength,

      maximumKeywords,

      maximumSuggestions,

      enableMultiKeyword,

      trimSearchValue,

      caseSensitive,

      ignoreDiacritics,

      validate,

      searchOnMount,

      searchOnFilterChange,

      enableSuggestions,

      suggestions,

      loadSuggestions,

      suggestionDebounceMs,

      filterSuggestions,

      enableHistory,

      persistHistory,

      historyStorageKey,

      maximumHistoryItems,

      initialHistory,

      enableKeyboardShortcut,

      keyboardShortcut,

      clearOnEscape,

      clearOnSubmit,

      filters,

      filterValues,

      defaultFilterValues,

      onFilterChange,

      loading,

      disabled,

      readOnly,

      error,
    });

    const [filterAnchor, setFilterAnchor] = useState(null);

    const filterOpen = Boolean(filterAnchor);

    const closeFilters = useCallback(() => {
      setFilterAnchor(null);
    }, []);

    useEffect(() => {
      if (controller.blocked || !showFilterButton) {
        setFilterAnchor(null);
      }
    }, [controller.blocked, showFilterButton]);

    const setInputRef = useCallback(
      (node) => {
        controller.inputRef.current = node;

        if (typeof externalInputRef === "function") {
          externalInputRef(node);
        } else if (externalInputRef) {
          externalInputRef.current = node;
        }
      },
      [controller.inputRef, externalInputRef],
    );

    const canShowDropdown =
      !controller.blocked && (enableSuggestions || enableHistory);

    const dropdownOpen = canShowDropdown && controller.open;

    const hasFilters = controller.definitions.length > 0 || Boolean(filterSlot);

    const activeFilterCount = controller.activeFilters.length;

    const hasHelper = Boolean(
      controller.errorMessage || helperText || helperSlot || showCharacterCount,
    );

    const searchDisabled =
      controller.blocked ||
      !controller.validation.valid ||
      (required && !controller.query);

    const renderInput = (params) => {
      const nativeInputProps = params.inputProps;

      return (
        <TextField
          {...params}
          inputRef={setInputRef}
          name={name}
          label={label}
          placeholder={placeholder}
          size="small"
          variant="outlined"
          required={required}
          autoFocus={autoFocus}
          error={controller.visibleError}
          disabled={disabled}
          slotProps={{
            input: {
              ...params.InputProps,

              readOnly,

              startAdornment: (
                <InputAdornment position="start" sx={styles.adornment}>
                  {showSearchIcon && (
                    <Box
                      component="span"
                      aria-hidden="true"
                      data-testid={SEARCH_FIELD_TEST_IDS.searchIcon}
                      sx={{
                        display: "inline-flex",

                        alignItems: "center",
                      }}
                    >
                      {renderIcon(searchIcon, {
                        sx: styles.searchIcon,
                      }) ?? <SearchRounded sx={styles.searchIcon} />}
                    </Box>
                  )}

                  {startAdornment}

                  {params.InputProps.startAdornment}
                </InputAdornment>
              ),

              endAdornment: (
                <InputAdornment position="end" sx={styles.adornment}>
                  {controller.loading &&
                    (loadingSlot ?? (
                      <SearchLoadingIndicator
                        loading
                        reducedMotion={tokens.reducedMotion}
                        label={loadingText}
                        styles={styles}
                      />
                    ))}

                  {showKeyboardShortcut &&
                    enableKeyboardShortcut &&
                    !controller.value &&
                    !controller.loading && (
                      <Box
                        component="kbd"
                        aria-hidden="true"
                        data-testid={SEARCH_FIELD_TEST_IDS.shortcut}
                        sx={styles.shortcut}
                      >
                        {keyboardShortcutLabel}
                      </Box>
                    )}

                  {showClearButton &&
                    controller.value &&
                    !controller.blocked && (
                      <Tooltip
                        title={clearLabel}
                        disableInteractive
                        enterDelay={tokens.reducedMotion ? 0 : 350}
                      >
                        <IconButton
                          type="button"
                          size="small"
                          aria-label={clearLabel}
                          disableRipple={tokens.reducedMotion}
                          onMouseDown={(event) => {
                            event.preventDefault();
                          }}
                          onClick={() => {
                            controller.clear();
                          }}
                          data-testid={SEARCH_FIELD_TEST_IDS.clearButton}
                          sx={styles.iconButton}
                        >
                          {renderIcon(clearIcon) ?? (
                            <CloseRounded fontSize="small" />
                          )}
                        </IconButton>
                      </Tooltip>
                    )}

                  {endAdornment}
                </InputAdornment>
              ),
            },

            htmlInput: {
              ...nativeInputProps,

              maxLength: controller.configuration.maximumLength,

              autoComplete: "off",

              autoCorrect: "off",

              spellCheck: false,

              inputMode: "search",

              enterKeyHint: "search",

              "aria-label": ariaLabel,

              "aria-describedby": hasHelper ? helperId : undefined,

              "aria-invalid": controller.visibleError || undefined,

              "aria-busy": controller.loading || undefined,

              "aria-keyshortcuts": enableKeyboardShortcut
                ? `Control+${keyboardShortcut.toUpperCase()} ` +
                  `Meta+${keyboardShortcut.toUpperCase()}`
                : undefined,

              "data-testid": SEARCH_FIELD_TEST_IDS.input,

              onCompositionStart: controller.handleCompositionStart,

              onCompositionEnd: controller.handleCompositionEnd,

              onFocus: (event) => {
                nativeInputProps.onFocus?.(event);

                onFocus?.(event);
              },

              onBlur: (event) => {
                nativeInputProps.onBlur?.(event);

                controller.setTouched(true);

                onBlur?.(event);
              },
            },
          }}
        />
      );
    };

    return (
      <Box
        ref={ref}
        role="search"
        aria-label={ariaLabel}
        aria-busy={controller.loading || undefined}
        data-testid={SEARCH_FIELD_TEST_IDS.root}
        data-variant={controller.configuration.variant}
        data-theme={tokens.mode}
        data-loading={String(controller.loading)}
        data-pending={String(controller.pending)}
        sx={mergeSearchFieldSx(styles.root, sx)}
      >
        <Box sx={styles.controlRow}>
          <Autocomplete
            id={fieldId}
            freeSolo
            fullWidth={fullWidth}
            size="small"
            value={null}
            inputValue={controller.value}
            options={controller.suggestions}
            open={dropdownOpen}
            disabled={disabled}
            readOnly={readOnly}
            disableClearable
            forcePopupIcon={false}
            disablePortal={disablePortal}
            clearOnBlur={false}
            clearOnEscape={false}
            selectOnFocus={false}
            autoHighlight={false}
            autoSelect={false}
            handleHomeEndKeys
            openOnFocus
            loading={controller.loading}
            loadingText={loadingText}
            noOptionsText={controller.suggestionError ?? noOptionsText}
            filterOptions={(availableOptions) => availableOptions}
            getOptionLabel={(option) =>
              typeof option === "string" ? option : option.label
            }
            getOptionKey={(option) =>
              typeof option === "string" ? option : option.id
            }
            getOptionDisabled={(option) => option.disabled === true}
            groupBy={(option) =>
              option.type === "history" ? historyLabel : suggestionsLabel
            }
            onOpen={() => {
              if (canShowDropdown) {
                controller.setOpen(true);
              }
            }}
            onClose={() => {
              controller.setOpen(false);
            }}
            onInputChange={controller.handleInputChange}
            onChange={controller.handleSelection}
            onKeyDown={(event) => {
              controller.handleKeyDown(event);

              if (
                event.key === "Enter" &&
                !event.defaultPrevented &&
                !event.defaultMuiPrevented &&
                !event.nativeEvent?.isComposing &&
                !dropdownOpen
              ) {
                event.preventDefault();

                event.defaultMuiPrevented = true;

                controller.submit();
              }
            }}
            slots={{
              paper: SearchSuggestionsPaper,
            }}
            slotProps={{
              paper: {
                searchStyles: styles,

                historyEnabled: enableHistory,

                hasHistory: controller.history.history.length > 0,

                onClearHistory: controller.history.clear,

                clearHistoryLabel,
              },

              listbox: {
                sx: styles.listbox,
              },

              popper: {
                placement:
                  tokens.direction === "rtl" ? "bottom-end" : "bottom-start",
              },
            }}
            renderGroup={(params) => (
              <li key={params.key}>
                <Box sx={styles.groupLabel}>{params.group}</Box>

                <Box
                  component="ul"
                  sx={{
                    p: 0,

                    m: 0,

                    listStyle: "none",
                  }}
                >
                  {params.children}
                </Box>
              </li>
            )}
            renderOption={(optionProps, option) => {
              const { key, ...listItemProps } = optionProps;

              return (
                <SearchSuggestionOption
                  key={key}
                  {...listItemProps}
                  option={option}
                  styles={styles}
                  renderSuggestion={renderSuggestion}
                />
              );
            }}
            renderInput={renderInput}
            sx={mergeSearchFieldSx(styles.autocomplete, inputSx)}
          />

          {showFilterButton && hasFilters && (
            <Tooltip
              title={
                activeFilterCount > 0
                  ? `${filterLabel} ` + `(${activeFilterCount} active)`
                  : filterLabel
              }
            >
              <span>
                <IconButton
                  type="button"
                  aria-label={filterLabel}
                  aria-haspopup="dialog"
                  aria-expanded={filterOpen}
                  aria-controls={filterOpen ? filterPopoverId : undefined}
                  disabled={controller.blocked}
                  disableRipple={tokens.reducedMotion}
                  onClick={(event) => {
                    controller.setOpen(false);

                    setFilterAnchor(event.currentTarget);
                  }}
                  data-testid={SEARCH_FIELD_TEST_IDS.filterButton}
                  sx={mergeSearchFieldSx(
                    styles.iconButton,
                    styles.filterButton,

                    activeFilterCount > 0 ? styles.activeFilterButton : null,

                    {
                      position: "relative",

                      height: resolvedDimensions.height,
                    },

                    filterButtonSx,
                  )}
                >
                  {renderIcon(filterIcon) ?? <FilterAltOutlined />}

                  {activeFilterCount > 0 && (
                    <Box
                      component="span"
                      aria-hidden="true"
                      sx={{
                        position: "absolute",

                        insetBlockStart: 2,

                        insetInlineEnd: 2,

                        minWidth: 16,

                        height: 16,

                        px: 0.25,

                        display: "inline-flex",

                        alignItems: "center",

                        justifyContent: "center",

                        borderRadius: 999,

                        backgroundColor: "primary.main",

                        color: "primary.contrastText",

                        fontSize: "0.625rem",

                        fontWeight: 700,
                      }}
                    >
                      {activeFilterCount}
                    </Box>
                  )}
                </IconButton>
              </span>
            </Tooltip>
          )}

          {showSearchButton && (
            <Button
              type="button"
              variant="contained"
              disabled={searchDisabled}
              disableElevation
              disableRipple={tokens.reducedMotion}
              onClick={() => {
                controller.submit();
              }}
              startIcon={<SearchRounded />}
              data-testid={SEARCH_FIELD_TEST_IDS.searchButton}
              sx={mergeSearchFieldSx(styles.submitButton, searchButtonSx)}
            >
              {searchLabel}
            </Button>
          )}

          {(actionSlot || children) && (
            <Box sx={mergeSearchFieldSx(styles.customActions, actionsSx)}>
              {actionSlot}

              {children}
            </Box>
          )}
        </Box>

        {showActiveFilters && (
          <SearchActiveFilters
            filters={controller.activeFilters}
            onRemove={controller.removeFilter}
            disabled={controller.blocked}
            styles={styles}
          />
        )}

        {hasHelper && (
          <Box
            id={helperId}
            data-testid={SEARCH_FIELD_TEST_IDS.helperText}
            sx={mergeSearchFieldSx(styles.helperRow, helperSx)}
          >
            <Box sx={{ minWidth: 0 }}>
              {controller.errorMessage ? (
                <Typography
                  role="alert"
                  color="error"
                  variant="caption"
                  data-testid={SEARCH_FIELD_TEST_IDS.error}
                  sx={{
                    overflowWrap: "anywhere",
                  }}
                >
                  {controller.errorMessage}
                </Typography>
              ) : (
                (helperSlot ?? (
                  <Typography variant="caption" sx={styles.helperText}>
                    {helperText}
                  </Typography>
                ))
              )}
            </Box>

            {showCharacterCount && (
              <Typography
                variant="caption"
                data-testid={SEARCH_FIELD_TEST_IDS.characterCount}
                sx={styles.characterCount}
              >
                {controller.value.length}
                {" / "}
                {controller.configuration.maximumLength}
              </Typography>
            )}
          </Box>
        )}

        {hasFilters && (
          <SearchFilterPopover
            id={filterPopoverId}
            anchorEl={filterAnchor}
            open={filterOpen}
            definitions={controller.definitions}
            values={controller.filterValues}
            onChange={controller.changeFilter}
            onReset={controller.resetFilters}
            onClose={closeFilters}
            disabled={controller.blocked}
            reducedMotion={tokens.reducedMotion}
            direction={tokens.direction}
            title={filterLabel}
            filterSlot={filterSlot}
            styles={styles}
          />
        )}
      </Box>
    );
  }),
);

SearchField.displayName = "SearchField";

/* =========================================================
 * 30. Standard search field
 * ======================================================= */

export const StandardSearchField = memo(
  forwardRef(function StandardSearchField(props, ref) {
    return (
      <SearchField
        {...props}
        ref={ref}
        variant={SEARCH_FIELD_VARIANTS.STANDARD}
      />
    );
  }),
);

StandardSearchField.displayName = "StandardSearchField";

/* =========================================================
 * 31. Compact search field
 * ======================================================= */

export const CompactSearchField = memo(
  forwardRef(function CompactSearchField(props, ref) {
    return (
      <SearchField
        {...props}
        ref={ref}
        variant={SEARCH_FIELD_VARIANTS.COMPACT}
      />
    );
  }),
);

CompactSearchField.displayName = "CompactSearchField";

/* =========================================================
 * 32. Outlined search field
 * ======================================================= */

export const OutlinedSearchField = memo(
  forwardRef(function OutlinedSearchField(props, ref) {
    return (
      <SearchField
        {...props}
        ref={ref}
        variant={SEARCH_FIELD_VARIANTS.OUTLINED}
      />
    );
  }),
);

OutlinedSearchField.displayName = "OutlinedSearchField";

/* =========================================================
 * 33. CAD workspace search field
 * ======================================================= */

export const WorkspaceSearchField = memo(
  forwardRef(function WorkspaceSearchField(props, ref) {
    return (
      <SearchField
        placeholder="Search workspace..."
        debounceMs={200}
        enableHistory={false}
        persistHistory={false}
        showSearchButton={false}
        {...props}
        ref={ref}
        variant={SEARCH_FIELD_VARIANTS.WORKSPACE}
      />
    );
  }),
);

WorkspaceSearchField.displayName = "WorkspaceSearchField";

/* =========================================================
 * 34. Project management search field
 * ======================================================= */

export const ProjectSearchField = memo(
  forwardRef(function ProjectSearchField(props, ref) {
    return (
      <SearchField
        placeholder="Search projects..."
        ariaLabel="Search projects"
        debounceMs={350}
        enableMultiKeyword
        enableHistory={false}
        historyStorageKey={"jewelcad-studio:search:projects:v1"}
        {...props}
        ref={ref}
      />
    );
  }),
);

ProjectSearchField.displayName = "ProjectSearchField";

/* =========================================================
 * 35. Gemstone library search field
 * ======================================================= */

export const GemstoneSearchField = memo(
  forwardRef(function GemstoneSearchField(props, ref) {
    return (
      <SearchField
        placeholder="Search gemstones..."
        ariaLabel="Search gemstones"
        debounceMs={300}
        enableMultiKeyword
        enableHistory={false}
        historyStorageKey={"jewelcad-studio:search:gemstones:v1"}
        {...props}
        ref={ref}
      />
    );
  }),
);

GemstoneSearchField.displayName = "GemstoneSearchField";

/* =========================================================
 * 36. Configuration validation
 * ======================================================= */

export function validateSearchFieldConfiguration(configuration = {}) {
  const errors = [];

  const warnings = [];

  if (!isRecord(configuration)) {
    return {
      valid: false,

      errors: ["SearchField configuration must be an object."],

      warnings: [],
    };
  }

  if (
    configuration.variant !== undefined &&
    !Object.values(SEARCH_FIELD_VARIANTS).includes(configuration.variant)
  ) {
    errors.push("Invalid SearchField variant.");
  }

  const integerRules = [
    {
      name: "debounceMs",

      minimum: 0,

      maximum: 10000,
    },

    {
      name: "minimumLength",

      minimum: 0,

      maximum: 5000,
    },

    {
      name: "maximumLength",

      minimum: 1,

      maximum: 5000,
    },

    {
      name: "maximumSuggestions",

      minimum: 1,

      maximum: 100,
    },

    {
      name: "maximumHistoryItems",

      minimum: 1,

      maximum: 50,
    },

    {
      name: "maximumKeywords",

      minimum: 1,

      maximum: 100,
    },
  ];

  for (const rule of integerRules) {
    const value = configuration[rule.name];

    if (
      value !== undefined &&
      (!Number.isInteger(value) || value < rule.minimum || value > rule.maximum)
    ) {
      errors.push(
        `${rule.name} must be an integer ` +
          `between ${rule.minimum} and ` +
          `${rule.maximum}.`,
      );
    }
  }

  if (
    isFiniteNumber(configuration.minimumLength) &&
    isFiniteNumber(configuration.maximumLength) &&
    configuration.minimumLength > configuration.maximumLength
  ) {
    errors.push("minimumLength cannot exceed maximumLength.");
  }

  const booleanProperties = [
    "disabled",
    "readOnly",
    "loading",
    "required",
    "fullWidth",
    "enableHistory",
    "persistHistory",
    "enableSuggestions",
    "enableMultiKeyword",
    "enableKeyboardShortcut",
    "clearOnEscape",
    "clearOnSubmit",
    "searchOnMount",
    "searchOnFilterChange",
    "showSearchIcon",
    "showClearButton",
    "showSearchButton",
    "showFilterButton",
    "showActiveFilters",
    "showCharacterCount",
    "showKeyboardShortcut",
    "reducedMotion",
  ];

  for (const name of booleanProperties) {
    if (
      configuration[name] !== undefined &&
      typeof configuration[name] !== "boolean"
    ) {
      errors.push(`${name} must be a boolean.`);
    }
  }

  const callbackProperties = [
    "onChange",
    "onSearch",
    "onSubmit",
    "onClear",
    "onFocus",
    "onBlur",
    "onSearchError",
    "onSearchComplete",
    "onValidationError",
    "onSuggestionSelect",
    "onSuggestionError",
    "onHistoryChange",
    "onFilterChange",
    "loadSuggestions",
    "renderSuggestion",
    "validate",
  ];

  for (const name of callbackProperties) {
    if (
      configuration[name] !== undefined &&
      configuration[name] !== null &&
      typeof configuration[name] !== "function"
    ) {
      errors.push(`${name} must be a function.`);
    }
  }

  if (
    configuration.value !== undefined &&
    configuration.defaultValue !== undefined
  ) {
    warnings.push("Controlled value takes precedence over defaultValue.");
  }

  if (
    configuration.value !== undefined &&
    typeof configuration.onChange !== "function" &&
    configuration.readOnly !== true
  ) {
    warnings.push("Controlled SearchField requires onChange.");
  }

  if (
    configuration.filterValues !== undefined &&
    typeof configuration.onFilterChange !== "function"
  ) {
    warnings.push("Controlled filters require onFilterChange.");
  }

  if (
    configuration.persistHistory === true &&
    configuration.enableHistory !== true
  ) {
    warnings.push("History persistence requires enableHistory.");
  }

  if (
    configuration.persistHistory === true &&
    !configuration.historyStorageKey
  ) {
    warnings.push(
      "Use a module-specific historyStorageKey to avoid sharing unrelated searches.",
    );
  }

  if (
    configuration.suggestions !== undefined &&
    !Array.isArray(configuration.suggestions)
  ) {
    errors.push("suggestions must be an array.");
  }

  if (
    configuration.filters !== undefined &&
    !Array.isArray(configuration.filters)
  ) {
    errors.push("filters must be an array.");
  }

  if (Array.isArray(configuration.filters)) {
    const normalized = normalizeSearchFilterDefinitions(configuration.filters);

    const visibleDefinitions = configuration.filters.filter(
      (filter) => filter?.hidden !== true,
    );

    if (normalized.length !== visibleDefinitions.length) {
      warnings.push("Invalid or duplicate filter definitions were ignored.");
    }
  }

  if (configuration.enableKeyboardShortcut === true) {
    warnings.push(
      "Enable a global keyboard shortcut on only one search field per page to avoid conflicts with Header global search.",
    );
  }

  return Object.freeze({
    valid: errors.length === 0,

    errors: Object.freeze(errors),

    warnings: Object.freeze(warnings),
  });
}

/* =========================================================
 * 37. Component diagnostics
 * ======================================================= */

export function getSearchFieldDiagnostics() {
  return Object.freeze({
    component: "SearchField",

    version: SEARCH_FIELD_VERSION,

    framework: "React JSX",

    designSystem: "Material UI",

    variants: Object.freeze(Object.values(SEARCH_FIELD_VARIANTS)),

    filterTypes: Object.freeze(Object.values(SEARCH_FILTER_TYPES)),

    capabilities: Object.freeze({
      controlledSearch: true,

      uncontrolledSearch: true,

      debouncedSearch: true,

      immediateSearch: true,

      multiKeywordSearch: true,

      quotedPhraseSearch: true,

      caseInsensitiveSearch: true,

      diacriticNormalization: true,

      localSuggestions: true,

      remoteSuggestions: true,

      suggestionRanking: true,

      recentSearchHistory: true,

      optionalHistoryPersistence: true,

      asynchronousSearch: true,

      abortController: true,

      staleRequestProtection: true,

      controlledFilters: true,

      uncontrolledFilters: true,

      activeFilterChips: true,

      filterReset: true,

      inputValidation: true,

      customValidation: true,

      loadingIndicators: true,

      keyboardNavigation: true,

      optionalKeyboardShortcut: true,

      escapeToClear: true,

      compositionInputSupport: true,

      responsiveLayout: true,

      centralizedTheme: true,

      lightTheme: true,

      darkTheme: true,

      systemTheme: true,

      rtlSupport: true,

      reducedMotion: true,

      customContentSlots: true,

      forwardedRef: true,

      additionalDependencies: false,
    }),

    verification: Object.freeze({
      sourceCodeDelivered: true,

      runtimeVerified: false,

      integrationVerified: false,

      accessibilityCertified: false,

      browserCompatibilityVerified: false,

      automatedTestingDeferred: true,
    }),
  });
}

/* =========================================================
 * 38. Compatibility aliases
 * ======================================================= */

export const SearchInput = SearchField;

export const SearchBox = SearchField;

export const DebouncedSearchField = SearchField;

export const FilterSearchField = SearchField;

export const DashboardSearchField = StandardSearchField;

export const LibrarySearchField = StandardSearchField;

export const CadSearchField = WorkspaceSearchField;

export const validateSearchField = validateSearchFieldConfiguration;

export const getSearchFieldDimensions = resolveSearchFieldDimensions;

/* =========================================================
 * 39. Centralized SearchField service
 * ======================================================= */

export const searchFieldService = Object.freeze({
  version: SEARCH_FIELD_VERSION,

  variants: SEARCH_FIELD_VARIANTS,

  reasons: SEARCH_FIELD_REASONS,

  defaults: SEARCH_FIELD_DEFAULTS,

  filterTypes: SEARCH_FILTER_TYPES,

  normalizeVariant: normalizeSearchFieldVariant,

  normalizeOptions: normalizeSearchFieldOptions,

  normalizeValue: normalizeSearchFieldValue,

  normalizeComparisonText: normalizeSearchComparisonText,

  tokenize: tokenizeSearchQuery,

  matchesKeywords: matchesSearchKeywords,

  validateValue: validateSearchFieldValue,

  normalizeSuggestion: normalizeSearchSuggestion,

  normalizeSuggestions: normalizeSearchSuggestions,

  scoreSuggestion: scoreSearchSuggestion,

  filterSuggestions: filterSearchSuggestions,

  normalizeHistory: normalizeSearchHistory,

  addHistoryItem: addSearchHistoryItem,

  removeHistoryItem: removeSearchHistoryItem,

  readHistory: readSearchHistory,

  writeHistory: writeSearchHistory,

  clearHistory: clearSearchHistoryStorage,

  normalizeFilterDefinitions: normalizeSearchFilterDefinitions,

  normalizeFilterValue: normalizeSearchFilterValue,

  normalizeFilterValues: normalizeSearchFilterValues,

  getDefaultFilterValues: getDefaultSearchFilterValues,

  getActiveFilters: getActiveSearchFilters,

  createPayload: createSearchFieldPayload,

  resolveThemeTokens: resolveSearchFieldThemeTokens,

  resolveDimensions: resolveSearchFieldDimensions,

  createStyles: createSearchFieldStyles,

  validateConfiguration: validateSearchFieldConfiguration,

  getDiagnostics: getSearchFieldDiagnostics,
});

/* =========================================================
 * 40. Default export
 * ======================================================= */

export default SearchField;
